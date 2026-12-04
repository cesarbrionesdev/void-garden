import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[65vh] flex-col items-start justify-center py-20">
      <p className="font-mono text-xs tracking-[0.2em] text-brand uppercase">
        Error 404
      </p>
      <h1 className="display-title mt-4 max-w-2xl text-5xl leading-none sm:text-7xl">
        Esta página no existe.
      </h1>
      <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
        Puede que el enlace haya cambiado o que la nota ya no esté
        disponible. El archivo sigue abierto.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/blog">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Volver al archivo
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/buscar">
            <Search className="size-4" aria-hidden="true" />
            Buscar una nota
          </Link>
        </Button>
      </div>
    </section>
  );
}
