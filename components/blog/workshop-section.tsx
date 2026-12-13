import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, PencilRuler } from "lucide-react";

import { SectionHeader } from "@/components/blog/section-header";
import type { WorkshopPost } from "@/lib/workshop";
import { formatDate } from "@/lib/utils";

function WorkshopCard({ post }: { post: WorkshopPost }) {
  const content = (
    <>
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <Image
          src={post.cover}
          alt={post.coverAlt || post.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 text-[0.6rem] font-medium text-brand backdrop-blur">
          <PencilRuler className="size-3" aria-hidden="true" />
          En progreso
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-xl leading-snug font-medium tracking-[-0.02em]">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {post.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-[0.68rem] text-muted-foreground">
          <span>
            {post.updatedAt ? `Actualizado el ${formatDate(post.updatedAt)}` : ""}
          </span>
          {post.href ? (
            <span className="inline-flex items-center gap-1 font-medium text-brand">
              Leer
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </span>
          ) : (
            <span className="font-medium">Pronto</span>
          )}
        </div>
      </div>
    </>
  );

  const className =
    "group flex flex-col overflow-hidden rounded-xl border border-border/70 bg-card transition-colors hover:border-brand/40";

  if (!post.href) {
    return <article className={className}>{content}</article>;
  }

  return (
    <Link href={post.href} className={className}>
      {content}
    </Link>
  );
}

export function WorkshopSection({ posts }: { posts: WorkshopPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section className="container-page py-16 sm:py-20">
      <SectionHeader
        eyebrow="Ahora mismo"
        title="En el taller"
        description="Estas son las notas en las que estoy trabajando ahora mismo. Todavía no están terminadas."
      />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <WorkshopCard key={`${post.title}-${post.updatedAt}`} post={post} />
        ))}
      </div>
    </section>
  );
}
