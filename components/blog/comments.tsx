"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CornerDownRight, MessageCircle, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatCommentDate,
  type PublicComment,
} from "@/lib/comments";

const fieldClasses =
  "h-10 rounded-lg border-border/80 bg-background shadow-none";

type Status = "idle" | "sending" | "sent" | "error";

type CommentNode = PublicComment & { children: CommentNode[] };

function buildTree(comments: PublicComment[]): CommentNode[] {
  const nodes = new Map<string, CommentNode>();
  comments.forEach((comment) => {
    nodes.set(comment.id, { ...comment, children: [] });
  });

  const roots: CommentNode[] = [];

  comments.forEach((comment) => {
    const node = nodes.get(comment.id);
    if (!node) return;

    const parent = comment.parentId ? nodes.get(comment.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  });

  const sortAscending = (list: CommentNode[]) => {
    list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    list.forEach((item) => sortAscending(item.children));
  };

  sortAscending(roots);
  return roots;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "?";
}

function CommentForm({
  slug,
  parentId,
  parentName,
  name,
  onNameChange,
  onPosted,
  onCancel,
  compact = false,
}: {
  slug: string;
  parentId?: string;
  parentName?: string;
  name: string;
  onNameChange: (value: string) => void;
  onPosted?: () => void;
  onCancel?: () => void;
  compact?: boolean;
}) {
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const fieldId = `comment-name-${parentId ?? "root"}`;
  const bodyId = `comment-body-${parentId ?? "root"}`;
  const honeyId = `comment-website-${parentId ?? "root"}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const website = String(
      new FormData(event.currentTarget).get("website") ?? "",
    );

    setStatus("sending");
    setErrorMessage("");

    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          name,
          body,
          parentId: parentId ?? null,
          website,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        setStatus("error");
        setErrorMessage(
          data?.message ?? "No se pudo enviar el comentario. Inténtalo de nuevo.",
        );
        return;
      }

      setBody("");
      setStatus("sent");
      onPosted?.();
      // En una respuesta, cerramos el formulario: la respuesta nueva ya
      // aparece anidada debajo del comentario.
      if (compact) onCancel?.();
    } catch {
      setStatus("error");
      setErrorMessage("Sin conexión. Revisa tu red e inténtalo otra vez.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={
        compact
          ? "mt-2 rounded-xl border border-border/70 bg-muted/20 p-4"
          : "mt-8 space-y-4 rounded-2xl border border-border/70 bg-muted/20 p-5"
      }
    >
      <p className="text-sm font-medium">
        {parentName ? `Responder a ${parentName}` : "Deja tu comentario"}
      </p>

      <div className={compact ? "mt-3 space-y-3" : "space-y-4"}>
        <div className="space-y-1.5">
          <label htmlFor={fieldId} className="text-xs text-muted-foreground">
            Nombre
          </label>
          <Input
            id={fieldId}
            name="name"
            required
            minLength={2}
            maxLength={60}
            autoComplete="name"
            placeholder="Cómo te llamas"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            className={fieldClasses}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor={bodyId} className="text-xs text-muted-foreground">
            {parentName ? "Tu respuesta" : "Comentario"}
          </label>
          <textarea
            id={bodyId}
            name="body"
            required
            minLength={2}
            maxLength={2000}
            rows={compact ? 3 : 4}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder={
              parentName
                ? `Escribe tu respuesta para ${parentName}…`
                : "Escribe lo que piensas…"
            }
            className="w-full resize-y rounded-lg border border-border/80 bg-background px-3 py-2.5 text-sm leading-relaxed shadow-none transition-colors outline-none placeholder:text-muted-foreground/70 focus-visible:border-brand/50 focus-visible:ring-2 focus-visible:ring-brand/20"
          />
        </div>

        {/* Honeypot anti-spam */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={honeyId}>No rellenar</label>
          <input
            id={honeyId}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="sm" disabled={status === "sending"}>
            <Send className="size-3.5" aria-hidden="true" />
            {status === "sending"
              ? "Enviando…"
              : parentName
                ? "Enviar respuesta"
                : "Enviar comentario"}
          </Button>
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Cancelar
            </button>
          ) : null}
        </div>

        <p className="min-h-4 text-xs" role="status" aria-live="polite">
          {status === "sent" ? (
            <span className="text-brand">
              {parentName
                ? "Gracias. Tu respuesta ya está publicada."
                : "Gracias. Tu comentario ya está publicado."}
            </span>
          ) : status === "error" ? (
            <span className="text-destructive">{errorMessage}</span>
          ) : null}
        </p>
      </div>
    </form>
  );
}

function CommentThread({
  node,
  slug,
  name,
  onNameChange,
  onPosted,
  replyingTo,
  setReplyingTo,
}: {
  node: CommentNode;
  slug: string;
  name: string;
  onNameChange: (value: string) => void;
  onPosted: () => void;
  replyingTo: string | null;
  setReplyingTo: (id: string | null) => void;
}) {
  const isReplying = replyingTo === node.id;

  return (
    <li className="py-4 first:pt-0">
      <div className="flex gap-3.5">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-brand/20 bg-brand/10 text-[0.68rem] font-medium text-brand"
          aria-hidden="true"
        >
          {initials(node.authorName)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <p className="text-sm font-medium">{node.authorName}</p>
            <time
              dateTime={node.createdAt}
              className="text-[0.68rem] text-muted-foreground"
            >
              {formatCommentDate(node.createdAt)}
            </time>
          </div>
          <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
            {node.body}
          </p>
          <button
            type="button"
            onClick={() => setReplyingTo(isReplying ? null : node.id)}
            aria-expanded={isReplying}
            className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-brand"
          >
            <CornerDownRight className="size-3" aria-hidden="true" />
            {isReplying ? "Cancelar respuesta" : "Responder"}
          </button>

          {isReplying ? (
            <CommentForm
              slug={slug}
              parentId={node.id}
              parentName={node.authorName}
              name={name}
              onNameChange={onNameChange}
              onPosted={onPosted}
              onCancel={() => setReplyingTo(null)}
              compact
            />
          ) : null}
        </div>
      </div>

      {node.children.length > 0 ? (
        <ul className="mt-3 ml-5 border-l border-border/70 pl-4 sm:ml-10 sm:pl-6">
          {node.children.map((child) => (
            <CommentThread
              key={child.id}
              node={child}
              slug={slug}
              name={name}
              onNameChange={onNameChange}
              onPosted={onPosted}
              replyingTo={replyingTo}
              setReplyingTo={setReplyingTo}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function Comments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<PublicComment[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [name, setName] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    fetch(`/api/comments?slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: { comments?: PublicComment[] }) => {
        if (active) setComments(data.comments ?? []);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });

    return () => {
      active = false;
    };
  }, [slug, refreshKey]);

  const refresh = () => setRefreshKey((value) => value + 1);

  const tree = useMemo(
    () => (comments ? buildTree(comments) : []),
    [comments],
  );

  return (
    <section
      id="comentarios"
      aria-labelledby="comentarios-title"
      className="border-t border-border/70 pt-8"
    >
      <div className="flex items-baseline gap-2.5">
        <MessageCircle
          className="size-4 translate-y-0.5 text-brand"
          aria-hidden="true"
        />
        <h2
          id="comentarios-title"
          className="font-serif text-2xl font-medium tracking-[-0.02em]"
        >
          Comentarios
        </h2>
        {comments && comments.length > 0 ? (
          <span className="text-xs text-muted-foreground">
            {comments.length}
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        ¿Te gustó, te hizo pensar o no estás de acuerdo? Cuéntamelo, y si
        quieres responde a quien ya comentó. Tu comentario se publica al
        instante.
      </p>

      <div className="mt-6">
        {loadError ? (
          <p className="text-sm text-muted-foreground">
            No se pudieron cargar los comentarios.
          </p>
        ) : comments === null ? (
          <p className="text-sm text-muted-foreground">
            Cargando comentarios…
          </p>
        ) : tree.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Todavía no hay comentarios. Sé el primero.
          </p>
        ) : (
          <ul className="divide-y divide-border/70">
            {tree.map((node) => (
              <CommentThread
                key={node.id}
                node={node}
                slug={slug}
                name={name}
                onNameChange={setName}
                onPosted={refresh}
                replyingTo={replyingTo}
                setReplyingTo={setReplyingTo}
              />
            ))}
          </ul>
        )}
      </div>

      <CommentForm
        slug={slug}
        name={name}
        onNameChange={setName}
        onPosted={refresh}
      />
    </section>
  );
}
