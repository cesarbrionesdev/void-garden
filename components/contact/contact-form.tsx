"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/lib/site";

const fieldClasses =
  "h-10 rounded-lg border-border/80 bg-background shadow-none";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "success" }
  | { kind: "error"; message: string };

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status.kind === "sending") return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      message: String(formData.get("message") ?? "").trim(),
      website: String(formData.get("website") ?? "").trim(),
    };

    setStatus({ kind: "sending" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        setStatus({
          kind: "error",
          message:
            data?.message ??
            "No se pudo enviar el mensaje. Inténtalo de nuevo.",
        });
        return;
      }

      form.reset();
      setStatus({ kind: "success" });
    } catch {
      setStatus({
        kind: "error",
        message: "Sin conexión. Revisa tu red e inténtalo otra vez.",
      });
    }
  }

  const sending = status.kind === "sending";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">
            Nombre
          </label>
          <Input
            id="name"
            name="name"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            placeholder="Cómo te llamas"
            className={fieldClasses}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Correo electrónico
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            maxLength={160}
            autoComplete="email"
            placeholder="tu@correo.com"
            className={fieldClasses}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="message" className="text-sm font-medium">
          Mensaje
        </label>
        <textarea
          id="message"
          name="message"
          required
          minLength={20}
          maxLength={4000}
          rows={7}
          placeholder="Cuéntame qué tienes en mente: una recomendación, una duda o una conversación sobre algo que viste en el cuaderno."
          className="w-full resize-y rounded-lg border border-border/80 bg-background px-3 py-2.5 text-sm leading-relaxed shadow-none transition-colors outline-none placeholder:text-muted-foreground/70 focus-visible:border-brand/50 focus-visible:ring-2 focus-visible:ring-brand/20"
        />
      </div>

      {/* Honeypot anti-spam: oculto para personas, tentador para bots. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">No rellenar</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={sending}>
          <Send className="size-4" aria-hidden="true" />
          {sending ? "Enviando…" : "Enviar mensaje"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Llega directo a mi correo. Normalmente respondo en un par de días.
        </p>
      </div>

      <p
        className="min-h-5 text-sm"
        role="status"
        aria-live="polite"
        data-kind={status.kind}
      >
        {status.kind === "success" ? (
          <span className="inline-flex items-center gap-2 text-brand">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Mensaje enviado. Gracias por escribir, te responderé pronto.
          </span>
        ) : status.kind === "error" ? (
          <span className="text-destructive">
            {status.message} También puedes escribirme a{" "}
            <a href={`mailto:${siteConfig.email}`} className="underline">
              {siteConfig.email}
            </a>
            .
          </span>
        ) : null}
      </p>
    </form>
  );
}
