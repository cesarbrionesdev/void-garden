import type { MetadataRoute } from "next";

import {
  getAllPosts,
  getBlogPageParams,
  getCategories,
  getTags,
} from "@/lib/posts";
import { absoluteUrl } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const categories = getCategories();
  const tags = getTags();
  const latestPost = posts[0];
  const latestDate = latestPost?.updatedAt ?? latestPost?.date;

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/blog"),
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/categorias"),
      lastModified: latestDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: absoluteUrl("/etiquetas"),
      lastModified: latestDate,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: absoluteUrl("/contacto"),
      lastModified: latestDate,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: absoluteUrl("/cookies"),
      lastModified: latestDate,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: post.updatedAt ?? post.date,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const paginationEntries: MetadataRoute.Sitemap = getBlogPageParams().map(
    ({ page }) => ({
      url: absoluteUrl(`/blog/pagina/${page}`),
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 0.4,
    }),
  );

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
    url: absoluteUrl(`/categorias/${category.slug}`),
    lastModified: category.latestDate,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const tagEntries: MetadataRoute.Sitemap = tags.map((tag) => ({
    url: absoluteUrl(`/etiquetas/${tag.slug}`),
    lastModified: tag.latestDate,
    changeFrequency: "monthly",
    priority: 0.4,
  }));

  return [
    ...staticPages,
    ...postEntries,
    ...paginationEntries,
    ...categoryEntries,
    ...tagEntries,
  ];
}
