import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { JsonLd } from "@/components/json-ld";
import { getAllPosts, getCategories } from "@/lib/posts";
import { breadcrumbJsonLd, createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Temas",
  description:
    "Explora las notas de Void Garden por tema: libros, cine, videojuegos, fotografía, música y diario.",
  path: "/categorias",
});

export default function CategoriesPage() {
  const categories = getCategories();
  const posts = getAllPosts();
  const latestByCategory = new Map<string, (typeof posts)[number]>();

  for (const post of posts) {
    if (!latestByCategory.has(post.category.slug)) {
      latestByCategory.set(post.category.slug, post);
    }
  }

  return (
    <>
      <section className="border-b border-border/70">
        <div className="container-page py-12 sm:py-16 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">Índice</p>
              <h1 className="display-title mt-3 text-[2.8rem] leading-none sm:text-6xl">
                Temas
              </h1>
            </div>
            <p className="max-w-md leading-relaxed text-muted-foreground lg:col-span-5">
              Un mapa de obsesiones: libros, cine, videojuegos, fotografía,
              música y notas sueltas. Cada tema es una puerta de entrada al
              cuaderno.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="grid gap-4 sm:grid-cols-2">
          {categories.map((category, index) => {
            const latest = latestByCategory.get(category.slug);

            return (
              <Link
                key={category.slug}
                href={`/categorias/${category.slug}`}
                className="group flex gap-5 rounded-xl border border-border/70 p-3 pr-5 transition-colors hover:border-brand/40 hover:bg-muted/30"
              >
                {latest ? (
                  <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={latest.cover}
                      alt=""
                      fill
                      sizes="112px"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transform-none"
                    />
                  </div>
                ) : null}

                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <span className="text-[0.64rem] font-medium tracking-[0.16em] text-muted-foreground uppercase">
                    {String(index + 1).padStart(2, "0")} · {category.count}{" "}
                    {category.count === 1 ? "nota" : "notas"}
                  </span>
                  <h2 className="mt-1.5 font-serif text-2xl font-medium tracking-[-0.025em] transition-colors group-hover:text-brand">
                    {category.name}
                  </h2>
                  {latest ? (
                    <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                      {latest.title}
                    </p>
                  ) : null}
                </div>

                <ArrowUpRight
                  className="mt-3 size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inicio", path: "/" },
          { name: "Temas", path: "/categorias" },
        ])}
      />
    </>
  );
}
