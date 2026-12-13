import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local", quiet: true });
dotenv.config({ quiet: true });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.log(
    "[supabase] Sin credenciales. Se mantienen las notas MDX actuales.",
  );
  process.exit(0);
}

const postsDir = path.join(process.cwd(), "content", "posts", "supabase");
const coversDir = path.join(process.cwd(), "public", "images", "covers");

fs.mkdirSync(postsDir, { recursive: true });
fs.mkdirSync(coversDir, { recursive: true });

for (const entry of fs.readdirSync(postsDir)) {
  fs.rmSync(path.join(postsDir, entry), { recursive: true, force: true });
}

const supabase = createClient(url, anonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data, error } = await supabase
  .from("posts")
  .select("*")
  .eq("status", "published")
  .lte("published_at", new Date().toISOString())
  .order("published_at", { ascending: false });

if (error) {
  console.error("[supabase] No se pudieron leer las notas:", error.message);

  if (error.message.includes("permission denied for table profiles")) {
    console.error(
      "[supabase] Falta ejecutar supabase/migrations/0004_is_admin.sql en el SQL Editor de Supabase.",
    );
  }

  if (process.env.SUPABASE_SYNC_STRICT === "1") {
    process.exit(1);
  }

  console.log(
    "[supabase] Se mantienen las notas MDX actuales. Define SUPABASE_SYNC_STRICT=1 para fallar el build.",
  );
  process.exit(0);
}

async function downloadCover(coverPath, slug) {
  if (!coverPath || coverPath.startsWith("/")) return coverPath;

  const response = await fetch(coverPath);

  if (!response.ok) {
    throw new Error(
      `No se pudo descargar la portada de ${slug}: ${response.status}`,
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  const extension = contentType.includes("png")
    ? "png"
    : contentType.includes("webp")
      ? "webp"
      : contentType.includes("avif")
        ? "avif"
        : "jpg";
  const filename = `supabase-${slug}.${extension}`;
  const buffer = Buffer.from(await response.arrayBuffer());

  fs.writeFileSync(path.join(coversDir, filename), buffer);
  return `/images/covers/${filename}`;
}

let written = 0;

for (const post of data ?? []) {
  const cover = await downloadCover(post.cover_path, post.slug);
  const date = (post.published_at ?? post.updated_at).slice(0, 10);
  const updatedAt = post.updated_at?.slice(0, 10);

  const frontmatter = {
    title: post.title,
    slug: post.slug,
    description: post.description,
    cover,
    coverAlt: post.cover_alt,
    date,
    ...(updatedAt && updatedAt >= date ? { updatedAt } : {}),
    author: process.env.SUPABASE_AUTHOR_NAME ?? "Cesar Briones",
    category: post.category,
    tags: post.tags ?? [],
    featured: Boolean(post.featured),
    draft: false,
    seoTitle: post.seo_title || post.title,
    seoDescription: post.seo_description || post.description,
  };

  const file = matter.stringify(post.content_mdx ?? "", frontmatter);
  fs.writeFileSync(path.join(postsDir, `${post.slug}.mdx`), file);
  written += 1;
  console.log(`[supabase] ${post.slug}`);
}

console.log(
  `[supabase] ${written} nota(s) sincronizada(s) en content/posts/supabase.`,
);

// "En el taller": solo metadatos de las notas marcadas como en progreso.
// La vista `workshop_posts` no expone el contenido del borrador.
const workshopFile = path.join(process.cwd(), "content", "workshop.json");

async function syncWorkshop() {
  const workshopPosts = [];

  try {
    const { data, error } = await supabase.from("workshop_posts").select("*");

    if (error) {
      throw error;
    }

    for (const row of data ?? []) {
      workshopPosts.push({
        title: row.title,
        description: row.description,
        cover: await downloadCover(row.cover_path, row.slug),
        coverAlt: row.cover_alt,
        updatedAt: (row.updated_at ?? "").slice(0, 10),
        href: row.status === "published" ? `/blog/${row.slug}` : null,
      });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    console.warn(
      message.includes("does not exist") || message.includes("schema cache")
        ? "[supabase] Falta ejecutar supabase/migrations/0005_workshop.sql; el taller queda vacío."
        : `[supabase] No se pudo leer el taller: ${message}`,
    );
  }

  fs.writeFileSync(
    workshopFile,
    `${JSON.stringify({ posts: workshopPosts }, null, 2)}\n`,
  );
  console.log(`[supabase] ${workshopPosts.length} nota(s) en el taller.`);
}

await syncWorkshop();
