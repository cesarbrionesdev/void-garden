import Link from "next/link";

import { Pagination } from "@/components/blog/pagination";
import { PostCard } from "@/components/blog/post-card";
import { getCategories } from "@/lib/posts";
import type { PostMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

export function BlogArchive({
  posts,
  page,
  totalPages,
  totalPosts,
}: {
  posts: PostMeta[];
  page: number;
  totalPages: number;
  totalPosts: number;
}) {
  const categories = getCategories();

  return (
    <>
      <section className="border-b border-border/70">
        <div className="container-page py-12 sm:py-16 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">Archivo</p>
              <h1 className="display-title mt-3 text-[2.8rem] leading-none sm:text-6xl">
                El cuaderno
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="max-w-md leading-relaxed text-muted-foreground">
                Libros, cine, videojuegos, fotografía y las historias que se
                quedan. Sin ruido y sin la obligación de tener una opinión sobre
                todo.
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                {totalPosts} {totalPosts === 1 ? "nota" : "notas"}
                {totalPages > 1 ? ` · Página ${page} de ${totalPages}` : ""}
              </p>
            </div>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-2">
            <Link
              href="/blog"
              aria-current="page"
              className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground"
            >
              Todo
            </Link>
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/categorias/${category.slug}`}
                className="rounded-full border border-border px-3.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-brand/40 hover:text-brand"
              >
                {category.name}
                <span className="ml-1.5 text-muted-foreground/60">
                  {category.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        {posts.length > 0 ? (
          <div className={cn("grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3")}>
            {posts.map((post, index) => (
              <PostCard
                key={post.slug}
                post={post}
                priority={page === 1 && index < 3}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl">No hay notas en esta página.</p>
            <Link href="/blog" className="link-underline mt-4 inline-block text-sm">
              Volver al cuaderno
            </Link>
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} />
      </section>
    </>
  );
}
