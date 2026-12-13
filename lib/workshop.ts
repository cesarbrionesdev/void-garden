import fs from "node:fs";
import path from "node:path";

export type WorkshopPost = {
  title: string;
  description: string;
  cover: string;
  coverAlt: string;
  updatedAt: string;
  href: string | null;
};

const WORKSHOP_FILE = path.join(process.cwd(), "content", "workshop.json");

// `scripts/sync-supabase.mjs` escribe este archivo en cada build a partir de la
// vista `workshop_posts` (notas con in_progress = true).
export function getWorkshopPosts(): WorkshopPost[] {
  try {
    const raw = fs.readFileSync(WORKSHOP_FILE, "utf8");
    const data = JSON.parse(raw) as { posts?: unknown };

    if (!Array.isArray(data.posts)) return [];

    return data.posts.filter((post): post is WorkshopPost => {
      if (typeof post !== "object" || post === null) return false;
      const candidate = post as Record<string, unknown>;
      return (
        typeof candidate.title === "string" &&
        candidate.title.length > 0 &&
        typeof candidate.cover === "string" &&
        candidate.cover.length > 0
      );
    });
  } catch {
    return [];
  }
}
