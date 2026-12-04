import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PostCard } from "@/components/blog/post-card";
import type { PostMeta } from "@/lib/types";

export function RelatedPosts({ posts }: { posts: PostMeta[] }) {
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="relacionados" className="mt-20 border-t border-border/70 pt-12 sm:mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Continúa leyendo</p>
          <h2
            id="relacionados"
            className="mt-2 font-serif text-3xl font-medium tracking-[-0.03em]"
          >
            Historias relacionadas
          </h2>
        </div>
        <Link
          href="/blog"
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Ver el cuaderno
          <ArrowRight
            className="size-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>

      <div className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </section>
  );
}
