# Backend con Supabase — plan de implementación

> Estado actual: **implementado**. Con `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o la anon key clásica), `/admin` usa Supabase Auth, el rol `admin`, Postgres con RLS y Storage para portadas. Sin credenciales, el panel muestra un aviso de configuración y no permite administrar contenido. El sitio público sigue leyendo MDX: el `prebuild` sincroniza las notas publicadas de Supabase a `content/posts/supabase` y descarga sus portadas.
>
> Archivos de la implementación: `proxy.ts`, `lib/supabase/*`, `app/admin/login/page.tsx`, `app/admin/actions.ts`, `supabase/migrations/0001_init.sql`, `0002_schedule.sql`, `0003_grants.sql`, `0004_is_admin.sql` y `scripts/sync-supabase.mjs`.

---

## 1. Qué debe resolver el backend

- Autenticación de administradores.
- CRUD de notas.
- Estados: `draft`, `scheduled`, `published`, `archived`.
- Publicación inmediata y programada.
- Portadas en Storage.
- Categorías, etiquetas y destacados.
- SEO por nota.
- Lectura pública solo de notas publicadas.
- Reconstrucción o revalidación del sitio al publicar.
- Protección de datos y de la API key de DeepSeek, que no se toca en esta migración.

---

## 2. Modelo de datos

| Tabla | Uso |
| --- | --- |
| `profiles` | Perfil y rol del usuario autenticado |
| `posts` | Notas y estado editorial |
| `site_settings` | Ajustes opcionales del sitio |

Las categorías y etiquetas pueden empezar como texto y `text[]`. Si crecen, se normalizan después en `categories` y `tags` sin cambiar la URL pública.

### SQL inicial

```sql
create extension if not exists pgcrypto;

create type public.post_status as enum (
  'draft',
  'scheduled',
  'published',
  'archived'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'editor'
    check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  content_mdx text not null,
  cover_path text not null,
  cover_alt text not null,
  author_id uuid references public.profiles(id) on delete set null,
  category text not null,
  tags text[] not null default '{}',
  status public.post_status not null default 'draft',
  featured boolean not null default false,
  published_at timestamptz,
  scheduled_for timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index posts_public_idx
  on public.posts (status, published_at desc);

create index posts_scheduled_idx
  on public.posts (scheduled_for)
  where status = 'scheduled';

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger posts_set_updated_at
before update on public.posts
for each row execute function public.set_updated_at();
```

---

## 3. Perfiles y roles

Crea un trigger para que cada usuario de Auth tenga perfil:

```sql
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
```

La comprobación de rol usa `public.is_admin()`, una función `SECURITY DEFINER`
que evita que `anon` necesite leer `profiles` para evaluar las políticas.

El primer administrador se marca a mano:

```sql
update public.profiles
set role = 'admin'
where id = 'UUID_DEL_USUARIO';
```

En Next.js, protege `/admin` desde `proxy.ts` (Next 16):

- Sin sesión → `/admin/login`.
- Con sesión pero sin rol `admin` → `/admin/login?error=forbidden`.
- El panel nunca debe ser público. Sin credenciales de Supabase no hay modo local ni datos de ejemplo.

---

## 4. RLS: lectura pública y escritura administrativa

```sql
alter table public.profiles enable row level security;
alter table public.posts enable row level security;

create policy "profiles: leer el propio perfil"
on public.profiles for select
using (auth.uid() = id);

create policy "posts: leer publicadas"
on public.posts for select
using (
  status = 'published'
  and published_at is not null
  and published_at <= now()
);

create policy "posts: administrar admins"
on public.posts for all
using (
  exists (
    select 1 from public.profiles
    where profiles.id = auth.uid()
      and profiles.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.profiles
    where profiles.id = auth.uid()
      and profiles.role = 'admin'
  )
);
```

La `anon key` puede estar en el navegador: RLS decide qué puede leer. La `service_role key` **solo** puede vivir en el servidor y nunca debe llegar al cliente.

---

## 5. Storage para portadas

Crea un bucket público llamado `covers` y políticas para que solo los administradores suban archivos:

```sql
insert into storage.buckets (id, name, public)
values ('covers', 'covers', true)
on conflict (id) do nothing;

create policy "covers: lectura pública"
on storage.objects for select
using (bucket_id = 'covers');

create policy "covers: subida admin"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'covers'
  and exists (
    select 1 from public.profiles
    where profiles.id = auth.uid()
      and profiles.role = 'admin'
  )
);
```

En el editor, sustituye la vista previa local por:

```ts
const path = `${user.id}/${crypto.randomUUID()}-${file.name}`;

await supabase.storage.from("covers").upload(path, file, {
  cacheControl: "31536000",
  upsert: false,
});

const { data } = supabase.storage.from("covers").getPublicUrl(path);
const coverPath = data.publicUrl;
```

Guarda `cover_path` en `posts`. Si más adelante usas `next/image`, añade el dominio de Supabase a `images.remotePatterns`.

---

## 6. Publicación programada

Implementado en `supabase/migrations/0002_schedule.sql`:

1. La nota se guarda con `status = 'scheduled'` y `scheduled_for`.
2. La política pública solo muestra `published` con `published_at <= now()`.
3. `pg_cron` revisa cada minuto las notas vencidas y las pasa a `published`.
4. Si existe `site_settings.deploy_hook_url`, `pg_net` llama al Deploy Hook de Vercel para reconstruir el sitio.

Configura el hook una sola vez:

```sql
insert into public.site_settings (key, value)
values ('deploy_hook_url', 'https://api.vercel.com/v1/integrations/deploy/...')
on conflict (key) do update set value = excluded.value;
```

Sin Deploy Hook, la nota queda publicada en Postgres, pero el sitio estático no se reconstruye hasta el siguiente build.

### Rebuild del sitio

El sitio público es estático y se genera desde MDX:

- `prebuild` sincroniza Supabase → `content/posts/supabase` y descarga las portadas.
- `revalidatePath` cubre el modo dinámico, pero un rebuild es lo que actualiza el sitio estático.
- El Deploy Hook se dispara al guardar/publicar desde el panel y también desde el cron de programadas.
- Alternativa: leer Supabase directamente en el sitio público y usar ISR. No es la ruta implementada.

---

## 7. Integración con Next.js

Instala:

```bash
npm install @supabase/supabase-js @supabase/ssr
```

Variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

### Clientes

- `lib/supabase/client.ts`: navegador con anon key.
- `lib/supabase/server.ts`: Server Components, Server Actions y Route Handlers con cookies.
- `lib/supabase/proxy.ts`: refresco de sesión y protección de `/admin` desde el `proxy.ts` raíz.
- `lib/supabase/auth.ts`: `requireAdminUser` y `requireAdminAction`.
- `lib/supabase/posts.ts` y `mappers.ts`: lectura y mapeo de filas a `AdminPost`.

### Cómo está implementado

El panel de `components/admin/admin-app.tsx` trabaja siempre contra Supabase:

1. `app/admin/page.tsx` valida la sesión y carga las notas del servidor.
2. `savePost`, `publishPost`, `unpublishPost` y `deletePost` llaman a Server Actions de `app/admin/actions.ts`.
3. La portada se sube a Storage desde el editor y se guarda la URL pública.
4. Zod valida en servidor antes de escribir.
5. Las acciones llaman a `revalidatePath` y al Deploy Hook si está configurado.
6. Sin credenciales, el panel solo muestra instrucciones de configuración.

Ejemplo de Server Action:

```ts
"use server";

import { z } from "zod";
import { createServerClient } from "@/lib/supabase/server";

const postSchema = z.object({
  title: z.string().min(5),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().min(40).max(220),
  contentMdx: z.string().min(1),
  coverPath: z.string().min(1),
  coverAlt: z.string().min(5),
  category: z.string().min(2),
  tags: z.array(z.string()).min(1).max(6),
  status: z.enum(["draft", "scheduled", "published", "archived"]),
  scheduledFor: z.string().datetime().nullable(),
  seoTitle: z.string().min(10).max(65),
  seoDescription: z.string().min(50).max(160),
});

export async function savePost(input: unknown) {
  const parsed = postSchema.parse(input);
  const supabase = await createServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("No autenticado");

  // RLS y un check de rol adicional en servidor.
  const { error } = await supabase.from("posts").upsert({
    ...parsed,
    author_id: user.id,
  });

  if (error) throw error;
}
```

### Sitio público

Crea `lib/supabase/posts.ts` con una función `getPublishedPosts()` que seleccione solo:

```ts
.eq("status", "published")
.lte("published_at", new Date().toISOString())
.order("published_at", { ascending: false })
```

Después adapta `lib/posts.ts` o crea un adaptador que devuelva la misma forma `PostMeta`/`PostDetail` que ya usan las páginas. Así el frontend no cambia.

---

## 8. Variables y seguridad

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
# NEXT_PUBLIC_SUPABASE_ANON_KEY=   # alternativa clásica
SUPABASE_SERVICE_ROLE_KEY=
DEEPSEEK_API_KEY=
DEEPSEEK_MODEL=deepseek-chat
```

Checklist:

- [x] `/admin` protegido por Auth y rol (`proxy.ts` + `requireAdminUser`).
- [x] RLS activado en `posts`, `profiles` y Storage (`0001_init.sql`).
- [x] `service_role` solo en servidor (no se usa en el cliente).
- [x] `DEEPSEEK_API_KEY` solo en servidor.
- [x] Validación Zod en cada Server Action (`lib/supabase/schemas.ts`).
- [x] Límite de subida y tipos MIME permitidos en portadas (bucket `covers`).
- [x] `noindex` en `/admin`.
- [x] Rebuild/revalidación al publicar (`revalidatePath` + `VERCEL_DEPLOY_HOOK_URL` opcional).
- [x] Exportación `.mdx` desde el panel y sincronización automática en build.

---

## 9. Puesta en marcha

1. Crear el proyecto en Supabase.
2. Ejecutar `supabase/migrations/0001_init.sql` en el SQL Editor.
3. Ejecutar `supabase/migrations/0002_schedule.sql` si quieres publicación programada.
4. Ejecutar `supabase/migrations/0003_grants.sql` y `0004_is_admin.sql`.
5. Activar Auth por email y crear tu usuario en **Authentication → Users**.
6. Convertirlo en admin:
   ```sql
   update public.profiles set role = 'admin'
   where id = 'UUID_DEL_USUARIO';
   ```
7. Añadir en `.env.local`:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
8. Reiniciar `npm run dev` y entrar en `/admin/login`.
9. Opcionales: `VERCEL_DEPLOY_HOOK_URL` para rebuild al publicar y `SUPABASE_AUTHOR_NAME`.
10. En el panel, usar **Importar notas MDX** para migrar el contenido existente.
11. Probar RLS con un usuario no admin y con un visitante anónimo.
12. Desplegar con las variables en Vercel.

### Cómo llega el contenido a la web pública

- `npm run build` ejecuta `scripts/sync-supabase.mjs` como `prebuild`.
- El script lee con la anon key solo las notas `published` visibles por RLS.
- Escribe `content/posts/supabase/<slug>.mdx` y descarga las portadas a `public/images/covers/supabase-<slug>.*`.
- `lib/posts.ts` da prioridad a las notas generadas sobre un MDX manual con el mismo slug.
- Esas rutas generadas están en `.gitignore`.
- Si publicas y usas Deploy Hook, Vercel reconstruye y el contenido aparece.
- Sin credenciales, el `prebuild` no toca nada y el sitio sigue con el MDX manual.
- Si Supabase falla, el build conserva el MDX existente y avisa. Con `SUPABASE_SYNC_STRICT=1` el build falla en su lugar.

### «En el taller» (notas en progreso)

- Requiere `supabase/migrations/0005_workshop.sql`: añade `posts.in_progress` y la vista pública `workshop_posts`.
- La vista solo expone `slug`, `title`, `description`, `cover_path`, `cover_alt`, `status` y `updated_at`; el contenido del borrador nunca sale por la API.
- En el editor, la casilla **En el taller** marca la nota. No hace falta publicarla.
- El sync lee `workshop_posts` y escribe `content/workshop.json`, que consume `lib/workshop.ts`.
- La portada del sitio muestra la sección solo si hay notas marcadas.
- Si la migración no está aplicada, el guardado sigue funcionando (se omite la columna) y el taller queda vacío.

### Comentarios

- Requiere `supabase/migrations/0006_comments.sql`: tabla `comments` con RLS.
- Cualquiera puede enviar un comentario (nombre + texto, sin cuenta). Entra siempre como `pending`.
- La API pública es `app/api/comments/route.ts`:
  - `GET ?slug=...` devuelve solo comentarios `approved`.
  - `POST` valida con zod, aplica honeypot y límite de 3 envíos / 10 min por IP.
- La web llama a esa API desde el cliente (`components/blog/comments.tsx`), así que las notas siguen siendo estáticas.
- En `/admin` hay una vista **Comentarios** para aprobar, rechazar o eliminar. Solo los aprobados se ven en el sitio.
- No se guarda el correo de quien comenta.
- **Publicación automática**: requiere `supabase/migrations/0008_comments_autoapprove.sql`. La API inserta los comentarios como `approved` y la política de inserción lo permite; el sitio los muestra al instante. La moderación previa (`pending`) sigue existiendo en el panel por si se reactiva.
- **Respuestas**: requiere `supabase/migrations/0007_comment_replies.sql` (`parent_id` con `on delete cascade`).
  - La API solo acepta un `parentId` si apunta a un comentario aprobado del mismo post.
  - El árbol se arma en el cliente; las respuestas se anidan y se ordenan cronológicamente.
  - Al eliminar un comentario padre se eliminan sus respuestas.

---

## 10. Qué no cambia

- El diseño del sitio y del panel.
- El chat de Glitch y su endpoint de DeepSeek.
- La estructura de frontmatter mientras el sitio siga leyendo MDX.
- La exportación `.mdx` del panel.

El objetivo es sustituir la capa de datos sin rehacer la experiencia editorial.
