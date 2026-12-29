"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  Database,
  ExternalLink,
  FileText,
  LayoutDashboard,
  Loader2,
  MessageSquare,
  Plus,
  Search,
  Settings,
} from "lucide-react";

import {
  approveComment,
  deleteComment,
  deleteSupabasePost,
  importMdxPosts,
  publishSupabasePost,
  rejectComment,
  saveSupabasePost,
  unpublishSupabasePost,
} from "@/app/admin/actions";
import {
  AdminToast,
  AdminToastViewport,
  type ToastItem,
  type ToastTone,
} from "@/components/admin/admin-toast";
import {
  AdminPostList,
  EmptyPosts,
} from "@/components/admin/admin-post-list";
import {
  AdminCommentsSkeleton,
  AdminEditorSkeleton,
} from "@/components/admin/admin-skeleton";
import { SignOutButton } from "@/components/admin/sign-out-button";
import {
  createEmptyPost,
  type AdminPost,
  type AdminPostBusyAction,
  type AdminPostStatus,
} from "@/components/admin/types";
import { statusLabels, statusStyles } from "@/components/admin/utils";
import type { AdminComment } from "@/lib/comments";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const AdminEditor = dynamic(
  () =>
    import("@/components/admin/admin-editor").then((mod) => mod.AdminEditor),
  { loading: () => <AdminEditorSkeleton /> },
);

const CommentsPanel = dynamic(
  () =>
    import("@/components/admin/comments-panel").then(
      (mod) => mod.CommentsPanel,
    ),
  { loading: () => <AdminCommentsSkeleton /> },
);

type View = "overview" | "posts" | "scheduled" | "comments" | "settings" | "editor";

const viewTitles: Record<Exclude<View, "editor">, string> = {
  overview: "Resumen",
  posts: "Entradas",
  scheduled: "Programadas",
  comments: "Comentarios",
  settings: "Ajustes",
};

const filters: Array<{ value: "all" | AdminPostStatus; label: string }> = [
  { value: "all", label: "Todas" },
  { value: "published", label: "Publicadas" },
  { value: "scheduled", label: "Programadas" },
  { value: "draft", label: "Borradores" },
];

export function AdminApp({
  initialPosts,
  initialComments,
  userEmail,
}: {
  initialPosts: AdminPost[];
  initialComments: AdminComment[];
  userEmail?: string;
}) {
  const [posts, setPosts] = useState<AdminPost[]>(initialPosts);
  const [comments, setComments] = useState<AdminComment[]>(initialComments);
  const [view, setView] = useState<View>("overview");
  const [editingPost, setEditingPost] = useState<AdminPost | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | AdminPostStatus>("all");
  const [notices, setNotices] = useState<ToastItem[]>([]);
  const toastId = useRef(0);
  const [busyPost, setBusyPost] = useState<{
    id: string;
    action: AdminPostBusyAction;
  } | null>(null);
  const [importing, setImporting] = useState(false);

  const dismissNotice = useCallback((id: number) => {
    setNotices((current) => current.filter((notice) => notice.id !== id));
  }, []);

  const scheduled = posts.filter((post) => post.status === "scheduled");
  const pendingComments = comments.filter(
    (comment) => comment.status === "pending",
  ).length;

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

  function showNotice(
    message: string,
    tone: ToastTone = "success",
    title?: string,
  ) {
    const id = ++toastId.current;
    setNotices((current) => [
      ...current.slice(-2),
      { id, message, tone, title },
    ]);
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
      const result = await saveSupabasePost(post);

      if (!result.ok) {
        showNotice(result.error, "error", "No se guardó la nota");
        return;
      }

      const next = result.data;

      setPosts((current) =>
        isNew
          ? [next, ...current]
          : current.map((candidate) =>
              candidate.id === next.id ? next : candidate,
            ),
      );
      setEditingPost(null);
      setView("posts");

      if (result.warning) {
        showNotice(result.warning, "warning", "Guardada con avisos");
        return;
      }

      showNotice(
        next.status === "published"
          ? "La nota ya está visible en el sitio."
          : next.status === "scheduled"
            ? "La nota se publicará en la fecha indicada."
            : "El borrador se guardó correctamente.",
        "success",
        next.status === "published"
          ? "Nota publicada"
          : next.status === "scheduled"
            ? "Nota programada"
            : "Borrador guardado",
      );
    } catch (error) {
      showNotice(
        error instanceof Error ? error.message : "No se pudo guardar la nota.",
        "error",
        "No se guardó la nota",
      );
    }
  }

  async function publishPost(post: AdminPost) {
    if (busyPost) return;
    setBusyPost({ id: post.id, action: "publish" });
    try {
      const result = await publishSupabasePost(post.id);

      if (!result.ok) {
        showNotice(result.error, "error", "No se publicó la nota");
        return;
      }

      const next = result.data;

      setPosts((current) =>
        current.map((candidate) =>
          candidate.id === post.id ? next : candidate,
        ),
      );
      showNotice(`«${post.title}» ya está visible en el sitio.`, "success", "Nota publicada");
    } catch (error) {
      showNotice(
        error instanceof Error ? error.message : "No se pudo publicar la nota.",
        "error",
        "No se publicó la nota",
      );
    } finally {
      setBusyPost(null);
    }
  }

  async function unpublishPost(post: AdminPost) {
    if (busyPost) return;
    setBusyPost({ id: post.id, action: "unpublish" });
    try {
      const result = await unpublishSupabasePost(post.id);

      if (!result.ok) {
        showNotice(result.error, "error", "No se despublicó la nota");
        return;
      }

      const next = result.data;

      setPosts((current) =>
        current.map((candidate) =>
          candidate.id === post.id ? next : candidate,
        ),
      );
      showNotice(
        `«${post.title}» pasó a borrador.`,
        "success",
        "Nota despublicada",
      );
    } catch (error) {
      showNotice(
        error instanceof Error ? error.message : "No se pudo despublicar la nota.",
        "error",
        "No se despublicó la nota",
      );
    } finally {
      setBusyPost(null);
    }
  }

  async function importPosts() {
    if (importing) return;

    setImporting(true);
    try {
      const result = await importMdxPosts();

      if (!result.ok) {
        showNotice(result.error, "error", "No se importaron las notas");
        return;
      }

      const { imported, posts: next } = result.data;
      setPosts(next);
      setView("posts");
      showNotice(
        imported > 0
          ? `${imported} nota(s) importada(s) desde MDX.`
          : "No había notas nuevas que importar.",
        imported > 0 ? "success" : "info",
        imported > 0 ? "Importación completada" : "Sin cambios",
      );
    } catch (error) {
      showNotice(
        error instanceof Error ? error.message : "No se pudieron importar las notas.",
        "error",
        "No se importaron las notas",
      );
    } finally {
      setImporting(false);
    }
  }

  async function deletePost(post: AdminPost) {
    if (!window.confirm(`¿Eliminar «${post.title}»? Se borrará de Supabase.`)) {
      return;
    }

    if (busyPost) return;
    setBusyPost({ id: post.id, action: "delete" });
    try {
      const result = await deleteSupabasePost(post.id);

      if (!result.ok) {
        showNotice(result.error, "error", "No se eliminó la nota");
        return;
      }

      setPosts((current) =>
        current.filter((candidate) => candidate.id !== post.id),
      );
      showNotice(`«${post.title}» se borró de Supabase.`, "success", "Nota eliminada");
    } catch (error) {
      showNotice(
        error instanceof Error ? error.message : "No se pudo eliminar la nota.",
        "error",
        "No se eliminó la nota",
      );
    } finally {
      setBusyPost(null);
    }
  }

  async function moderateComment(
    id: string,
    action: (id: string) => Promise<
      { ok: true; data: AdminComment } | { ok: false; error: string }
    >,
  ): Promise<string | null> {
    try {
      const result = await action(id);

      if (!result.ok) {
        showNotice(result.error, "error", "No se actualizó el comentario");
        return result.error;
      }

      const next = result.data;
      setComments((current) =>
        current.map((candidate) => (candidate.id === id ? next : candidate)),
      );
      showNotice(
        next.status === "approved"
          ? "El comentario ya se muestra en el sitio."
          : "El comentario quedó oculto.",
        "success",
        next.status === "approved"
          ? "Comentario aprobado"
          : "Comentario rechazado",
      );
      return null;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo moderar el comentario.";
      showNotice(message, "error", "No se actualizó el comentario");
      return message;
    }
  }

  async function removeComment(id: string): Promise<string | null> {
    try {
      const result = await deleteComment(id);

      if (!result.ok) {
        showNotice(result.error, "error", "No se eliminó el comentario");
        return result.error;
      }

      // Al borrar un comentario, la FK on delete cascade borra también sus
      // respuestas; replicamos ese efecto en el estado local.
      const removed = new Set<string>([id]);
      let grew = true;
      while (grew) {
        grew = false;
        for (const comment of comments) {
          if (
            comment.parentId &&
            removed.has(comment.parentId) &&
            !removed.has(comment.id)
          ) {
            removed.add(comment.id);
            grew = true;
          }
        }
      }

      setComments((current) =>
        current.filter((candidate) => !removed.has(candidate.id)),
      );
      showNotice(
        "El comentario y sus respuestas se borraron.",
        "success",
        "Comentario eliminado",
      );
      return null;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el comentario.";
      showNotice(message, "error", "No se eliminó el comentario");
      return message;
    }
  }

  const navItems: Array<{
    id: Exclude<View, "editor">;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }> = [
    { id: "overview", label: "Resumen", icon: LayoutDashboard },
    { id: "posts", label: "Entradas", icon: FileText, count: posts.length },
    {
      id: "scheduled",
      label: "Programadas",
      icon: CalendarClock,
      count: scheduled.length,
    },
    {
      id: "comments",
      label: "Comentarios",
      icon: MessageSquare,
      count: pendingComments,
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

          <Button
            type="button"
            onClick={openNew}
            className="mt-4 w-full justify-start"
          >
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
          <div className="mt-3">
            <p className="truncate text-[0.6rem] text-muted-foreground">
              {userEmail ?? "Sesión de Supabase"}
            </p>
            <SignOutButton className="mt-1 h-auto px-0 text-[0.65rem] text-muted-foreground" />
          </div>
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
          <main
            id="admin-content"
            className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8"
          >
            <AdminEditor
              key={editingPost.id || "new"}
              post={editingPost}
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
                          : view === "comments"
                            ? "Revisa lo que dejan tus lectores; los comentarios se publican solos."
                            : "Conexión con Supabase y estado del panel."}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-2.5 py-1 text-[0.62rem] text-brand">
                    <span className="size-1.5 rounded-full bg-current" />
                    Supabase
                  </span>
                  <Button type="button" onClick={openNew} size="sm">
                    <Plus className="size-3.5" aria-hidden="true" />
                    Nueva
                  </Button>
                </div>
              </div>
            </header>

            <main
              id="admin-content"
              className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8"
            >
              {view === "overview" ? (
                <OverviewView
                  posts={posts}
                  scheduledCount={scheduled.length}
                  busy={busyPost}
                  onNew={openNew}
                  onEdit={openEdit}
                  onPublish={publishPost}
                  onUnpublish={unpublishPost}
                  onDelete={deletePost}
                  onOpenPosts={() => navigate("posts")}
                  onImport={importPosts}
                  importing={importing}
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
                        busy={busyPost}
                        onEdit={openEdit}
                        onPublish={publishPost}
                        onUnpublish={unpublishPost}
                        onDelete={deletePost}
                      />
                    ) : (
                      <EmptyPosts
                        onCreate={openNew}
                        filtered={posts.length > 0}
                        onImport={importPosts}
                        importing={importing}
                      />
                    )}
                  </div>
                </div>
              ) : null}

              {view === "scheduled" ? (
                <div className="mx-auto max-w-6xl">
                  {scheduled.length > 0 ? (
                    <AdminPostList
                      posts={scheduled}
                      busy={busyPost}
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

              {view === "comments" ? (
                <CommentsPanel
                  comments={comments}
                  onApprove={(id) => moderateComment(id, approveComment)}
                  onReject={(id) => moderateComment(id, rejectComment)}
                  onDelete={removeComment}
                />
              ) : null}

              {view === "settings" ? (
                <SettingsView
                  userEmail={userEmail}
                  onImport={importPosts}
                  importing={importing}
                />
              ) : null}
            </main>
          </>
        )}
      </div>

      {notices.length > 0 ? (
        <AdminToastViewport>
          {notices.map((notice) => (
            <AdminToast
              key={notice.id}
              title={notice.title}
              message={notice.message}
              tone={notice.tone}
              onDismiss={() => dismissNotice(notice.id)}
            />
          ))}
        </AdminToastViewport>
      ) : null}
    </div>
  );
}

function OverviewView({
  posts,
  scheduledCount,
  busy,
  onNew,
  onEdit,
  onPublish,
  onUnpublish,
  onDelete,
  onOpenPosts,
  onImport,
  importing,
}: {
  posts: AdminPost[];
  scheduledCount: number;
  busy: { id: string; action: AdminPostBusyAction } | null;
  onNew: () => void;
  onEdit: (post: AdminPost) => void;
  onPublish: (post: AdminPost) => void;
  onUnpublish: (post: AdminPost) => void;
  onDelete: (post: AdminPost) => void;
  onOpenPosts: () => void;
  onImport: () => void;
  importing: boolean;
}) {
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
                busy={busy}
                onEdit={onEdit}
                onPublish={onPublish}
                onUnpublish={onUnpublish}
                onDelete={onDelete}
              />
            ) : (
              <EmptyPosts
                onCreate={onNew}
                onImport={onImport}
                importing={importing}
              />
            )}
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-brand/20 bg-brand/5 p-5">
            <p className="eyebrow text-brand">Backend</p>
            <h2 className="mt-2 font-serif text-2xl font-medium">
              Supabase conectado
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Las notas, los estados y las portadas se guardan en Supabase. El
              sitio público se reconstruye con las notas publicadas.
            </p>
            <p className="mt-4 font-mono text-[0.62rem] text-muted-foreground">
              Auth + Postgres + Storage
            </p>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card/50 p-5">
            <p className="flex items-center gap-2 text-sm font-medium">
              <Database className="size-4 text-brand" aria-hidden="true" />
              Backend online
            </p>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
              <li>· Datos en Postgres con RLS.</li>
              <li>· Portadas en Supabase Storage.</li>
              <li>· Publicación programada con pg_cron.</li>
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
  userEmail,
  onImport,
  importing,
}: {
  userEmail?: string;
  onImport: () => void;
  importing: boolean;
}) {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="rounded-2xl border border-border/70 bg-card/50 p-6">
        <p className="eyebrow">Backend conectado</p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.03em]">
          Supabase está conectado
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Auth, Postgres y Storage están activos. El panel trabaja directamente
          contra la base de datos. El sitio público se genera desde las notas
          publicadas sincronizadas en el build.
        </p>
        <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-lg border border-border/70 p-4">
            <p className="text-xs text-muted-foreground">Persistencia</p>
            <p className="mt-1 font-medium">Supabase Postgres</p>
            <p className="mt-1 truncate font-mono text-[0.62rem] text-muted-foreground">
              {userEmail ?? "Sesión autenticada"}
            </p>
          </div>
          <div className="rounded-lg border border-border/70 p-4">
            <p className="text-xs text-muted-foreground">Sitio público</p>
            <p className="mt-1 font-medium">MDX sincronizado</p>
            <p className="mt-1 text-[0.62rem] text-muted-foreground">
              Se actualiza al reconstruir el sitio.
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onImport}
            disabled={importing}
          >
            {importing ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Importando…
              </>
            ) : (
              "Importar notas MDX"
            )}
          </Button>
          <SignOutButton className="border border-border/70 px-3" />
          <Button asChild variant="ghost">
            <Link href="/">Volver al sitio</Link>
          </Button>
        </div>
        <p className="mt-3 text-[0.65rem] leading-relaxed text-muted-foreground">
          Importa a Supabase las notas manuales de <code>content/posts</code>.
          No sobrescribe notas que ya existan con el mismo slug.
        </p>
      </div>

      <div className="rounded-2xl border border-border/70 p-6">
        <h3 className="font-serif text-xl font-medium">Siguiente paso</h3>
        <ol className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground">
          <li>1. Configurar el Deploy Hook para reconstruir al publicar.</li>
          <li>2. Probar el cron de notas programadas.</li>
          <li>3. Revisar RLS con una cuenta no administradora.</li>
          <li>
            4. En local, ejecutar <code>npm run sync:supabase</code> para ver
            las notas publicadas.
          </li>
        </ol>
      </div>
    </div>
  );
}
