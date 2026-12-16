import type { SupabaseClient } from "@supabase/supabase-js";

import type { AdminComment } from "@/lib/comments";

export type CommentRow = {
  id: string;
  post_slug: string;
  author_name: string;
  body: string;
  status: string;
  created_at: string;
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
  };
}

export async function getSupabaseAdminComments(
  supabase: SupabaseClient,
): Promise<AdminComment[]> {
  const { data, error } = await supabase
    .from("comments")
    .select("id, post_slug, author_name, body, status, created_at")
    .order("created_at", { ascending: false })
    .limit(300);

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as CommentRow[]).map(mapCommentRow);
}
