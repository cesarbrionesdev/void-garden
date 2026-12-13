import type { AdminPost } from "@/components/admin/types";
import { siteConfig } from "@/lib/site";

export type PostRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  content_mdx: string;
  cover_path: string;
  cover_alt: string;
  author_id: string | null;
  category: string;
  tags: string[];
  status: "draft" | "scheduled" | "published" | "archived";
  featured: boolean;
  in_progress?: boolean | null;
  published_at: string | null;
  scheduled_for: string | null;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
};

export function mapPostRow(row: PostRow): AdminPost {
  const date =
    row.published_at?.slice(0, 10) ??
    row.scheduled_for?.slice(0, 10) ??
    row.updated_at.slice(0, 10);

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    content: row.content_mdx,
    cover: row.cover_path,
    coverAlt: row.cover_alt,
    date,
    scheduledFor: row.scheduled_for ?? "",
    author: siteConfig.author.name,
    category: row.category,
    tags: row.tags ?? [],
    featured: row.featured,
    inProgress: Boolean(row.in_progress),
    status: row.status === "archived" ? "draft" : row.status,
    seoTitle: row.seo_title ?? "",
    seoDescription: row.seo_description ?? "",
    updatedAt: row.updated_at,
  };
}
