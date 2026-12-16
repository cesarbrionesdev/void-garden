-- Void Garden · comentarios
-- Los lectores escriben sin cuenta; todo comentario entra como `pending` y solo
-- se publica cuando lo apruebas en /admin. Idempotente.

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_slug text not null,
  author_name text not null check (char_length(author_name) between 2 and 60),
  body text not null check (char_length(body) between 2 and 2000),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  approved_at timestamptz
);

create index if not exists comments_post_idx
  on public.comments (post_slug, created_at desc)
  where status = 'approved';

create index if not exists comments_moderation_idx
  on public.comments (status, created_at desc);

alter table public.comments enable row level security;

grant select, insert on public.comments to anon, authenticated;
grant update, delete on public.comments to authenticated;

-- Visitantes: solo leen lo aprobado.
drop policy if exists "comments: public read approved" on public.comments;
create policy "comments: public read approved"
on public.comments for select
to anon, authenticated
using (status = 'approved');

-- Visitantes: solo pueden crear comentarios pendientes.
drop policy if exists "comments: public insert pending" on public.comments;
create policy "comments: public insert pending"
on public.comments for insert
to anon, authenticated
with check (
  status = 'pending'
  and approved_at is null
);

-- Admin: ve, aprueba, rechaza y borra todo.
drop policy if exists "comments: admin manage" on public.comments;
create policy "comments: admin manage"
on public.comments for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

notify pgrst, 'reload schema';
