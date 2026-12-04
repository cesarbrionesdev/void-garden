import type { Metadata } from "next";

import { BlogSearch } from "@/components/blog/blog-search";
import { Breadcrumbs } from "@/components/blog/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { getSearchIndex, getTags } from "@/lib/posts";
import { breadcrumbJsonLd, createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...createPageMetadata({
    title: "Buscar",
    description:
      "Busca entre las notas de Void Garden por título, tema o etiqueta. La búsqueda se ejecuta en tu navegador.",
    path: "/buscar",
    noIndex: true,
  }),
};

export default function SearchPage() {
  const posts = getSearchIndex();
  const tags = getTags();

  return (
    <>
      <section className="border-b border-border/70">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: "Inicio", path: "/" },
              { name: "Buscar", path: "/buscar" },
            ]}
          />
          <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">Buscador</p>
              <h1 className="display-title mt-3 text-[2.8rem] leading-none sm:text-6xl">
                Encuentra lo que buscas
              </h1>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground lg:col-span-5">
              Busca por título, descripción, categoría o etiqueta. Todo ocurre
              en tu navegador: no hay peticiones a un servidor.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <div className="mx-auto max-w-4xl">
          <BlogSearch posts={posts} tags={tags} />
        </div>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inicio", path: "/" },
          { name: "Buscar", path: "/buscar" },
        ])}
      />
    </>
  );
}
