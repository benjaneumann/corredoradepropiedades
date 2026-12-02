# Sitio web base de la inmobiliaria

Sitio estático (HTML, CSS y JavaScript, sin servidor). Para verlo, abre `index.html` en el navegador.

## Cómo personalizarlo
Todo el contenido está en **`config.js`**. Busca los textos marcados con `[REEMPLAZAR]`:

- **Marca:** nombre, eslogan, logo (pon el archivo en una carpeta `img/` y escribe su ruta) e iniciales.
- **Colores:** primario, acento, oscuro y claro (códigos hex).
- **Contacto:** teléfono, WhatsApp, correo, dirección, redes sociales.
- **Nosotros:** resumen, misión, visión y valores.
- **Servicios:** corretaje e ingeniería/construcción.
- **Propiedades:** cada propiedad con precio, características, fotos y su tour 3D.

## Tours 3D
En cada propiedad, el campo `tour3d` recibe el enlace del tour. Con Matterport es `https://my.matterport.com/show/?m=CODIGO`.
También sirven Kuula, CloudPano u otros que entreguen un enlace para insertar (iframe). Si está vacío, la ficha muestra "Tour 3D próximamente".
La primera propiedad usa un tour público de demostración de Matterport solo como ejemplo.

## Archivos
- `index.html` estructura de la página
- `styles.css` diseño
- `app.js` funcionamiento (filtros, ficha, galería, formulario a WhatsApp)
- `config.js` contenidos editables

Las fotos de ejemplo vienen de Unsplash; reemplázalas por las fotos reales.
