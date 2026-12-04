"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Search, SearchX, X } from "lucide-react";

import { PostCardCompact } from "@/components/blog/post-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SearchPost, TagSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function scorePost(post: SearchPost, query: string, tokens: string[]) {
  const title = normalize(post.title);
  const description = normalize(post.description);
  const tags = normalize(post.tags.map((tag) => tag.name).join(" "));
  const category = normalize(post.category.name);
  const excerpt = normalize(post.excerpt);

  let score = 0;
  if (title.includes(query)) score += 12;
  if (title.startsWith(query)) score += 6;

  for (const token of tokens) {
    if (title.includes(token)) score += 5;
    if (description.includes(token)) score += 2;
    if (tags.includes(token)) score += 2;
    if (category.includes(token)) score += 1;
    if (excerpt.includes(token)) score += 0.5;
  }

  return score;
}

export function BlogSearch({
  posts,
  tags,
}: {
  posts: SearchPost[];
  tags: TagSummary[];
}) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const index = useMemo(
    () =>
      posts.map((post) => ({
        post,
        haystack: normalize(
          [
            post.title,
            post.description,
            post.category.name,
            post.tags.map((tag) => tag.name).join(" "),
            post.excerpt,
          ].join(" "),
        ),
      })),
    [posts],
  );

  const results = useMemo(() => {
    const normalizedQuery = normalize(deferredQuery).trim();
    if (!normalizedQuery) return posts;

    const tokens = normalizedQuery.split(/\s+/);

    return index
      .filter(({ haystack }) => tokens.every((token) => haystack.includes(token)))
      .map(({ post }) => ({
        post,
        score: scorePost(post, normalizedQuery, tokens),
      }))
      .sort(
        (a, b) =>
          b.score - a.score || b.post.date.localeCompare(a.post.date),
      )
      .map(({ post }) => post);
  }, [deferredQuery, index, posts]);

  const normalizedQuery = normalize(query).trim();
  const isSearching = normalizedQuery.length > 0;
  const quickTags = tags.slice(0, 10);

  return (
    <div>
      <form
        role="search"
        onSubmit={(event) => event.preventDefault()}
        className="relative"
      >
        <label htmlFor="blog-search" className="sr-only">
          Buscar en el cuaderno
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          id="blog-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Busca por título, tema o etiqueta…"
          autoComplete="off"
          spellCheck={false}
          className="h-13 rounded-xl border-border/80 bg-background pr-12 pl-11 text-base shadow-none placeholder:text-muted-foreground/70"
        />
        {query ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setQuery("")}
            aria-label="Limpiar búsqueda"
            className="absolute top-1/2 right-2 size-8 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        ) : null}
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Temas:</span>
        {quickTags.map((tag) => {
          const isActive = normalize(tag.name) === normalizedQuery;
          return (
            <button
              key={tag.slug}
              type="button"
              onClick={() => setQuery(tag.name)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs transition-colors",
                isActive
                  ? "border-brand/50 bg-brand/10 text-brand"
                  : "border-border text-muted-foreground hover:border-brand/40 hover:text-brand",
              )}
            >
              #{tag.name}
            </button>
          );
        })}
      </div>

      <div className="mt-10 flex items-baseline justify-between gap-4 border-b border-border/70 pb-4">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isSearching
            ? `${results.length} ${
                results.length === 1 ? "resultado" : "resultados"
              } para «${query.trim()}»`
            : `${posts.length} ${posts.length === 1 ? "nota" : "notas"}`}
        </p>
        <span className="hidden text-xs text-muted-foreground sm:inline">
          Búsqueda local, sin enviar datos
        </span>
      </div>

      {results.length > 0 ? (
        <div className="mt-8 grid gap-x-10 gap-y-9 sm:grid-cols-2">
          {results.map((post) => (
            <PostCardCompact key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-16 text-center">
          <SearchX
            className="size-7 text-muted-foreground"
            aria-hidden="true"
          />
          <p className="mt-4 font-serif text-2xl font-medium">
            No encontramos notas para «{query.trim()}»
          </p>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Prueba con una palabra más general, revisa la ortografía o explora
            alguna de las etiquetas de arriba.
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-6"
            onClick={() => setQuery("")}
          >
            Limpiar búsqueda
          </Button>
        </div>
      )}
    </div>
  );
}
