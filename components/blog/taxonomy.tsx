import Link from "next/link";

import type { Category, Tag } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CategoryPill({
  category,
  linked = true,
  className,
}: {
  category: Category;
  linked?: boolean;
  className?: string;
}) {
  const classes = cn(
    "inline-flex items-center gap-1.5 text-[0.68rem] font-semibold tracking-[0.18em] text-brand uppercase",
    linked && "transition-colors hover:text-brand/75",
    className,
  );

  if (!linked) {
    return <span className={classes}>{category.name}</span>;
  }

  return (
    <Link href={`/categorias/${category.slug}`} className={classes}>
      {category.name}
    </Link>
  );
}

export function TagList({
  tags,
  className,
  linked = true,
}: {
  tags: Tag[];
  className?: string;
  linked?: boolean;
}) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {tags.map((tag) => (
        <li key={tag.slug}>
          {linked ? (
            <Link
              href={`/etiquetas/${tag.slug}`}
              className="inline-flex rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-brand/40 hover:text-brand"
            >
              #{tag.name}
            </Link>
          ) : (
            <span className="inline-flex rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground">
              #{tag.name}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
