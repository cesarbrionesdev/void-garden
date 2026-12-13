import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, PencilRuler } from "lucide-react";

import type { WorkshopPost } from "@/lib/workshop";

function WorkshopItem({ post }: { post: WorkshopPost }) {
  const content = (
    <>
      <div className="relative size-11 shrink-0 overflow-hidden rounded-md border border-border/70 bg-muted">
        <Image
          src={post.cover}
          alt={post.coverAlt || post.title}
          fill
          sizes="44px"
          className="object-cover"
        />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {post.title}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {post.description}
        </p>
      </div>
      <span className="ml-auto hidden shrink-0 items-center gap-1 text-[0.62rem] font-medium text-muted-foreground sm:inline-flex">
        {post.href ? "Leer" : "Pronto"}
        {post.href ? (
          <ArrowUpRight className="size-3" aria-hidden="true" />
        ) : null}
      </span>
    </>
  );

  if (!post.href) {
    return <span className="flex min-w-0 items-center gap-3">{content}</span>;
  }

  return (
    <Link
      href={post.href}
      className="group flex min-w-0 items-center gap-3 transition-colors hover:text-brand"
    >
      {content}
    </Link>
  );
}

export function WorkshopSection({ posts }: { posts: WorkshopPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section className="border-b border-border/70 bg-muted/20">
      <div className="container-page py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <p className="flex shrink-0 items-center gap-1.5 text-[0.62rem] font-semibold tracking-[0.18em] text-brand uppercase">
            <PencilRuler className="size-3" aria-hidden="true" />
            En el taller
          </p>
          <ul className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-3">
            {posts.map((post) => (
              <li key={`${post.title}-${post.updatedAt}`} className="min-w-0 sm:max-w-md">
                <WorkshopItem post={post} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
