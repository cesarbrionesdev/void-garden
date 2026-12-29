"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  TriangleAlert,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type ToastTone = "success" | "error" | "warning" | "info";

export type ToastItem = {
  id: number;
  message: string;
  title?: string;
  tone: ToastTone;
};

const toneConfig: Record<
  ToastTone,
  {
    duration: number;
    Icon: typeof CheckCircle2;
    container: string;
    icon: string;
    progress: string;
  }
> = {
  success: {
    duration: 3600,
    Icon: CheckCircle2,
    container: "border-brand/30 bg-card/95 text-foreground",
    icon: "text-brand",
    progress: "bg-brand",
  },
  error: {
    duration: 6500,
    Icon: AlertTriangle,
    container:
      "border-destructive/40 bg-destructive/15 text-destructive backdrop-blur",
    icon: "text-destructive",
    progress: "bg-destructive",
  },
  warning: {
    duration: 5500,
    Icon: TriangleAlert,
    container: "border-amber-500/40 bg-card/95 text-foreground",
    icon: "text-amber-500",
    progress: "bg-amber-500",
  },
  info: {
    duration: 4200,
    Icon: Info,
    container: "border-border/80 bg-card/95 text-foreground",
    icon: "text-muted-foreground",
    progress: "bg-muted-foreground",
  },
};

export function AdminToast({
  message,
  title,
  tone = "success",
  onDismiss,
}: {
  message: string;
  title?: string;
  tone?: ToastTone;
  onDismiss: () => void;
}) {
  const config = toneConfig[tone];
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(config.duration);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (paused) return;

    const startedAt = Date.now();
    const timeout = window.setTimeout(() => {
      onDismissRef.current();
    }, remainingRef.current);

    return () => {
      window.clearTimeout(timeout);
      remainingRef.current = Math.max(
        0,
        remainingRef.current - (Date.now() - startedAt),
      );
    };
  }, [paused]);

  const isError = tone === "error";
  const Icon = config.Icon;

  return (
    <li
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn(
        "pointer-events-auto relative flex max-w-sm items-start gap-2.5 overflow-hidden rounded-xl border px-4 py-3 text-sm shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200",
        config.container,
      )}
    >
      <Icon
        className={cn("mt-0.5 size-4 shrink-0", config.icon)}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-medium">{title}</p> : null}
        <p
          className={cn(
            "break-words",
            title && "mt-0.5 text-xs opacity-85",
          )}
        >
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Cerrar aviso"
        className="-mr-1 -mt-0.5 ml-1 shrink-0 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 bottom-0 h-0.5 origin-left opacity-70",
          config.progress,
        )}
        style={{
          animationName: "admin-toast-progress",
          animationDuration: `${config.duration}ms`,
          animationTimingFunction: "linear",
          animationFillMode: "forwards",
          animationPlayState: paused ? "paused" : "running",
        }}
      />
    </li>
  );
}

export function AdminToastViewport({ children }: { children: ReactNode }) {
  return (
    <ol
      aria-label="Avisos del panel"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] mx-auto flex w-auto max-w-sm flex-col items-stretch gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:mx-0 sm:w-full"
    >
      {children}
    </ol>
  );
}
