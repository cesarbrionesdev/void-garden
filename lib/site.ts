export const siteConfig = {
  name: "Void Garden",
  title: "Void Garden — Cesar Briones",
  tagline: "Series, películas, libros y la vida de un ingeniero.",
  description:
    "Un cuaderno personal de Cesar Briones sobre series, películas, libros, videojuegos y las historias que se quedan.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://void-garden.vercel.app").replace(
    /\/$/,
    "",
  ),
  locale: "es_ES",
  language: "es",
  email: "caesarbriones43@gmail.com",
  author: {
    name: "Cesar Briones",
    role: "Ingeniero en sistemas · Analista de historias",
    bio: "Ingeniero en sistemas apasionado por analizar historias. Escribo sobre series, películas, libros y la vida cotidiana.",
    initials: "CB",
  },
  profile: {
    name: "Cesar Briones",
    avatar: "/me/avatar.jpeg",
    role: "Ingeniero en sistemas apasionado por analizar historias",
    bio: "Aquí comparto mis reflexiones sobre series, películas y libros, junto con análisis de mi día a día. Me gusta desglosar tramas, encontrar significados ocultos y conectar el entretenimiento con experiencias cotidianas. También encontrarás recomendaciones, pensamientos sueltos y aprendizajes de mi vida como ingeniero.",
  },
  nav: [
    { title: "Cuaderno", href: "/blog" },
    { title: "Temas", href: "/categorias" },
    { title: "Etiquetas", href: "/etiquetas" },
    { title: "Sobre mí", href: "/#sobre-mi" },
    { title: "Contacto", href: "/contacto" },
  ],
  footerNav: [
    {
      title: "Explorar",
      links: [
        { title: "El cuaderno", href: "/blog" },
        { title: "Temas", href: "/categorias" },
        { title: "Etiquetas", href: "/etiquetas" },
        { title: "Buscar", href: "/buscar" },
      ],
    },
    {
      title: "El jardín",
      links: [
        { title: "Sobre mí", href: "/#sobre-mi" },
        { title: "Contacto", href: "/contacto" },
        { title: "Cookies", href: "/cookies" },
      ],
    },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
