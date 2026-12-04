import type { SupabaseClient } from "@supabase/supabase-js";

import type { AdminPost } from "@/components/admin/types";
import { mapPostRow, type PostRow } from "./mappers";

export async function getSupabaseAdminPosts(
  supabase: SupabaseClient,
): Promise<AdminPost[]> {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as PostRow[]).map(mapPostRow);
}
