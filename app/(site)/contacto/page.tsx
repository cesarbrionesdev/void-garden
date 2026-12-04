import type { Metadata } from "next";
import { Mail, MessageSquare } from "lucide-react";

import { ContactForm } from "@/components/contact/contact-form";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, createPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "Contacto",
  description:
    "¿Tienes una recomendación, una pregunta o simplemente quieres hablar de un libro, una película o un juego? Escríbeme. El formulario prepara un correo en tu cliente.",
  path: "/contacto",
});

export default function ContactPage() {
  return (
    <>
      <section className="border-b border-border/70">
        <div className="container-page py-12 sm:py-16 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">Contacto</p>
              <h1 className="display-title mt-3 text-[3rem] leading-none sm:text-6xl">
                Hablemos.
              </h1>
            </div>
            <p className="max-w-md leading-relaxed text-muted-foreground lg:col-span-5">
              Una recomendación, una pregunta o una conversación sobre algo que
              viste aquí. Todo empieza con un mensaje.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <aside className="lg:col-span-4">
            <h2 className="font-serif text-2xl font-medium tracking-[-0.025em]">
              Escríbenos directamente
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Si prefieres no usar el formulario, este es el buzón del jardín.
              Lee una persona, no un sistema automático.
            </p>
            <a
              href={`mailto:${siteConfig.email}`}
              className="link-underline mt-5 inline-flex items-center gap-2 font-medium"
            >
              <Mail className="size-4 text-brand" aria-hidden="true" />
              {siteConfig.email}
            </a>

            <div className="mt-8 rounded-xl border border-border/70 bg-muted/30 p-5">
              <p className="flex items-center gap-2 text-sm font-medium">
                <MessageSquare className="size-4 text-brand" aria-hidden="true" />
                Sin backend
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Este sitio es estático. El formulario no guarda datos ni los
                envía a un servidor: prepara un correo en tu aplicación habitual.
                Nada sale de tu dispositivo hasta que decidas enviarlo.
              </p>
            </div>
          </aside>

          <div className="lg:col-span-7 lg:col-start-6">
            <ContactForm />
          </div>
        </div>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inicio", path: "/" },
          { name: "Contacto", path: "/contacto" },
        ])}
      />
    </>
  );
}
