"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Search, X } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground md:hidden"
          aria-label="Abrir menú"
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-[min(21rem,88vw)] gap-0 p-0"
      >
        <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
        <SheetDescription className="sr-only">
          Enlaces para navegar por {siteConfig.name}.
        </SheetDescription>

        <div className="flex h-16 items-center justify-between border-b border-border/70 px-5">
          <SheetClose asChild>
            <Logo />
          </SheetClose>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" aria-label="Cerrar menú">
              <X className="size-5" aria-hidden="true" />
            </Button>
          </SheetClose>
        </div>

        <nav
          aria-label="Navegación móvil"
          className="flex flex-col px-5 py-7"
        >
          {siteConfig.nav.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <SheetClose asChild key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between border-b border-border/60 py-4 font-serif text-2xl tracking-tight transition-colors",
                    isActive ? "text-brand" : "text-foreground hover:text-brand",
                  )}
                >
                  {item.title}
                  <ArrowUpRight
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                </Link>
              </SheetClose>
            );
          })}
        </nav>

        <div className="mt-auto space-y-5 px-5 pt-4 pb-8">
          <SheetClose asChild>
            <Button asChild variant="outline" className="h-10 w-full justify-start">
              <Link href="/buscar">
                <Search className="size-4" aria-hidden="true" />
                Buscar en el cuaderno
              </Link>
            </Button>
          </SheetClose>
          <div className="space-y-1 text-sm">
            <p className="text-muted-foreground">Escríbenos</p>
            <a
              href={`mailto:${siteConfig.email}`}
              className="link-underline font-medium"
            >
              {siteConfig.email}
            </a>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
