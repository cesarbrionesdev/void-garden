import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import type { WorkshopPost } from "@/lib/workshop";

function WorkshopItem({ post }: { post: WorkshopPost }) {
  const body = (
    <>
      <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border/60">
        <Image
          src={post.cover}
          alt={post.coverAlt || post.title}
          fill
          sizes="56px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-[1.02rem] leading-snug font-medium tracking-[-0.01em] text-foreground transition-colors group-hover:text-brand sm:text-[1.08rem]">
          {post.title}
        </span>
        <span className="mt-1 block line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {post.description}
        </span>
        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.62rem]">
          <span className="inline-flex items-center gap-1.5 font-medium text-brand">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-1.5 rounded-full bg-brand" />
            </span>
            En progreso
          </span>
          {post.href ? (
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              Leer nota
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </span>
          ) : (
            <span className="text-muted-foreground">
              Te aviso cuando esté lista
            </span>
          )}
        </span>
      </span>
    </>
  );

  const base = "flex gap-3.5 sm:gap-4";

  if (!post.href) {
    return <span className={base}>{body}</span>;
  }

  return (
    <Link
      href={post.href}
      className={`${base} group -m-2 rounded-lg p-2 transition-colors hover:bg-background/70`}
    >
      {body}
    </Link>
  );
}

export function WorkshopSection({ posts }: { posts: WorkshopPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section aria-label="En el taller" className="border-b border-border/70">
      <div className="container-page py-4">
        <div className="rounded-xl border border-border/60 bg-[color-mix(in_oklch,var(--brand)_4%,var(--background))] px-4 py-4 sm:px-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
            <p className="flex shrink-0 items-center gap-2 self-start text-[0.62rem] font-semibold tracking-[0.16em] text-brand uppercase sm:pt-1">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-brand" />
              </span>
              En el taller
            </p>
            <ul className="flex min-w-0 flex-1 flex-col gap-5 sm:flex-row sm:items-start sm:gap-8 sm:divide-x sm:divide-border/60 sm:[&>li+li]:pl-8">
              {posts.map((post) => (
                <li key={`${post.title}-${post.updatedAt}`} className="min-w-0 flex-1">
                  <WorkshopItem post={post} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
