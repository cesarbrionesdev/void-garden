import { z } from "zod";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export const adminPostSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(5, "El título debe tener al menos 5 caracteres."),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "El slug solo puede usar minúsculas, números y guiones.",
    ),
  description: z
    .string()
    .trim()
    .min(40, "La descripción debe tener al menos 40 caracteres.")
    .max(220, "La descripción no debe superar 220 caracteres."),
  content: z.string().min(1, "La nota está vacía."),
  cover: z.string().trim().min(1, "Falta la portada."),
  coverAlt: z
    .string()
    .trim()
    .min(5, "El texto alternativo es demasiado corto."),
  author: z.string().trim().min(2).optional(),
  category: z.string().trim().min(2),
  tags: z
    .array(z.string().trim().min(1))
    .min(1, "Añade al menos una etiqueta.")
    .max(6, "Máximo 6 etiquetas por nota."),
  featured: z.boolean(),
  inProgress: z.boolean().default(false),
  status: z.enum(["draft", "scheduled", "published"]),
  date: z.string().regex(datePattern, "Fecha inválida."),
  scheduledFor: z.string().trim().optional(),
  seoTitle: z
    .string()
    .trim()
    .min(10, "El título SEO debe tener al menos 10 caracteres.")
    .max(65, "El título SEO no debe superar 65 caracteres."),
  seoDescription: z
    .string()
    .trim()
    .min(50, "La descripción SEO debe tener al menos 50 caracteres.")
    .max(160, "La descripción SEO no debe superar 160 caracteres."),
  updatedAt: z.string().optional(),
});

export type AdminPostInput = z.infer<typeof adminPostSchema>;
