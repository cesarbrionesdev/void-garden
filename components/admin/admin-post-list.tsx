import Link from "next/link";
import {
  Download,
  ExternalLink,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Send,
  Trash2,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { AdminPost, AdminPostBusyAction } from "./types";
import {
  downloadMdx,
  postTiming,
  statusLabels,
  statusStyles,
} from "./utils";
import { cn } from "@/lib/utils";

export function AdminPostList({
  posts,
  busy = null,
  onEdit,
  onPublish,
  onUnpublish,
  onDelete,
}: {
  posts: AdminPost[];
  busy?: { id: string; action: AdminPostBusyAction } | null;
  onEdit: (post: AdminPost) => void;
  onPublish: (post: AdminPost) => void;
  onUnpublish: (post: AdminPost) => void;
  onDelete: (post: AdminPost) => void;
}) {
  const anyBusy = Boolean(busy);

  return (
    <TooltipProvider delayDuration={250}>
      <div className="min-w-0 overflow-hidden rounded-2xl border border-border/70 bg-card/60">
        {posts.map((post, index) => {
        const isBusy = busy?.id === post.id;
        const activeAction = isBusy ? busy.action : null;
        const rowDisabled = anyBusy;

        return (
        <article
          key={post.id}
          aria-busy={isBusy}
          className={cn(
            "group min-w-0 p-4 transition-colors hover:bg-muted/20 sm:p-5",
            index > 0 && "border-t border-border/70",
            isBusy && "bg-brand/5",
          )}
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 gap-4">
              <div
                className="relative hidden h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted bg-cover bg-center sm:block"
                style={
                  post.cover
                    ? { backgroundImage: `url("${post.cover}")` }
                    : undefined
                }
                aria-hidden="true"
              >
                {!post.cover ? (
                  <ImageIcon className="absolute inset-0 m-auto size-5 text-muted-foreground" />
                ) : null}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2 py-0.5 text-[0.62rem] font-medium",
                      statusStyles[post.status],
                    )}
                  >
                    {statusLabels[post.status]}
                  </span>
                  <span className="text-[0.62rem] text-muted-foreground">
                    {post.category}
                  </span>
                  {post.featured ? (
                    <span className="text-[0.62rem] text-brand">Destacada</span>
                  ) : null}
                </div>

                <h3 className="mt-1.5 line-clamp-2 font-serif text-xl font-medium tracking-[-0.02em]">
                  {post.title || "Sin título"}
                </h3>
                <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                  {post.description || "Sin descripción"}
                </p>
                <p className="mt-2 break-words text-[0.68rem] text-muted-foreground">
                  {postTiming(post)} · /blog/{post.slug || "sin-slug"}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 self-end lg:self-auto">
              {post.status === "published" && post.slug ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Ver el artículo ${post.title}`}
                      className={buttonVariants({
                        variant: "ghost",
                        size: "icon-sm",
                      })}
                    >
                      <ExternalLink
                        className="size-3.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="top">Ver artículo</TooltipContent>
                </Tooltip>
              ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span
                      tabIndex={0}
                      aria-label={`No se puede ver «${post.title}»: publícala primero`}
                      className="inline-flex rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled
                        aria-hidden="true"
                      >
                        <ExternalLink
                          className="size-3.5"
                          aria-hidden="true"
                        />
                      </Button>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    Publica la nota para verla en el sitio
                  </TooltipContent>
                </Tooltip>
              )}

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onEdit(post)}
                    disabled={rowDisabled}
                    aria-label={`Editar ${post.title}`}
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Editar</TooltipContent>
              </Tooltip>

              {post.status === "published" ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onUnpublish(post)}
                      disabled={rowDisabled}
                      aria-label={
                        activeAction === "unpublish"
                          ? `Despublicando ${post.title}`
                          : `Despublicar ${post.title}`
                      }
                    >
                      {activeAction === "unpublish" ? (
                        <Loader2
                          className="size-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <EyeOff className="size-3.5" aria-hidden="true" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    {activeAction === "unpublish"
                      ? "Despublicando…"
                      : "Despublicar"}
                  </TooltipContent>
                </Tooltip>
              ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onPublish(post)}
                      disabled={rowDisabled}
                      aria-label={
                        activeAction === "publish"
                          ? `Publicando ${post.title}`
                          : `Publicar ${post.title}`
                      }
                    >
                      {activeAction === "publish" ? (
                        <Loader2
                          className="size-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Send className="size-3.5" aria-hidden="true" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    {activeAction === "publish"
                      ? "Publicando…"
                      : "Publicar ahora"}
                  </TooltipContent>
                </Tooltip>
              )}

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => downloadMdx(post)}
                    disabled={rowDisabled}
                    aria-label={`Exportar ${post.title} como MDX`}
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Exportar MDX</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onDelete(post)}
                    disabled={rowDisabled}
                    aria-label={
                      activeAction === "delete"
                        ? `Eliminando ${post.title}`
                        : `Eliminar ${post.title}`
                    }
                    className="text-muted-foreground hover:text-destructive"
                  >
                    {activeAction === "delete" ? (
                      <Loader2
                        className="size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">
                  {activeAction === "delete" ? "Eliminando…" : "Eliminar"}
                </TooltipContent>
              </Tooltip>
              {isBusy ? (
                <span className="sr-only" role="status">
                  {activeAction === "publish"
                    ? "Publicando…"
                    : activeAction === "unpublish"
                      ? "Despublicando…"
                      : "Eliminando…"}
                </span>
              ) : null}
            </div>
          </div>
        </article>
        );
        })}
      </div>
    </TooltipProvider>
  );
}

export function EmptyPosts({
  onCreate,
  filtered = false,
  onImport,
  importing = false,
}: {
  onCreate: () => void;
  filtered?: boolean;
  onImport?: () => void;
  importing?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border/80 bg-card/30 px-6 py-16 text-center">
      <p className="font-serif text-2xl font-medium">
        {filtered ? "No hay notas con ese filtro" : "Todavía no hay notas"}
      </p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {filtered
          ? "Prueba con otra búsqueda o cambia el estado."
          : "Crea la primera entrada del panel. Se guardará en Supabase y se sincronizará al reconstruir el sitio."}
      </p>
      {!filtered ? (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button type="button" onClick={onCreate}>
            Crear la primera nota
          </Button>
          {onImport ? (
            <Button
              type="button"
              variant="outline"
              onClick={onImport}
              disabled={importing}
            >
              {importing ? (
                <>
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Importando…
                </>
              ) : (
                "Importar notas MDX"
              )}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
