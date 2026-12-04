export { cn } from "cn";

import { siteConfig } from "./site";

const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const shortDateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(date: string): string {
  return dateFormatter.format(new Date(`${date}T12:00:00Z`));
}

export function formatShortDate(date: string): string {
  return shortDateFormatter.format(new Date(`${date}T12:00:00Z`));
}

export function toIsoDateTime(date: string): string {
  return new Date(`${date}T12:00:00Z`).toISOString();
}

// "Hoy" en la zona horaria del navegador. No usar `toISOString()`, que devuelve
// la fecha en UTC: por la tarde en México ya es "mañana" en UTC y las notas
// nacían con la fecha del día siguiente.
export function todayLocal(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function readingTimeLabel(minutes: number): string {
  return `${minutes} min de lectura`;
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function absoluteUrl(path = "/"): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${normalizedPath}`;
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
