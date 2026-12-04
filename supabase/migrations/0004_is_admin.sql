-- Void Garden · comprobación de rol sin acceso anon a profiles
-- Ejecuta este archivo si el sitio público o el panel devuelven:
--   "permission denied for table profiles"
--
-- Motivo: las políticas de admin consultaban public.profiles y Postgres
-- evaluaba esa subconsulta también para anon. Esta función SECURITY DEFINER
-- hace la comprobación con permisos del owner y evita exponer profiles.
-- Es idempotente.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where profiles.id = auth.uid()
      and profiles.role = 'admin'
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "settings: admin manage" on public.site_settings;
create policy "settings: admin manage"
on public.site_settings for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "posts: admin manage" on public.posts;
create policy "posts: admin manage"
on public.posts for all
using (public.is_admin())
with check (public.is_admin());

-- Permisos de la Data API (idempotentes).
grant usage on schema public to anon, authenticated;
grant select on public.posts to anon;
grant select on public.posts to authenticated;
grant insert, update, delete on public.posts to authenticated;
grant select on public.profiles to authenticated;
grant select on public.site_settings to authenticated;
