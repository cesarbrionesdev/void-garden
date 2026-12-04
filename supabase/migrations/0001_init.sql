-- Void Garden · Supabase initial schema
-- Ejecuta este archivo en el SQL Editor de Supabase.
-- Es idempotente: puedes volver a ejecutarlo sin perder datos.

create extension if not exists pgcrypto;

do $$
begin
  create type public.post_status as enum (
    'draft',
    'scheduled',
    'published',
    'archived'
  );
exception
  when duplicate_object then null;
end
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'editor'
    check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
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

create table if not exists public.site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create index if not exists posts_public_idx
  on public.posts (status, published_at desc);

create index if not exists posts_scheduled_idx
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

drop trigger if exists posts_set_updated_at on public.posts;

create trigger posts_set_updated_at
before update on public.posts
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Perfiles para usuarios que ya existían antes de este SQL.
insert into public.profiles (id, full_name)
select
  users.id,
  coalesce(users.raw_user_meta_data->>'full_name', users.email)
from auth.users as users
on conflict (id) do nothing;

-- Comprueba el rol sin exponer profiles a anon y sin recursión de RLS.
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

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.site_settings enable row level security;

-- Permisos de la Data API. RLS limita las filas; sin estos GRANT,
-- PostgREST devuelve "permission denied for table ...".
grant usage on schema public to anon, authenticated;
grant select on public.posts to anon;
grant select on public.posts to authenticated;
grant insert, update, delete on public.posts to authenticated;
grant select on public.profiles to authenticated;
grant select on public.site_settings to authenticated;

drop policy if exists "profiles: read own profile" on public.profiles;
create policy "profiles: read own profile"
on public.profiles for select
using (auth.uid() = id);

drop policy if exists "settings: admin manage" on public.site_settings;
create policy "settings: admin manage"
on public.site_settings for all
using (
  public.is_admin()
)
with check (
  public.is_admin()
);

drop policy if exists "posts: public read published" on public.posts;
create policy "posts: public read published"
on public.posts for select
using (
  status = 'published'
  and published_at is not null
  and published_at <= now()
);

drop policy if exists "posts: admin manage" on public.posts;
create policy "posts: admin manage"
on public.posts for all
using (
  public.is_admin()
)
with check (
  public.is_admin()
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'covers',
  'covers',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "covers: public read" on storage.objects;
create policy "covers: public read"
on storage.objects for select
using (bucket_id = 'covers');

drop policy if exists "covers: admin insert" on storage.objects;
create policy "covers: admin insert"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'covers'
  and public.is_admin()
);

drop policy if exists "covers: admin update" on storage.objects;
create policy "covers: admin update"
on storage.objects for update to authenticated
using (
  bucket_id = 'covers'
  and public.is_admin()
)
with check (
  bucket_id = 'covers'
  and public.is_admin()
);

drop policy if exists "covers: admin delete" on storage.objects;
create policy "covers: admin delete"
on storage.objects for delete to authenticated
using (
  bucket_id = 'covers'
  and public.is_admin()
);

-- Después de crear tu usuario en Authentication, conviértelo en admin:
-- update public.profiles set role = 'admin' where id = 'UUID_DEL_USUARIO';
