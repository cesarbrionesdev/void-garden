import type { SupabaseClient } from "@supabase/supabase-js";

import type { AdminComment } from "@/lib/comments";

export type CommentRow = {
  id: string;
  post_slug: string;
  author_name: string;
  body: string;
  status: string;
  created_at: string;
  parent_id?: string | null;
};

export function mapCommentRow(row: CommentRow): AdminComment {
  return {
    id: row.id,
    postSlug: row.post_slug,
    authorName: row.author_name,
    body: row.body,
    status:
      row.status === "approved" || row.status === "rejected"
        ? row.status
        : "pending",
    createdAt: row.created_at,
    parentId: row.parent_id ? row.parent_id : null,
  };
}

function isMissingColumn(error: { code?: string | null; message?: string | null }) {
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    /parent_id|schema cache/i.test(error.message ?? "")
  );
}

export async function getSupabaseAdminComments(
  supabase: SupabaseClient,
): Promise<AdminComment[]> {
  const base = "id, post_slug, author_name, body, status, created_at";

  const first = await supabase
    .from("comments")
    .select(`${base}, parent_id`)
    .order("created_at", { ascending: false })
    .limit(300);

  let data: unknown = first.data;
  let error: { code?: string | null; message?: string | null } | null =
    first.error;

  // Si la migración 0007 (respuestas) no está aplicada, seguimos sin padre.
  if (error && isMissingColumn(error)) {
    const retry = await supabase
      .from("comments")
      .select(base)
      .order("created_at", { ascending: false })
      .limit(300);

    data = retry.data;
    error = retry.error;
  }

  if (error) {
    throw new Error(error.message ?? "No se pudieron leer los comentarios.");
  }

  return ((data ?? []) as CommentRow[]).map(mapCommentRow);
}
