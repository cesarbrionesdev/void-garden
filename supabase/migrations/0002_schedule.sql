-- Void Garden · publicación programada
-- Requiere pg_cron y pg_net (ambas disponibles en Supabase).
--
-- 1) Ejecuta este archivo.
-- 2) Guarda el Deploy Hook de Vercel para que el sitio se reconstruya:
--
--    insert into public.site_settings (key, value)
--    values ('deploy_hook_url', 'https://api.vercel.com/v1/integrations/deploy/...')
--    on conflict (key) do update set value = excluded.value;
--
-- Sin deploy_hook_url, las notas se publican en Postgres pero el sitio
-- estático no cambia hasta el siguiente build.

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule('void-garden-publish-scheduled')
where exists (
  select 1 from cron.job where jobname = 'void-garden-publish-scheduled'
);

select cron.schedule(
  'void-garden-publish-scheduled',
  '* * * * *',
  $job$
    with due as (
      update public.posts
      set status = 'published',
          published_at = scheduled_for,
          updated_at = now()
      where status = 'scheduled'
        and scheduled_for is not null
        and scheduled_for <= now()
      returning 1
    )
    select net.http_post(
      url := (
        select value from public.site_settings
        where key = 'deploy_hook_url'
      ),
      headers := '{"content-type": "application/json"}'::jsonb,
      body := '{}'::jsonb
    )
    where exists (select 1 from due)
      and exists (
        select 1 from public.site_settings
        where key = 'deploy_hook_url'
          and value <> ''
      );
  $job$
);
