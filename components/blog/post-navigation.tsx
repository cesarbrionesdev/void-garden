import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import type { PostMeta } from "@/lib/types";

export function PostNavigation({
  previous,
  next,
}: {
  previous: PostMeta | null;
  next: PostMeta | null;
}) {
  if (!previous && !next) return null;

  return (
    <nav
      aria-label="Navegación entre notas"
      className="mt-14 grid gap-4 border-t border-border/70 pt-8 sm:grid-cols-2"
    >
      {previous ? (
        <Link
          href={`/blog/${previous.slug}`}
          className="group rounded-xl border border-border/70 p-5 transition-colors hover:border-brand/40 hover:bg-muted/30"
          rel="prev"
        >
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Anterior
          </span>
          <p className="mt-2 line-clamp-2 font-serif text-lg leading-snug font-medium tracking-[-0.015em] transition-colors group-hover:text-brand">
            {previous.title}
          </p>
        </Link>
      ) : (
        <div className="hidden sm:block" />
      )}

      {next ? (
        <Link
          href={`/blog/${next.slug}`}
          className="group rounded-xl border border-border/70 p-5 text-left transition-colors hover:border-brand/40 hover:bg-muted/30 sm:text-right"
          rel="next"
        >
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            Siguiente
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </span>
          <p className="mt-2 line-clamp-2 font-serif text-lg leading-snug font-medium tracking-[-0.015em] transition-colors group-hover:text-brand">
            {next.title}
          </p>
        </Link>
      ) : null}
    </nav>
  );
}
