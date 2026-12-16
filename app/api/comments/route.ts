import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

import {
  commentInputSchema,
  SLUG_MAX,
  SLUG_PATTERN,
  type PublicComment,
} from "@/lib/comments";
import {
  isSupabaseConfigured,
  supabaseAnonKey,
  supabaseUrl,
} from "@/lib/supabase/config";

const RATE_LIMIT_WINDOW_MS = 10 * 60_000;
const RATE_LIMIT_MAX_REQUESTS = 3;
const NO_STORE = { "Cache-Control": "no-store" };

type RateBucket = { count: number; resetAt: number };

const rateBuckets = new Map<string, RateBucket>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) return true;

  bucket.count += 1;
  return false;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "local";
}

function getAnonClient() {
  if (!isSupabaseConfigured()) return null;

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function isMissingTable(error: { code?: string | null; message?: string | null }) {
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    /schema cache|does not exist/i.test(error.message ?? "")
  );
}

function isMissingColumn(error: { code?: string | null; message?: string | null }) {
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    /column .* does not exist|column .*schema cache/i.test(error.message ?? "")
  );
}

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug") ?? "";

  if (!SLUG_PATTERN.test(slug) || slug.length > SLUG_MAX) {
    return NextResponse.json({ comments: [] }, { headers: NO_STORE });
  }

  const supabase = getAnonClient();

  if (!supabase) {
    return NextResponse.json({ comments: [] }, { headers: NO_STORE });
  }

  const first = await supabase
    .from("comments")
    .select("id, author_name, body, created_at, parent_id")
    .eq("post_slug", slug)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(200);

  let data: unknown = first.data;
  let error: { code?: string | null; message?: string | null } | null =
    first.error;

  // Si la migración 0007 (respuestas) no está aplicada, seguimos sin padre.
  if (error && isMissingColumn(error)) {
    const retry = await supabase
      .from("comments")
      .select("id, author_name, body, created_at")
      .eq("post_slug", slug)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(200);

    data = retry.data;
    error = retry.error;
  }

  if (error) {
    if (!isMissingTable(error)) {
      console.error("Comments fetch error", error.message);
    }

    return NextResponse.json({ comments: [] }, { headers: NO_STORE });
  }

  const rows = (data ?? []) as Array<{
    id: string;
    author_name: string;
    body: string;
    created_at: string;
    parent_id?: string | null;
  }>;

  const comments: PublicComment[] = rows.map((row) => ({
    id: String(row.id),
    authorName: String(row.author_name),
    body: String(row.body),
    createdAt: String(row.created_at),
    parentId: row.parent_id ? String(row.parent_id) : null,
  }));

  return NextResponse.json({ comments }, { headers: NO_STORE });
}

export async function POST(request: Request) {
  const supabase = getAnonClient();

  if (!supabase) {
    return NextResponse.json(
      {
        error: "not_configured",
        message: "Los comentarios todavía no están activados.",
      },
      { status: 503 },
    );
  }

  if (isRateLimited(getClientIp(request))) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "Demasiados comentarios seguidos. Inténtalo en unos minutos.",
      },
      { status: 429 },
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_body", message: "No se pudo leer el comentario." },
      { status: 400 },
    );
  }

  const parsed = commentInputSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "invalid_input",
        message:
          "Revisa tu nombre y el comentario (entre 2 y 2000 caracteres).",
      },
      { status: 400 },
    );
  }

  const { slug, name, body, parentId, website } = parsed.data;

  // Bot: respondemos ok sin guardar nada.
  if (website) {
    return NextResponse.json({ ok: true, pending: true });
  }

  // Una respuesta solo puede apuntar a un comentario aprobado del mismo post.
  // La consulta se hace con la clave anónima: RLS solo deja leer aprobados.
  if (parentId) {
    const { data: parent, error: parentError } = await supabase
      .from("comments")
      .select("id, post_slug")
      .eq("id", parentId)
      .eq("status", "approved")
      .maybeSingle();

    if (
      parentError ||
      !parent ||
      String(parent.post_slug) !== slug
    ) {
      return NextResponse.json(
        {
          error: "parent_not_found",
          message: "El comentario al que respondes ya no está disponible.",
        },
        { status: 400 },
      );
    }
  }

  const { error } = await supabase.from("comments").insert({
    post_slug: slug,
    author_name: name,
    body,
    // Publicación automática: el comentario se ve al instante.
    status: "approved",
    parent_id: parentId ?? null,
  });

  if (error) {
    // 42501 = RLS bloquea insertar como approved (falta la migración 0008).
    if (error.code === "42501") {
      return NextResponse.json(
        {
          error: "not_enabled",
          message:
            "La publicación automática aún no está activada. Falta ejecutar supabase/migrations/0008_comments_autoapprove.sql.",
        },
        { status: 503 },
      );
    }

    if (isMissingTable(error) || isMissingColumn(error)) {
      return NextResponse.json(
        {
          error: "not_enabled",
          message:
            parentId && isMissingColumn(error)
              ? "Las respuestas todavía no están activadas."
              : "Los comentarios todavía no están activados.",
        },
        { status: 503 },
      );
    }

    console.error("Comment insert error", error.message);

    return NextResponse.json(
      {
        error: "insert_failed",
        message: "No se pudo guardar el comentario. Inténtalo de nuevo.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, pending: true });
}
