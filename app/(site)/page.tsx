import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { FeaturedPost, PostCard, PostCardHorizontal } from "@/components/blog/post-card";
import { SectionHeader } from "@/components/blog/section-header";
import { WorkshopSection } from "@/components/blog/workshop-section";
import { JsonLd } from "@/components/json-ld";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { VoxelViewer } from "@/components/profile/voxel-viewer";
import { Button } from "@/components/ui/button";
import {
  getAllPosts,
  getCategories,
  getFeaturedPosts,
} from "@/lib/posts";
import { createPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { absoluteUrl, formatDate } from "@/lib/utils";
import { getWorkshopPosts } from "@/lib/workshop";

const description =
  "Un cuaderno personal sobre libros, cine, videojuegos, fotografía, música y las historias que se quedan.";

export const metadata = {
  ...createPageMetadata({
    title: siteConfig.title,
    description,
    path: "/",
  }),
  title: { absolute: siteConfig.title },
};

export default function HomePage() {
  const posts = getAllPosts();
  const categories = getCategories();
  const featured = getFeaturedPosts(3);
  const workshop = getWorkshopPosts();
  const hero = featured[0];
  const secondary = featured.slice(1);
  const heroSlugs = new Set(featured.map((post) => post.slug));
  const recent = posts.filter((post) => !heroSlugs.has(post.slug)).slice(0, 6);
  const latestDate = posts[0]?.updatedAt ?? posts[0]?.date;

  if (!hero) {
    return (
      <section className="container-page flex min-h-[60vh] flex-col items-start justify-center py-20">
        <p className="eyebrow">Void Garden</p>
        <h1 className="display-title mt-4 max-w-2xl text-5xl sm:text-6xl">
          Todavía no hay notas publicadas.
        </h1>
        <p className="mt-5 max-w-xl text-muted-foreground">
          Crea un archivo <code className="rounded bg-muted px-1.5 py-0.5">.mdx</code>{" "}
          dentro de <code className="rounded bg-muted px-1.5 py-0.5">content/posts</code>{" "}
          y el build generará la primera página del blog.
        </p>
        <Button asChild className="mt-8">
          <Link href="/blog">Ir al archivo</Link>
        </Button>
      </section>
    );
  }

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Notas de Void Garden",
    itemListElement: posts.slice(0, 6).map((post, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: post.title,
      url: absoluteUrl(`/blog/${post.slug}`),
    })),
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-border/70">
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklch,var(--brand)_7%,transparent),transparent_58%)]"
          aria-hidden="true"
        />
        <div className="container-page pt-10 pb-14 sm:pt-14 lg:pt-16 lg:pb-20">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
            <p className="eyebrow">Historias · Imágenes · Mundos</p>
            {latestDate ? (
              <p className="text-xs text-muted-foreground">
                Actualizado el {formatDate(latestDate)}
              </p>
            ) : null}
          </div>
          <FeaturedPost post={hero} />
        </div>
      </section>

      <section id="sobre-mi" className="container-page py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-4">
            <ProfileAvatar className="max-w-sm" />
          </div>
          <div className="lg:col-span-8">
            <p className="eyebrow">Sobre mí</p>
            <h2 className="display-title mt-3 text-3xl sm:text-4xl">
              ¡Hola! Soy {siteConfig.profile.name}.
            </h2>
            <p className="mt-2 font-serif text-xl text-brand sm:text-2xl">
              {siteConfig.profile.role}
            </p>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {siteConfig.profile.bio}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link
                href="#glitch"
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground"
              >
                Conoce a Glitch
                <ArrowRight
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/blog"
                className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Leer el cuaderno
                <ArrowRight
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>

        <div
          id="glitch"
          className="mt-16 grid gap-10 border-t border-border/70 pt-14 lg:grid-cols-12 lg:items-center lg:gap-16"
        >
          <div className="lg:col-span-6">
            <VoxelViewer
              src="/voxel/catxd.glb"
              alt="Glitch, el gato voxel que acompaña el cuaderno"
            />
          </div>
          <div className="lg:col-span-6">
            <p className="eyebrow">El habitante del jardín</p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
              Este es Glitch.
            </h2>
            <p className="mt-5 leading-relaxed text-muted-foreground">
              Glitch es el gato voxel que me acompaña en este cuaderno. Va a ir
              apareciendo a lo largo de las historias: a veces mirando desde una
              esquina, a veces como excusa para hablar de algo.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Arrástralo con el ratón o el dedo para verlo desde otro ángulo.
              También puedes usar las flechas del teclado o los botones de
              rotación, o hablar con él en el chat de la esquina.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-[0.68rem] text-muted-foreground">
              <span className="rounded-full border border-border/70 px-3 py-1">
                Arrastrar
              </span>
              <span className="rounded-full border border-border/70 px-3 py-1">
                Flechas ← →
              </span>
              <span className="rounded-full border border-border/70 px-3 py-1">
                Zoom con la rueda
              </span>
            </div>
          </div>
        </div>
      </section>

      {secondary.length > 0 ? (
        <section className="container-page py-16 sm:py-20">
          <SectionHeader
            eyebrow="Selección"
            title="Historias destacadas"
            description="Las notas que mejor representan el tono del jardín."
            href="/blog"
            linkLabel="Ver el cuaderno"
          />
          <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-x-14">
            {secondary.map((post) => (
              <PostCardHorizontal key={post.slug} post={post} />
            ))}
          </div>
        </section>
      ) : null}

      {recent.length > 0 ? (
        <section className="container-page py-16 sm:py-20">
          <SectionHeader
            eyebrow="Recién publicado"
            title="Últimas notas"
            description="Libros, cine, juegos, fotografía y las historias que se quedan."
            href="/blog"
          />
          <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      ) : null}

      <WorkshopSection posts={workshop} />

      {categories.length > 1 ? (
        <section className="border-y border-border/70 bg-muted/30">
          <div className="container-page py-16 sm:py-20">
            <SectionHeader
              eyebrow="Explora por tema"
              title="Temas"
              description="Un mapa de obsesiones: series, libros, cine, videojuegos, fotografía, música y notas sueltas."
              href="/categorias"
              linkLabel="Todos los temas"
            />
            <div className="mt-6 grid border-t border-border/70 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, index) => (
                <Link
                  key={category.slug}
                  href={`/categorias/${category.slug}`}
                  className="group flex items-center justify-between gap-4 border-b border-border/70 py-5 transition-colors hover:bg-background/60 sm:px-2"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-[0.68rem] text-muted-foreground/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-2xl font-medium tracking-[-0.02em] transition-colors group-hover:text-brand">
                      {category.name}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    {category.count} {category.count === 1 ? "nota" : "notas"}
                    <ArrowUpRight
                      className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <JsonLd data={itemListJsonLd} />
    </>
  );
}
