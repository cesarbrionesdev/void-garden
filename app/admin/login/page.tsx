import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";

import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Entrar",
};

export const instant = false;

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-md">
        <Logo textClassName="text-2xl" />
        <p className="eyebrow mt-8">Administración</p>
        <h1 className="mt-3 font-serif text-4xl font-medium tracking-[-0.04em]">
          Entrar al jardín.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          El panel editorial de Void Garden. Solo usuarios con rol de
          administrador pueden entrar.
        </p>

        {error === "forbidden" ? (
          <div
            className="mt-6 flex gap-3 rounded-xl border border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive"
            role="alert"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-medium">Esta cuenta no tiene permisos.</p>
              <p className="mt-1 text-xs leading-relaxed opacity-80">
                Tu usuario existe, pero su perfil no tiene el rol{" "}
                <code>admin</code>. Cierra sesión y entra con una cuenta
                autorizada.
              </p>
              <SignOutButton className="mt-2 h-auto px-0 text-destructive hover:text-destructive" />
            </div>
          </div>
        ) : null}

        <div className="mt-7 rounded-2xl border border-border/70 bg-card/60 p-6">
          {configured ? (
            <AdminLoginForm />
          ) : (
            <div>
              <p className="font-serif text-2xl font-medium tracking-[-0.025em]">
                Supabase no está configurado
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Añade estas variables en <code>.env.local</code> y reinicia el
                servidor para activar el login real:
              </p>
              <pre className="mt-4 overflow-x-auto rounded-lg border border-border/70 bg-muted/40 p-3 font-mono text-[0.68rem] leading-relaxed">
                {`NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...`}
              </pre>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                Mientras tanto, el panel sigue funcionando en modo demo local.
              </p>
              <Button asChild variant="outline" className="mt-4">
                <Link href="/admin">
                  Abrir panel demo
                  <ArrowLeft className="size-4 rotate-180" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Volver al sitio
          </Link>
          <span className="text-[0.6rem] text-muted-foreground">
            Void Garden · Admin
          </span>
        </div>
      </div>
    </main>
  );
}
