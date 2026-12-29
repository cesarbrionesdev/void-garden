export type AdminPostStatus = "draft" | "scheduled" | "published";

export type AdminPostBusyAction = "publish" | "unpublish" | "delete";

import { todayLocal } from "@/lib/utils";

export type AdminPost = {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  cover: string;
  coverAlt: string;
  date: string;
  scheduledFor: string;
  author: string;
  category: string;
  tags: string[];
  featured: boolean;
  inProgress: boolean;
  status: AdminPostStatus;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
};

export const ADMIN_CATEGORIES = [
  "Series",
  "Libros",
  "Cine",
  "Videojuegos",
  "Fotografía",
  "Música",
  "Diario",
] as const;

export function createEmptyPost(author: string): AdminPost {
  return {
    id: "",
    title: "",
    slug: "",
    description: "",
    content: "",
    cover: "",
    coverAlt: "",
    date: todayLocal(),
    scheduledFor: "",
    author,
    category: "Series",
    tags: [],
    featured: false,
    inProgress: false,
    status: "draft",
    seoTitle: "",
    seoDescription: "",
    updatedAt: "",
  };
}
