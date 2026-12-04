import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({
  className,
  textClassName,
}: {
  className?: string;
  textClassName?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Void Garden, ir al inicio"
      className={cn(
        "group inline-flex items-baseline gap-1 text-foreground",
        className,
      )}
    >
      <span
        className={cn(
          "font-serif text-[1.55rem] leading-none font-semibold tracking-[-0.045em]",
          textClassName,
        )}
      >
        Vo
        <span className="relative inline-block">
          ı
          <span
            className="absolute top-[0.1em] left-1/2 size-[0.17em] -translate-x-1/2 rounded-full bg-brand transition-transform duration-300 group-hover:scale-125"
            aria-hidden="true"
          />
        </span>
        d Garden
      </span>
    </Link>
  );
}
