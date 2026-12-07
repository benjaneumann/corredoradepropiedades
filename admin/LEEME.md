# Portal de administración NEUMANN

Dirección: **https://benjaneumann.github.io/corredoradepropiedades/admin/**
(también hay un enlace discreto «Administración» en el pie del sitio).

Desde el portal los administradores pueden:
- **Propiedades**: crear, editar, subir y ordenar fotos, cambiar estado (Disponible, Reservada, Vendida, Arrendada, Retirada) y decidir si se muestra en el sitio web.
- **Ventas y arriendos**: registrar cada operación con cliente, monto, comisión y, en arriendos, fechas del contrato, día de pago y garantía. Al guardar, puede actualizar sola el estado de la propiedad.
- **Contactos**: propietarios, compradores y arrendatarios.
- **Resumen**: propiedades publicadas, ventas del año, arriendos vigentes, comisiones y arriendos que vencen en los próximos 60 días.
- **Mi cuenta**: cambiar la clave y ver quién tiene acceso.

Las propiedades marcadas «Mostrar en el sitio web» y en estado Disponible o Reservada aparecen automáticamente en la página Propiedades y en la portada. La dirección, el propietario y las notas internas nunca se publican.

## Cómo funciona la seguridad
GitHub Pages solo sirve archivos, así que los datos, usuarios y fotos viven en **Supabase** (plan gratuito).
- Cada administrador entra con su correo y su clave; las claves las guarda Supabase cifradas, nunca este repositorio.
- La base de datos solo deja leer o modificar datos a quienes estén en la tabla `administradores`. Aunque alguien vea el código o cree una cuenta, sin estar en esa tabla no ve nada.
- El sitio público solo puede leer la vista `propiedades_publicas`.

## Puesta en marcha (una sola vez, unos 15 minutos)
1. Crea una cuenta en https://supabase.com y luego **New project**. Nombre sugerido: `neumann`. Región: **South America (São Paulo)**. Guarda la clave de la base de datos en un lugar seguro.
2. En el proyecto abre **SQL Editor → New query**, pega todo el contenido de `supabase/esquema.sql` y presiona **Run**.
3. **Authentication → Sign In / Providers → Email**: desactiva **Allow new users to sign up** (así solo ustedes crean cuentas).
4. **Authentication → URL Configuration**: en **Site URL** pon `https://benjaneumann.github.io/corredoradepropiedades/admin/` (lo usa el correo de «Olvidé mi clave»).
5. Crea cada administrador en **Authentication → Users → Add user → Create new user** (correo + clave, marcando *Auto Confirm User*). Luego, en el SQL Editor, habilítalo:
   ```sql
   insert into public.administradores (user_id, email, nombre)
   select id, email, 'Alberto' from auth.users where email = 'correo@ejemplo.cl'
   on conflict (user_id) do nothing;
   ```
6. En **Project Settings → API Keys** copia la **Publishable key** (`sb_publishable_...`) y en **Project Settings → Data API** la **Project URL**. Ponlas en `config.js`:
   ```js
   supabase: { url: "https://xxxx.supabase.co", clave: "sb_publishable_..." },
   ```
   Estas dos son públicas por diseño. **Nunca** pongas en el sitio la *secret key* ni la *service_role*.

Mientras `config.js` no tenga esos datos, el sitio sigue mostrando las propiedades de ejemplo y el portal muestra «Portal en preparación».

## Quitar el acceso a alguien
En Supabase: **Authentication → Users**, busca el correo y elimínalo (se borra también de `administradores`).

## A tener en cuenta
- El plan gratuito de Supabase pausa el proyecto si pasa una semana sin ninguna actividad; se reactiva desde el panel de Supabase con un clic.
- Las fotos se reducen automáticamente a 1.800 px antes de subirlas (plan gratuito: 1 GB de almacenamiento).

## Actualizaciones de la base de datos
Cuando se agregan funciones nuevas puede ser necesario ejecutar una migración **una sola vez** en **SQL Editor → New query** (pegar el archivo completo y presionar **Run**; no borra datos):

| Archivo | Para qué sirve |
|---|---|
| `supabase/migracion-02-caracteristicas.sql` | Equipamiento de las propiedades (piscina, quincho, aire acondicionado, etc.) que se usa en los filtros del sitio. |

Hasta que se ejecute, el sitio sigue funcionando pero los filtros de equipamiento no encuentran propiedades reales, y el portal avisa si intentas guardar equipamiento.
La lista de equipamiento se edita en `config.js` (`caracteristicas`).
