import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import readingTime from "reading-time";
import { z } from "zod";

import { slugify } from "./utils";
import type {
  CategorySummary,
  Heading,
  PostDetail,
  PostMeta,
  SearchPost,
  TagSummary,
} from "./types";

export const POSTS_DIRECTORY = path.join(process.cwd(), "content", "posts");
const GENERATED_POSTS_DIRECTORY = path.join(POSTS_DIRECTORY, "supabase");
const POSTS_PER_PAGE = 6;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const COVER_PATTERN = /^\/images\/[\w./-]+\.(?:jpe?g|png|webp|avif)$/i;

const dateValue = z
  .union([z.string(), z.date()])
  .transform((value) =>
    value instanceof Date ? value.toISOString().slice(0, 10) : value,
  )
  .pipe(
    z
      .string()
      .regex(DATE_PATTERN, "Usa una fecha con formato YYYY-MM-DD (ej. 2026-11-26)."),
  );

const frontmatterSchema = z.object({
  title: z.string().trim().min(5, "El título debe tener al menos 5 caracteres."),
  slug: z
    .string()
    .trim()
    .regex(
      SLUG_PATTERN,
      "El slug solo puede contener minúsculas, números y guiones (ej. mi-articulo).",
    ),
  description: z
    .string()
    .trim()
    .min(40, "La descripción debe tener al menos 40 caracteres.")
    .max(220, "La descripción no puede superar los 220 caracteres."),
  cover: z
    .string()
    .trim()
    .regex(
      COVER_PATTERN,
      "La portada debe ser una ruta local dentro de /public/images (ej. /images/covers/mi-articulo.jpg).",
    ),
  coverAlt: z
    .string()
    .trim()
    .min(10, "El texto alternativo de la portada debe ser descriptivo."),
  date: dateValue,
  updatedAt: dateValue.optional(),
  author: z.string().trim().min(2, "Indica un autor."),
  category: z.string().trim().min(2, "Indica una categoría."),
  tags: z
    .array(z.string().trim().min(2))
    .min(1, "Añade al menos una etiqueta.")
    .max(6, "Máximo 6 etiquetas por nota."),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
  seoTitle: z
    .string()
    .trim()
    .min(10, "El título SEO debe tener al menos 10 caracteres.")
    .max(65, "El título SEO no debería superar los 65 caracteres."),
  seoDescription: z
    .string()
    .trim()
    .min(50, "La descripción SEO debe tener al menos 50 caracteres.")
    .max(160, "La descripción SEO no debería superar los 160 caracteres."),
});

export type PostFrontmatter = z.infer<typeof frontmatterSchema>;

function assertValidDate(value: string, field: string, file: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error(
      `[contenido] ${file}: "${field}" no es una fecha real (${value}).`,
    );
  }
}

function validateFrontmatter(data: unknown, file: string): PostFrontmatter {
  const result = frontmatterSchema.safeParse(data);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => {
        const field = issue.path.length > 0 ? issue.path.join(".") : "frontmatter";
        return `  · ${field}: ${issue.message}`;
      })
      .join("\n");

    throw new Error(
      `[contenido] El frontmatter de ${file} no es válido:\n${details}`,
    );
  }

  assertValidDate(result.data.date, "date", file);
  if (result.data.updatedAt) {
    assertValidDate(result.data.updatedAt, "updatedAt", file);
    if (result.data.updatedAt < result.data.date) {
      throw new Error(
        `[contenido] ${file}: "updatedAt" no puede ser anterior a "date".`,
      );
    }
  }

  const publicDirectory = path.join(process.cwd(), "public");
  const coverPath = path.resolve(
    publicDirectory,
    result.data.cover.replace(/^\//, ""),
  );

  if (!coverPath.startsWith(`${publicDirectory}${path.sep}`)) {
    throw new Error(
      `[contenido] ${file}: la portada debe estar dentro de /public.`,
    );
  }

  if (!fs.existsSync(coverPath)) {
    throw new Error(
      `[contenido] ${file}: no existe la portada "${result.data.cover}".`,
    );
  }

  return result.data;
}

export function extractHeadings(content: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  let insideCodeFence = false;

  for (const line of content.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) {
      insideCodeFence = !insideCodeFence;
      continue;
    }
    if (insideCodeFence) continue;

    const match = /^(##|###)\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;

    const text = match[2]
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_~`]/g, "")
      .replace(/<[^>]+>/g, "")
      .trim();

    if (!text) continue;

    headings.push({
      level: match[1] === "##" ? 2 : 3,
      text,
      id: slugger.slug(text),
    });
  }

  return headings;
}

export function createExcerpt(content: string, maxLength = 1400): string {
  return content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function readPostFile(filePath: string, fileLabel: string): PostDetail {
  const source = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(source);
  const frontmatter = validateFrontmatter(data, fileLabel);
  const stats = readingTime(content);

  return {
    title: frontmatter.title,
    slug: frontmatter.slug,
    description: frontmatter.description,
    cover: frontmatter.cover,
    coverAlt: frontmatter.coverAlt,
    date: frontmatter.date,
    updatedAt: frontmatter.updatedAt,
    author: frontmatter.author,
    category: {
      name: frontmatter.category,
      slug: slugify(frontmatter.category),
    },
    tags: frontmatter.tags.map((tag) => ({
      name: tag,
      slug: slugify(tag),
    })),
    featured: frontmatter.featured,
    draft: frontmatter.draft,
    seoTitle: frontmatter.seoTitle,
    seoDescription: frontmatter.seoDescription,
    readingTime: Math.max(1, Math.ceil(stats.minutes)),
    words: stats.words,
    file: fileLabel,
    content,
    excerpt: createExcerpt(content),
    headings: extractHeadings(content),
  };
}

function getPostFiles() {
  const directories = [
    { directory: POSTS_DIRECTORY, prefix: "" },
    { directory: GENERATED_POSTS_DIRECTORY, prefix: "supabase/" },
  ];

  return directories.flatMap(({ directory, prefix }) => {
    if (!fs.existsSync(directory)) return [];

    return fs
      .readdirSync(directory)
      .filter((file) => /\.mdx?$/i.test(file))
      .sort()
      .map((file) => ({
        filePath: path.join(directory, file),
        fileLabel: `${prefix}${file}`,
      }));
  });
}

function readAllPostFiles(): PostDetail[] {
  const posts = getPostFiles().map(({ filePath, fileLabel }) =>
    readPostFile(filePath, fileLabel),
  );

  const bySlug = new Map<string, PostDetail>();

  for (const post of posts) {
    const existing = bySlug.get(post.slug);
    if (!existing) {
      bySlug.set(post.slug, post);
      continue;
    }

    const incomingGenerated = post.file.startsWith("supabase/");
    const existingGenerated = existing.file.startsWith("supabase/");

    if (incomingGenerated && !existingGenerated) {
      // El contenido generado desde Supabase tiene prioridad sobre el MDX
      // manual con el mismo slug.
      bySlug.set(post.slug, post);
      continue;
    }

    if (!incomingGenerated && existingGenerated) {
      continue;
    }

    throw new Error(
      `[contenido] Slug duplicado "${post.slug}" en ${existing.file} y ${post.file}.`,
    );
  }

  return [...bySlug.values()].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
}

function toMeta(post: PostDetail): PostMeta {
  return {
    slug: post.slug,
    title: post.title,
    description: post.description,
    cover: post.cover,
    coverAlt: post.coverAlt,
    date: post.date,
    updatedAt: post.updatedAt,
    author: post.author,
    category: post.category,
    tags: post.tags,
    featured: post.featured,
    draft: post.draft,
    seoTitle: post.seoTitle,
    seoDescription: post.seoDescription,
    readingTime: post.readingTime,
    words: post.words,
    file: post.file,
  };
}

export function getAllPosts(): PostMeta[] {
  return readAllPostFiles()
    .filter((post) => !post.draft)
    .map(toMeta);
}

export function getPostBySlug(slug: string): PostDetail | null {
  const post = readAllPostFiles().find(
    (candidate) => candidate.slug === slug && !candidate.draft,
  );
  return post ?? null;
}

export function getSearchIndex(): SearchPost[] {
  return readAllPostFiles()
    .filter((post) => !post.draft)
    .map((post) => ({ ...toMeta(post), excerpt: post.excerpt }));
}

export function getFeaturedPosts(limit = 3): PostMeta[] {
  const posts = getAllPosts();
  const featured = posts.filter((post) => post.featured);
  return (featured.length > 0 ? featured : posts).slice(0, limit);
}

export function getPostsByCategory(categorySlug: string): PostMeta[] {
  return getAllPosts().filter((post) => post.category.slug === categorySlug);
}

export function getPostsByTag(tagSlug: string): PostMeta[] {
  return getAllPosts().filter((post) =>
    post.tags.some((tag) => tag.slug === tagSlug),
  );
}

export function getCategories(): CategorySummary[] {
  const categories = new Map<string, CategorySummary>();

  for (const post of getAllPosts()) {
    const current = categories.get(post.category.slug);
    if (current) {
      current.count += 1;
      if (post.date > current.latestDate) current.latestDate = post.date;
    } else {
      categories.set(post.category.slug, {
        ...post.category,
        count: 1,
        latestDate: post.date,
      });
    }
  }

  return [...categories.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"),
  );
}

export function getTags(): TagSummary[] {
  const tags = new Map<string, TagSummary>();

  for (const post of getAllPosts()) {
    for (const tag of post.tags) {
      const current = tags.get(tag.slug);
      if (current) {
        current.count += 1;
        if (post.date > current.latestDate) current.latestDate = post.date;
      } else {
        tags.set(tag.slug, {
          ...tag,
          count: 1,
          latestDate: post.date,
        });
      }
    }
  }

  return [...tags.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"),
  );
}

export function getRelatedPosts(post: PostMeta, limit = 3): PostMeta[] {
  const tagSlugs = new Set(post.tags.map((tag) => tag.slug));

  return getAllPosts()
    .filter((candidate) => candidate.slug !== post.slug)
    .map((candidate) => {
      const sharedTags = candidate.tags.filter((tag) =>
        tagSlugs.has(tag.slug),
      ).length;
      const score =
        sharedTags * 3 +
        (candidate.category.slug === post.category.slug ? 2 : 0) +
        (candidate.author === post.author ? 1 : 0);

      return { candidate, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score || b.candidate.date.localeCompare(a.candidate.date),
    )
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

export function getAdjacentPosts(slug: string) {
  const posts = getAllPosts();
  const index = posts.findIndex((post) => post.slug === slug);

  if (index === -1) {
    return { previous: null, next: null };
  }

  return {
    previous: posts[index + 1] ?? null,
    next: posts[index - 1] ?? null,
  };
}

export function getPaginatedPosts(page: number, perPage = POSTS_PER_PAGE) {
  const posts = getAllPosts();
  const totalPages = Math.max(1, Math.ceil(posts.length / perPage));
  const currentPage = Math.min(Math.max(1, Math.trunc(page) || 1), totalPages);
  const start = (currentPage - 1) * perPage;

  return {
    posts: posts.slice(start, start + perPage),
    page: currentPage,
    totalPages,
    totalPosts: posts.length,
    perPage,
  };
}

export function getBlogPageParams(perPage = POSTS_PER_PAGE) {
  const totalPages = Math.max(
    1,
    Math.ceil(getAllPosts().length / perPage),
  );

  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) => ({
    page: String(index + 2),
  }));
}

/**
 * Cache Components exige al menos un parámetro en `generateStaticParams`.
 * Si solo existe la primera página, generamos una ruta centinela que responde
 * 404. El sitemap sigue usando `getBlogPageParams`, así que no la incluye.
 */
export function getBlogStaticParams(perPage = POSTS_PER_PAGE) {
  const params = getBlogPageParams(perPage);
  return params.length > 0 ? params : [{ page: "2" }];
}

export function getPostCount(): number {
  return getAllPosts().length;
}

export { POSTS_PER_PAGE };
