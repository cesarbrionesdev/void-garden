"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function MainNav({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegación principal" className={cn("items-center gap-7", className)}>
      {siteConfig.nav.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "relative py-1 text-[0.82rem] font-medium transition-colors hover:text-foreground",
              isActive
                ? "text-foreground after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-brand"
                : "text-muted-foreground",
            )}
          >
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}
