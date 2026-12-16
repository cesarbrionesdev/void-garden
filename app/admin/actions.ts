"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

import type { AdminPost } from "@/components/admin/types";
import type { AdminComment } from "@/lib/comments";
import { getAllPosts, getPostBySlug } from "@/lib/posts";
import { requireAdminAction } from "@/lib/supabase/auth";
import {
  mapCommentRow,
  type CommentRow,
} from "@/lib/supabase/comments";
import { mapPostRow, type PostRow } from "@/lib/supabase/mappers";
import { getSupabaseAdminPosts } from "@/lib/supabase/posts";
import { adminPostSchema } from "@/lib/supabase/schemas";

// Los Server Actions en producción no reenvían el mensaje de un error lanzado:
// el cliente solo ve "An error occurred in the Server Components render".
// Por eso devolvemos un resultado y nunca lanzamos hacia el cliente.
export type ActionResult<T> =
  | { ok: true; data: T; warning?: string }
  | { ok: false; error: string };

// PostgREST responde 42703 o PGRST204 ("… not in the schema cache") cuando la
// migración 0005 todavía no se ejecutó en Supabase.
function isMissingInProgressColumn(
  error: { code?: string | null; message?: string | null } | null,
): boolean {
  if (!error) return false;
  if (error.code === "42703" || error.code === "PGRST204") return true;
  return /in_progress/i.test(error.message ?? "");
}

function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

function actionError(error: unknown, fallback: string): ActionResult<never> {
  if (error instanceof ZodError) {
    return { ok: false, error: error.issues[0]?.message ?? fallback };
  }

  if (error instanceof Error && error.message) {
    return { ok: false, error: error.message };
  }

  return { ok: false, error: fallback };
}

async function triggerDeploy() {
  const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
  if (!hook) return;

  try {
    await fetch(hook, { method: "POST", cache: "no-store" });
  } catch (error) {
    console.error("No se pudo disparar el Deploy Hook", error);
  }
}

function revalidatePost(slug?: string) {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/categorias");
  revalidatePath("/etiquetas");

  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }
}

// La revalidación y el Deploy Hook son secundarios: si fallan, la nota ya está
// guardada y no queremos convertir eso en un error para el editor.
async function refreshSite(slug?: string) {
  try {
    revalidatePost(slug);
  } catch (error) {
    console.error("No se pudo revalidar el sitio", error);
  }

  await triggerDeploy();
}

// El sync solo trae notas con `published_at <= now`. Anclamos la fecha al
// inicio del día UTC (y no al mediodía) para que una nota publicada hoy se vea
// de inmediato en el sitio, sin esperar a las 12:00 UTC.
function publishedAtFromDate(date: string) {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime())
    ? new Date().toISOString()
    : parsed.toISOString();
}

function scheduledAt(value: string) {
  if (!value) return null;

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("La fecha de programación no es válida.");
  }

  return parsed.toISOString();
}

export async function saveSupabasePost(
  input: AdminPost,
): Promise<ActionResult<AdminPost>> {
  try {
    const parsed = adminPostSchema.parse(input);
    const { supabase, user } = await requireAdminAction();

    const scheduledFor =
      parsed.status === "scheduled"
        ? scheduledAt(parsed.scheduledFor ?? "")
        : null;

    if (parsed.status === "scheduled" && !scheduledFor) {
      throw new Error("Elige una fecha y hora para programar la nota.");
    }

    const row: Record<string, unknown> = {
      slug: parsed.slug,
      title: parsed.title,
      description: parsed.description,
      content_mdx: parsed.content,
      cover_path: parsed.cover,
      cover_alt: parsed.coverAlt,
      author_id: user.id,
      category: parsed.category,
      tags: parsed.tags,
      status: parsed.status,
      featured: parsed.featured,
      in_progress: parsed.inProgress,
      published_at:
        parsed.status === "published"
          ? publishedAtFromDate(parsed.date)
          : null,
      scheduled_for: scheduledFor,
      seo_title: parsed.seoTitle,
      seo_description: parsed.seoDescription,
    };

    const run = () =>
      parsed.id
        ? supabase.from("posts").update(row).eq("id", parsed.id).select("*").single()
        : supabase
            .from("posts")
            .insert({ ...row, id: randomUUID() })
            .select("*")
            .single();

    let { data, error } = await run();
    let warning: string | undefined;

    // Si la migración 0005 aún no está aplicada, guardamos sin la columna en
    // vez de romper el editor, pero avisamos de que el taller no se activó.
    if (isMissingInProgressColumn(error) && "in_progress" in row) {
      delete row.in_progress;
      warning =
        "Nota guardada, pero «En el taller» no se activó: falta ejecutar supabase/migrations/0005_workshop.sql en Supabase.";
      ({ data, error } = await run());
    }

    if (error) {
      throw new Error(
        error.code === "23505"
          ? "Ya existe una nota con ese slug."
          : `No se pudo guardar la nota: ${error.message}`,
      );
    }

    const post = mapPostRow(data as PostRow);
    await refreshSite(parsed.slug);
    return warning ? { ok: true, data: post, warning } : ok(post);
  } catch (error) {
    return actionError(error, "No se pudo guardar la nota.");
  }
}

export async function publishSupabasePost(
  id: string,
): Promise<ActionResult<AdminPost>> {
  try {
    const { supabase } = await requireAdminAction();
    const { data, error } = await supabase
      .from("posts")
      .update({
        status: "published",
        published_at: new Date().toISOString(),
        scheduled_for: null,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw new Error(`No se pudo publicar la nota: ${error.message}`);
    }

    const post = mapPostRow(data as PostRow);
    await refreshSite(post.slug);
    return ok(post);
  } catch (error) {
    return actionError(error, "No se pudo publicar la nota.");
  }
}

export async function unpublishSupabasePost(
  id: string,
): Promise<ActionResult<AdminPost>> {
  try {
    const { supabase } = await requireAdminAction();
    const { data, error } = await supabase
      .from("posts")
      .update({
        status: "draft",
        published_at: null,
        scheduled_for: null,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw new Error(`No se pudo despublicar la nota: ${error.message}`);
    }

    const post = mapPostRow(data as PostRow);
    await refreshSite(post.slug);
    return ok(post);
  } catch (error) {
    return actionError(error, "No se pudo despublicar la nota.");
  }
}

export async function deleteSupabasePost(
  id: string,
): Promise<ActionResult<null>> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("posts").delete().eq("id", id);

    if (error) {
      throw new Error(`No se pudo eliminar la nota: ${error.message}`);
    }

    await refreshSite();
    return ok(null);
  } catch (error) {
    return actionError(error, "No se pudo eliminar la nota.");
  }
}

export async function importMdxPosts(): Promise<
  ActionResult<{ imported: number; posts: AdminPost[] }>
> {
  try {
    const { supabase, user } = await requireAdminAction();

    const rows = getAllPosts()
      .filter((post) => !post.file.startsWith("supabase/"))
      .flatMap((post) => {
        const detail = getPostBySlug(post.slug);
        if (!detail) return [];

        const published = new Date(`${post.date}T12:00:00.000Z`);

        return [
          {
            slug: post.slug,
            title: post.title,
            description: post.description,
            content_mdx: detail.content,
            cover_path: post.cover,
            cover_alt: post.coverAlt,
            author_id: user.id,
            category: post.category.name,
            tags: post.tags.map((tag) => tag.name),
            status: "published" as const,
            featured: post.featured,
            published_at: Number.isNaN(published.getTime())
              ? new Date().toISOString()
              : published.toISOString(),
            scheduled_for: null,
            seo_title: post.seoTitle,
            seo_description: post.seoDescription,
          },
        ];
      });

    let imported = 0;

    if (rows.length > 0) {
      const { data, error } = await supabase
        .from("posts")
        .upsert(rows, {
          onConflict: "slug",
          ignoreDuplicates: true,
        })
        .select("id");

      if (error) {
        throw new Error(`No se pudieron importar las notas: ${error.message}`);
      }

      imported = data?.length ?? 0;
    }

    const posts = await getSupabaseAdminPosts(supabase);

    return ok({ imported, posts });
  } catch (error) {
    return actionError(error, "No se pudieron importar las notas.");
  }
}

const COMMENT_COLUMNS =
  "id, post_slug, author_name, body, status, created_at, parent_id";

async function setCommentStatus(
  id: string,
  status: "approved" | "rejected",
): Promise<ActionResult<AdminComment>> {
  try {
    const { supabase } = await requireAdminAction();
    const { data, error } = await supabase
      .from("comments")
      .update({
        status,
        approved_at: status === "approved" ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .select(COMMENT_COLUMNS)
      .single();

    if (error) {
      throw new Error(`No se pudo moderar el comentario: ${error.message}`);
    }

    return ok(mapCommentRow(data as CommentRow));
  } catch (error) {
    return actionError(error, "No se pudo moderar el comentario.");
  }
}

export async function approveComment(
  id: string,
): Promise<ActionResult<AdminComment>> {
  return setCommentStatus(id, "approved");
}

export async function rejectComment(
  id: string,
): Promise<ActionResult<AdminComment>> {
  return setCommentStatus(id, "rejected");
}

export async function deleteComment(
  id: string,
): Promise<ActionResult<null>> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("comments").delete().eq("id", id);

    if (error) {
      throw new Error(`No se pudo eliminar el comentario: ${error.message}`);
    }

    return ok(null);
  } catch (error) {
    return actionError(error, "No se pudo eliminar el comentario.");
  }
}
