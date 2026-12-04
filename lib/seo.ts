import type { Metadata } from "next";

import { siteConfig } from "./site";
import type { PostMeta } from "./types";
import { absoluteUrl, toIsoDateTime } from "./utils";

const DEFAULT_OG_IMAGE = {
  url: absoluteUrl("/og-default.jpg"),
  width: 1200,
  height: 630,
  alt: `${siteConfig.name} — ${siteConfig.tagline}`,
};

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  noIndex?: boolean;
};

export function createPageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE.url,
  imageAlt = DEFAULT_OG_IMAGE.alt,
  imageWidth = DEFAULT_OG_IMAGE.width,
  imageHeight = DEFAULT_OG_IMAGE.height,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const imageUrl = image.startsWith("/") ? absoluteUrl(image) : image;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url,
      siteName: siteConfig.name,
      title,
      description,
      images: [
        { url: imageUrl, width: imageWidth, height: imageHeight, alt: imageAlt },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

export function createPostMetadata(post: PostMeta): Metadata {
  const url = absoluteUrl(`/blog/${post.slug}`);
  const image = absoluteUrl(post.cover);

  return {
    title: post.seoTitle,
    description: post.seoDescription,
    keywords: [...post.tags.map((tag) => tag.name), post.category.name],
    authors: [{ name: post.author, url: siteConfig.url }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: siteConfig.locale,
      url,
      siteName: siteConfig.name,
      title: post.seoTitle,
      description: post.seoDescription,
      publishedTime: toIsoDateTime(post.date),
      modifiedTime: toIsoDateTime(post.updatedAt ?? post.date),
      authors: [post.author],
      section: post.category.name,
      tags: post.tags.map((tag) => tag.name),
      images: [
        {
          url: image,
          width: 1600,
          height: 900,
          alt: post.coverAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle,
      description: post.seoDescription,
      images: [image],
    },
  };
}

type JsonLdValue = Record<string, unknown>;

const organizationId = absoluteUrl("/#organizacion");
const websiteId = absoluteUrl("/#website");

export function organizationJsonLd(): JsonLdValue {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId,
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.email,
    description: siteConfig.description,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/images/brand/logo.png"),
      width: 512,
      height: 512,
    },
  };
}

export function websiteJsonLd(): JsonLdValue {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: "es-ES",
    publisher: { "@id": organizationId },
  };
}

export function postJsonLd(post: PostMeta): JsonLdValue {
  const url = absoluteUrl(`/blog/${post.slug}`);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#articulo`,
    headline: post.title,
    description: post.seoDescription,
    image: [absoluteUrl(post.cover)],
    datePublished: toIsoDateTime(post.date),
    dateModified: toIsoDateTime(post.updatedAt ?? post.date),
    author: {
      "@type": "Organization",
      name: post.author,
      url: siteConfig.url,
    },
    publisher: { "@id": organizationId },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    isPartOf: { "@id": websiteId },
    articleSection: post.category.name,
    keywords: post.tags.map((tag) => tag.name).join(", "),
    wordCount: post.words,
    timeRequired: `PT${post.readingTime}M`,
    inLanguage: "es-ES",
    url,
  };
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
): JsonLdValue {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
