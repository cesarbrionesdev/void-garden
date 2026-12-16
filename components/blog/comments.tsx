"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MessageCircle, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatCommentDate,
  type PublicComment,
} from "@/lib/comments";

const fieldClasses =
  "h-10 rounded-lg border-border/80 bg-background shadow-none";

type Status = "idle" | "sending" | "sent" | "error";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "?";
}

export function Comments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<PublicComment[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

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
  }, [slug]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    setStatus("sending");
    setErrorMessage("");

    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          name: String(formData.get("name") ?? ""),
          body: String(formData.get("body") ?? ""),
          website: String(formData.get("website") ?? ""),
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

      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
      setErrorMessage("Sin conexión. Revisa tu red e inténtalo otra vez.");
    }
  }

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
        ¿Te gustó, te hizo pensar o no estás de acuerdo? Cuéntamelo. Los
        comentarios se revisan antes de publicarse.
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
        ) : comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Todavía no hay comentarios. Sé el primero.
          </p>
        ) : (
          <ul className="divide-y divide-border/70">
            {comments.map((comment) => (
              <li key={comment.id} className="flex gap-3.5 py-4 first:pt-0">
                <span
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border border-brand/20 bg-brand/10 text-[0.68rem] font-medium text-brand"
                  aria-hidden="true"
                >
                  {initials(comment.authorName)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <p className="text-sm font-medium">{comment.authorName}</p>
                    <time
                      dateTime={comment.createdAt}
                      className="text-[0.68rem] text-muted-foreground"
                    >
                      {formatCommentDate(comment.createdAt)}
                    </time>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                    {comment.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-4 rounded-2xl border border-border/70 bg-muted/20 p-5"
      >
        <h3 className="text-sm font-medium">Deja tu comentario</h3>

        <div className="space-y-2">
          <label htmlFor="comment-name" className="text-xs text-muted-foreground">
            Nombre
          </label>
          <Input
            id="comment-name"
            name="name"
            required
            minLength={2}
            maxLength={60}
            autoComplete="name"
            placeholder="Cómo te llamas"
            className={fieldClasses}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="comment-body" className="text-xs text-muted-foreground">
            Comentario
          </label>
          <textarea
            id="comment-body"
            name="body"
            required
            minLength={2}
            maxLength={2000}
            rows={4}
            placeholder="Escribe lo que piensas…"
            className="w-full resize-y rounded-lg border border-border/80 bg-background px-3 py-2.5 text-sm leading-relaxed shadow-none transition-colors outline-none placeholder:text-muted-foreground/70 focus-visible:border-brand/50 focus-visible:ring-2 focus-visible:ring-brand/20"
          />
        </div>

        {/* Honeypot anti-spam */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="comment-website">No rellenar</label>
          <input
            id="comment-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" size="sm" disabled={status === "sending"}>
            <Send className="size-3.5" aria-hidden="true" />
            {status === "sending" ? "Enviando…" : "Enviar comentario"}
          </Button>
          <p
            className="min-h-5 text-xs"
            role="status"
            aria-live="polite"
          >
            {status === "sent" ? (
              <span className="text-brand">
                Gracias. Tu comentario quedó en espera de aprobación y aparecerá
                aquí pronto.
              </span>
            ) : status === "error" ? (
              <span className="text-destructive">{errorMessage}</span>
            ) : null}
          </p>
        </div>
      </form>
    </section>
  );
}
