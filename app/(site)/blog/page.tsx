import { BlogArchive } from "@/components/blog/blog-archive";
import { getPaginatedPosts } from "@/lib/posts";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Cuaderno",
  description:
    "Notas personales de Void Garden sobre libros, cine, videojuegos, fotografía, música y las historias que se quedan.",
  path: "/blog",
});

export default function BlogPage() {
  const archive = getPaginatedPosts(1);

  return (
    <BlogArchive
      posts={archive.posts}
      page={archive.page}
      totalPages={archive.totalPages}
      totalPosts={archive.totalPosts}
    />
  );
}
