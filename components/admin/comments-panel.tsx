"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Loader2, MessageSquare, Trash2, X } from "lucide-react";

import type { AdminComment } from "@/lib/comments";
import { formatCommentDate } from "@/lib/comments";
import { cn } from "@/lib/utils";

type Filter = "pending" | "approved" | "rejected" | "all";

const filters: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "Todos" },
  { value: "approved", label: "Aprobados" },
  { value: "pending", label: "Pendientes" },
  { value: "rejected", label: "Rechazados" },
];

const statusStyles: Record<AdminComment["status"], string> = {
  pending: "border-amber-500/25 bg-amber-500/10 text-amber-300",
  approved: "border-brand/25 bg-brand/10 text-brand",
  rejected: "border-border/80 bg-muted/50 text-muted-foreground",
};

const statusLabels: Record<AdminComment["status"], string> = {
  pending: "Pendiente",
  approved: "Aprobado",
  rejected: "Rechazado",
};

export function CommentsPanel({
  comments,
  onApprove,
  onReject,
  onDelete,
}: {
  comments: AdminComment[];
  onApprove: (id: string) => Promise<string | null>;
  onReject: (id: string) => Promise<string | null>;
  onDelete: (id: string) => Promise<string | null>;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [busy, setBusy] = useState<{
    id: string;
    action: "approve" | "reject" | "delete";
  } | null>(null);

  const counts = useMemo(() => {
    const base = { pending: 0, approved: 0, rejected: 0, all: comments.length };
    for (const comment of comments) base[comment.status] += 1;
    return base;
  }, [comments]);

  const visible = useMemo(
    () =>
      filter === "all"
        ? comments
        : comments.filter((comment) => comment.status === filter),
    [comments, filter],
  );

  async function run(
    id: string,
    kind: "approve" | "reject" | "delete",
    action: (id: string) => Promise<string | null>,
  ) {
    if (busy) return;
    setBusy({ id, action: kind });
    try {
      await action(id);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap gap-1">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors",
              filter === item.value
                ? "border-brand/40 bg-brand/10 text-brand"
                : "border-border/70 text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
            <span className="font-mono text-[0.62rem] opacity-70">
              {counts[item.value]}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5">
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/80 bg-card/30 px-6 py-16 text-center">
            <MessageSquare
              className="mx-auto size-6 text-muted-foreground"
              aria-hidden="true"
            />
            <p className="mt-4 font-serif text-2xl font-medium">
              {filter === "all"
                ? "Todavía no hay comentarios"
                : "No hay comentarios aquí"}
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              Cuando alguien comente en una nota, aparecerá aquí al instante.
              Puedes eliminarlo o cambiar su estado.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {visible.map((comment) => {
              const isBusy = busy?.id === comment.id;
              const activeAction = isBusy ? busy.action : null;
              const anyBusy = Boolean(busy);
              return (
                <li
                  key={comment.id}
                  aria-busy={isBusy}
                  className={cn(
                    "rounded-xl border border-border/70 bg-card/40 p-4 transition-colors",
                    isBusy && "border-brand/30 bg-brand/5",
                  )}
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-medium text-foreground">
                      {comment.authorName}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[0.6rem] font-medium",
                        statusStyles[comment.status],
                      )}
                    >
                      {statusLabels[comment.status]}
                    </span>
                    {comment.parentId ? (
                      <span className="rounded-full border border-border/70 px-2 py-0.5 text-[0.6rem] text-muted-foreground">
                        Respuesta
                      </span>
                    ) : null}
                    <span className="text-muted-foreground">
                      {formatCommentDate(comment.createdAt)}
                    </span>
                    <Link
                      href={`/blog/${comment.postSlug}`}
                      target="_blank"
                      className="ml-auto font-mono text-[0.62rem] text-muted-foreground underline-offset-4 hover:text-brand hover:underline"
                    >
                      /blog/{comment.postSlug}
                    </Link>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                    {comment.body}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2" aria-busy={isBusy}>
                    {comment.status !== "approved" ? (
                      <button
                        type="button"
                        disabled={anyBusy}
                        onClick={() =>
                          run(comment.id, "approve", onApprove)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-brand/30 bg-brand/10 px-2.5 py-1.5 text-xs font-medium text-brand transition-colors hover:bg-brand/20 disabled:opacity-50"
                      >
                        {activeAction === "approve" ? (
                          <Loader2
                            className="size-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <Check className="size-3.5" aria-hidden="true" />
                        )}
                        {activeAction === "approve" ? "Aprobando…" : "Aprobar"}
                      </button>
                    ) : null}
                    {comment.status !== "rejected" ? (
                      <button
                        type="button"
                        disabled={anyBusy}
                        onClick={() =>
                          run(comment.id, "reject", onReject)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
                      >
                        {activeAction === "reject" ? (
                          <Loader2
                            className="size-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <X className="size-3.5" aria-hidden="true" />
                        )}
                        {activeAction === "reject" ? "Rechazando…" : "Rechazar"}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={anyBusy}
                      onClick={() => {
                        if (window.confirm("¿Eliminar este comentario para siempre?")) {
                          void run(comment.id, "delete", onDelete);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 px-2.5 py-1.5 text-xs text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                    >
                      {activeAction === "delete" ? (
                        <Loader2
                          className="size-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      )}
                      {activeAction === "delete" ? "Eliminando…" : "Eliminar"}
                    </button>
                    {isBusy ? (
                      <span className="sr-only" role="status">
                        Actualizando el comentario…
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
