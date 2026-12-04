export const COOKIE_CONSENT_KEY = "void-garden-cookie-consent";
export const COOKIE_CONSENT_EVENT = "void-garden:open-cookie-consent";

export type CookieConsentChoice = "accepted" | "essential";

type StoredConsent = {
  choice: CookieConsentChoice;
  date: string;
  version: 1;
};

export function readCookieConsent(): CookieConsentChoice | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    return parsed.choice === "accepted" || parsed.choice === "essential"
      ? parsed.choice
      : null;
  } catch {
    return null;
  }
}

export function saveCookieConsent(choice: CookieConsentChoice) {
  if (typeof window === "undefined") return;

  try {
    const value: StoredConsent = {
      choice,
      date: new Date().toISOString(),
      version: 1,
    };
    window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(value));
  } catch {
    // El sitio sigue funcionando aunque el navegador bloquee el almacenamiento.
  }
}
