"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/lib/site";

const fieldClasses =
  "h-10 rounded-lg border-border/80 bg-background shadow-none";

export function ContactForm() {
  const [status, setStatus] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    const subject = encodeURIComponent(`Consulta de ${name} desde Void Garden`);
    const body = encodeURIComponent(
      `Nombre: ${name}\nCorreo: ${email}\n\n${message}`,
    );

    setStatus("Abriendo tu aplicación de correo…");
    window.location.href = `mailto:${siteConfig.email}?subject=${subject}&body=${body}`;
  }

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
          rows={7}
          placeholder="Cuéntame qué tienes en mente: una recomendación, una duda o una conversación sobre algo que viste en el cuaderno."
          className="w-full resize-y rounded-lg border border-border/80 bg-background px-3 py-2.5 text-sm leading-relaxed shadow-none transition-colors outline-none placeholder:text-muted-foreground/70 focus-visible:border-brand/50 focus-visible:ring-2 focus-visible:ring-brand/20"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit">
          <Send className="size-4" aria-hidden="true" />
          Preparar correo
        </Button>
        <p className="text-xs text-muted-foreground">
          Se abrirá tu cliente de correo. No se envía nada desde este sitio.
        </p>
      </div>

      <p className="min-h-5 text-sm text-brand" role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
