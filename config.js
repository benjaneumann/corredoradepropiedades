/* =====================================================================
   NEUMANN Gestión Inmobiliaria — CONFIGURACIÓN DEL SITIO
   Edita SOLO este archivo para cambiar textos, datos y propiedades.
   [REEMPLAZAR] = dato provisorio · [VERIFICAR] = confirmar antes de lanzar
   ===================================================================== */
window.SITE = {
  marca: {
    nombre: "NEUMANN",
    descriptor: "Gestión Inmobiliaria",
    logo: "assets/logo-neumann.png", // logo oficial con fondo transparente
    logoClaro: "assets/logo-neumann-claro.png", // versión con letras blancas para fondos oscuros (barra superior y pie)
    // Mensaje propuesto en el expediente; aún no aprobado como lema final.
    mensaje: "Gestión inmobiliaria integral con respaldo técnico y atención personalizada"
  },

  /* Paleta tomada del logo: azul marino y dorado como base; franjas como acento */
  colores: {
    azul: "#0b1b33",
    azul2: "#13294b",
    dorado: "#b8902f",
    dorado2: "#d4b062",
    hueso: "#f5f2eb",
    // Franjas del logo (negro, rojo y amarillo): se usan como detalle, no como colores principales
    franja1: "#000000",
    franja2: "#dd0000",
    franja3: "#ffce00"
  },

  contacto: {
    telefono: "+56 9 0000 0000",            // [REEMPLAZAR]
    whatsapp: "56900000000",                // [REEMPLAZAR] solo números, con 56
    email: "contacto@tudominio.cl",         // [REEMPLAZAR] dominio aún no definido
    ciudad: "Concepción, Región del Biobío",
    horario: "Lunes a viernes, 9:00 a 17:00", // [VERIFICAR] horario de referencia
    respuesta: "Buscamos responder dentro de 1 hora hábil.", // [VERIFICAR] según operación real
    redes: { instagram: "#", facebook: "#", linkedin: "#" } // [REEMPLAZAR]
  },

  /* Comunas de cobertura inicial */
  comunas: ["Concepción", "Talcahuano", "San Pedro de la Paz", "Chiguayante"],
  comunasFuturas: ["Coronel", "Hualpén"],

  tiposPropiedad: ["Casa", "Departamento", "Terreno", "Oficina o local", "Bodega o galpón"],

  /* Características que se pueden filtrar en Propiedades y marcar en el portal.
     [clave, texto]. La clave se guarda en la base de datos: no la cambies una vez usada.
     Puedes agregar nuevas al final de cada grupo. */
  caracteristicas: [
    { grupo: "Exterior", items: [
      ["piscina", "Piscina"], ["quincho", "Quincho"], ["jardin", "Jardín"], ["terraza", "Terraza o balcón"],
      ["bodega", "Bodega"], ["estacionamiento_techado", "Estacionamiento techado"] ] },
    { grupo: "Interior", items: [
      ["aire_acondicionado", "Aire acondicionado"], ["calefaccion", "Calefacción central"], ["chimenea", "Chimenea o estufa a leña"],
      ["cocina_equipada", "Cocina equipada"], ["amoblado", "Amoblado"], ["walk_in_closet", "Walk-in closet"],
      ["logia", "Logia"], ["escritorio", "Escritorio u oficina"] ] },
    { grupo: "Edificio o condominio", items: [
      ["ascensor", "Ascensor"], ["conserjeria", "Conserjería 24 horas"], ["condominio_cerrado", "Condominio cerrado"],
      ["gimnasio", "Gimnasio"], ["areas_verdes", "Áreas verdes"], ["juegos_infantiles", "Juegos infantiles"], ["sala_eventos", "Sala de eventos"] ] },
    { grupo: "Seguridad y eficiencia", items: [
      ["alarma", "Alarma"], ["porton_electrico", "Portón eléctrico"], ["paneles_solares", "Paneles solares"], ["termopanel", "Ventanas termopanel"] ] },
    { grupo: "Otros", items: [
      ["mascotas", "Acepta mascotas"], ["vista", "Vista panorámica"], ["acceso_camiones", "Acceso para camiones"] ] }
  ],

  /* Valor de la UF de respaldo, solo para comparar precios en UF y pesos en los filtros.
     El sitio intenta obtener el valor del día automáticamente. */
  valorUF: 40000,

  /* Servicios. "estado" = "proximamente" muestra la etiqueta Próximamente */
  servicios: [
    { id: "venta", grupo: "Corretaje", titulo: "Corretaje de compraventa",
      texto: "Tasación comercial orientativa, revisión de antecedentes, estrategia de precio, fotografía, publicación, visitas y negociación hasta la escritura." },
    { id: "arriendo", grupo: "Corretaje", titulo: "Corretaje de arriendos",
      texto: "Promoción, visitas, evaluación de interesados, apoyo en el contrato y entrega de la propiedad." },
    { id: "administracion", grupo: "Gestión", titulo: "Administración de arriendos",
      texto: "Coordinación con arrendatarios, cobros, seguimiento de incidencias, mantenciones e informe mensual al propietario." },
    { id: "consultoria", grupo: "Ingeniería", titulo: "Consultoría y evaluación técnica",
      texto: "Diagnóstico de inmuebles y proyectos: estado constructivo, riesgos, costos y factibilidad antes de comprar, vender o invertir." },
    { id: "obras", grupo: "Ingeniería", titulo: "Remodelaciones, ampliaciones y mejoras",
      texto: "Gestión y coordinación de proyectos para reparar, mejorar o ampliar una propiedad y aumentar su valor." },
    { id: "activos", grupo: "Gestión", titulo: "Terrenos y activos comerciales",
      texto: "Terrenos para desarrollo, galpones, bodegas, oficinas y locales: captación de compradores e inversionistas." },
    { id: "condominios", grupo: "Gestión", titulo: "Administración de condominios", estado: "proximamente",
      texto: "Administración operacional, presupuestos, cobranza, proveedores y mantención de comunidades." }
  ],

  /* Respaldo técnico — [VERIFICAR] con el CV del fundador antes de publicar detalles */
  respaldo: {
    titulo: "Ingeniería y construcción detrás de cada decisión",
    texto: "Nuestro equipo está dirigido por un profesional con trayectoria en ingeniería, construcción, proyectos y administración de contratos. Esa mirada técnica nos permite evaluar una propiedad más allá de la fotografía: estructura, costos, riesgos y potencial.",
    puntos: [
      "Revisión técnica antes de publicar o comprar",
      "Estimación de costos de reparación o mejora",
      "Evaluación de terrenos y activos industriales o comerciales",
      "Un solo equipo para vender, arrendar y mejorar"
    ]
  },

  nosotros: {
    resumen: "NEUMANN Gestión Inmobiliaria nace en Concepción para resolver de forma integral las necesidades de propietarios, compradores, inversionistas y arrendatarios. Trabajamos como un servicio boutique: pocas propiedades, atención personalizada y respaldo técnico en cada etapa.",
    mision: "Entregar soluciones inmobiliarias integrales de excelencia, incorporando experiencia profesional, conocimiento técnico e innovación tecnológica, para proteger y potenciar el patrimonio de nuestros clientes, generando valor, seguridad y confianza en cada etapa del negocio inmobiliario.",
    vision: "Ser una empresa referente en el mercado inmobiliario nacional, reconocida por su excelencia profesional, integridad, innovación y capacidad de generar valor sostenible, consolidando una marca de prestigio y confianza que trascienda generaciones.",
    valores: ["Confianza", "Respaldo técnico", "Atención personalizada", "Continuidad"]
  },

  hero: {
    imagen: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=80"
  },

  /* ---------- Base de datos del portal de administración (Supabase) ----------
     Cuando estos dos datos están completos, el sitio muestra las propiedades que
     se cargan en el portal (admin/) en vez de los ejemplos de más abajo.
     url: "Project URL" · clave: "Publishable key" (sb_publishable_...) o "anon key".
     Ambas son públicas por diseño. NUNCA pongas aquí la "secret key" ni la "service_role". */
  supabase: {
    url: "https://rbkikidtdzgeyavhngse.supabase.co",
    clave: "sb_publishable_4DijB2xDLVPw5oqRL2cQYg_EBKJJ_V-"
  },

  /* ---------- Propiedades ----------
     Son EJEMPLOS para mostrar el diseño. Se usan solo mientras el portal no esté conectado.
     operacion: "Venta" o "Arriendo". tipo: uno de tiposPropiedad. comuna: una de comunas.
     tour3d: enlace de inserción (Matterport: https://my.matterport.com/show/?m=CODIGO). Vacío = próximamente. */
  ejemplo: true,
  propiedades: [
    {
      id: "pdlp-casa-01", titulo: "Casa con jardín en sector residencial",
      operacion: "Venta", tipo: "Casa", comuna: "San Pedro de la Paz",
      precio: "UF 9.800", dormitorios: 4, banos: 3, m2Construidos: 190, m2Terreno: 420, estacionamientos: 2,
      descripcion: "Casa de dos pisos con jardín, terraza y quincho. Incluye informe técnico preliminar del estado de la propiedad.",
      tour3d: "https://my.matterport.com/show/?m=d7Kai9ZKt4D", // tour público de demostración (casa terminada)
      caracteristicas: ["piscina", "quincho", "jardin", "terraza", "calefaccion", "chimenea", "cocina_equipada", "alarma", "porton_electrico"],
      fotos: [
        "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80"
      ]
    },
    {
      id: "conce-depto-01", titulo: "Departamento luminoso cerca del centro",
      operacion: "Arriendo", tipo: "Departamento", comuna: "Concepción",
      precio: "$700.000 / mes", dormitorios: 2, banos: 2, m2Construidos: 70, m2Terreno: null, estacionamientos: 1,
      descripcion: "Departamento en piso alto con terraza, cocina integrada y bodega. Cercano a universidades y servicios.",
      caracteristicas: ["terraza", "bodega", "aire_acondicionado", "logia", "ascensor", "conserjeria", "gimnasio", "termopanel", "vista", "mascotas"],
      tour3d: "",
      fotos: [
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80"
      ]
    },
    {
      id: "chig-casa-01", titulo: "Casa para remodelar con gran terreno",
      operacion: "Venta", tipo: "Casa", comuna: "Chiguayante",
      precio: "UF 5.400", dormitorios: 3, banos: 1, m2Construidos: 115, m2Terreno: 360, estacionamientos: 2,
      descripcion: "Ideal para ampliar. Junto con la visita entregamos una estimación preliminar de costos de remodelación y ampliación.",
      caracteristicas: ["jardin", "bodega", "chimenea"],
      tour3d: "",
      fotos: [
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80"
      ]
    },
    {
      id: "thno-bodega-01", titulo: "Bodega con acceso para camiones",
      operacion: "Arriendo", tipo: "Bodega o galpón", comuna: "Talcahuano",
      precio: "UF 85 / mes", dormitorios: null, banos: 1, m2Construidos: 600, m2Terreno: 1200, estacionamientos: 4,
      descripcion: "Galpón de estructura metálica con oficina, patio de maniobras y cercanía a puerto y rutas principales.",
      caracteristicas: ["acceso_camiones", "alarma", "porton_electrico", "escritorio"],
      tour3d: "",
      fotos: [
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1400&q=80"
      ]
    }
  ]
};
