import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Database } from "lucide-react";

import { AdminApp } from "@/components/admin/admin-app";
import type { AdminPost } from "@/components/admin/types";
import type { AdminComment } from "@/lib/comments";
import { Button } from "@/components/ui/button";
import { requireAdminUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseAdminComments } from "@/lib/supabase/comments";
import { getSupabaseAdminPosts } from "@/lib/supabase/posts";

export const metadata: Metadata = {
  title: "Panel",
};

export const instant = false;

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="flex min-h-dvh flex-1 items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-2xl border border-border/70 bg-card p-6">
          <Database className="size-6 text-brand" aria-hidden="true" />
          <h1 className="mt-4 font-serif text-2xl font-medium">
            Supabase no está configurado
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            El panel necesita la URL del proyecto y la publishable key. Añade
            estas variables en <code>.env.local</code> o en Vercel y reinicia el
            servidor:
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg border border-border/70 bg-muted/40 p-3 font-mono text-[0.68rem] leading-relaxed">
            {`NEXT_PUBLIC_SUPABASE_URL=...\nNEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...`}
          </pre>
          <Button asChild variant="outline" className="mt-4">
            <Link href="/">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Volver al sitio
            </Link>
          </Button>
        </div>
      </main>
    );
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
            La base de datos no responde.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Revisa que hayas ejecutado las migraciones de{" "}
            <code>supabase/migrations</code>, que exista la tabla{" "}
            <code>posts</code> y que tu perfil tenga el rol <code>admin</code>.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg border border-border/70 bg-muted/40 p-3 font-mono text-[0.68rem] text-muted-foreground">
            {loadError}
          </pre>
        </div>
      </main>
    );
  }

  // La tabla de comentarios puede no existir todavía (migración 0006):
  // el panel sigue funcionando con la bandeja vacía.
  let comments: AdminComment[] = [];

  try {
    comments = await getSupabaseAdminComments(supabase);
  } catch (error) {
    console.error("No se pudieron cargar los comentarios", error);
  }

  return (
    <AdminApp
      initialPosts={posts}
      initialComments={comments}
      userEmail={user.email}
    />
  );
}
