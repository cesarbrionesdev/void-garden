import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import type { WorkshopPost } from "@/lib/workshop";

function WorkshopItem({ post }: { post: WorkshopPost }) {
  const body = (
    <>
      <span className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-border/70">
        <Image
          src={post.cover}
          alt={post.coverAlt || post.title}
          fill
          sizes="40px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-foreground transition-colors group-hover:text-brand">
          {post.title}
        </span>
        <span className="mt-0.5 block truncate text-xs leading-relaxed text-muted-foreground">
          {post.description}
        </span>
      </span>
      <span
        className={
          post.href
            ? "inline-flex shrink-0 items-center gap-1 rounded-full border border-brand/25 bg-brand/10 px-2 py-0.5 text-[0.6rem] font-medium text-brand"
            : "inline-flex shrink-0 items-center rounded-full border border-border/70 px-2 py-0.5 text-[0.6rem] font-medium text-muted-foreground"
        }
      >
        {post.href ? (
          <>
            <span className="hidden sm:inline">Leer</span>
            <ArrowUpRight className="size-3" aria-hidden="true" />
          </>
        ) : (
          "Pronto"
        )}
      </span>
    </>
  );

  const base = "flex min-w-0 items-center gap-3";

  if (!post.href) {
    return <span className={base}>{body}</span>;
  }

  return (
    <Link
      href={post.href}
      className={`${base} group -mx-2 rounded-lg px-2 py-1 transition-colors hover:bg-background/70`}
    >
      {body}
    </Link>
  );
}

export function WorkshopSection({ posts }: { posts: WorkshopPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section
      aria-label="En el taller"
      className="border-b border-border/70 bg-[color-mix(in_oklch,var(--brand)_5%,var(--background))]"
    >
      <div className="container-page flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-6">
        <p className="flex shrink-0 items-center gap-2 text-[0.62rem] font-semibold tracking-[0.16em] text-brand uppercase">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-brand" />
          </span>
          En el taller
        </p>
        <ul className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-6">
          {posts.map((post) => (
            <li
              key={`${post.title}-${post.updatedAt}`}
              className="min-w-0 sm:max-w-md"
            >
              <WorkshopItem post={post} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
