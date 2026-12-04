"use client";

import { Button } from "@/components/ui/button";
import { COOKIE_CONSENT_EVENT } from "@/lib/cookie-consent";

export function CookiePreferencesButton() {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => {
        window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
      }}
    >
      Cambiar preferencias
    </Button>
  );
}
