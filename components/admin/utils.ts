import type { AdminPost, AdminPostStatus } from "./types";

export const statusLabels: Record<AdminPostStatus, string> = {
  published: "Publicada",
  scheduled: "Programada",
  draft: "Borrador",
};

export const statusStyles: Record<AdminPostStatus, string> = {
  published: "border-brand/25 bg-brand/10 text-brand",
  scheduled: "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-300",
  draft: "border-border/80 bg-muted/50 text-muted-foreground",
};

export function formatAdminDate(value: string): string {
  if (!value) return "Sin fecha";

  const date = value.includes("T")
    ? new Date(value)
    : new Date(`${value}T12:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function postTiming(post: AdminPost): string {
  if (post.status === "scheduled" && post.scheduledFor) {
    const date = new Date(post.scheduledFor);
    if (!Number.isNaN(date.getTime())) {
      return `Programada para ${new Intl.DateTimeFormat("es-ES", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date)}`;
    }
  }

  return formatAdminDate(post.date);
}


export function toDatetimeLocal(value: string): string {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const pad = (part: number) => String(part).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function exportMdx(post: AdminPost): string {
  const escape = (value: string) => JSON.stringify(value);
  const tags = post.tags.map((tag) => escape(tag)).join(", ");

  return `---
title: ${escape(post.title)}
slug: ${escape(post.slug)}
description: ${escape(post.description)}
cover: ${escape(post.cover)}
coverAlt: ${escape(post.coverAlt)}
date: ${escape(post.date)}
author: ${escape(post.author)}
category: ${escape(post.category)}
tags: [${tags}]
featured: ${post.featured}
draft: ${post.status !== "published"}
seoTitle: ${escape(post.seoTitle)}
seoDescription: ${escape(post.seoDescription)}
---

${post.content}
`;
}

export function downloadMdx(post: AdminPost) {
  const blob = new Blob([exportMdx(post)], {
    type: "text/markdown;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${post.slug || "nota-sin-slug"}.mdx`;
  anchor.click();
  URL.revokeObjectURL(url);
}
