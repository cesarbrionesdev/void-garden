import type { ComponentPropsWithoutRef, ReactNode } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  Info,
  Lightbulb,
  MessageSquareQuote,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

type CalloutType = "info" | "tip" | "warning" | "note";

const calloutStyles: Record<
  CalloutType,
  { icon: LucideIcon; container: string; iconClass: string; title: string }
> = {
  info: {
    icon: Info,
    container: "border-sky-600/20 bg-sky-500/[0.06]",
    iconClass: "text-sky-700 dark:text-sky-400",
    title: "text-sky-900 dark:text-sky-200",
  },
  tip: {
    icon: Lightbulb,
    container: "border-emerald-600/20 bg-emerald-500/[0.06]",
    iconClass: "text-emerald-700 dark:text-emerald-400",
    title: "text-emerald-900 dark:text-emerald-200",
  },
  warning: {
    icon: AlertTriangle,
    container: "border-amber-600/25 bg-amber-500/[0.07]",
    iconClass: "text-amber-700 dark:text-amber-400",
    title: "text-amber-900 dark:text-amber-200",
  },
  note: {
    icon: MessageSquareQuote,
    container: "border-border bg-muted/40",
    iconClass: "text-brand",
    title: "text-foreground",
  },
};

export function Callout({
  type = "info",
  title,
  children,
}: {
  type?: CalloutType;
  title?: string;
  children: ReactNode;
}) {
  const style = calloutStyles[type];
  const Icon = style.icon;

  return (
    <aside
      className={cn(
        "not-prose my-8 flex gap-4 rounded-xl border p-5 sm:p-6",
        style.container,
      )}
    >
      <Icon
        className={cn("mt-0.5 size-5 shrink-0", style.iconClass)}
        aria-hidden="true"
      />
      <div className="min-w-0 text-sm leading-relaxed text-muted-foreground">
        {title ? (
          <p className={cn("mb-2 font-medium text-foreground", style.title)}>
            {title}
          </p>
        ) : null}
        <div className="[&_a]:font-medium [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 [&_p]:m-0 [&_p+p]:mt-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </div>
      </div>
    </aside>
  );
}

export function Figure({
  src,
  alt,
  caption,
  width = 1600,
  height = 900,
  priority = false,
}: {
  src: string;
  alt: string;
  caption?: ReactNode;
  width?: number;
  height?: number;
  priority?: boolean;
}) {
  return (
    <figure className="not-prose my-10">
      <div className="overflow-hidden rounded-xl border border-border bg-muted">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 760px"
          className="h-auto w-full"
        />
      </div>
      {caption ? (
        <figcaption className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function KeyTakeaways({
  title = "En resumen",
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <aside className="not-prose my-9 rounded-xl border border-border bg-muted/40 p-6">
      <p className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Sparkles className="size-4 text-brand" aria-hidden="true" />
        {title}
      </p>
      <div className="mt-3 text-sm leading-relaxed text-muted-foreground [&_li]:pl-1 [&_ul]:my-0 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-brand">
        {children}
      </div>
    </aside>
  );
}

export function Lead({ children }: { children: ReactNode }) {
  return (
    <div className="not-prose my-6 text-lg leading-relaxed text-muted-foreground sm:text-xl [&_p]:m-0 [&_p+p]:mt-4">
      {children}
    </div>
  );
}

function MdxLink({
  href = "",
  children,
  ...props
}: ComponentPropsWithoutRef<"a">) {
  const isExternal = /^https?:\/\//.test(href);

  return (
    <a
      href={href}
      {...(isExternal
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
      {...props}
    >
      {children}
    </a>
  );
}

export function MdxImage({
  src,
  alt,
  title,
  ...props
}: ComponentPropsWithoutRef<"img">) {
  if (!src) return null;

  return (
    <figure className="not-prose my-10">
      {/* eslint-disable-next-line @next/next/no-img-element -- las fotos del autor no traen dimensiones; fijarlas causaría saltos de layout. */}
      <img
        src={src}
        alt={alt ?? ""}
        loading="lazy"
        decoding="async"
        className="w-full rounded-xl border border-border bg-muted"
        {...props}
      />
      {title ? (
        <figcaption className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">
          {title}
        </figcaption>
      ) : null}
    </figure>
  );
}

export const mdxComponents = {
  a: MdxLink,
  img: MdxImage,
  Callout,
  Figure,
  KeyTakeaways,
  Lead,
};
