"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";

import type { AdminPost } from "@/components/admin/types";
import { requireAdminAction } from "@/lib/supabase/auth";
import { mapPostRow, type PostRow } from "@/lib/supabase/mappers";
import { adminPostSchema } from "@/lib/supabase/schemas";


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

function publishedAtFromDate(date: string) {
  const parsed = new Date(`${date}T12:00:00.000Z`);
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

export async function saveSupabasePost(input: AdminPost): Promise<AdminPost> {
  const parsed = adminPostSchema.parse(input);
  const { supabase, user } = await requireAdminAction();

  const scheduledFor =
    parsed.status === "scheduled"
      ? scheduledAt(parsed.scheduledFor ?? "")
      : null;

  if (parsed.status === "scheduled" && !scheduledFor) {
    throw new Error("Elige una fecha y hora para programar la nota.");
  }

  const row = {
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
    published_at:
      parsed.status === "published"
        ? publishedAtFromDate(parsed.date)
        : null,
    scheduled_for: scheduledFor,
    seo_title: parsed.seoTitle,
    seo_description: parsed.seoDescription,
  };

  const query = parsed.id
    ? supabase.from("posts").update(row).eq("id", parsed.id)
    : supabase.from("posts").insert({ ...row, id: randomUUID() });

  const { data, error } = await query.select("*").single();

  if (error) {
    throw new Error(
      error.code === "23505"
        ? "Ya existe una nota con ese slug."
        : `No se pudo guardar la nota: ${error.message}`,
    );
  }

  revalidatePost(parsed.slug);
  await triggerDeploy();
  return mapPostRow(data as PostRow);
}

export async function publishSupabasePost(id: string): Promise<AdminPost> {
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
  revalidatePost(post.slug);
  await triggerDeploy();
  return post;
}

export async function unpublishSupabasePost(id: string): Promise<AdminPost> {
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
  revalidatePost(post.slug);
  await triggerDeploy();
  return post;
}

export async function deleteSupabasePost(id: string): Promise<void> {
  const { supabase } = await requireAdminAction();
  const { error } = await supabase.from("posts").delete().eq("id", id);

  if (error) {
    throw new Error(`No se pudo eliminar la nota: ${error.message}`);
  }

  revalidatePost();
  await triggerDeploy();
}
