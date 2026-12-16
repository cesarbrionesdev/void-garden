import { z } from "zod";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX = 200;

export const commentInputSchema = z.object({
  slug: z.string().trim().min(1).max(SLUG_MAX).regex(SLUG_PATTERN),
  name: z.string().trim().min(2).max(60),
  body: z.string().trim().min(2).max(2_000),
  // Respuesta a otro comentario (opcional).
  parentId: z.string().uuid().optional().nullable(),
  // Honeypot: los humanos lo dejan vacío.
  website: z.string().max(1_000).optional(),
});

export type CommentInput = z.infer<typeof commentInputSchema>;

export type PublicComment = {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
  parentId: string | null;
};

export type CommentStatus = "pending" | "approved" | "rejected";

export type AdminComment = {
  id: string;
  postSlug: string;
  authorName: string;
  body: string;
  status: CommentStatus;
  createdAt: string;
  parentId: string | null;
};

export function formatCommentDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
