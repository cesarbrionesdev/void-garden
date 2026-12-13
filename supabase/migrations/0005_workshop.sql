-- Void Garden · "En el taller"
-- Marca la nota en la que estás trabajando para mostrarla en la portada con
-- foto, título y descripción, sin publicar el contenido todavía.
--
-- Es idempotente: puedes ejecutarlo varias veces.

alter table public.posts
  add column if not exists in_progress boolean not null default false;

create index if not exists posts_in_progress_idx
  on public.posts (updated_at desc)
  where in_progress = true;

-- Vista pública de solo metadatos. El contenido de un borrador no se expone:
-- únicamente título, descripción y portada.
--
-- La vista la posee `postgres`, así que no hereda el RLS de `posts`; por eso
-- seleccionamos columnas seguras y limitamos las filas a `in_progress`.
create or replace view public.workshop_posts as
select
  p.slug,
  p.title,
  p.description,
  p.cover_path,
  p.cover_alt,
  p.status::text as status,
  p.updated_at
from public.posts p
where p.in_progress = true
order by p.updated_at desc
limit 6;

grant select on public.workshop_posts to anon, authenticated;

comment on view public.workshop_posts is
  'Notas en progreso para la sección "En el taller". Solo metadatos.';
