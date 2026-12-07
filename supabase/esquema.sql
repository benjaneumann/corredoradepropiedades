-- =====================================================================
-- NEUMANN Gestión Inmobiliaria — base de datos del portal de administración
-- Cómo usar: en Supabase, abre "SQL Editor" > "New query", pega TODO este
-- archivo y presiona "Run". Se puede volver a ejecutar sin perder datos.
-- =====================================================================

-- ---------- Administradores ----------
-- Solo los usuarios que estén en esta tabla pueden entrar al portal y editar.
-- Aunque alguien cree una cuenta por su cuenta, sin estar aquí no ve ni cambia nada.
create table if not exists public.administradores (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  email     text not null,
  nombre    text,
  creado_en timestamptz not null default now()
);

create or replace function public.es_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.administradores where user_id = auth.uid()) $$;

-- ---------- Contactos (propietarios, compradores, arrendatarios) ----------
create table if not exists public.contactos (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null,
  rut        text,
  telefono   text,
  email      text,
  tipo       text not null default 'Cliente'
             check (tipo in ('Propietario', 'Comprador', 'Arrendatario', 'Cliente', 'Otro')),
  notas      text,
  creado_en  timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

-- ---------- Propiedades ----------
create table if not exists public.propiedades (
  id               uuid primary key default gen_random_uuid(),
  codigo           text unique,
  titulo           text not null,
  operacion        text not null check (operacion in ('Venta', 'Arriendo')),
  tipo             text not null,
  comuna           text not null,
  direccion        text,                       -- privada: no se muestra en el sitio
  moneda           text not null default 'UF' check (moneda in ('UF', 'CLP')),
  precio           numeric(14, 2),
  dormitorios      int,
  banos            int,
  m2_construidos   numeric(10, 2),
  m2_terreno       numeric(10, 2),
  estacionamientos int,
  descripcion      text,
  tour3d           text,
  fotos            text[] not null default '{}',
  caracteristicas  text[] not null default '{}',  -- piscina, quincho, aire_acondicionado, etc. (claves de config.js)
  estado           text not null default 'Disponible'
                   check (estado in ('Disponible', 'Reservada', 'Vendida', 'Arrendada', 'Retirada')),
  publicada        boolean not null default false, -- visible en el sitio web
  destacada        boolean not null default false,
  propietario_id   uuid references public.contactos (id) on delete set null,
  notas_internas   text,                       -- privadas
  creado_en        timestamptz not null default now(),
  actualizado_en   timestamptz not null default now()
);

-- ---------- Ventas y arriendos ----------
create table if not exists public.operaciones (
  id              uuid primary key default gen_random_uuid(),
  tipo            text not null check (tipo in ('Venta', 'Arriendo')),
  propiedad_id    uuid references public.propiedades (id) on delete set null,
  cliente_id      uuid references public.contactos (id) on delete set null, -- comprador o arrendatario
  estado          text not null default 'En curso'
                  check (estado in ('En curso', 'Cerrada', 'Vigente', 'Terminada', 'Cancelada')),
  fecha           date not null default current_date,  -- fecha de cierre o de firma
  moneda          text not null default 'UF' check (moneda in ('UF', 'CLP')),
  monto           numeric(14, 2),                       -- precio de venta o canon mensual
  comision        numeric(14, 2),                       -- comisión NEUMANN
  comision_moneda text not null default 'CLP' check (comision_moneda in ('UF', 'CLP')),
  fecha_inicio    date,                                 -- solo arriendos
  fecha_termino   date,                                 -- solo arriendos
  dia_pago        int check (dia_pago between 1 and 31),-- solo arriendos
  garantia        numeric(14, 2),                       -- solo arriendos
  notas           text,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);

create index if not exists operaciones_propiedad_idx on public.operaciones (propiedad_id);
create index if not exists propiedades_publicada_idx on public.propiedades (publicada);

-- ---------- Fecha de actualización automática ----------
create or replace function public.tocar_actualizado()
returns trigger language plpgsql as $$
begin new.actualizado_en = now(); return new; end $$;

drop trigger if exists t_contactos_act on public.contactos;
create trigger t_contactos_act before update on public.contactos for each row execute function public.tocar_actualizado();
drop trigger if exists t_propiedades_act on public.propiedades;
create trigger t_propiedades_act before update on public.propiedades for each row execute function public.tocar_actualizado();
drop trigger if exists t_operaciones_act on public.operaciones;
create trigger t_operaciones_act before update on public.operaciones for each row execute function public.tocar_actualizado();

-- ---------- Seguridad (Row Level Security) ----------
alter table public.administradores enable row level security;
alter table public.contactos       enable row level security;
alter table public.propiedades     enable row level security;
alter table public.operaciones     enable row level security;

-- Nadie anónimo toca las tablas directamente
revoke all on public.administradores, public.contactos, public.propiedades, public.operaciones from anon;

drop policy if exists "admin lee administradores" on public.administradores;
create policy "admin lee administradores" on public.administradores for select to authenticated using (public.es_admin());

drop policy if exists "admin gestiona contactos" on public.contactos;
create policy "admin gestiona contactos" on public.contactos for all to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "admin gestiona propiedades" on public.propiedades;
create policy "admin gestiona propiedades" on public.propiedades for all to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "admin gestiona operaciones" on public.operaciones;
create policy "admin gestiona operaciones" on public.operaciones for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- ---------- Vista pública para el sitio web ----------
-- Solo columnas públicas y solo propiedades publicadas y no cerradas.
-- (No incluye dirección, propietario ni notas internas.)
drop view if exists public.propiedades_publicas;
create view public.propiedades_publicas as
  select id, codigo, titulo, operacion, tipo, comuna, moneda, precio, dormitorios, banos,
         m2_construidos, m2_terreno, estacionamientos, descripcion, tour3d, fotos, estado,
         destacada, creado_en, caracteristicas
  from public.propiedades
  where publicada and estado in ('Disponible', 'Reservada');

grant select on public.propiedades_publicas to anon, authenticated;

-- ---------- Fotos (Storage) ----------
insert into storage.buckets (id, name, public)
values ('fotos', 'fotos', true)
on conflict (id) do update set public = true;

drop policy if exists "admin sube fotos" on storage.objects;
create policy "admin sube fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and public.es_admin());
drop policy if exists "admin edita fotos" on storage.objects;
create policy "admin edita fotos" on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and public.es_admin());
drop policy if exists "admin borra fotos" on storage.objects;
create policy "admin borra fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and public.es_admin());

-- =====================================================================
-- DAR ACCESO A UN ADMINISTRADOR
-- 1) Authentication > Users > "Add user" > "Create new user": correo y clave,
--    marcando "Auto Confirm User".
-- 2) Ejecuta esta línea cambiando el correo (una vez por cada administrador):
--
--    insert into public.administradores (user_id, email, nombre)
--    select id, email, 'Nombre' from auth.users where email = 'correo@ejemplo.cl'
--    on conflict (user_id) do nothing;
-- =====================================================================
