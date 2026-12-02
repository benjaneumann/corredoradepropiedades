/* =====================================================================
   CONFIGURACIÓN DEL SITIO — edita SOLO este archivo para personalizar.
   Todo lo marcado con [REEMPLAZAR] es un texto o dato provisorio.
   ===================================================================== */
window.SITE = {
  /* ---------- Marca ---------- */
  marca: {
    nombre: "Nombre Inmobiliaria",          // [REEMPLAZAR] nombre de la empresa
    eslogan: "Gestión inmobiliaria integral", // [REEMPLAZAR]
    logo: "",                                 // [REEMPLAZAR] ruta al logo, ej: "img/logo.svg". Vacío = usa iniciales
    iniciales: "NI"                           // se muestra mientras no haya logo
  },

  /* ---------- Colores (cambia aquí la identidad visual) ---------- */
  colores: {
    primario: "#0f3d3e",   // color principal (botones, títulos)
    acento: "#e0a458",     // color de acento (destacados)
    oscuro: "#14213d",     // fondos oscuros / textos
    claro: "#f6f4ef"       // fondos claros
  },

  /* ---------- Contacto ---------- */
  contacto: {
    telefono: "+56 9 0000 0000",            // [REEMPLAZAR]
    whatsapp: "56900000000",                // [REEMPLAZAR] solo números, con código de país
    email: "contacto@tuempresa.cl",         // [REEMPLAZAR]
    direccion: "Dirección de la oficina, Ciudad, Chile", // [REEMPLAZAR]
    horario: "Lunes a viernes, 9:00 a 18:00",
    redes: {
      instagram: "#",                       // [REEMPLAZAR] URLs de redes
      facebook: "#",
      linkedin: "#"
    }
  },

  /* ---------- Portada ---------- */
  hero: {
    titulo: "Propiedades que se recorren antes de visitarlas",
    subtitulo: "Corretaje, tours virtuales 3D, fotografía profesional y soluciones de construcción en un solo lugar.",
    imagen: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1920&q=80",
    botonPrincipal: "Ver propiedades",
    botonSecundario: "Publica tu propiedad"
  },

  /* ---------- Nosotros ---------- */
  nosotros: {
    resumen: "[REEMPLAZAR] Somos una empresa de gestión inmobiliaria que combina corretaje de propiedades con soluciones de ingeniería y construcción. Acompañamos a propietarios, compradores y arrendatarios en todo el ciclo de vida de una propiedad.",
    mision: "[REEMPLAZAR] Misión de la empresa.",
    vision: "[REEMPLAZAR] Visión de la empresa.",
    valores: ["Transparencia", "Innovación", "Calidad", "Cercanía"] // [REEMPLAZAR]
  },

  /* ---------- Servicios ---------- */
  servicios: {
    corretaje: [
      { icono: "🏠", titulo: "Venta de propiedades", texto: "Valorización, publicación con tour 3D y acompañamiento hasta la firma." },
      { icono: "🔑", titulo: "Arriendo y administración", texto: "Búsqueda y evaluación de arrendatarios, contratos y administración mensual." },
      { icono: "📊", titulo: "Tasación comercial", texto: "Estimación del valor de mercado según comparables de la zona." }
    ],
    ingenieria: [
      { icono: "📐", titulo: "Ampliaciones", texto: "Diseño, permisos y construcción de nuevos espacios para tu propiedad." },
      { icono: "🛠️", titulo: "Mejoras y remodelaciones", texto: "Cocinas, baños, terminaciones y renovaciones que suben el valor de la propiedad." },
      { icono: "🔧", titulo: "Reparaciones y mantención", texto: "Diagnóstico y solución de problemas estructurales, eléctricos, sanitarios y de humedad." }
    ]
  },

  /* ---------- Propiedades ----------
     tour3d: URL de inserción (embed) del tour. Matterport: "https://my.matterport.com/show/?m=CODIGO"
             Otros (Kuula, CloudPano, etc.) también funcionan si entregan un enlace para iframe.
             Vacío = muestra "Tour 3D próximamente".
     fotos:  lista de URLs (o rutas locales, ej: "img/prop1/01.jpg"). La primera es la portada.
  */
  propiedades: [
    {
      id: "casa-1",
      titulo: "Casa familiar con jardín",          // [REEMPLAZAR] ejemplo
      operacion: "Venta",
      tipo: "Casa",
      comuna: "Comuna, Ciudad",
      precio: "UF 9.500",
      dormitorios: 4, banos: 3, m2Construidos: 180, m2Terreno: 400, estacionamientos: 2,
      descripcion: "Amplia casa de dos pisos con jardín, quincho y terraza. Excelente iluminación natural y cercana a colegios y comercio.",
      tour3d: "https://my.matterport.com/show/?m=SxQL3iGyoDo", // tour de demostración público
      fotos: [
        "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80"
      ]
    },
    {
      id: "depto-1",
      titulo: "Departamento moderno con vista",
      operacion: "Arriendo",
      tipo: "Departamento",
      comuna: "Comuna, Ciudad",
      precio: "$750.000 / mes",
      dormitorios: 2, banos: 2, m2Construidos: 72, m2Terreno: null, estacionamientos: 1,
      descripcion: "Departamento luminoso en piso alto, cocina integrada, logia y terraza con vista despejada.",
      tour3d: "",
      fotos: [
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80"
      ]
    },
    {
      id: "casa-2",
      titulo: "Casa para remodelar, gran potencial",
      operacion: "Venta",
      tipo: "Casa",
      comuna: "Comuna, Ciudad",
      precio: "UF 5.200",
      dormitorios: 3, banos: 1, m2Construidos: 110, m2Terreno: 300, estacionamientos: 1,
      descripcion: "Ideal para ampliar. Te entregamos un presupuesto de remodelación y ampliación junto con la propiedad.",
      tour3d: "",
      fotos: [
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80"
      ]
    }
  ]
};
