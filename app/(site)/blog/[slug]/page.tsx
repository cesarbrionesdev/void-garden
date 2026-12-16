import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Cat } from "lucide-react";

import { Breadcrumbs } from "@/components/blog/breadcrumbs";
import { Comments } from "@/components/blog/comments";
import { PostNavigation } from "@/components/blog/post-navigation";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { RelatedPosts } from "@/components/blog/related-posts";
import { ShareButtons } from "@/components/blog/share-buttons";
import { TableOfContents } from "@/components/blog/table-of-contents";
import { TagList } from "@/components/blog/taxonomy";
import { JsonLd } from "@/components/json-ld";
import { MdxContent } from "@/components/mdx/mdx-content";
import { AuthorAvatar } from "@/components/profile/author-avatar";
import {
  getAdjacentPosts,
  getAllPosts,
  getPostBySlug,
  getRelatedPosts,
} from "@/lib/posts";
import {
  breadcrumbJsonLd,
  createPostMetadata,
  postJsonLd,
} from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { absoluteUrl, formatDate, readingTimeLabel } from "@/lib/utils";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return { title: "Nota no encontrada" };
  }

  return createPostMetadata(post);
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) notFound();

  const relatedPosts = getRelatedPosts(post, 3);
  const { previous, next } = getAdjacentPosts(post.slug);
  const url = absoluteUrl(`/blog/${post.slug}`);

  const breadcrumbItems = [
    { name: "Inicio", path: "/" },
    { name: "Cuaderno", path: "/blog" },
    { name: post.category.name, path: `/categorias/${post.category.slug}` },
    { name: post.title, path: `/blog/${post.slug}` },
  ];

  return (
    <>
      <ReadingProgress />

      <article>
        <header className="container-page pt-8 sm:pt-10">
          <Breadcrumbs items={breadcrumbItems} />

          <div className="mx-auto mt-6 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
              <Link
                href={`/categorias/${post.category.slug}`}
                className="text-[0.68rem] font-semibold tracking-[0.18em] text-brand uppercase transition-colors hover:text-brand/75"
              >
                {post.category.name}
              </Link>
              <span className="text-border" aria-hidden="true">
                /
              </span>
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span className="hidden text-border sm:inline" aria-hidden="true">
                /
              </span>
              <span>{readingTimeLabel(post.readingTime)}</span>
            </div>
          </div>

          <figure className="mx-auto mt-6 max-w-5xl overflow-hidden rounded-2xl border border-border/60 bg-muted">
            <Image
              src={post.cover}
              alt={post.coverAlt}
              width={1600}
              height={900}
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="aspect-[16/9] w-full object-cover"
            />
          </figure>

          <div className="mx-auto mt-8 max-w-3xl">
            <h1 className="display-title text-[2.4rem] leading-[1.02] sm:text-5xl lg:text-[3.45rem]">
              {post.title}
            </h1>

            <p className="mt-5 text-lg leading-relaxed text-muted-foreground sm:text-xl">
              {post.description}
            </p>

            {post.updatedAt ? (
              <p className="mt-3 text-xs text-muted-foreground">
                Actualizado el {formatDate(post.updatedAt)}
              </p>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-border/70 py-4">
              <div className="flex items-center gap-3">
                <AuthorAvatar name={post.author} className="size-10 text-base" />
                <div>
                  <p className="text-sm font-medium">{post.author}</p>
                  <p className="text-xs text-muted-foreground">
                    {siteConfig.author.role}
                  </p>
                </div>
              </div>
              <ShareButtons url={url} title={post.title} />
            </div>
          </div>
        </header>

        <div className="container-page mt-12 lg:mt-16">
          <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[minmax(0,1fr)_12rem] lg:gap-14">
            <div className="min-w-0 lg:max-w-[46rem]">
              <MdxContent source={post.content} />
            </div>
            <aside className="hidden lg:block">
              <TableOfContents headings={post.headings} />
            </aside>
          </div>

          <div className="mx-auto mt-12 max-w-[46rem]">
            <div className="flex flex-wrap items-start justify-between gap-5 border-t border-border/70 pt-6">
              <TagList tags={post.tags} />
              <ShareButtons url={url} title={post.title} />
            </div>

            <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-border/70 bg-muted/30 p-6 sm:flex-row sm:items-start">
              <AuthorAvatar name={post.author} className="size-12 text-xl" />
              <div>
                <p className="font-medium">{post.author}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {siteConfig.author.bio}
                </p>
                <Link
                  href="/#sobre-mi"
                  className="group mt-3 inline-flex items-center gap-1 text-sm font-medium text-foreground"
                >
                  Sobre mí
                  <ArrowRight
                    className="size-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            <Link
              href="/#glitch"
              className="group mt-6 inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-brand"
            >
              <span className="flex size-7 items-center justify-center rounded-full border border-brand/20 bg-brand/10 text-brand">
                <Cat className="size-3.5" aria-hidden="true" />
              </span>
              Glitch también acompaña esta historia
              <ArrowRight
                className="size-3 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <PostNavigation previous={previous} next={next} />

            <div className="mt-12">
              <Comments slug={post.slug} />
            </div>
          </div>

          <div className="mx-auto max-w-5xl">
            <RelatedPosts posts={relatedPosts} />
          </div>
        </div>
      </article>

      <JsonLd
        data={[postJsonLd(post), breadcrumbJsonLd(breadcrumbItems)]}
      />
    </>
  );
}
