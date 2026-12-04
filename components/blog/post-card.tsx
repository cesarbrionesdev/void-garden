import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { AuthorAvatar } from "@/components/profile/author-avatar";
import type { PostMeta } from "@/lib/types";
import { cn, formatDate, readingTimeLabel } from "@/lib/utils";

function PostMetaLine({ post, className }: { post: PostMeta; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground",
        className,
      )}
    >
      <time dateTime={post.date}>{formatDate(post.date)}</time>
      <span aria-hidden="true" className="text-border">
        /
      </span>
      <span>{readingTimeLabel(post.readingTime)}</span>
    </div>
  );
}

export function PostCard({
  post,
  priority = false,
  className,
}: {
  post: PostMeta;
  priority?: boolean;
  className?: string;
}) {
  return (
    <article className={cn("group", className)}>
      <Link
        href={`/blog/${post.slug}`}
        className="block rounded-xl focus-visible:outline-offset-4"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border/60 bg-muted">
          <Image
            src={post.cover}
            alt={post.coverAlt}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] motion-reduce:transform-none"
          />
        </div>

        <div className="pt-5">
          <div className="flex items-center gap-2.5">
            <span className="text-[0.68rem] font-semibold tracking-[0.18em] text-brand uppercase">
              {post.category.name}
            </span>
            <span className="h-px w-4 bg-border" aria-hidden="true" />
            <span className="text-xs text-muted-foreground">
              {post.readingTime} min
            </span>
          </div>

          <h3 className="mt-2.5 font-serif text-[1.45rem] leading-[1.15] font-medium tracking-[-0.025em] text-balance transition-colors group-hover:text-brand">
            {post.title}
          </h3>

          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {post.description}
          </p>

          <PostMetaLine post={post} className="mt-4" />
        </div>
      </Link>
    </article>
  );
}

export function PostCardHorizontal({
  post,
  className,
}: {
  post: PostMeta;
  className?: string;
}) {
  return (
    <article className={cn("group", className)}>
      <Link
        href={`/blog/${post.slug}`}
        className="grid gap-5 rounded-xl focus-visible:outline-offset-4 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] sm:items-center sm:gap-7"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border/60 bg-muted">
          <Image
            src={post.cover}
            alt={post.coverAlt}
            fill
            sizes="(max-width: 640px) 100vw, 45vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] motion-reduce:transform-none"
          />
        </div>

        <div>
          <span className="text-[0.68rem] font-semibold tracking-[0.18em] text-brand uppercase">
            {post.category.name}
          </span>
          <h3 className="mt-2.5 font-serif text-2xl leading-[1.15] font-medium tracking-[-0.025em] text-balance transition-colors group-hover:text-brand">
            {post.title}
          </h3>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {post.description}
          </p>
          <PostMetaLine post={post} className="mt-4" />
        </div>
      </Link>
    </article>
  );
}

export function PostCardCompact({ post }: { post: PostMeta }) {
  return (
    <article className="group">
      <Link
        href={`/blog/${post.slug}`}
        className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 rounded-lg focus-visible:outline-offset-4 sm:grid-cols-[8rem_minmax(0,1fr)]"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border/60 bg-muted">
          <Image
            src={post.cover}
            alt={post.coverAlt}
            fill
            sizes="(max-width: 640px) 104px, 128px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
          />
        </div>
        <div className="min-w-0 self-center">
          <span className="text-[0.64rem] font-semibold tracking-[0.16em] text-brand uppercase">
            {post.category.name}
          </span>
          <h3 className="mt-1.5 line-clamp-2 font-serif text-lg leading-snug font-medium tracking-[-0.015em] transition-colors group-hover:text-brand">
            {post.title}
          </h3>
          <PostMetaLine post={post} className="mt-2" />
        </div>
      </Link>
    </article>
  );
}

export function FeaturedPost({ post }: { post: PostMeta }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group grid animate-in items-center gap-8 rounded-2xl duration-700 fade-in slide-in-from-bottom-2 focus-visible:outline-offset-4 lg:grid-cols-12 lg:gap-14"
    >
      <div className="lg:col-span-7">
        <div className="flex flex-wrap items-center gap-3 text-[0.68rem] font-semibold tracking-[0.18em] uppercase">
          <span className="text-brand">Nota destacada</span>
          <span className="h-px w-6 bg-border" aria-hidden="true" />
          <span className="text-muted-foreground">{post.category.name}</span>
        </div>

        <h1 className="display-title mt-5 text-[2.65rem] leading-[0.98] sm:text-6xl lg:text-[4.35rem]">
          {post.title}
        </h1>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {post.description}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <AuthorAvatar name={post.author} className="size-9 text-sm" />
          <span className="font-medium text-foreground">{post.author}</span>
          <span className="hidden text-border sm:inline" aria-hidden="true">
            /
          </span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span className="hidden text-border sm:inline" aria-hidden="true">
            /
          </span>
          <span>{readingTimeLabel(post.readingTime)}</span>
        </div>

        <span className="mt-8 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors group-hover:bg-primary/85">
          Leer nota
          <ArrowRight
            className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>

      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border/60 bg-muted lg:col-span-5">
        <Image
          src={post.cover}
          alt={post.coverAlt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 40vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
        />
        <span className="absolute right-4 bottom-4 flex size-9 items-center justify-center rounded-full bg-background/90 text-foreground backdrop-blur transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
