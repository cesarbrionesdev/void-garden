-- Void Garden · permisos de la Data API
-- Ejecuta este archivo si el panel o el sitio reciben:
--   "permission denied for table posts"
-- Es idempotente.
--
-- RLS sigue limitando las filas: estos GRANT solo permiten llegar a la tabla.

grant usage on schema public to anon, authenticated;

-- Lectura pública: RLS solo devuelve notas publicadas y vigentes.
grant select on public.posts to anon;

-- Panel autenticado: RLS solo permite escribir a perfiles con rol admin.
grant select on public.posts to authenticated;
grant insert, update, delete on public.posts to authenticated;

-- El panel lee su propio perfil para comprobar el rol.
grant select on public.profiles to authenticated;

-- Lectura de configuración (el panel no la modifica).
grant select on public.site_settings to authenticated;
