import type { Metadata } from "next";
import Link from "next/link";
import { Cookie, ShieldCheck } from "lucide-react";

import { Breadcrumbs } from "@/components/blog/breadcrumbs";
import { CookiePreferencesButton } from "@/components/cookies/cookie-preferences-button";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, createPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "Cookies y privacidad",
  description:
    "Qué almacena Void Garden, cómo funciona el consentimiento de cookies y qué ocurre con los mensajes del chat de Glitch.",
  path: "/cookies",
});

const storageItems = [
  {
    key: "void-garden-cookie-consent",
    type: "Almacenamiento local",
    purpose:
      "Guarda tu elección de consentimiento para no volver a mostrarte el aviso.",
  },
  {
    key: "theme",
    type: "Almacenamiento local",
    purpose:
      "Recuerda si prefieres el tema claro, oscuro o el del sistema.",
  },
];

export default function CookiesPage() {
  const breadcrumbs = [
    { name: "Inicio", path: "/" },
    { name: "Cookies y privacidad", path: "/cookies" },
  ];

  return (
    <>
      <section className="border-b border-border/70">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={breadcrumbs} />
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">Legal</p>
              <h1 className="display-title mt-3 text-[2.8rem] leading-none sm:text-6xl">
                Cookies y privacidad
              </h1>
            </div>
            <p className="max-w-md leading-relaxed text-muted-foreground lg:col-span-5">
              Sin letra pequeña innecesaria: esto es lo que guarda el jardín y
              lo que ocurre cuando usas el chat.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs text-muted-foreground">
            Última actualización: 3 de diciembre de 2026
          </p>

          <div className="mt-8 rounded-xl border border-border/70 bg-muted/30 p-5 sm:p-6">
            <div className="flex gap-3">
              <ShieldCheck
                className="mt-0.5 size-5 shrink-0 text-brand"
                aria-hidden="true"
              />
              <p className="text-sm leading-relaxed text-muted-foreground">
                Este sitio no vende datos, no usa cookies publicitarias, no
                instala píxeles de seguimiento y no tiene analítica de terceros.
                El almacenamiento local se usa solo para recordar tus
                preferencias.
              </p>
            </div>
          </div>

          <h2 className="mt-12 font-serif text-2xl font-medium tracking-[-0.025em]">
            Qué guarda este sitio
          </h2>
          <div className="mt-5 overflow-hidden rounded-xl border border-border/70">
            {storageItems.map((item, index) => (
              <div
                key={item.key}
                className={
                  index > 0
                    ? "border-t border-border/70 p-4 sm:p-5"
                    : "p-4 sm:p-5"
                }
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <code className="font-mono text-xs text-brand">
                    {item.key}
                  </code>
                  <span className="text-[0.65rem] text-muted-foreground">
                    {item.type}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.purpose}
                </p>
              </div>
            ))}
          </div>

          <h2 className="mt-12 font-serif text-2xl font-medium tracking-[-0.025em]">
            Cookies de terceros
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            El sitio se sirve desde Vercel y las imágenes se optimizan en su
            infraestructura. Las fuentes se sirven localmente en build. No hay
            scripts de redes sociales, publicidad ni analítica que instalen
            cookies por su cuenta.
          </p>

          <h2 className="mt-12 font-serif text-2xl font-medium tracking-[-0.025em]">
            El chat de Glitch
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Cuando envías un mensaje en el chat, su contenido se envía a la API
            de DeepSeek para generar la respuesta. No se guarda en una base de
            datos de este sitio. No compartas información sensible, personal o
            confidencial en el chat.
          </p>

          <h2 className="mt-12 font-serif text-2xl font-medium tracking-[-0.025em]">
            Cambiar tus preferencias
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Puedes volver a abrir el aviso y elegir de nuevo. Tu elección se
            guarda en este navegador; si borras los datos del sitio, el aviso
            volverá a aparecer.
          </p>
          <div className="mt-5 flex items-center gap-3">
            <CookiePreferencesButton />
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Cookie className="size-3.5" aria-hidden="true" />
              Sin cookies publicitarias
            </span>
          </div>

          <h2 className="mt-12 font-serif text-2xl font-medium tracking-[-0.025em]">
            Contacto
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Si tienes una duda sobre privacidad, escríbeme a{" "}
            <a
              href={`mailto:${siteConfig.email}`}
              className="link-underline font-medium text-foreground"
            >
              {siteConfig.email}
            </a>{" "}
            o desde la{" "}
            <Link href="/contacto" className="link-underline font-medium text-foreground">
              página de contacto
            </Link>
            .
          </p>
        </div>
      </section>

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
