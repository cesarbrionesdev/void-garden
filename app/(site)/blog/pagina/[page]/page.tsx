import { notFound } from "next/navigation";

import { BlogArchive } from "@/components/blog/blog-archive";
import { getBlogStaticParams, getPaginatedPosts } from "@/lib/posts";
import { createPageMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{ page: string }>;
};

export const instant = false;

export function generateStaticParams() {
  return getBlogStaticParams();
}

export async function generateMetadata({ params }: PageProps) {
  const { page } = await params;
  const pageNumber = Number(page);

  if (!Number.isInteger(pageNumber) || pageNumber < 2) {
    return {};
  }

  return createPageMetadata({
    title: `Cuaderno — Página ${pageNumber}`,
    description: `Página ${pageNumber} del cuaderno de Void Garden: libros, cine, videojuegos, fotografía y notas personales.`,
    path: `/blog/pagina/${pageNumber}`,
  });
}

export default async function BlogPaginationPage({ params }: PageProps) {
  const { page } = await params;
  const pageNumber = Number(page);

  if (!Number.isInteger(pageNumber) || pageNumber < 2) {
    notFound();
  }

  const archive = getPaginatedPosts(pageNumber);

  if (archive.page !== pageNumber || pageNumber === 1) {
    notFound();
  }

  return (
    <BlogArchive
      posts={archive.posts}
      page={archive.page}
      totalPages={archive.totalPages}
      totalPosts={archive.totalPosts}
    />
  );
}
