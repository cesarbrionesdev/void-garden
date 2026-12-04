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
