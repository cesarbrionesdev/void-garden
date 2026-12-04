# Void Garden — cuaderno personal estático

Un cuaderno personal construido con **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4**, **shadcn/ui** y **MDX**. El contenido vive en archivos locales dentro de `content/posts`. Supabase es opcional: sin credenciales el panel `/admin` funciona en modo demo; con credenciales activa Auth, Postgres y Storage. El único endpoint HTTP es el chat de Glitch, que habla con DeepSeek.

**Void Garden** es el cuaderno personal de **Cesar Briones**, con una identidad editorial de naturaleza y oscuridad: negro bosque, musgo, hueso y un acento de lima bioluminiscente. El modo oscuro es el punto de partida; el claro funciona como una página de herbario. El cuaderno habla de series, libros, cine, videojuegos, fotografía, música y diario.

Las páginas de contenido se generan en build y el sitio está pensado para desplegarse en Vercel con un `git push`. El chat de Glitch es la única ruta dinámica.

---

## Índice

- [Qué incluye](#qué-incluye)
- [Stack](#stack)
- [Puesta en marcha](#puesta-en-marcha)
- [Configuración del sitio](#configuración-del-sitio)
- [Chat con Glitch (DeepSeek)](#chat-con-glitch-deepseek)
- [Panel de administración](#panel-de-administración)
- [Cookies y consentimiento](#cookies-y-consentimiento)
- [Crear una nota](#crear-una-nota)
- [Referencia del frontmatter](#referencia-del-frontmatter)
- [Editar y eliminar notas](#editar-y-eliminar-notas)
- [Portadas e imágenes](#portadas-e-imágenes)
- [Componentes MDX](#componentes-mdx)
- [Temas y etiquetas](#temas-y-etiquetas)
- [Búsqueda y paginación](#búsqueda-y-paginación)
- [Estructura del proyecto](#estructura-del-proyecto)
- [SEO y rendimiento](#seo-y-rendimiento)
- [Despliegue en Vercel](#despliegue-en-vercel)
- [Reconstrucción al publicar](#reconstrucción-al-publicar)
- [Personalización visual](#personalización-visual)
- [Scripts y validación](#scripts-y-validación)
- [Limitaciones deliberadas](#limitaciones-deliberadas)
- [Solución de problemas](#solución-de-problemas)

---

## Qué incluye

- Página principal con nota destacada, selección editorial y una presentación personal.
- Sección Sobre mí integrada en la home, con Glitch, el gato voxel interactivo.
- Archivo de notas con paginación estática.
- Categorías y etiquetas generadas desde el contenido.
- Buscador del lado del cliente, sin peticiones a un servidor.
- Nota individual con tabla de contenidos, tiempo de lectura, notas relacionadas y navegación anterior/siguiente.
- Compartir en X, LinkedIn y WhatsApp, además de copiar el enlace.
- Sección Sobre mí en la home y página de Contacto con formulario `mailto:`.
- Chat flotante con Glitch, el gato voxel, conectado a DeepSeek.
- Aviso de consentimiento de cookies/almacenamiento local y página de política.
- Panel `/admin` para crear, editar, activar, programar, eliminar y exportar notas, con Supabase Auth/Postgres/Storage o modo demo local.
- Modo oscuro por defecto, con claro y sistema.
- Diseño editorial responsive con animaciones sutiles.
- Metadatos dinámicos, Open Graph, Twitter Cards, canonical, sitemap, robots, manifest y datos estructurados Schema.org.
- Imágenes locales optimizadas con `next/image` y formatos AVIF/WebP.
- Validación estricta del frontmatter en build.

La primera nota incluida es el regreso a *Hey Arnold!*; las siguientes se irán añadiendo con el tiempo. Las portadas combinan ilustraciones abstractas de naturaleza y oscuridad generadas localmente con la imagen de la primera entrada; puedes reemplazarlas por las tuyas.

---

## Stack

- **Next.js 16** con App Router y Cache Components.
- **React 19** y **TypeScript** en modo estricto.
- **Tailwind CSS 4** con tokens en CSS.
- **shadcn/ui** sobre Radix UI.
- **MDX** con `next-mdx-remote`, `remark-gfm`, `rehype-slug`, `rehype-autolink-headings` y `rehype-pretty-code` (Shiki).
- **Zod** para validar el frontmatter.
- **Lucide React** para iconografía.
- **next-themes** para el tema.
- **next/font** con Fraunces, Geist y Geist Mono.
- **Three.js** para el visor de Glitch (carga diferida solo en la home).
- **DeepSeek** mediante una API route para el chat de Glitch.
- **Supabase** para Auth, Postgres y Storage del panel editorial.

No hay base de datos, CMS ni autenticación todavía. El panel `/admin` guarda los cambios en `localStorage` y el chat es la única integración externa.

---

## Puesta en marcha

Requisitos: **Node.js 20 o superior** y npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Para comprobar la versión de producción:

```bash
npm run build
npm start
```

> El build lee y valida todos los archivos de `content/posts`. Si una nota tiene un campo inválido o una portada que no existe, el build falla con el nombre del archivo y el campo afectado.

---

## Configuración del sitio

Edita **`lib/site.ts`** para cambiar:

- Nombre, título y descripción del sitio.
- URL pública (`url`).
- Correo de contacto.
- Autor, rol, biografía e inicial.
- Presentación personal (`profile`): nombre, avatar, rol y biografía.
- Navegación principal y enlaces del footer.

La URL también puede configurarse con la variable de entorno:

```env
NEXT_PUBLIC_SITE_URL=https://tu-dominio.com
```

Se usa para canonical, Open Graph, sitemap, robots y JSON-LD. No pongas una barra final. En local, si no defines la variable, se usa `https://voidgarden.blog` como valor de ejemplo. **Cambia ese valor antes de desplegar** o define `NEXT_PUBLIC_SITE_URL` en Vercel.

El correo de contacto está en `siteConfig.email`. El formulario no envía nada a un servidor: prepara un `mailto:` en el cliente.

Para el chat necesitas una clave de DeepSeek:

```env
DEEPSEEK_API_KEY=tu_clave
DEEPSEEK_MODEL=deepseek-chat
```

Sin `DEEPSEEK_API_KEY`, el chat muestra un aviso y no llama a ningún servicio. La clave solo se usa en el servidor.

La presentación de `siteConfig.profile` aparece en la portada, en la sección `#sobre-mi`. Edita ahí el nombre, el rol y la biografía. La foto se sirve desde `public/me/avatar.jpeg`; reemplaza ese archivo por tu retrato manteniendo el mismo nombre. Usa una imagen cuadrada (por ejemplo, 800 × 800) para que el recorte se vea bien en la tarjeta y en la sección.

---

## Chat con Glitch (DeepSeek)

El chat flotante de la esquina está atendido por **Glitch**, una IA con la personalidad del gato voxel del jardín. No es Cesar y el prompt del sistema se lo recuerda.

- Interfaz: `components/chat/glitch-chat.tsx`.
- Endpoint: `app/api/chat/route.ts`.
- Avatar: `public/glitch/glitch_avatar.png`.
- Modelo por defecto: `deepseek-chat` (configurable con `DEEPSEEK_MODEL`).
- Límite best-effort: 12 peticiones por minuto e IP en cada instancia.
- El endpoint valida los mensajes, limita la longitud y nunca expone la API key al navegador.

Configura `DEEPSEEK_API_KEY` en `.env.local` para desarrollo y en Vercel para producción. El uso del modelo se factura en tu cuenta de DeepSeek.

> El chat es la única parte dinámica del sitio. Las páginas de contenido siguen siendo estáticas. Si usas una exportación 100 % estática, el chat no funcionará porque necesita una API route.

## Panel de administración

La ruta **`/admin`** tiene dos modos:

### Modo Supabase (producción)

Con `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` configuradas:

- `/admin` está protegido por Supabase Auth y el rol `admin`.
- El login está en `/admin/login`.
- Las notas, estados, programaciones y SEO viven en Postgres.
- Las portadas se suben al bucket `covers` de Supabase Storage.
- Crear, editar, publicar, despublicar, programar y eliminar funcionan contra Supabase.
- Si defines `VERCEL_DEPLOY_HOOK_URL`, guardar/publicar dispara un build.
- El `prebuild` sincroniza las notas publicadas a `content/posts/supabase` y descarga sus portadas; así el sitio público sigue siendo estático.
- La programación real se resuelve con `supabase/migrations/0002_schedule.sql`: pg_cron publica y pg_net dispara el Deploy Hook.
- Para ver en local las notas de Supabase: `npm run sync:supabase` y vuelve a arrancar el sitio.

### Modo demo (sin credenciales)

Si faltan las variables de Supabase, `/admin` usa el mock local:

- Datos en `localStorage` con la clave `void-garden-admin-posts-v1`.
- Login no disponible; muestra instrucciones de configuración.
- Exportación de cualquier nota a `.mdx`.
- Botón para restablecer los datos demo.

> **Importante:** sin variables de Supabase, el panel demo no tiene autenticación. No lo expongas como administración real. Con Supabase configurado, el proxy protege `/admin` y la ruta tiene `noindex`.

El SQL inicial está en `supabase/migrations/0001_init.sql`, la programación en `0002_schedule.sql` y la guía completa en **[`docs/supabase-backend.md`](docs/supabase-backend.md)**.

La estructura separa el sitio público en `app/(site)` y el panel en `app/admin`, para que el admin no cargue el header, el chat de Glitch ni el aviso de cookies.

## Cookies y consentimiento

El sitio muestra un aviso en la primera visita. La elección se guarda en `localStorage` bajo `void-garden-cookie-consent`; no se instalan cookies publicitarias ni de analítica.

- Aviso: `components/cookies/cookie-consent.tsx`.
- Botón para reabrir preferencias: `components/cookies/cookie-preferences-button.tsx`.
- Política: `/cookies`.
- Almacenamiento usado: `void-garden-cookie-consent` y `theme` (este último de `next-themes`).

Puedes cambiar la elección desde `/cookies`. Si borras los datos del navegador, el aviso volverá a aparecer.

> El aviso menciona el chat porque los mensajes se envían a DeepSeek cuando el usuario decide enviarlos. No se envía nada por el simple hecho de cargar la página.

## Crear una nota

1. Copia la plantilla:

   ```bash
   cp templates/nota.mdx content/posts/mi-nueva-nota.mdx
   ```

2. Abre el archivo y completa el frontmatter. Cambia como mínimo:

   ```yaml
   title: "Mi nueva nota"
   slug: "mi-nueva-nota"
   description: "Una descripción de entre 40 y 220 caracteres."
   cover: "/images/covers/mi-nueva-nota.jpg"
   coverAlt: "Descripción de la portada para accesibilidad"
   date: "2026-12-02"
   author: "Cesar Briones"
   category: "Libros"
   tags: ["libros", "lectura"]
   seoTitle: "Un título SEO de hasta 65 caracteres"
   seoDescription: "Una descripción SEO de entre 50 y 160 caracteres."
   ```

3. Añade la portada en `public/images/covers/mi-nueva-nota.jpg`.

4. Cambia `draft: true` a `draft: false` cuando quieras publicarlo.

5. Revisa el resultado en local:

   ```bash
   npm run dev
   ```

6. Antes de subirlo, ejecuta:

   ```bash
   npm run check
   ```

7. Haz commit y push. Vercel reconstruye el sitio automáticamente.

La convención recomendada es que el nombre del archivo coincida con el slug (`mi-nueva-nota.mdx`), aunque la fuente de verdad es el campo `slug`. No puede haber dos notas con el mismo slug: el build lo detecta.

---

## Referencia del frontmatter

Todos los campos son obligatorios salvo `updatedAt`, y tienen valores por defecto `featured` y `draft`.

| Campo | Tipo | Validación | Uso |
| --- | --- | --- | --- |
| `title` | string | mínimo 5 caracteres | Título visible de la nota |
| `slug` | string | minúsculas, números y guiones | URL `/blog/{slug}` |
| `description` | string | 40–220 caracteres | Tarjetas, listados y meta description por defecto |
| `cover` | string | ruta local `/images/...` y archivo existente | Portada de la nota y Open Graph |
| `coverAlt` | string | mínimo 10 caracteres | Texto alternativo de la portada |
| `date` | string | `YYYY-MM-DD`, fecha real | Fecha de publicación |
| `updatedAt` | string | `YYYY-MM-DD`, igual o posterior a `date` | Fecha de actualización opcional |
| `author` | string | mínimo 2 caracteres | Autor visible |
| `category` | string | mínimo 2 caracteres | Categoría principal |
| `tags` | string[] | 1–6 etiquetas | Etiquetas relacionadas |
| `featured` | boolean | por defecto `false` | Aparece en la selección de portada |
| `draft` | boolean | por defecto `false` | Si es `true`, no se publica |
| `seoTitle` | string | 10–65 caracteres | `<title>` y Open Graph |
| `seoDescription` | string | 50–160 caracteres | Meta description, Open Graph y Twitter |

### Cómo se valida

La validación vive en `lib/posts.ts` con un esquema de Zod. Además de los límites de longitud:

- Comprueba que la fecha exista de verdad (no solo el formato).
- Comprueba que `updatedAt` no sea anterior a `date`.
- Comprueba que la portada exista en `public`.
- Detecta slugs duplicados.

Un error típico se ve así:

```text
[contenido] El frontmatter de mi-nota.mdx no es válido:
  · seoDescription: La descripción SEO no debería superar los 160 caracteres.
```

### Borradores

Una nota con `draft: true` no se lista, no se genera y no aparece en el sitemap, pero **sí se valida**. Esto permite preparar contenido sin publicarlo y detectar errores antes de activarlo.

---

## Editar y eliminar notas

### Editar

Edita el archivo `.mdx` y guarda. En desarrollo verás los cambios con recarga. En producción, el cambio se publica con un nuevo build.

Si el cambio es relevante, actualiza `updatedAt`. No lo cambies para cada coma: la fecha debe reflejar una revisión real.

### Eliminar

Borra el archivo de `content/posts`. La URL deja de generarse y la nota desaparece de listados, categorías, etiquetas, búsqueda y sitemap.

Si la URL ya estaba indexada o compartida, añade una redirección en `next.config.ts`:

```ts
async redirects() {
  return [
    {
      source: "/blog/nota-eliminada",
      destination: "/blog",
      permanent: true,
    },
  ];
}
```

### Cambiar una URL

Cambiar el `slug` crea una URL nueva. Añade una redirección desde la anterior para no perder enlaces.

---

## Portadas e imágenes

Las portadas viven en `public/images/covers` y se referencian con una ruta local:

```yaml
cover: "/images/covers/mi-nota.jpg"
```

Recomendaciones:

- Formato JPG, PNG, WebP o AVIF.
- Proporción **16:9** (las portadas de ejemplo son 1600 × 900).
- La portada de la nota se muestra en 16:9; en la portada principal se recorta a 4:5. Mantén el motivo importante cerca del centro.
- Evita texto esencial dentro de la imagen: el título y la descripción ya están en HTML.
- Usa un `coverAlt` descriptivo, no decorativo.

El proyecto incluye `scripts/generate-covers.mjs`, que genera las portadas abstractas de ejemplo:

```bash
npm run generate:covers
```

Puedes usarlo como base o borrar las imágenes y usar las tuyas. Si añades imágenes dentro del cuerpo, usa el componente `Figure` para que pasen por `next/image`.

---

## Componentes MDX

El contenido puede usar Markdown estándar, tablas GFM, listas de tareas y componentes propios. El mapa de componentes está en `components/mdx/mdx-components.tsx`.

### `Lead`

Entradilla destacada:

```mdx
<Lead>
Una introducción breve que presenta la idea central.
</Lead>
```

### `Callout`

Aviso editorial con cuatro variantes:

```mdx
<Callout type="tip" title="Un consejo útil">
Contenido del aviso.
</Callout>
```

Tipos: `info`, `tip`, `warning`, `note`.

### `Figure`

Imagen optimizada con pie de foto:

```mdx
<Figure
  src="/images/covers/mi-nota.jpg"
  alt="Descripción de la imagen"
  caption="Pie de foto opcional."
  width={1600}
  height={900}
/>
```

### `KeyTakeaways`

Resumen de cierre:

```mdx
<KeyTakeaways>
- Primera idea.
- Segunda idea.
</KeyTakeaways>
```

### Añadir un componente

1. Créalo en `components/mdx/mdx-components.tsx`.
2. Añádelo al objeto `mdxComponents`.
3. Estilízalo con las clases del sistema.
4. Documenta su uso en este README.

Los encabezados `##` y `###` generan IDs y aparecen en la tabla de contenidos. Los enlaces externos se abren en una pestaña nueva automáticamente.

---

## Temas y etiquetas

No hay que registrar temas ni etiquetas en ningún sitio. Se derivan de cada nota:

```yaml
category: "Libros"
tags: ["libros", "lectura"]
```

- El tema genera `/categorias/libros`.
- Cada etiqueta genera `/etiquetas/libros` o `/etiquetas/lectura`.
- Los slugs se normalizan: minúsculas, sin acentos y con guiones.
- Las páginas de tema y etiqueta se generan en build.
- Si una categoría o etiqueta se queda sin notas, su página desaparece.

Las notas relacionadas se calculan con esta prioridad: tema compartido y etiquetas en común. El algoritmo está en `getRelatedPosts`.

---

## Búsqueda y paginación

### Búsqueda

La ruta `/buscar` recibe un índice generado en build con título, descripción, categoría, etiquetas y un extracto del contenido. El filtrado ocurre en el navegador con `useDeferredValue` y búsqueda sin acentos.

- No hay peticiones a un servidor.
- No hay servicio externo de búsqueda.
- La página tiene `noindex` y no aparece en el sitemap.
- El extracto se limita a 1400 caracteres en `createExcerpt`.

### Paginación

El archivo se pagina cada **6 notas**:

- Página 1: `/blog`
- Página 2: `/blog/pagina/2`
- Página 3: `/blog/pagina/3`

Para cambiar el número de notas por página, edita `POSTS_PER_PAGE` en `lib/posts.ts`. Las páginas se generan estáticamente con `generateStaticParams`.

---

## Estructura del proyecto

```text
app/
  layout.tsx                 Layout raíz: fuentes, tema y JSON-LD global
  globals.css                Tokens de diseño, Tailwind y estilos editoriales
  (site)/
    layout.tsx               Header, footer, chat y consentimiento del sitio
    page.tsx                 Portada
    blog/
      page.tsx               Cuaderno, página 1
      pagina/[page]/page.tsx Archivo paginado
      [slug]/page.tsx        Nota individual
    categorias/
    etiquetas/
    buscar/page.tsx
    contacto/page.tsx
    cookies/page.tsx         Política de cookies y privacidad
    not-found.tsx
  admin/
    layout.tsx               Shell oscuro y noindex del panel
    page.tsx                 Dashboard y conmutador Supabase/mock
    login/page.tsx           Login de Supabase Auth
    actions.ts               Server Actions de CRUD
  api/chat/route.ts          Endpoint del chat de Glitch
  sitemap.ts
  robots.ts
  manifest.ts
  icon.svg
  apple-icon.png
proxy.ts                     Protección de /admin y refresco de sesión

components/
  admin/                     Panel editorial: dashboard, editor, listas y utilidades
  blog/                      Tarjetas, paginación, búsqueda, TOC, compartir…
  chat/                      Chat flotante de Glitch
  contact/                   Formulario de contacto
  cookies/                   Aviso y preferencias de consentimiento
  icons/                     Iconos sociales propios
  profile/                   Avatar personal, byline y visor de Glitch
  layout/                    Header, footer, navegación y tema
  mdx/                       Componentes y render de MDX
  ui/                        Componentes de shadcn/ui

content/
  posts/                     Notas manuales en MDX
  posts/supabase/            Notas generadas desde Supabase (build; ignorado en Git)

lib/
  cookie-consent.ts          Lectura y guardado del consentimiento
  supabase/                  Clientes, Auth, proxy, mappers y queries
  posts.ts                   Lectura, validación, búsqueda y consultas
  mdx.ts                     Pipeline de compilación MDX
  seo.ts                     Metadatos y Schema.org
  site.ts                    Configuración editorial del sitio
  types.ts                   Tipos compartidos
  utils.ts                   Fechas, slugs y utilidades

public/
  images/covers/             Portadas
  glitch/glitch_avatar.png   Avatar del chat
  me/avatar.jpeg              Foto de perfil
  images/brand/              Logo
  voxel/catxd.glb            Modelo 3D de Glitch
  og-default.jpg             Open Graph por defecto
  icon-192.png, icon-512.png Iconos de manifest

templates/
  nota.mdx                   Plantilla reutilizable

docs/
  supabase-backend.md        Guía de backend: esquema, RLS, Storage y cron

scripts/
  generate-covers.mjs        Generador de portadas de ejemplo
  sync-supabase.mjs          Sincroniza Supabase → MDX en prebuild

supabase/
  migrations/0001_init.sql   Tablas, RLS, Auth y Storage
  migrations/0002_schedule.sql  Publicación programada con pg_cron
```

---

## SEO y rendimiento

Cada nota genera su propia metadata con `generateMetadata`:

- Título SEO y descripción SEO propios.
- Canonical absoluto.
- Open Graph de tipo `article` con fecha de publicación, autor, sección y etiquetas.
- Twitter Card `summary_large_image`.
- Imagen social basada en la portada.
- `robots: index, follow`.

Además:

- `sitemap.xml` incluye páginas estáticas, notas, paginación, temas y etiquetas.
- `robots.txt` bloquea `/buscar` y referencia el sitemap.
- JSON-LD incluye `Organization`, `WebSite`, `BlogPosting` y `BreadcrumbList`.
- Todas las páginas de contenido se prerenderizan en build.
- Las imágenes pasan por `next/image` con `sizes` y formatos AVIF/WebP.
- La tipografía se sirve con `next/font`.
- El JavaScript de cliente se limita al tema, navegación móvil, búsqueda, compartir, progreso de lectura, formulario y chat.

El componente `<JsonLd>` escapa `<` para evitar romper el HTML. Los datos estructurados se construyen en `lib/seo.ts`.

---

## Despliegue en Vercel

1. Sube el proyecto a un repositorio de GitHub, GitLab o Bitbucket.
2. En Vercel, elige **Add New → Project** e importa el repositorio.
3. Vercel detecta Next.js. La configuración por defecto funciona:
   - Install Command: `npm install`
   - Build Command: `npm run build`
   - Output: automático
4. Añade `NEXT_PUBLIC_SITE_URL` con tu dominio final.
5. Añade `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`. `SUPABASE_SERVICE_ROLE_KEY` es opcional y no lo usa la implementación actual.
6. Añade `DEEPSEEK_API_KEY` para el chat y, opcionalmente, `VERCEL_DEPLOY_HOOK_URL`.
7. Ejecuta las migraciones de `supabase/migrations/0001_init.sql` y `0002_schedule.sql`.
8. Crea tu usuario en Supabase Auth y asígnale el rol `admin` (ver guía).
9. Despliega.

Sin variables de Supabase, el panel sigue en modo demo local. Con ellas, Auth, Postgres y Storage quedan activos.

### Nota sobre “estático”

Todas las páginas HTML de contenido se generan en build. Existe una única API route (`/api/chat`) para el chat de Glitch. En Vercel, `next/image` puede usar su optimizador de imágenes en runtime; si necesitas una exportación 100 % estática a cualquier hosting, puedes añadir:

```ts
// next.config.ts
output: "export",
images: { unoptimized: true },
```

Pero perderás la optimización automática de imágenes de Next.js y el chat dejará de funcionar, porque necesita una ruta de servidor. La configuración recomendada para Vercel es la que viene por defecto.

---

## Reconstrucción al publicar

El contenido se lee en build, así que una nota nueva no aparece hasta que se reconstruye el sitio. Este es el flujo normal:

1. Commit y push a la rama principal.
2. Vercel detecta el cambio y ejecuta `npm run build`.
3. Se publican los nuevos archivos estáticos.

No hay ISR ni revalidación por petición para el contenido: se reconstruye al desplegar. Si quieres lanzar un build sin hacer push, puedes crear un **Deploy Hook** en el panel de Vercel y llamarlo desde tu CI o manualmente.

---

## Personalización visual

### Identidad Void Garden

La paleta base está pensada para leer como un jardín nocturno:

| Token | Valor aproximado | Uso |
| --- | --- | --- |
| Void | `#0c120e` | Fondo oscuro principal |
| Moss | `#4e7a48` | Verde profundo, modo claro |
| Lichen | `#b6e36b` | Acento bioluminiscente |
| Bone | `#e9ebdc` | Texto y superficies claras |
| Sage | `#dfe6d5` | Papel de herbario, modo claro |

El modo oscuro es el tema por defecto (`defaultTheme="dark"`). El tema claro reinterpreta la misma paleta sobre papel vegetal.

### Colores y tokens

Los tokens están en `app/globals.css` dentro de `:root` y `.dark`. Los principales:

- `--background`, `--foreground`
- `--muted`, `--muted-foreground`
- `--border`, `--input`, `--ring`
- `--brand`, `--brand-foreground`
- `--radius`

Los componentes de shadcn/ui usan esos mismos tokens, así que un cambio se propaga al resto del sitio. Los bloques de código usan los temas `everforest-light` y `everforest-dark` de Shiki.

### Glitch, el gato voxel

Glitch está en `public/voxel/catxd.glb` y se muestra en la sección Sobre mí de la home con `components/profile/voxel-viewer.tsx`. Three.js se importa de forma dinámica al cargar el visor.

- Arrastra con el ratón o el dedo para girar.
- Usa las flechas izquierda/derecha cuando el visor tiene el foco.
- Los botones inferiores permiten rotar sin gestos.
- Respeta `prefers-reduced-motion` y detiene la rotación automática al interactuar.

Si cambias el modelo, puedes reemplazar `catxd.glb` manteniendo el nombre. El visor calcula su caja, lo centra y lo escala automáticamente.

### Tipografía

Las fuentes se cargan en `app/layout.tsx`:

- **Fraunces** para titulares y display.
- **Geist** para interfaz y cuerpo.
- **Geist Mono** para código.

Puedes cambiarlas en `next/font/google` y ajustar las variables `--font-serif`, `--font-sans` y `--font-mono` en `app/globals.css`.

### Estilos editoriales

La clase `.prose` está personalizada en `app/globals.css` y en `components/mdx/mdx-content.tsx`. Ahí se controlan:

- Ancho de línea y interlineado.
- Tamaño y familia de encabezados.
- Enlaces, citas, tablas y código.
- Anclas de encabezados.
- Temas claro/oscuro para bloques de código.

---

## Scripts y validación

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción y validación del contenido |
| `npm start` | Sirve el build de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript sin emitir |
| `npm run check` | Lint + tipos + build |
| `npm run generate:covers` | Regenera las portadas de ejemplo |
| `npm run sync:supabase` | Sincroniza notas publicadas de Supabase a MDX |

La validación de contenido ocurre en `npm run build` y, por tanto, en `npm run check`. No hay un paso separado que puedas olvidar.

---

## Limitaciones deliberadas

Este proyecto no incluye, por decisión de alcance:

- Comentarios.
- Newsletter.
- Autenticación de lectores (solo existe Auth de administración).
- Analítica.
- CMS externo.
- Búsqueda del lado del servidor.

El contacto se resuelve con `mailto:`. La búsqueda se resuelve en el cliente. La administración puede usar Supabase o el modo demo local; el contenido público se sincroniza a MDX en build. El chat es la excepción deliberada: necesita una API route y una clave de DeepSeek.

---

## Solución de problemas

### El build falla por el frontmatter

Lee el mensaje: incluye el archivo y el campo. Corrige la longitud, la fecha o el tipo. No fuerces el build saltándote la validación.

### “No existe la portada”

La ruta del `cover` debe empezar por `/images/` y el archivo debe existir dentro de `public`. Revisa mayúsculas, extensión y nombres con espacios.

### “Slug duplicado”

Dos archivos comparten `slug`. Cambia uno. El nombre del archivo no basta si los slugs coinciden.

### Las URLs salen con `voidgarden.blog`

Define `NEXT_PUBLIC_SITE_URL` en `.env.local` y en Vercel. El valor de ejemplo solo existe para que el build funcione sin configuración.

### La nota no aparece

Comprueba que `draft` sea `false`, que la fecha sea válida y que el build haya terminado correctamente.

### La búsqueda no encuentra una palabra

La búsqueda indexa título, descripción, categoría, etiquetas y los primeros 1400 caracteres del cuerpo. Si la palabra solo aparece en un bloque de código o muy al final, puede no estar en el extracto. Añádela a las etiquetas o a la descripción.

### Cambié una portada y sigo viendo la anterior

Next.js cachea las versiones optimizadas de las imágenes. En desarrollo, borra `.next/cache/images` o reinicia el servidor. En producción, usa un nombre de archivo nuevo (o un parámetro como `?v=2`) para que la URL cambie y el CDN no reutilice la versión anterior.

### Quiero una exportación 100 % estática

El proyecto usa SSG: todas las páginas HTML se generan en build, pero Next.js mantiene un fallback dinámico para parámetros que no hayan sido generados. Si necesitas un `out/` que puedas subir a cualquier hosting sin runtime de Next.js, añade `output: "export"` y `images: { unoptimized: true }` en `next.config.ts`. A cambio, perderás la optimización de imágenes de Vercel. Si usas `output: "export"`, elimina también el bloque `redirects()` de `next.config.ts`, porque las exportaciones estáticas no admiten redirecciones del servidor.

Para un blog con contenido local y despliegue en Vercel, la configuración incluida es la recomendada.

---

Hecho con criterio, archivos locales y bastante espacio en blanco.
# void-garden
