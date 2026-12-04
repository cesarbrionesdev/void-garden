import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function pageHref(page: number, basePath: string, firstPagePath: string) {
  return page === 1 ? firstPagePath : `${basePath}/pagina/${page}`;
}

function pageWindow(currentPage: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("ellipsis");
  for (let page = start; page <= end; page += 1) pages.push(page);
  if (end < totalPages - 1) pages.push("ellipsis");
  pages.push(totalPages);

  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  basePath = "/blog",
  firstPagePath = "/blog",
}: {
  currentPage: number;
  totalPages: number;
  basePath?: string;
  firstPagePath?: string;
}) {
  if (totalPages <= 1) return null;

  const pages = pageWindow(currentPage, totalPages);

  return (
    <nav
      aria-label="Paginación de notas"
      className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-6"
    >
      {currentPage > 1 ? (
        <Button asChild variant="ghost" size="sm" className="gap-1 px-2 text-muted-foreground">
          <Link
            href={pageHref(currentPage - 1, basePath, firstPagePath)}
            rel="prev"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Anterior
          </Link>
        </Button>
      ) : (
        <span className="inline-flex h-7 items-center gap-1 px-2 text-sm text-muted-foreground/45">
          <ChevronLeft className="size-4" aria-hidden="true" />
          Anterior
        </span>
      )}

      <ol className="flex items-center gap-1">
        {pages.map((page, index) =>
          page === "ellipsis" ? (
            <li
              key={`ellipsis-${index}`}
              className="px-1 text-sm text-muted-foreground"
              aria-hidden="true"
            >
              …
            </li>
          ) : (
            <li key={page}>
              <Link
                href={pageHref(page, basePath, firstPagePath)}
                aria-label={`Página ${page}`}
                aria-current={page === currentPage ? "page" : undefined}
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-md text-sm font-medium transition-colors",
                  page === currentPage
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {page}
              </Link>
            </li>
          ),
        )}
      </ol>

      {currentPage < totalPages ? (
        <Button asChild variant="ghost" size="sm" className="gap-1 px-2 text-muted-foreground">
          <Link
            href={pageHref(currentPage + 1, basePath, firstPagePath)}
            rel="next"
          >
            Siguiente
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      ) : (
        <span className="inline-flex h-7 items-center gap-1 px-2 text-sm text-muted-foreground/45">
          Siguiente
          <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
