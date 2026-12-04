import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/70">
      <div className="container-page py-14 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Logo textClassName="text-3xl" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {siteConfig.author.bio}
            </p>
            <a
              href={`mailto:${siteConfig.email}`}
              className="link-underline mt-6 inline-flex items-center gap-2 text-sm font-medium"
            >
              <Mail className="size-4 text-brand" aria-hidden="true" />
              {siteConfig.email}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {siteConfig.footerNav.map((group) => (
              <div key={group.title}>
                <h2 className="eyebrow">{group.title}</h2>
                <ul className="mt-4 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.title}
                        <ArrowUpRight
                          className="size-3 opacity-0 transition-opacity group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <h2 className="eyebrow">Contacto</h2>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <Link
                    href="/contacto"
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Escríbeme
                  </Link>
                </li>
                <li>
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {siteConfig.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {siteConfig.name}. Todos los derechos reservados.</p>
          <p>Hecho con Next.js, MDX y Tailwind CSS.</p>
        </div>
      </div>
    </footer>
  );
}
