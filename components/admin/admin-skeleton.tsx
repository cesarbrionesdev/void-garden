import { cn } from "@/lib/utils";

function Bar({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted/70", className)}
      aria-hidden="true"
    />
  );
}

export function AdminPanelSkeleton() {
  return (
    <div
      className="flex min-h-dvh flex-1"
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Cargando el panel…</span>

      {/* Barra lateral */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border/70 bg-card/30 lg:flex">
        <div className="border-b border-border/70 p-5">
          <Bar className="h-5 w-28" />
          <Bar className="mt-2 h-2 w-36" />
        </div>
        <div className="flex-1 space-y-2 p-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Bar key={index} className="h-10 w-full rounded-lg" />
          ))}
          <Bar className="mt-4 h-9 w-full rounded-lg" />
        </div>
        <div className="border-t border-border/70 p-4">
          <Bar className="h-3 w-24" />
          <Bar className="mt-3 h-2 w-32" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Cabecera móvil */}
        <div className="border-b border-border/70 px-4 py-3 lg:hidden">
          <Bar className="h-5 w-24" />
          <div className="mt-3 flex gap-2 overflow-hidden">
            {Array.from({ length: 4 }).map((_, index) => (
              <Bar key={index} className="h-7 w-20 shrink-0 rounded-full" />
            ))}
          </div>
        </div>

        <div className="border-b border-border/70 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <Bar className="h-2.5 w-24" />
          <Bar className="mt-3 h-8 w-48" />
          <Bar className="mt-2 h-3 w-64" />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-border/70 bg-card/50 p-5"
                >
                  <Bar className="h-2.5 w-16" />
                  <Bar className="mt-4 h-9 w-12" />
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-border/70 bg-card/60">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex items-center gap-4 p-5",
                    index > 0 && "border-t border-border/70",
                  )}
                >
                  <Bar className="hidden h-16 w-24 shrink-0 rounded-lg sm:block" />
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <Bar className="h-3 w-20 rounded-full" />
                    <Bar className="h-5 w-2/3" />
                    <Bar className="h-3 w-1/2" />
                  </div>
                  <div className="hidden gap-2 sm:flex">
                    {Array.from({ length: 3 }).map((_, dot) => (
                      <Bar key={dot} className="size-7 rounded-md" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
