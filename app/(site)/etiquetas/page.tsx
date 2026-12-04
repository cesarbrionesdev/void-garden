import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { getTags } from "@/lib/posts";
import { breadcrumbJsonLd, createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Etiquetas",
  description:
    "Todas las etiquetas de Void Garden: una forma rápida de encontrar notas relacionadas por tema.",
  path: "/etiquetas",
});

export default function TagsPage() {
  const tags = getTags();

  return (
    <>
      <section className="border-b border-border/70">
        <div className="container-page py-12 sm:py-16 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">Índice</p>
              <h1 className="display-title mt-3 text-[2.8rem] leading-none sm:text-6xl">
                Etiquetas
              </h1>
            </div>
            <p className="max-w-md leading-relaxed text-muted-foreground lg:col-span-5">
              Las etiquetas conectan ideas que aparecen en distintas notas.
              Si buscas un tema concreto, este es un buen punto de partida.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="flex flex-wrap gap-2.5">
          {tags.map((tag) => (
            <Link
              key={tag.slug}
              href={`/etiquetas/${tag.slug}`}
              className="group inline-flex items-baseline gap-2 rounded-full border border-border/80 bg-background px-4 py-2.5 text-sm transition-colors hover:border-brand/40 hover:bg-muted/30"
            >
              <span className="text-muted-foreground transition-colors group-hover:text-brand">
                #
              </span>
              <span className="font-medium transition-colors group-hover:text-brand">
                {tag.name}
              </span>
              <span className="text-[0.68rem] text-muted-foreground">
                {tag.count}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inicio", path: "/" },
          { name: "Etiquetas", path: "/etiquetas" },
        ])}
      />
    </>
  );
}
