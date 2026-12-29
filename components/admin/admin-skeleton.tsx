import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function SkeletonBar({
  className,
  rounded = "rounded-md",
}: {
  className?: string;
  rounded?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("admin-skeleton", rounded, className)}
    />
  );
}

function SkeletonShell({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex min-h-dvh flex-1"
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Cargando el panel…</span>

      {/* Barra lateral */}
      <aside
        aria-hidden="true"
        className="hidden w-64 shrink-0 flex-col border-r border-border/70 bg-card/30 lg:flex"
      >
        <div className="border-b border-border/70 p-5">
          <SkeletonBar className="h-6 w-32" />
          <SkeletonBar className="mt-2 h-2 w-40" />
        </div>
        <div className="flex-1 space-y-2 p-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 px-3 py-2">
              <SkeletonBar className="size-4 shrink-0" />
              <SkeletonBar
                className={cn(
                  "h-3.5",
                  ["w-20", "w-24", "w-24", "w-28", "w-16"][index],
                )}
              />
              <SkeletonBar className="ml-auto h-2.5 w-5" />
            </div>
          ))}
          <SkeletonBar className="mt-4 h-9 w-full rounded-lg" />
        </div>
        <div className="border-t border-border/70 p-4">
          <SkeletonBar className="h-3 w-24" />
          <SkeletonBar className="mt-3 h-2 w-32" />
          <SkeletonBar className="mt-2 h-2.5 w-20" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Cabecera móvil */}
        <div
          aria-hidden="true"
          className="border-b border-border/70 px-4 py-3 lg:hidden"
        >
          <div className="flex items-center justify-between gap-4">
            <SkeletonBar className="h-5 w-28" />
            <SkeletonBar className="h-3 w-16" />
          </div>
          <div className="mt-3 flex gap-2 overflow-hidden">
            {Array.from({ length: 3 }).map((_, index) => (
              <SkeletonBar
                key={index}
                className="h-7 w-20 shrink-0"
                rounded="rounded-full"
              />
            ))}
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}

function PanelHeaderSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="border-b border-border/70 px-4 py-5 sm:px-6 lg:px-8 lg:py-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SkeletonBar className="h-2.5 w-24" />
          <SkeletonBar className="mt-3 h-9 w-48" />
          <SkeletonBar className="mt-2 h-3 w-64" />
        </div>
        <div className="flex items-center gap-2">
          <SkeletonBar className="h-6 w-24" rounded="rounded-full" />
          <SkeletonBar className="h-9 w-24 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function AdminListSkeleton({
  rows = 4,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "min-w-0 overflow-hidden rounded-2xl border border-border/70 bg-card/60",
        className,
      )}
    >
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className={cn(
            "flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between",
            index > 0 && "border-t border-border/70",
          )}
        >
          <div className="flex min-w-0 gap-4">
            <SkeletonBar className="hidden h-16 w-24 shrink-0 rounded-lg sm:block" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex gap-2">
                <SkeletonBar className="h-4 w-16" rounded="rounded-full" />
                <SkeletonBar className="h-4 w-12" rounded="rounded-full" />
              </div>
              <SkeletonBar className="h-5 w-2/3 sm:w-1/2" />
              <SkeletonBar className="h-3 w-4/5 sm:w-3/5" />
              <SkeletonBar className="h-2.5 w-40" />
            </div>
          </div>
          <div className="hidden gap-1 lg:flex">
            {Array.from({ length: 4 }).map((_, dot) => (
              <SkeletonBar key={dot} className="size-8 rounded-md" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminCommentsSkeleton({
  rows = 3,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("mx-auto max-w-4xl", className)}
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Cargando comentarios…</span>
      <div className="flex gap-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonBar
            key={index}
            className="h-7 w-20"
            rounded="rounded-full"
          />
        ))}
      </div>
      <div className="mt-5 space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-border/70 bg-card/40 p-4"
          >
            <div className="flex items-center gap-3">
              <SkeletonBar className="h-3.5 w-24" />
              <SkeletonBar className="h-4 w-16" rounded="rounded-full" />
              <SkeletonBar className="h-3 w-28" />
            </div>
            <div className="mt-4 space-y-2">
              <SkeletonBar className="h-3.5 w-full" />
              <SkeletonBar className="h-3.5 w-4/5" />
            </div>
            <div className="mt-4 flex gap-2">
              <SkeletonBar className="h-7 w-20 rounded-lg" />
              <SkeletonBar className="h-7 w-20 rounded-lg" />
              <SkeletonBar className="h-7 w-24 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminEditorSkeleton() {
  return (
    <div
      className="mx-auto max-w-6xl"
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Cargando el editor…</span>
      <div aria-hidden="true" className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-5">
          <div>
            <SkeletonBar className="h-3 w-28" />
            <SkeletonBar className="mt-4 h-2.5 w-24" />
            <SkeletonBar className="mt-3 h-10 w-72 max-w-full" />
            <div className="mt-3 flex gap-2">
              <SkeletonBar className="h-4 w-16" rounded="rounded-full" />
              <SkeletonBar className="h-4 w-24" />
            </div>
          </div>
          <div className="flex gap-2">
            <SkeletonBar className="h-9 w-32 rounded-lg" />
            <SkeletonBar className="h-9 w-24 rounded-lg" />
            <SkeletonBar className="h-9 w-24 rounded-lg" />
          </div>
        </div>

        <div className="mt-7 grid gap-7 xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-10">
          <div className="space-y-5">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index}>
                <SkeletonBar className="h-3.5 w-20" />
                <SkeletonBar className="mt-2 h-11 w-full rounded-lg" />
              </div>
            ))}
            <div>
              <SkeletonBar className="h-3.5 w-24" />
              <SkeletonBar className="mt-2 h-24 w-full rounded-lg" />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <SkeletonBar className="h-3.5 w-28" />
                <SkeletonBar className="h-6 w-28 rounded-lg" />
              </div>
              <SkeletonBar className="mt-2 h-[28rem] w-full rounded-lg" />
            </div>
          </div>

          <div className="space-y-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="rounded-xl border border-border/70 bg-card/50 p-4"
              >
                <SkeletonBar className="h-4 w-24" />
                <SkeletonBar className="mt-4 h-9 w-full rounded-lg" />
                <SkeletonBar className="mt-3 h-9 w-full rounded-lg" />
                <SkeletonBar className="mt-3 h-3 w-2/3" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminPanelSkeleton() {
  return (
    <SkeletonShell>
      <PanelHeaderSkeleton />

      <main aria-hidden="true" className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-border/70 bg-card/50 p-5"
              >
                <SkeletonBar className="h-2.5 w-16" />
                <SkeletonBar className="mt-4 h-9 w-12" />
              </div>
            ))}
          </div>

          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="min-w-0">
              <SkeletonBar className="h-2.5 w-20" />
              <SkeletonBar className="mt-3 h-7 w-44" />
              <AdminListSkeleton rows={4} className="mt-4" />
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl border border-border/70 bg-card/50 p-5">
                <SkeletonBar className="h-2.5 w-16" />
                <SkeletonBar className="mt-3 h-7 w-40" />
                <SkeletonBar className="mt-3 h-3 w-full" />
                <SkeletonBar className="mt-2 h-3 w-5/6" />
                <SkeletonBar className="mt-2 h-3 w-2/3" />
              </div>
              <div className="rounded-2xl border border-border/70 bg-card/50 p-5">
                <SkeletonBar className="h-4 w-32" />
                <SkeletonBar className="mt-4 h-3 w-full" />
                <SkeletonBar className="mt-2 h-3 w-4/5" />
                <SkeletonBar className="mt-2 h-3 w-3/4" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </SkeletonShell>
  );
}
