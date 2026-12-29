"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Download,
  ExternalLink,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Send,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, slugify, todayLocal } from "@/lib/utils";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  ADMIN_CATEGORIES,
  type AdminPost,
  type AdminPostStatus,
} from "./types";
import { downloadMdx, statusLabels, statusStyles, toDatetimeLocal } from "./utils";

const fieldClass =
  "h-9 rounded-lg border-border/80 bg-background shadow-none";
const textareaClass =
  "w-full rounded-lg border border-border/80 bg-background px-3 py-2.5 text-sm leading-relaxed outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-brand/50 focus:ring-2 focus:ring-brand/15";

// Límites del frontmatter público (lib/posts.ts). Si se superan, el build
// falla; y si se superan en el schema del admin, el guardado se rechaza.
const SEO_TITLE_MAX = 65;
const SEO_DESCRIPTION_MAX = 160;

function clampSeo(value: string, max: number) {
  const trimmed = value.trim();
  if (trimmed.length <= max) return trimmed;

  const cut = trimmed.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim();
}

type SaveMode = "save" | "publish" | "schedule";

export function AdminEditor({
  post,
  onSave,
  onCancel,
}: {
  post: AdminPost;
  onSave: (post: AdminPost) => void | Promise<void>;
  onCancel: () => void;
}) {
  const isNew = !post.id;
  const [form, setForm] = useState<AdminPost>({
    ...post,
    scheduledFor: toDatetimeLocal(post.scheduledFor),
  });
  const [tagsText, setTagsText] = useState(post.tags.join(", "));
  const [initialTags] = useState(post.tags.join(", "));
  const [initialSnapshot] = useState(() =>
    JSON.stringify({
      ...post,
      scheduledFor: toDatetimeLocal(post.scheduledFor),
    }),
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [coverError, setCoverError] = useState("");
  const [savingMode, setSavingMode] = useState<SaveMode | null>(null);
  const saving = savingMode !== null;

  const errorRef = useRef<HTMLParagraphElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState("");

  const dirty = useMemo(
    () =>
      JSON.stringify(form) !== initialSnapshot || tagsText !== initialTags,
    [form, tagsText, initialSnapshot, initialTags],
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!dirty) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  function handleCancel() {
    if (saving) return;
    if (
      dirty &&
      !window.confirm("Hay cambios sin guardar. ¿Quieres salir igualmente?")
    ) {
      return;
    }
    onCancel();
  }

  function update<K extends keyof AdminPost>(key: K, value: AdminPost[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateStatus(status: AdminPostStatus) {
    setForm((current) => ({
      ...current,
      status,
      scheduledFor:
        status === "scheduled" ? current.scheduledFor : "",
    }));
  }

  function insertSnippet(snippet: string) {
    const el = contentRef.current;
    const content = form.content;
    const start = el?.selectionStart ?? content.length;
    const end = el?.selectionEnd ?? start;

    const before = content.slice(0, start);
    const after = content.slice(end);
    const prefix = before === "" || before.endsWith("\n\n")
      ? ""
      : before.endsWith("\n")
        ? "\n"
        : "\n\n";

    const insertion = `${prefix}${snippet}\n\n`;
    update("content", `${before}${insertion}${after}`);

    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const position = before.length + insertion.length;
      el.setSelectionRange(position, position);
    });
  }

  async function handleImageUpload(file: File) {
    setImageError("");
    setUploadingImage(true);

    try {
      const supabase = getSupabaseBrowserClient();

      if (!supabase) {
        throw new Error("Supabase no está configurado.");
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("La sesión ha caducado. Vuelve a entrar.");
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const path = `${user.id}/contenido/${crypto.randomUUID()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("covers")
        .upload(path, file, { cacheControl: "31536000", upsert: false });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data } = supabase.storage.from("covers").getPublicUrl(path);
      const alt =
        file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() ||
        "Fotografía";

      insertSnippet(`![${alt}](${data.publicUrl})`);
    } catch (uploadError) {
      setImageError(
        uploadError instanceof Error
          ? uploadError.message
          : "No se pudo subir la imagen.",
      );
    } finally {
      setUploadingImage(false);
    }
  }

  function validate(target: AdminPost) {
    if (!target.title.trim()) return "La nota necesita un título.";
    if (target.title.trim().length < 5) {
      return "El título debe tener al menos 5 caracteres.";
    }
    if (!target.slug.trim()) return "La nota necesita un slug.";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(target.slug)) {
      return "El slug solo puede usar minúsculas, números y guiones.";
    }
    if (target.description.trim().length < 40) {
      return "La descripción debe tener al menos 40 caracteres.";
    }
    if (target.description.trim().length > 220) {
      return "La descripción no debe superar 220 caracteres.";
    }
    if (!target.cover.trim()) return "Añade una portada.";
    if (!target.coverAlt.trim()) {
      return "La portada necesita un texto alternativo.";
    }
    if (target.coverAlt.trim().length < 5) {
      return "El texto alternativo debe tener al menos 5 caracteres.";
    }
    if (!target.content.trim()) return "La nota está vacía.";
    if (target.tags.length < 1) {
      return "Añade al menos una etiqueta.";
    }
    if (target.tags.length > 6) {
      return "Máximo 6 etiquetas por nota. Quita alguna o combínalas.";
    }
    if (target.seoTitle.length < 10) {
      return "El título SEO debe tener al menos 10 caracteres.";
    }
    if (target.seoTitle.length > SEO_TITLE_MAX) {
      return `El título SEO no debe superar ${SEO_TITLE_MAX} caracteres.`;
    }
    if (target.seoDescription.length < 50) {
      return "La descripción SEO debe tener al menos 50 caracteres. Escribe una propia en el campo SEO.";
    }
    if (target.seoDescription.length > SEO_DESCRIPTION_MAX) {
      return `La descripción SEO no debe superar ${SEO_DESCRIPTION_MAX} caracteres.`;
    }
    if (target.status === "scheduled" && !target.scheduledFor) {
      return "Elige una fecha y hora para programar la nota.";
    }
    return "";
  }

  function showValidationError(message: string) {
    setError(message);
    requestAnimationFrame(() => {
      errorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      errorRef.current?.focus({ preventScroll: true });
    });
  }

  async function handleSave(mode: SaveMode) {
    if (saving || uploadingCover || uploadingImage) return;

    const today = todayLocal();
    const status: AdminPostStatus =
      mode === "publish"
        ? "published"
        : mode === "schedule"
          ? "scheduled"
          : form.status;

    const scheduledForIso =
      status === "scheduled" && form.scheduledFor
        ? new Date(form.scheduledFor).toISOString()
        : "";

    const target: AdminPost = {
      ...form,
      status,
      // Al publicar, la nota sale del taller: ya no está "en progreso".
      inProgress: status === "published" ? false : form.inProgress,
      tags: tagsText
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      seoTitle: form.seoTitle.trim() || clampSeo(form.title, SEO_TITLE_MAX),
      seoDescription:
        form.seoDescription.trim() ||
        clampSeo(form.description, SEO_DESCRIPTION_MAX),
      date:
        mode === "publish"
          ? today
          : status === "scheduled" && form.scheduledFor
            ? form.scheduledFor.slice(0, 10)
            : form.date || today,
      scheduledFor: scheduledForIso,
      updatedAt: new Date().toISOString(),
    };

    const validation = validate(target);
    if (validation) {
      showValidationError(validation);
      return;
    }

    setError("");
    setSavingMode(mode);

    try {
      await onSave(target);
    } finally {
      setSavingMode(null);
    }
  }

  const saveLabel =
    savingMode === "publish"
      ? "Publicando…"
      : savingMode === "schedule"
        ? "Programando…"
        : savingMode === "save"
          ? "Guardando…"
          : null;

  const descriptionLength = form.description.trim().length;
  const descriptionInvalid =
    descriptionLength > 0 &&
    (descriptionLength < 40 || descriptionLength > 220);
  const seoDescriptionInvalid =
    form.seoDescription.length > 0 &&
    (form.seoDescription.length < 50 ||
      form.seoDescription.length > SEO_DESCRIPTION_MAX);
  const tagsCount = tagsText
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean).length;

  const statusBadge = statusLabels[form.status];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-5">
        <div>
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Volver a las entradas
          </button>
          <p className="eyebrow mt-4">{isNew ? "Nueva entrada" : "Editar entrada"}</p>
          <h1 className="mt-2 max-w-2xl font-serif text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
            {form.title || "Sin título"}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex rounded-full border px-2 py-0.5 text-[0.62rem] font-medium",
                statusStyles[form.status],
              )}
            >
              {statusBadge}
            </span>
            <span className="text-[0.62rem] text-muted-foreground">
              {isNew ? "Aún no guardada" : `/${form.slug}`}
            </span>
            {dirty ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[0.62rem] text-amber-500">
                <span
                  className="size-1.5 rounded-full bg-current"
                  aria-hidden="true"
                />
                Cambios sin guardar
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {form.status === "published" && form.slug ? (
            <Button asChild variant="outline">
              <Link
                href={`/blog/${form.slug}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                Ver artículo
              </Link>
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={() => downloadMdx(form)}
            disabled={saving}
          >
            <Download className="size-4" aria-hidden="true" />
            Exportar MDX
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={() => handleSave("save")}
            disabled={saving || uploadingCover || uploadingImage}
          >
            {savingMode === "save" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            {savingMode === "save" ? "Guardando…" : "Guardar"}
          </Button>
        </div>
      </div>

      {error ? (
        <p
          ref={errorRef}
          tabIndex={-1}
          className="mt-5 flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive outline-none"
          role="alert"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>{error}</span>
        </p>
      ) : null}

      <div className="mt-7 grid gap-7 xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-10">
        <div className="space-y-5">
          <div>
            <label htmlFor="admin-title" className="text-sm font-medium">
              Título
            </label>
            <Input
              id="admin-title"
              value={form.title}
              onChange={(event) => {
                const title = event.target.value;
                update("title", title);
                if (!form.slug) update("slug", slugify(title));
              }}
              placeholder="Un título que se pueda leer"
              className={cn(fieldClass, "mt-2 h-11 font-serif text-lg")}
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="admin-slug" className="text-sm font-medium">
                Slug
              </label>
              <button
                type="button"
                onClick={() => update("slug", slugify(form.title))}
                className="text-[0.68rem] text-brand transition-colors hover:text-brand/75"
              >
                Generar desde el título
              </button>
            </div>
            <Input
              id="admin-slug"
              value={form.slug}
              onChange={(event) =>
                update("slug", slugify(event.target.value))
              }
              placeholder="mi-nueva-nota"
              className={cn(fieldClass, "mt-2 font-mono text-xs")}
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="admin-description" className="text-sm font-medium">
                Descripción
              </label>
              <span
                className={cn(
                  "text-[0.62rem]",
                  descriptionInvalid
                    ? "text-destructive"
                    : "text-muted-foreground",
                )}
              >
                {form.description.length}/220
              </span>
            </div>
            <textarea
              id="admin-description"
              rows={3}
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="Una descripción breve para las tarjetas y los buscadores."
              className={cn(textareaClass, "mt-2")}
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="admin-mdx" className="text-sm font-medium">
                Contenido MDX
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 px-2.5 py-1 text-[0.65rem] font-medium text-muted-foreground transition-colors hover:border-brand/40 hover:text-brand disabled:opacity-60"
                >
                  {uploadingImage ? (
                    <Loader2
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <ImagePlus className="size-3.5" aria-hidden="true" />
                  )}
                  {uploadingImage ? "Subiendo…" : "Insertar foto"}
                </button>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void handleImageUpload(file);
                    event.target.value = "";
                  }}
                />
                <span className="text-[0.62rem] text-muted-foreground">
                  Markdown + componentes
                </span>
              </div>
            </div>
            <textarea
              id="admin-mdx"
              ref={contentRef}
              rows={22}
              value={form.content}
              onChange={(event) => update("content", event.target.value)}
              placeholder={"<Lead>\nUna entradilla...\n</Lead>\n\n## Primera sección\n\nEscribe aquí."}
              className={cn(
                textareaClass,
                "mt-2 min-h-[28rem] font-mono text-[0.78rem] leading-[1.8]",
              )}
            />
            {imageError ? (
              <p className="mt-2 text-[0.65rem] text-destructive" role="alert">
                {imageError}
              </p>
            ) : (
              <p className="mt-2 text-[0.6rem] leading-relaxed text-muted-foreground">
                «Insertar foto» sube la imagen a Supabase Storage y añade
                <code className="mx-1 rounded bg-muted/60 px-1">
                  ![texto alternativo](url)
                </code>
                en la posición del cursor. También puedes pegar la URL de una
                imagen existente.
              </p>
            )}
          </div>
        </div>

        <aside className="space-y-5">
          <section className="rounded-xl border border-border/70 bg-card/50 p-4">
            <h2 className="text-sm font-medium">Publicación</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="admin-status" className="text-xs text-muted-foreground">
                  Estado
                </label>
                <select
                  id="admin-status"
                  value={form.status}
                  onChange={(event) =>
                    updateStatus(event.target.value as AdminPostStatus)
                  }
                  className="mt-1.5 h-9 w-full rounded-lg border border-border/80 bg-background px-2.5 text-sm outline-none focus:border-brand/50"
                >
                  <option value="draft">Borrador</option>
                  <option value="scheduled">Programada</option>
                  <option value="published">Publicada</option>
                </select>
              </div>

              <div>
                <label htmlFor="admin-date" className="text-xs text-muted-foreground">
                  Fecha de publicación
                </label>
                <Input
                  id="admin-date"
                  type="date"
                  value={form.date}
                  onChange={(event) => update("date", event.target.value)}
                  className={cn(fieldClass, "mt-1.5")}
                />
              </div>

              {form.status === "scheduled" ? (
                <div>
                  <label
                    htmlFor="admin-scheduled"
                    className="text-xs text-muted-foreground"
                  >
                    Programada para
                  </label>
                  <Input
                    id="admin-scheduled"
                    type="datetime-local"
                    value={form.scheduledFor}
                    onChange={(event) =>
                      update("scheduledFor", event.target.value)
                    }
                    className={cn(fieldClass, "mt-1.5")}
                  />
                </div>
              ) : null}

              <label className="flex items-center gap-2 pt-1 text-sm">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) => update("featured", event.target.checked)}
                  className="size-4 accent-[var(--brand)]"
                />
                Destacar en la portada
              </label>

              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.inProgress && form.status !== "published"}
                  disabled={form.status === "published"}
                  onChange={(event) =>
                    update("inProgress", event.target.checked)
                  }
                  className="mt-0.5 size-4 accent-[var(--brand)] disabled:opacity-50"
                />
                <span>
                  En el taller
                  <span className="mt-0.5 block text-[0.6rem] leading-relaxed text-muted-foreground">
                    {form.status === "published"
                      ? "Al estar publicada ya no aparece en el taller."
                      : "Se ve en la portada con foto, título y descripción, sin publicar el contenido. No hace falta cambiar el estado."}
                  </span>
                </span>
              </label>
            </div>
          </section>

          <section className="rounded-xl border border-border/70 bg-card/50 p-4">
            <h2 className="text-sm font-medium">Portada</h2>
            <div
              className="mt-3 aspect-[16/9] overflow-hidden rounded-lg border border-border/60 bg-muted bg-cover bg-center"
              style={{
                backgroundImage: previewUrl || form.cover
                  ? `url("${previewUrl || form.cover}")`
                  : undefined,
              }}
            >
              {!previewUrl && !form.cover ? (
                <span className="flex h-full items-center justify-center text-muted-foreground">
                  <ImageIcon className="size-5" aria-hidden="true" />
                </span>
              ) : null}
            </div>
            <div className="mt-3">
              <label htmlFor="admin-cover" className="text-xs text-muted-foreground">
                Ruta de la imagen
              </label>
              <Input
                id="admin-cover"
                value={form.cover}
                onChange={(event) => update("cover", event.target.value)}
                placeholder="/images/covers/mi-nota.jpg"
                className={cn(fieldClass, "mt-1.5 font-mono text-[0.68rem]")}
              />
            </div>
            <div>
              <label htmlFor="admin-cover-alt" className="mt-3 block text-xs text-muted-foreground">
                Texto alternativo
              </label>
              <Input
                id="admin-cover-alt"
                value={form.coverAlt}
                onChange={(event) => update("coverAlt", event.target.value)}
                placeholder="Describe la imagen"
                className={cn(fieldClass, "mt-1.5")}
              />
            </div>
            <label
              className={cn(
                "mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border/80 px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-brand/40 hover:text-brand",
                (uploadingCover || saving) && "pointer-events-none opacity-60",
              )}
            >
              {uploadingCover ? (
                <Loader2
                  className="size-3.5 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Upload className="size-3.5" aria-hidden="true" />
              )}
              {uploadingCover ? "Subiendo portada…" : "Subir portada (vista previa)"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={uploadingCover || saving}
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;

                  setPreviewUrl(URL.createObjectURL(file));
                  setCoverError("");

                  setUploadingCover(true);
                  try {
                    const supabase = getSupabaseBrowserClient();

                    if (!supabase) {
                      throw new Error("Supabase no está configurado.");
                    }

                    const {
                      data: { user },
                    } = await supabase.auth.getUser();

                    if (!user) {
                      throw new Error("La sesión ha caducado. Vuelve a entrar.");
                    }

                    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
                    const path = `${user.id}/${crypto.randomUUID()}-${safeName}`;
                    const { error: uploadError } = await supabase.storage
                      .from("covers")
                      .upload(path, file, {
                        cacheControl: "31536000",
                        upsert: false,
                      });

                    if (uploadError) {
                      throw new Error(uploadError.message);
                    }

                    const { data } = supabase.storage
                      .from("covers")
                      .getPublicUrl(path);
                    update("cover", data.publicUrl);
                  } catch (uploadError) {
                    setPreviewUrl(null);
                    setCoverError(
                      uploadError instanceof Error
                        ? uploadError.message
                        : "No se pudo subir la portada.",
                    );
                  } finally {
                    setUploadingCover(false);
                  }
                }}
              />
            </label>
            <p className="mt-2 text-[0.6rem] leading-relaxed text-muted-foreground">
              {uploadingCover
                ? "Subiendo la portada a Supabase Storage…"
                : "La imagen se sube al bucket covers de Supabase."}
            </p>
            {coverError ? (
              <p className="mt-2 text-[0.65rem] text-destructive" role="alert">
                {coverError}
              </p>
            ) : null}
          </section>

          <section className="rounded-xl border border-border/70 bg-card/50 p-4">
            <h2 className="text-sm font-medium">Organización</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="admin-category" className="text-xs text-muted-foreground">
                  Categoría
                </label>
                <select
                  id="admin-category"
                  value={form.category}
                  onChange={(event) => update("category", event.target.value)}
                  className="mt-1.5 h-9 w-full rounded-lg border border-border/80 bg-background px-2.5 text-sm outline-none focus:border-brand/50"
                >
                  {ADMIN_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="admin-tags" className="text-xs text-muted-foreground">
                    Etiquetas separadas por comas
                  </label>
                  <span
                    className={cn(
                      "text-[0.6rem]",
                      tagsCount > 6
                        ? "text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    {tagsCount}/6
                  </span>
                </div>
                <Input
                  id="admin-tags"
                  value={tagsText}
                  onChange={(event) => setTagsText(event.target.value)}
                  placeholder="series, nostalgia"
                  className={cn(fieldClass, "mt-1.5")}
                />
              </div>
              <div>
                <label htmlFor="admin-author" className="text-xs text-muted-foreground">
                  Autor
                </label>
                <Input
                  id="admin-author"
                  value={form.author}
                  onChange={(event) => update("author", event.target.value)}
                  className={cn(fieldClass, "mt-1.5")}
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border/70 bg-card/50 p-4">
            <h2 className="text-sm font-medium">SEO</h2>
            <div className="mt-4 space-y-3">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="admin-seo-title" className="text-xs text-muted-foreground">
                    Título SEO
                  </label>
                  <span
                    className={cn(
                      "text-[0.6rem]",
                      form.seoTitle.length > 0 &&
                        form.seoTitle.length < 10
                        ? "text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    {form.seoTitle.length}/{SEO_TITLE_MAX}
                  </span>
                </div>
                <Input
                  id="admin-seo-title"
                  value={form.seoTitle}
                  maxLength={SEO_TITLE_MAX}
                  onChange={(event) => update("seoTitle", event.target.value)}
                  placeholder="Se autocompleta con el título (recortado)"
                  className={cn(fieldClass, "mt-1.5")}
                />
              </div>
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="admin-seo-description" className="text-xs text-muted-foreground">
                    Descripción SEO
                  </label>
                  <span
                    className={cn(
                      "text-[0.6rem]",
                      seoDescriptionInvalid
                        ? "text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    {form.seoDescription.length}/{SEO_DESCRIPTION_MAX}
                  </span>
                </div>
                <textarea
                  id="admin-seo-description"
                  rows={4}
                  value={form.seoDescription}
                  maxLength={SEO_DESCRIPTION_MAX}
                  onChange={(event) =>
                    update("seoDescription", event.target.value)
                  }
                  placeholder="Se autocompleta con la descripción (recortada)"
                  className={cn(textareaClass, "mt-1.5 text-xs")}
                />
              </div>
            </div>
          </section>
        </aside>
      </div>

      <div className="mt-7 flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Los cambios se guardan en Supabase. El sitio público se reconstruye
          con las notas publicadas.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleSave("schedule")}
            disabled={saving || uploadingCover || uploadingImage}
          >
            {savingMode === "schedule" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <CalendarClock className="size-4" aria-hidden="true" />
            )}
            {savingMode === "schedule" ? "Programando…" : "Programar"}
          </Button>
          <Button
            type="button"
            onClick={() => handleSave("publish")}
            disabled={saving || uploadingCover || uploadingImage}
          >
            {savingMode === "publish" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            {savingMode === "publish" ? "Publicando…" : "Publicar ahora"}
          </Button>
        </div>
      </div>

      {saveLabel && saving ? (
        <p className="sr-only" role="status" aria-live="polite">
          {saveLabel}
        </p>
      ) : null}
    </div>
  );
}
