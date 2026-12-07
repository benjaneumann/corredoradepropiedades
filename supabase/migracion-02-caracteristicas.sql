-- =====================================================================
-- NEUMANN · Migración 02: equipamiento de las propiedades (filtros del sitio)
-- Agrega la columna "caracteristicas" (piscina, quincho, aire acondicionado...)
-- y la publica en la vista que usa el sitio web.
--
-- Cómo usar: en Supabase abre "SQL Editor" > "New query", pega TODO este
-- archivo y presiona "Run". No borra datos y se puede ejecutar más de una vez.
-- =====================================================================

alter table public.propiedades
  add column if not exists caracteristicas text[] not null default '{}';

create index if not exists propiedades_caracteristicas_idx
  on public.propiedades using gin (caracteristicas);

drop view if exists public.propiedades_publicas;
create view public.propiedades_publicas as
  select id, codigo, titulo, operacion, tipo, comuna, moneda, precio, dormitorios, banos,
         m2_construidos, m2_terreno, estacionamientos, descripcion, tour3d, fotos, estado,
         destacada, creado_en, caracteristicas
  from public.propiedades
  where publicada and estado in ('Disponible', 'Reservada');

grant select on public.propiedades_publicas to anon, authenticated;
