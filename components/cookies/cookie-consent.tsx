"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  COOKIE_CONSENT_EVENT,
  readCookieConsent,
  saveCookieConsent,
  type CookieConsentChoice,
} from "@/lib/cookie-consent";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function CookieConsent() {
  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const [hidden, setHidden] = useState(false);
  const [reopened, setReopened] = useState(false);
  const acceptRef = useRef<HTMLButtonElement>(null);

  const consent = mounted ? readCookieConsent() : null;
  const open = mounted && !hidden && (reopened || consent === null);

  useEffect(() => {
    const onOpen = () => {
      setHidden(false);
      setReopened(true);
    };

    window.addEventListener(COOKIE_CONSENT_EVENT, onOpen);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;

    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    acceptRef.current?.focus();

    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  function decide(choice: CookieConsentChoice) {
    saveCookieConsent(choice);
    setHidden(true);
    setReopened(false);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-consent-title"
        aria-describedby="cookie-consent-description"
        className="w-full max-w-xl rounded-2xl border border-border/70 bg-card p-6 shadow-2xl shadow-black/30 sm:p-7"
      >
        <div className="flex gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-brand/20 bg-brand/10 text-brand">
            <Cookie className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="cookie-consent-title"
              className="font-serif text-2xl font-medium tracking-[-0.025em]"
            >
              Un poco de transparencia
            </h2>
            <p
              id="cookie-consent-description"
              className="mt-2 text-sm leading-relaxed text-muted-foreground"
            >
              Este jardín usa almacenamiento local para recordar tu tema y tu
              elección. No usa cookies publicitarias ni seguimiento de terceros.
              Si usas el chat, tus mensajes se envían a DeepSeek solo cuando
              decides enviarlos.
            </p>
            <Link
              href="/cookies"
              className="link-underline mt-3 inline-block text-sm font-medium"
            >
              Leer la política de cookies
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => decide("essential")}
          >
            Solo esenciales
          </Button>
          <Button ref={acceptRef} type="button" onClick={() => decide("accepted")}>
            Aceptar
          </Button>
        </div>

        <p className="mt-4 text-[0.65rem] leading-relaxed text-muted-foreground">
          Puedes cambiar tu elección cuando quieras desde la política de
          cookies.
        </p>
      </section>
    </div>
  );
}
