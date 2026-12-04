"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { Loader2, MessageCircle, Send, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const initialMessage: Message = {
  role: "assistant",
  content:
    "Miau. Soy Glitch, el gato voxel de Void Garden. ¿De qué historia quieres hablar?",
};

export function GlitchChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;

    const timeout = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => window.clearTimeout(timeout);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, open]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = input.trim();
    if (!content || loading) return;

    const userMessage: Message = { role: "user", content };
    const nextMessages = [...messages, userMessage];

    setMessages(nextMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        message?: string;
      };

      if (!response.ok) {
        if (data.error === "missing_api_key") {
          setError(
            "Todavía no tengo mi voz conectada. Falta configurar DEEPSEEK_API_KEY en el servidor.",
          );
        } else {
          setError(
            data.message ??
              "Glitch no pudo responder ahora mismo. Inténtalo de nuevo.",
          );
        }
        return;
      }

      if (!data.reply) {
        setError("Glitch se quedó mirando el pez sin decir nada. Prueba otra vez.");
        return;
      }

      setMessages([
        ...nextMessages,
        { role: "assistant", content: data.reply },
      ]);
    } catch {
      setError("No pude conectar con el jardín. Revisa tu conexión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 flex flex-col items-end gap-3 sm:inset-x-auto sm:right-6 sm:bottom-6">
      {open ? (
        <section
          id="glitch-chat-panel"
          role="dialog"
          aria-label="Chat con Glitch"
          className="flex h-[min(32rem,calc(100dvh-7rem))] w-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-2xl shadow-black/30 sm:w-[24rem]"
        >
          <header className="flex items-center gap-3 border-b border-border/70 p-3.5">
            <span className="relative size-10 shrink-0 overflow-hidden rounded-full border border-brand/30">
              <Image
                src="/glitch/glitch_avatar.png"
                alt=""
                fill
                sizes="40px"
                className="object-cover"
              />
              <span
                className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-card bg-brand"
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">Glitch</p>
              <p className="text-[0.65rem] text-brand">
                Gato voxel · IA del jardín
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </header>

          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4"
          >
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={cn(
                  "flex items-end gap-2",
                  message.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                {message.role === "assistant" ? (
                  <span className="relative size-6 shrink-0 overflow-hidden rounded-full border border-brand/20">
                    <Image
                      src="/glitch/glitch_avatar.png"
                      alt=""
                      fill
                      sizes="24px"
                      className="object-cover"
                    />
                  </span>
                ) : null}
                <div
                  className={cn(
                    "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words",
                    message.role === "user"
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "rounded-bl-sm border border-border/70 bg-muted/50 text-foreground",
                  )}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {loading ? (
              <div className="flex items-end gap-2">
                <span className="relative size-6 shrink-0 overflow-hidden rounded-full border border-brand/20">
                  <Image
                    src="/glitch/glitch_avatar.png"
                    alt=""
                    fill
                    sizes="24px"
                    className="object-cover"
                  />
                </span>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-border/70 bg-muted/50 px-4 py-3">
                  <span className="size-1.5 animate-pulse rounded-full bg-brand" />
                  <span className="size-1.5 animate-pulse rounded-full bg-brand [animation-delay:120ms]" />
                  <span className="size-1.5 animate-pulse rounded-full bg-brand [animation-delay:240ms]" />
                  <span className="sr-only">Glitch está escribiendo</span>
                </div>
              </div>
            ) : null}

            {error ? (
              <p
                className="rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs leading-relaxed text-destructive"
                role="alert"
              >
                {error}
              </p>
            ) : null}
          </div>

          <form
            onSubmit={sendMessage}
            className="flex items-center gap-2 border-t border-border/70 p-3"
          >
            <label htmlFor="glitch-chat-message" className="sr-only">
              Mensaje para Glitch
            </label>
            <Input
              id="glitch-chat-message"
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Escríbele a Glitch…"
              autoComplete="off"
              maxLength={2000}
              className="h-9 border-border/80 bg-background shadow-none"
            />
            <Button
              type="submit"
              size="icon"
              disabled={loading || !input.trim()}
              aria-label="Enviar mensaje a Glitch"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="size-4" aria-hidden="true" />
              )}
            </Button>
          </form>

          <p className="border-t border-border/70 px-3 py-2 text-center text-[0.58rem] leading-relaxed text-muted-foreground">
            Glitch es una IA inspirada en el gato del jardín. No es Cesar.
          </p>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls="glitch-chat-panel"
        aria-label={open ? "Cerrar chat con Glitch" : "Hablar con Glitch"}
        className={cn(
          "group flex items-center gap-3 rounded-full border border-brand/25 bg-card/95 py-1.5 pr-1.5 pl-1.5 shadow-lg backdrop-blur transition-colors hover:border-brand/50 sm:pr-4",
          open && "border-brand/50",
        )}
      >
        <span className="relative size-11 shrink-0 overflow-hidden rounded-full border border-brand/30">
          <Image
            src="/glitch/glitch_avatar.png"
            alt=""
            fill
            sizes="44px"
            className="object-cover"
          />
          <span
            className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-card bg-brand"
            aria-hidden="true"
          />
        </span>
        <span className="hidden text-left sm:block">
          <span className="flex items-center gap-1.5 text-sm font-medium">
            <MessageCircle className="size-3.5 text-brand" aria-hidden="true" />
            Habla con Glitch
          </span>
          <span className="block text-[0.62rem] text-muted-foreground">
            El gato del jardín
          </span>
        </span>
      </button>
    </div>
  );
}
