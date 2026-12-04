"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  Database,
  ExternalLink,
  FileText,
  LayoutDashboard,
  Plus,
  RotateCcw,
  Search,
  Settings,
} from "lucide-react";

import { AdminEditor } from "@/components/admin/admin-editor";
import {
  AdminPostList,
  EmptyPosts,
} from "@/components/admin/admin-post-list";
import { SignOutButton } from "@/components/admin/sign-out-button";
import {
  ADMIN_POSTS_KEY,
  createEmptyPost,
  type AdminPost,
  type AdminPostStatus,
} from "@/components/admin/types";
import { statusLabels, statusStyles } from "@/components/admin/utils";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import {
  deleteSupabasePost,
  publishSupabasePost,
  saveSupabasePost,
  unpublishSupabasePost,
} from "@/app/admin/actions";

type View = "overview" | "posts" | "scheduled" | "settings" | "editor";

const viewTitles: Record<Exclude<View, "editor">, string> = {
  overview: "Resumen",
  posts: "Entradas",
  scheduled: "Programadas",
  settings: "Ajustes",
};

const filters: Array<{ value: "all" | AdminPostStatus; label: string }> = [
  { value: "all", label: "Todas" },
  { value: "published", label: "Publicadas" },
  { value: "scheduled", label: "Programadas" },
  { value: "draft", label: "Borradores" },
];

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `post-${Date.now()}`;
}

export function AdminApp({
  initialPosts,
  persistence = "local",
  userEmail,
}: {
  initialPosts: AdminPost[];
  persistence?: "local" | "supabase";
  userEmail?: string;
}) {
  const [posts, setPosts] = useState<AdminPost[]>(initialPosts);
  const [loaded, setLoaded] = useState(persistence !== "local");
  const [view, setView] = useState<View>("overview");
  const [editingPost, setEditingPost] = useState<AdminPost | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | AdminPostStatus>("all");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (persistence !== "local") return;

    const timeout = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(ADMIN_POSTS_KEY);
        if (raw) {
          const stored = JSON.parse(raw) as AdminPost[];
          if (Array.isArray(stored)) setPosts(stored);
        }
      } catch {
        // Si el almacenamiento falla, el panel funciona con los datos de build.
      }
      setLoaded(true);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [persistence]);

  useEffect(() => {
    if (persistence !== "local" || !loaded) return;
    try {
      window.localStorage.setItem(ADMIN_POSTS_KEY, JSON.stringify(posts));
    } catch {
      // Sin persistencia local, los cambios duran mientras la pestaña esté abierta.
    }
  }, [posts, loaded, persistence]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const scheduled = posts.filter((post) => post.status === "scheduled");
  const filteredPosts = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return posts.filter((post) => {
      if (filter !== "all" && post.status !== filter) return false;
      if (!normalized) return true;

      return [post.title, post.description, post.category, ...post.tags]
        .join(" ")
        .toLowerCase()
        .includes(normalized);
    });
  }, [posts, query, filter]);

  function showNotice(message: string) {
    setNotice(message);
  }

  function openNew() {
    setEditingPost(createEmptyPost(siteConfig.author.name));
    setView("editor");
  }

  function openEdit(post: AdminPost) {
    setEditingPost({ ...post });
    setView("editor");
  }

  async function savePost(post: AdminPost) {
    const isNew = !post.id;

    try {
      const next: AdminPost =
        persistence === "supabase"
          ? await saveSupabasePost(post)
          : {
              ...post,
              id: post.id || makeId(),
              updatedAt: new Date().toISOString(),
            };

      setPosts((current) =>
        isNew
          ? [next, ...current]
          : current.map((candidate) =>
              candidate.id === next.id ? next : candidate,
            ),
      );
      setEditingPost(null);
      setView("posts");
      showNotice(
        next.status === "published"
          ? "Nota publicada."
          : next.status === "scheduled"
            ? "Nota programada."
            : "Borrador guardado.",
      );
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : "No se pudo guardar la nota.",
      );
    }
  }

  async function publishPost(post: AdminPost) {
    try {
      const next =
        persistence === "supabase"
          ? await publishSupabasePost(post.id)
          : {
              ...post,
              status: "published" as const,
              date: getToday(),
              scheduledFor: "",
              updatedAt: new Date().toISOString(),
            };

      setPosts((current) =>
        current.map((candidate) =>
          candidate.id === post.id ? next : candidate,
        ),
      );
      showNotice(`«${post.title}» está activa.`);
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : "No se pudo publicar la nota.",
      );
    }
  }

  async function unpublishPost(post: AdminPost) {
    try {
      const next =
        persistence === "supabase"
          ? await unpublishSupabasePost(post.id)
          : {
              ...post,
              status: "draft" as const,
              scheduledFor: "",
              updatedAt: new Date().toISOString(),
            };

      setPosts((current) =>
        current.map((candidate) =>
          candidate.id === post.id ? next : candidate,
        ),
      );
      showNotice(`«${post.title}» pasó a borrador.`);
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : "No se pudo despublicar la nota.",
      );
    }
  }

  async function deletePost(post: AdminPost) {
    if (
      !window.confirm(
        `¿Eliminar «${post.title}»? ${
          persistence === "supabase"
            ? "Se borrará de Supabase."
            : "Esta acción solo afecta a los datos mock de este navegador."
        }`,
      )
    ) {
      return;
    }

    try {
      if (persistence === "supabase") {
        await deleteSupabasePost(post.id);
      }

      setPosts((current) =>
        current.filter((candidate) => candidate.id !== post.id),
      );
      showNotice("Nota eliminada.");
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la nota.",
      );
    }
  }

  function resetDemo() {
    if (
      !window.confirm(
        "Se borrarán los cambios locales y volverán las notas del build. ¿Continuar?",
      )
    ) {
      return;
    }

    try {
      window.localStorage.removeItem(ADMIN_POSTS_KEY);
    } catch {
      // Nada que limpiar.
    }
    setPosts(initialPosts);
    setView("overview");
    showNotice("Datos demo restablecidos.");
  }

  const navItems: Array<{
    id: Exclude<View, "editor">;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }> = [    { id: "overview", label: "Resumen", icon: LayoutDashboard },
    { id: "posts", label: "Entradas", icon: FileText, count: posts.length },
    {
      id: "scheduled",
      label: "Programadas",
      icon: CalendarClock,
      count: scheduled.length,
    },
    { id: "settings", label: "Ajustes", icon: Settings },
  ];

  function navigate(next: Exclude<View, "editor">) {
    setView(next);
    setEditingPost(null);
  }

  const pageTitle = view === "editor" ? "Editor" : viewTitles[view];

  return (
    <div className="flex min-h-dvh flex-1">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border/70 bg-card/30 lg:flex">
        <div className="border-b border-border/70 p-5">
          <Logo textClassName="text-xl" />
          <p className="mt-1 text-[0.62rem] tracking-[0.16em] text-muted-foreground uppercase">
            Panel de administración
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Panel">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                  active
                    ? "bg-brand/10 text-brand"
                    : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                <span className="flex-1">{item.label}</span>
                {typeof item.count === "number" ? (
                  <span className="font-mono text-[0.62rem] text-muted-foreground">
                    {item.count}
                  </span>
                ) : null}
              </button>
            );
          })}

          <Button type="button" onClick={openNew} className="mt-4 w-full justify-start">
            <Plus className="size-4" aria-hidden="true" />
            Nueva entrada
          </Button>
        </nav>

        <div className="border-t border-border/70 p-4">
          <Link
            href="/"
            className="flex items-center justify-between text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Ver el sitio
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>
          {persistence === "supabase" ? (
            <div className="mt-3">
              <p className="truncate text-[0.6rem] text-muted-foreground">
                {userEmail ?? "Sesión de Supabase"}
              </p>
              <SignOutButton className="mt-1 h-auto px-0 text-[0.65rem] text-muted-foreground" />
            </div>
          ) : (
            <p className="mt-3 text-[0.6rem] leading-relaxed text-muted-foreground">
              Modo demo · cambios solo en este navegador
            </p>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-border/70 bg-card/20 px-4 py-3 lg:hidden">
          <div className="flex items-center justify-between gap-4">
            <Logo textClassName="text-lg" />
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs text-muted-foreground"
            >
              Ver sitio
              <ExternalLink className="size-3" aria-hidden="true" />
            </Link>
          </div>
          <nav
            aria-label="Panel móvil"
            className="mt-3 flex w-full min-w-0 gap-1 overflow-x-auto pb-0.5"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs",
                    active
                      ? "border-brand/30 bg-brand/10 text-brand"
                      : "border-border/70 text-muted-foreground",
                  )}
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={openNew}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1.5 text-xs text-brand"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Nueva
            </button>
          </nav>
        </header>

        {view === "editor" && editingPost ? (
          <main id="admin-content" className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
            <AdminEditor
              key={editingPost.id || "new"}
              post={editingPost}
              persistence={persistence}
              onSave={savePost}
              onCancel={() => {
                setEditingPost(null);
                setView("posts");
              }}
            />
          </main>
        ) : (
          <>
            <header className="border-b border-border/70 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">Administración</p>
                  <h1 className="mt-2 font-serif text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                    {pageTitle}
                  </h1>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {view === "overview"
                      ? "Una vista rápida del jardín."
                      : view === "posts"
                        ? "Crea, activa, programa y exporta tus notas."
                        : view === "scheduled"
                          ? "Notas que esperan su momento para publicarse."
                          : persistence === "supabase"
                            ? "Conexión con Supabase y estado del panel."
                            : "Configuración del modo demo y siguiente paso."}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.62rem]",
                      persistence === "supabase"
                        ? "border-brand/25 bg-brand/10 text-brand"
                        : "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-300",
                    )}
                  >
                    <span className="size-1.5 rounded-full bg-current" />
                    {persistence === "supabase" ? "Supabase" : "Modo demo"}
                  </span>
                  <Button type="button" onClick={openNew} size="sm">
                    <Plus className="size-3.5" aria-hidden="true" />
                    Nueva
                  </Button>
                </div>
              </div>
            </header>

            <main id="admin-content" className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
              {view === "overview" ? (
                <OverviewView
                  posts={posts}
                  scheduledCount={scheduled.length}
                  persistence={persistence}
                  onNew={openNew}
                  onEdit={openEdit}
                  onPublish={publishPost}
                  onUnpublish={unpublishPost}
                  onDelete={deletePost}
                  onOpenPosts={() => navigate("posts")}
                />
              ) : null}

              {view === "posts" ? (
                <div className="mx-auto max-w-6xl">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-xs">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <Input
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Buscar por título, tema o etiqueta…"
                        aria-label="Buscar notas"
                        className="h-9 pl-9"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {filters.map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setFilter(item.value)}
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-xs transition-colors",
                            filter === item.value
                              ? "border-brand/40 bg-brand/10 text-brand"
                              : "border-border/70 text-muted-foreground hover:text-foreground",
                          )}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5">
                    {filteredPosts.length > 0 ? (
                      <AdminPostList
                        posts={filteredPosts}
                        onEdit={openEdit}
                        onPublish={publishPost}
                        onUnpublish={unpublishPost}
                        onDelete={deletePost}
                      />
                    ) : (
                      <EmptyPosts onCreate={openNew} filtered={posts.length > 0} />
                    )}
                  </div>
                </div>
              ) : null}

              {view === "scheduled" ? (
                <div className="mx-auto max-w-6xl">
                  {scheduled.length > 0 ? (
                    <AdminPostList
                      posts={scheduled}
                      onEdit={openEdit}
                      onPublish={publishPost}
                      onUnpublish={unpublishPost}
                      onDelete={deletePost}
                    />
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border/80 bg-card/30 px-6 py-16 text-center">
                      <CalendarClock
                        className="mx-auto size-6 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <p className="mt-4 font-serif text-2xl font-medium">
                        No hay notas programadas
                      </p>
                      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                        Crea una nota y usa “Programar” para dejarle una fecha y
                        hora.
                      </p>
                    </div>
                  )}
                </div>
              ) : null}

              {view === "settings" ? (
                <SettingsView
                  persistence={persistence}
                  userEmail={userEmail}
                  onReset={resetDemo}
                />
              ) : null}
            </main>
          </>
        )}
      </div>

      {notice ? (
        <div
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-brand/30 bg-card px-4 py-2 text-sm shadow-xl"
          role="status"
        >
          {notice}
        </div>
      ) : null}
    </div>
  );
}

function OverviewView({
  posts,
  scheduledCount,
  persistence,
  onNew,
  onEdit,
  onPublish,
  onUnpublish,
  onDelete,
  onOpenPosts,
}: {
  posts: AdminPost[];
  scheduledCount: number;
  persistence: "local" | "supabase";
  onNew: () => void;
  onEdit: (post: AdminPost) => void;
  onPublish: (post: AdminPost) => void;
  onUnpublish: (post: AdminPost) => void;
  onDelete: (post: AdminPost) => void;
  onOpenPosts: () => void;
}) {
  const isSupabase = persistence === "supabase";
  const published = posts.filter((post) => post.status === "published").length;
  const drafts = posts.filter((post) => post.status === "draft").length;
  const recent = [...posts]
    .sort((a, b) => (b.updatedAt || b.date).localeCompare(a.updatedAt || a.date))
    .slice(0, 4);

  const stats = [
    { label: "Total", value: posts.length },
    { label: "Publicadas", value: published },
    { label: "Programadas", value: scheduledCount },
    { label: "Borradores", value: drafts },
  ];

  return (
    <div className="mx-auto min-w-0 max-w-6xl space-y-8">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border/70 bg-card/50 p-5"
          >
            <p className="text-[0.62rem] tracking-[0.16em] text-muted-foreground uppercase">
              {stat.label}
            </p>
            <p className="mt-3 font-serif text-4xl font-medium tracking-[-0.04em]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Actividad</p>
              <h2 className="mt-2 font-serif text-2xl font-medium tracking-[-0.025em]">
                Últimas notas
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenPosts}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Ver todas
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4">
            {recent.length > 0 ? (
              <AdminPostList
                posts={recent}
                onEdit={onEdit}
                onPublish={onPublish}
                onUnpublish={onUnpublish}
                onDelete={onDelete}
              />
            ) : (
              <EmptyPosts onCreate={onNew} />
            )}
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-brand/20 bg-brand/5 p-5">
            <p className="eyebrow text-brand">
              {isSupabase ? "Backend" : "Siguiente paso"}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-medium">
              {isSupabase ? "Supabase conectado" : "Conectar Supabase"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {isSupabase
                ? "Las notas, los estados y las portadas se guardan en Supabase. El sitio público sigue leyendo MDX hasta que conectes la lectura pública."
                : "Este panel guarda todo en tu navegador. El siguiente paso es mover las notas, el estado y las portadas a Supabase."}
            </p>
            <p className="mt-4 font-mono text-[0.62rem] text-muted-foreground">
              {isSupabase
                ? "Auth + Postgres + Storage"
                : "docs/supabase-backend.md"}
            </p>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card/50 p-5">
            <p className="flex items-center gap-2 text-sm font-medium">
              <Database className="size-4 text-brand" aria-hidden="true" />
              {isSupabase ? "Backend online" : "Modo demo"}
            </p>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
              {isSupabase ? (
                <>
                  <li>· Datos en Postgres con RLS.</li>
                  <li>· Portadas en Supabase Storage.</li>
                  <li>· Sitio público aún en MDX.</li>
                </>
              ) : (
                <>
                  <li>· Los cambios viven en localStorage.</li>
                  <li>· El sitio público sigue leyendo MDX.</li>
                  <li>· Exporta cualquier nota a .mdx desde el editor.</li>
                </>
              )}
            </ul>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["published", "scheduled", "draft"] as AdminPostStatus[]).map(
              (status) => (
                <span
                  key={status}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[0.62rem]",
                    statusStyles[status],
                  )}
                >
                  {statusLabels[status]}
                </span>
              ),
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function SettingsView({
  persistence,
  userEmail,
  onReset,
}: {
  persistence: "local" | "supabase";
  userEmail?: string;
  onReset: () => void;
}) {
  const isSupabase = persistence === "supabase";

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="rounded-2xl border border-border/70 bg-card/50 p-6">
        <p className="eyebrow">
          {isSupabase ? "Backend conectado" : "Backend pendiente"}
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.03em]">
          {isSupabase ? "Supabase está conectado" : "Esto es un mock local"}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {isSupabase
            ? "Auth, Postgres y Storage están activos. El panel ya trabaja contra Supabase. El sitio público todavía lee MDX: para publicar en la web, exporta el .mdx o conecta la lectura pública a tu base de datos."
            : "Crear, activar, programar y exportar funciona en este navegador. No hay autenticación ni persistencia en servidor todavía. El documento de integración incluye el esquema de Supabase, RLS, Storage y el flujo de publicación."}
        </p>
        <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-lg border border-border/70 p-4">
            <p className="text-xs text-muted-foreground">Persistencia</p>
            <p className="mt-1 font-medium">
              {isSupabase ? "Supabase Postgres" : "localStorage"}
            </p>
            <p className="mt-1 font-mono text-[0.62rem] text-muted-foreground">
              {isSupabase
                ? userEmail ?? "Sesión autenticada"
                : ADMIN_POSTS_KEY}
            </p>
          </div>
          <div className="rounded-lg border border-border/70 p-4">
            <p className="text-xs text-muted-foreground">Sitio público</p>
            <p className="mt-1 font-medium">MDX en content/posts</p>
            <p className="mt-1 text-[0.62rem] text-muted-foreground">
              {isSupabase
                ? "Pendiente de migrar la lectura pública."
                : "Los cambios del panel no lo modifican."}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {isSupabase ? (
            <>
              <SignOutButton className="border border-border/70 px-3" />
              <Button asChild variant="ghost">
                <Link href="/">Volver al sitio</Link>
              </Button>
            </>
          ) : (
            <>
              <Button type="button" variant="outline" onClick={onReset}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Restablecer datos demo
              </Button>
              <Button asChild variant="ghost">
                <Link href="/">Volver al sitio</Link>
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 p-6">
        <h3 className="font-serif text-xl font-medium">
          {isSupabase ? "Siguiente paso" : "Checklist de conexión"}
        </h3>
        <ol className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground">
          {isSupabase ? (
            <>
              <li>1. Definir si el sitio público leerá Supabase o MDX.</li>
              <li>2. Configurar Deploy Hook o revalidación al publicar.</li>
              <li>3. Probar el cron de notas programadas.</li>
              <li>4. Revisar RLS con una cuenta no administradora.</li>
            </>
          ) : (
            <>
              <li>1. Crear proyecto y tablas en Supabase.</li>
              <li>2. Configurar Auth y roles de administrador.</li>
              <li>3. Crear bucket de portadas y políticas de Storage.</li>
              <li>4. Añadir las variables de entorno.</li>
              <li>5. Definir la estrategia de publicación programada.</li>
            </>
          )}
        </ol>
      </div>
    </div>
  );
}
