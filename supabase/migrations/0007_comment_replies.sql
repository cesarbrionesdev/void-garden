-- Void Garden · respuestas a comentarios (hilos)
-- Un comentario puede responder a otro del mismo post. Al borrar el padre se
-- borran sus respuestas (on delete cascade). Idempotente.

alter table public.comments
  add column if not exists parent_id uuid
    references public.comments(id) on delete cascade;

create index if not exists comments_parent_idx
  on public.comments (parent_id);

notify pgrst, 'reload schema';
