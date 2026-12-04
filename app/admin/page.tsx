import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";

import { AdminApp } from "@/components/admin/admin-app";
import type { AdminPost } from "@/components/admin/types";
import { getAllPosts, getPostBySlug } from "@/lib/posts";
import { requireAdminUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseAdminPosts } from "@/lib/supabase/posts";

export const metadata: Metadata = {
  title: "Panel",
};

export const instant = false;

function getMdxSeed(): AdminPost[] {
  return getAllPosts().map((post) => {
    const detail = getPostBySlug(post.slug);

    return {
      id: post.slug,
      title: post.title,
      slug: post.slug,
      description: post.description,
      content: detail?.content ?? "",
      cover: post.cover,
      coverAlt: post.coverAlt,
      date: post.date,
      scheduledFor: "",
      author: post.author,
      category: post.category.name,
      tags: post.tags.map((tag) => tag.name),
      featured: post.featured,
      status: "published",
      seoTitle: post.seoTitle,
      seoDescription: post.seoDescription,
      updatedAt: post.updatedAt ?? "",
    };
  });
}

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    return <AdminApp initialPosts={getMdxSeed()} persistence="local" />;
  }

  const { supabase, user } = await requireAdminUser();

  let posts: AdminPost[] | null = null;
  let loadError: string | null = null;

  try {
    posts = await getSupabaseAdminPosts(supabase);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Error desconocido";
  }

  if (!posts) {
    return (
      <main className="flex min-h-dvh flex-1 items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-2xl border border-destructive/25 bg-card p-6">
          <AlertTriangle
            className="size-6 text-destructive"
            aria-hidden="true"
          />
          <h1 className="mt-4 font-serif text-2xl font-medium">
            Supabase está configurado, pero la base de datos no responde.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Revisa que hayas ejecutado el SQL de{" "}
            <code>supabase/migrations/0001_init.sql</code>, que exista la tabla{" "}
            <code>posts</code> y que tu usuario tenga el rol <code>admin</code>.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg border border-border/70 bg-muted/40 p-3 font-mono text-[0.68rem] text-muted-foreground">
            {loadError}
          </pre>
        </div>
      </main>
    );
  }

  return (
    <AdminApp
      initialPosts={posts}
      persistence="supabase"
      userEmail={user.email}
    />
  );
}
