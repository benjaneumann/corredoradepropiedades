# NEUMANN Gestión Inmobiliaria · Sitio web

Sitio estático (HTML, CSS y JavaScript, sin servidor) publicado con GitHub Pages.

## Cómo editar
Todo el contenido está en **`config.js`**:
- **marca y colores** (azul `#0b1b33` y dorado `#b8902f`, tomados del logo)
- **contacto**: teléfono, WhatsApp, correo, horario y redes
- **comunas**, **tipos de propiedad** y **servicios** (los servicios con `estado: "proximamente"` muestran esa etiqueta)
- **respaldo técnico**, **nosotros** (misión y visión pendientes)
- **propiedades**: cada una con precio, características, fotos y tour 3D (`tour3d`)

Marcas en el archivo: `[REEMPLAZAR]` = dato provisorio; `[VERIFICAR]` = confirmar antes del lanzamiento.
Las propiedades actuales son **ejemplos**; mientras `ejemplo: true`, el sitio lo indica.

## Páginas
- `index.html` portada con buscador (Comprar, Arrendar, Vender, Cotizar servicio)
- `propiedades.html` listado con filtros y ficha (tour 3D + fotos)
- `servicios.html`, `tours-3d.html`, `nosotros.html`, `contacto.html`

El buscador lleva a `propiedades.html` con filtros (comprar/arrendar) o a `contacto.html` con el formulario listo (vender/cotizar). El formulario abre WhatsApp con el mensaje.

## Archivos
- `assets/isotipo.svg` ícono de la pestaña (N con las franjas negra, roja y amarilla)
- `assets/logo-neumann.png` logo oficial con fondo transparente (página Nosotros)
- `assets/logo-neumann-claro.png` versión con letras blancas para fondos oscuros (barra superior y pie)
- `styles.css` diseño y animaciones · `app.js` funcionamiento · `config.js` contenidos

## Al publicar cambios
Los navegadores guardan en caché `styles.css`, `app.js` y `config.js`. Después de editarlos, cambia el número `?v=...` en las etiquetas de las 6 páginas `.html` para que todos vean la versión nueva.
