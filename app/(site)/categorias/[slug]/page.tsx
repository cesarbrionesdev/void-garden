import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { Breadcrumbs } from "@/components/blog/breadcrumbs";
import { PostCard } from "@/components/blog/post-card";
import { JsonLd } from "@/components/json-ld";
import {
  getCategories,
  getPostsByCategory,
} from "@/lib/posts";
import { breadcrumbJsonLd, createPageMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export function generateStaticParams() {
  return getCategories().map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const posts = getPostsByCategory(slug);

  if (posts.length === 0) return {};

  const category = posts[0].category;

  return createPageMetadata({
    title: `${category.name}: notas`,
    description: `Notas de Void Garden sobre ${category.name.toLowerCase()}: lecturas, imágenes y mundos que merecen quedarse.`,
    path: `/categorias/${category.slug}`,
    image: posts[0].cover,
    imageAlt: posts[0].coverAlt,
    imageWidth: 1600,
    imageHeight: 900,
  });
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const posts = getPostsByCategory(slug);

  if (posts.length === 0) notFound();

  const category = posts[0].category;
  const breadcrumbItems = [
    { name: "Inicio", path: "/" },
    { name: "Temas", path: "/categorias" },
    { name: category.name, path: `/categorias/${category.slug}` },
  ];

  return (
    <>
      <section className="border-b border-border/70">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={breadcrumbItems} />
          <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow">Tema</p>
              <h1 className="display-title mt-3 text-[2.8rem] leading-none sm:text-6xl">
                {category.name}
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-sm text-muted-foreground">
                {posts.length} {posts.length === 1 ? "nota" : "notas"} en este
                tema.
              </p>
              <Link
                href="/categorias"
                className="group mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-foreground"
              >
                <ArrowLeft
                  className="size-3.5 transition-transform group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
                Todos los temas
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <PostCard key={post.slug} post={post} priority={index < 3} />
          ))}
        </div>
      </section>

      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
    </>
  );
}
