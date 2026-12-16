-- Void Garden · comentarios con publicación automática
-- Los comentarios enviados desde la web entran ya como `approved`.
-- Se mantiene `pending` como estado válido (por si algún día se reactiva la
-- moderación previa). Idempotente.

drop policy if exists "comments: public insert pending" on public.comments;
drop policy if exists "comments: public insert" on public.comments;

create policy "comments: public insert"
on public.comments for insert
to anon, authenticated
with check (
  status in ('pending', 'approved')
  and approved_at is null
);

notify pgrst, 'reload schema';
