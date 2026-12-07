/* NEUMANN Gestión Inmobiliaria — lógica del sitio.
   Los contenidos se editan en config.js; este archivo no necesita cambios. */
(async function () {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const get = (path) => path.split(".").reduce((o, k) => (o ? o[k] : ""), S);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const page = document.body.dataset.page;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(location.search);
  const c = S.contacto;
  const waLink = (msg) => `https://wa.me/${c.whatsapp}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`;

  /* ---------- Aparición de elementos (.reveal) al entrar en pantalla ---------- */
  const io = "IntersectionObserver" in window && !reduceMotion
    ? new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" })
    : null;
  function observeReveals(root = document) {
    $$(".reveal:not(.is-in), [data-clip]:not(.is-in)", root).forEach((el) => (io ? io.observe(el) : el.classList.add("is-in")));
  }

  /* ---------- Colores ---------- */
  Object.entries(S.colores).forEach(([k, v]) => document.documentElement.style.setProperty(`--${k}`, v));

  /* ---------- Isotipo (N con barras doradas) ---------- */
  const isotipo = (cls = "") => `<svg class="isotipo ${cls}" viewBox="0 0 100 120" aria-hidden="true">
    <g class="isotipo__n"><polygon points="0,52 12,40 22,40 22,120 0,120"/><polygon points="12,40 30,40 88,104 88,120 72,120 12,58"/><polygon points="70,0 88,14 88,120 70,120"/></g>
    <g class="isotipo__bars"><polygon class="b1" points="30,31 37,25 37,43 30,35"/><polygon class="b2" points="43,20 50,14 50,57 43,49"/><polygon class="b3" points="56,9 63,3 63,71 56,64"/></g></svg>`;
  const brand = `<a href="index.html" class="brand" aria-label="NEUMANN Gestión Inmobiliaria, inicio">
      <img class="brand__logo" src="${esc(S.marca.logoClaro)}" alt="${esc(S.marca.nombre)} ${esc(S.marca.descriptor)}" width="1400" height="429"></a>`;

  /* ---------- Bloques compartidos ---------- */
  const nav = [["inicio", "index.html", "Inicio"], ["propiedades", "propiedades.html", "Propiedades"], ["servicios", "servicios.html", "Servicios"],
    ["tours", "tours-3d.html", "Tours 3D"], ["nosotros", "nosotros.html", "Nosotros"]];
  const partials = {
    header: `<div class="progress" aria-hidden="true"><span data-progress></span></div>
      <header class="header" id="header"><div class="container header__inner">${brand}
        <button class="nav-toggle" aria-label="Abrir menú" aria-expanded="false"><span></span><span></span><span></span></button>
        <nav class="nav" id="nav">${nav.map(([k, href, t]) => `<a href="${href}" ${k === page ? 'class="is-current" aria-current="page"' : ""}>${t}</a>`).join("")}
          <a href="contacto.html" class="btn btn--small ${page === "contacto" ? "is-current" : ""}">Contacto</a></nav>
      </div></header>`,
    cta: `<section class="cta"><div class="container cta__inner">
        <div><h2 class="reveal">¿Quieres vender, arrendar o mejorar tu propiedad?</h2>
        <p class="reveal">Te asesoramos en todo el proceso, con mirada comercial y técnica.</p></div>
        <div class="cta__actions reveal"><a href="contacto.html" class="btn">Conversemos</a>
        <a href="${waLink(`Hola, quiero información sobre ${S.marca.nombre} ${S.marca.descriptor}.`)}" class="btn btn--line" target="_blank" rel="noopener">WhatsApp</a></div>
      </div></section>`,
    footer: `<footer class="footer"><div class="container">
        <div class="footer__top">
          <div class="footer__brand">${brand}<p>${esc(S.marca.mensaje)}.</p></div>
          <div><h5>Sitio</h5>${nav.map(([, href, t]) => `<a href="${href}">${t}</a>`).join("")}<a href="contacto.html">Contacto</a></div>
          <div><h5>Contacto</h5><a href="tel:${c.telefono.replace(/\s/g, "")}">${esc(c.telefono)}</a><a href="mailto:${esc(c.email)}">${esc(c.email)}</a><span>${esc(c.ciudad)}</span><span>${esc(c.horario)}</span></div>
          <div><h5>Síguenos</h5>${Object.entries(c.redes).map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${k[0].toUpperCase() + k.slice(1)}</a>`).join("")}</div>
        </div>
        <div class="footer__bottom"><span>© ${new Date().getFullYear()} ${esc(S.marca.nombre)} ${esc(S.marca.descriptor)}</span><span>Gran Concepción, Chile · <a class="footer__admin" href="admin/" rel="nofollow">Administración</a></span></div>
      </div></footer>
      <a class="wa-float" href="${waLink(`Hola, quiero información sobre ${S.marca.nombre}.`)}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">
        <svg viewBox="0 0 32 32" width="26" height="26" fill="#fff"><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.5.7 4.8 2 6.8L3 29l6.8-2.2c1.9 1 4 1.6 6.2 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.1c-2 0-3.9-.6-5.6-1.6l-.4-.2-4 1.3 1.3-3.9-.3-.4c-1.1-1.7-1.7-3.7-1.7-5.7C5.3 9.8 10.1 5 16 5s10.7 4.8 10.7 10.6S21.9 26.1 16 26.1zm5.9-8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.7-.4z"/></svg></a>
      <div class="modal" id="modal" aria-hidden="true" role="dialog" aria-modal="true"><div class="modal__backdrop" data-close></div>
        <div class="modal__panel"><button class="modal__close" data-close aria-label="Cerrar">×</button><div id="modal-body"></div></div></div>
      <div class="lightbox" id="lightbox" aria-hidden="true">
        <button class="lightbox__btn lightbox__close" data-lb="close" aria-label="Cerrar">×</button>
        <button class="lightbox__btn lightbox__prev" data-lb="prev" aria-label="Anterior">‹</button>
        <img alt="" id="lightbox-img" /><p class="lightbox__count" id="lightbox-count"></p>
        <button class="lightbox__btn lightbox__next" data-lb="next" aria-label="Siguiente">›</button></div>`
  };
  $$("[data-include]").forEach((el) => { el.outerHTML = partials[el.dataset.include] || ""; });

  /* ---------- Textos, listas y opciones ---------- */
  $$("[data-bind]").forEach((el) => (el.textContent = get(el.dataset.bind)));
  $$("[data-list]").forEach((ul) => (ul.innerHTML = get(ul.dataset.list).map((t, i) => `<li class="reveal" style="--d:${i * 0.08}s">${esc(t)}</li>`).join("")));
  const serviciosActivos = S.servicios.filter((s) => s.estado !== "proximamente");
  $$("select[data-options]").forEach((sel) => {
    const src = sel.dataset.options;
    const items = src === "servicios" ? serviciosActivos.map((s) => [s.id, s.titulo]) : S[src].map((v) => [v, v]);
    sel.innerHTML = (sel.dataset.empty ? `<option value="">${esc(sel.dataset.empty)}</option>` : "") +
      items.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("");
  });

  /* Si una foto no carga, se muestra un recuadro neutro */
  const FALLBACK = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#e9e4d8"/><text x="200" y="158" font-family="sans-serif" font-size="16" fill="#8a826f" text-anchor="middle">Fotografía de la propiedad</text></svg>');
  document.addEventListener("error", (e) => { const t = e.target; if (t.tagName === "IMG" && t.src !== FALLBACK) t.src = FALLBACK; }, true);

  /* ---------- Propiedades cargadas desde el portal de administración ----------
     Si config.js tiene los datos de Supabase, se muestran las propiedades publicadas
     en el portal (admin/). Si no, se usan los ejemplos de config.js. */
  /* Modo demostración: con ?demo=1 en la dirección se muestran las propiedades de ejemplo de config.js
     (útil para ver cómo se ve un tour 3D o una ficha completa sin tocar las propiedades reales). */
  const modoDemo = params.has("demo");
  if (modoDemo) {
    S.ejemplo = true;
    // Mantiene el modo demostración al navegar entre páginas del sitio
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href$=".html"], a[href*=".html?"]');
      if (a && !a.target && a.getAttribute("href").indexOf("demo=") < 0 && !/^https?:/.test(a.getAttribute("href"))) {
        const u = new URL(a.href); u.searchParams.set("demo", "1"); a.href = u.href;
      }
    }, true);
  }
  if (!modoDemo && S.supabase?.url && S.supabase?.clave) {
    S.ejemplo = false;
    S.propiedades = [];
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const base = "id,codigo,titulo,operacion,tipo,comuna,moneda,precio,dormitorios,banos,m2_construidos,m2_terreno,estacionamientos,descripcion,tour3d,fotos,estado,destacada,creado_en";
      const pedir = (cols) => fetch(`${S.supabase.url.replace(/\/$/, "")}/rest/v1/propiedades_publicas?select=${cols}&order=destacada.desc,creado_en.desc`,
        { headers: { apikey: S.supabase.clave }, signal: ctrl.signal });
      // Con "caracteristicas" (piscina, quincho, etc.). Si la base aún no tiene esa columna, se pide sin ella.
      let res = await pedir(base + ",caracteristicas");
      if (!res.ok) res = await pedir(base);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const nf = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 });
      S.propiedades = (await res.json()).map((p) => ({
        id: p.codigo || p.id, titulo: p.titulo, operacion: p.operacion, tipo: p.tipo, comuna: p.comuna,
        precio: p.precio == null ? "Consultar" : `${p.moneda === "UF" ? "UF " : "$"}${nf.format(p.precio)}${p.operacion === "Arriendo" ? " / mes" : ""}`,
        precioNum: p.precio == null ? null : Number(p.precio), moneda: p.moneda,
        dormitorios: p.dormitorios, banos: p.banos, m2Construidos: p.m2_construidos, m2Terreno: p.m2_terreno, estacionamientos: p.estacionamientos,
        descripcion: p.descripcion || "", tour3d: (p.tour3d || "").replace(/&amp;/g, "&"), fotos: p.fotos?.length ? p.fotos : [FALLBACK], estado: p.estado,
        caracteristicas: p.caracteristicas || [], creado: p.creado_en
      }));
    } catch (err) { console.warn("No se pudieron cargar las propiedades:", err); }
    clearTimeout(timer);
  }
  /* Precio numérico de las propiedades de ejemplo (se lee del texto "UF 9.800" o "$700.000 / mes") */
  S.propiedades.forEach((p, i) => {
    p.caracteristicas = p.caracteristicas || [];
    if (p.creado == null) p.creado = S.propiedades.length - i;
    if (p.precioNum === undefined) {
      const num = parseFloat(String(p.precio).replace(/[^\d,]/g, "").replace(",", "."));
      p.precioNum = isNaN(num) ? null : num;
      p.moneda = /UF/i.test(p.precio) ? "UF" : "CLP";
    }
  });
  if (S.ejemplo) $$("[data-ejemplo]").forEach((el) => (el.hidden = false));

  const heroImg = $("[data-hero-img]");
  if (heroImg) heroImg.style.backgroundImage = `url('${S.hero.imagen}')`;

  /* ---------- Cinta en movimiento ---------- */
  const ticker = $("[data-ticker]");
  if (ticker) {
    const words = ["Corretaje", "Administración de arriendos", "Tours virtuales 3D", "Consultoría técnica", "Fotografía profesional", "Remodelaciones", "Terrenos y activos", ...S.comunas];
    const row = words.map((w) => `<span>${esc(w)}</span><i class="ticker__dot"></i>`).join("");
    ticker.innerHTML = `<div class="ticker__row">${row}</div><div class="ticker__row">${row}</div>`;
  }

  /* ---------- Comunas ---------- */
  const comunasEl = $("[data-comunas]");
  if (comunasEl) comunasEl.innerHTML =
    S.comunas.map((x, i) => `<li class="reveal" style="--d:${i * 0.08}s"><a href="propiedades.html?comuna=${encodeURIComponent(x)}">${esc(x)}</a></li>`).join("") +
    S.comunasFuturas.map((x, i) => `<li class="reveal is-soon" style="--d:${(i + S.comunas.length) * 0.08}s"><span>${esc(x)}</span><small>Próximamente</small></li>`).join("");

  /* ---------- Propiedades ---------- */
  const feats = (p) => [p.dormitorios && `${p.dormitorios} dorm.`, p.banos && `${p.banos} ${p.banos > 1 ? "baños" : "baño"}`,
    p.m2Construidos && `${p.m2Construidos} m² const.`, p.m2Terreno && `${p.m2Terreno} m² terreno`, p.estacionamientos && `${p.estacionamientos} estac.`].filter(Boolean);
  const propCard = (p, i) => `
    <article class="card card--prop reveal" style="--d:${(i % 3) * 0.1}s" data-id="${esc(p.id)}" tabindex="0">
      <div class="card__media"><img src="${esc(p.fotos[0])}" alt="${esc(p.titulo)}" loading="lazy">
        <span class="tag">${p.estado === "Reservada" ? "Reservada" : p.operacion === "Venta" ? "Venta" : "Arriendo"}</span>${p.tour3d ? `<span class="tag tag--3d">Tour 3D</span>` : ""}</div>
      <div class="card__body"><p class="card__loc">${esc(p.tipo)} · ${esc(p.comuna)}</p><h3>${esc(p.titulo)}</h3>
        <p class="card__feats">${feats(p).slice(0, 3).map(esc).join(" · ")}</p>
        <div class="card__foot"><strong>${esc(p.precio)}</strong><span class="link-arrow">Ver ficha</span></div></div>
    </article>`;

  $$("[data-props]").forEach((grid) => {
    const limit = +grid.dataset.limit || Infinity;
    if (!("filter" in grid.dataset)) {
      grid.innerHTML = S.propiedades.length ? S.propiedades.slice(0, limit).map(propCard).join("")
        : `<p class="props-empty">Muy pronto publicaremos nuevas propiedades. <a class="link-arrow" href="contacto.html?interes=buscar">Cuéntanos qué buscas</a></p>`;
      return;
    }
    /* ---------- Filtros completos de la página de propiedades ---------- */
    const form = $("#filters");
    const nfx = new Intl.NumberFormat("es-CL");
    const more = $("[data-more]");
    const CAR = Object.fromEntries((S.caracteristicas || []).flatMap((g) => g.items));
    // Casillas de características (piscina, quincho, etc.)
    $("[data-car-groups]").innerHTML = (S.caracteristicas || []).map((g) => `
      <fieldset class="fgroup fgroup--car"><legend>${esc(g.grupo)}</legend><div class="cars">
        ${g.items.map(([k, t]) => `<label class="car"><input type="checkbox" name="c" value="${esc(k)}"><span>${esc(t)}</span></label>`).join("")}
      </div></fieldset>`).join("");

    // Valor de la UF para comparar precios en UF y en pesos (se intenta obtener el del día)
    let valorUF = S.valorUF || 40000;
    fetch("https://mindicador.cl/api/uf").then((r) => r.json()).then((d) => { const v = d?.serie?.[0]?.valor; if (v) { valorUF = v; render(); } }).catch(() => {});
    const enMoneda = (p, mon) => p.precioNum == null ? null : p.moneda === mon ? p.precioNum : mon === "UF" ? p.precioNum / valorUF : p.precioNum * valorUF;

    // Valores iniciales desde la dirección (buscador de la portada o enlace compartido)
    const opMap = { comprar: "Venta", arrendar: "Arriendo", Venta: "Venta", Arriendo: "Arriendo" };
    form.querySelector(`[name="op"][value="${opMap[params.get("op")] || ""}"]`).checked = true;
    ["tipo", "comuna", "dorm", "banos", "estac", "moneda", "pmin", "pmax", "m2min", "m2max", "terrmin", "q", "orden"].forEach((k) => {
      if (params.get(k) && form[k]) form[k].value = params.get(k);
    });
    if (params.get("tour")) form.tour.checked = true;
    (params.get("c") || "").split(",").filter(Boolean).forEach((k) => { const el = form.querySelector(`[name="c"][value="${CSS.escape(k)}"]`); if (el) el.checked = true; });

    const leerFiltros = () => {
      const fd = new FormData(form);
      const f = Object.fromEntries([...fd.entries()].filter(([k]) => k !== "c"));
      f.c = fd.getAll("c");
      return f;
    };
    const etiquetas = {
      tipo: (v) => v, comuna: (v) => v, dorm: (v) => `${v}+ dorm.`, banos: (v) => `${v}+ baños`, estac: (v) => `${v}+ estac.`,
      pmin: (v, f) => `Desde ${f.moneda === "UF" ? "UF " : "$"}${nfx.format(v)}`, pmax: (v, f) => `Hasta ${f.moneda === "UF" ? "UF " : "$"}${nfx.format(v)}`,
      m2min: (v) => `Desde ${v} m² const.`, m2max: (v) => `Hasta ${v} m² const.`, terrmin: (v) => `Terreno desde ${v} m²`,
      tour: () => "Con tour 3D", q: (v) => `"${v}"`
    };
    const AVANZADOS = ["banos", "estac", "pmin", "pmax", "m2min", "m2max", "terrmin", "tour", "q"];

    function render() {
      const f = leerFiltros();
      const txt = (f.q || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      let list = S.propiedades.filter((p) => {
        if (f.op && p.operacion !== f.op) return false;
        if (f.tipo && p.tipo !== f.tipo) return false;
        if (f.comuna && p.comuna !== f.comuna) return false;
        if (f.dorm && (p.dormitorios || 0) < +f.dorm) return false;
        if (f.banos && (p.banos || 0) < +f.banos) return false;
        if (f.estac && (p.estacionamientos || 0) < +f.estac) return false;
        if (f.m2min && (p.m2Construidos || 0) < +f.m2min) return false;
        if (f.m2max && (p.m2Construidos == null || p.m2Construidos > +f.m2max)) return false;
        if (f.terrmin && (p.m2Terreno || 0) < +f.terrmin) return false;
        if (f.tour && !p.tour3d) return false;
        if (f.pmin || f.pmax) {
          const v = enMoneda(p, f.moneda || "UF");
          if (v == null || (f.pmin && v < +f.pmin) || (f.pmax && v > +f.pmax)) return false;
        }
        if (f.c.length && !f.c.every((k) => p.caracteristicas.includes(k))) return false;
        if (txt && !norm(`${p.titulo} ${p.descripcion} ${p.id} ${p.comuna} ${p.tipo}`).includes(txt)) return false;
        return true;
      });
      const clp = (p) => enMoneda(p, "CLP") ?? Infinity;
      const orden = {
        reciente: (a, b) => (b.creado > a.creado ? 1 : b.creado < a.creado ? -1 : 0),
        precio_asc: (a, b) => clp(a) - clp(b),
        precio_desc: (a, b) => (enMoneda(b, "CLP") ?? -1) - (enMoneda(a, "CLP") ?? -1),
        m2_desc: (a, b) => (b.m2Construidos || 0) - (a.m2Construidos || 0)
      }[f.orden];
      if (orden) list = [...list].sort(orden);

      grid.innerHTML = list.map(propCard).join("");
      const n = list.length;
      $("[data-count]").textContent = `${n} ${n === 1 ? "propiedad encontrada" : "propiedades encontradas"}`;
      $("[data-apply]").textContent = n ? `Ver ${n} ${n === 1 ? "propiedad" : "propiedades"}` : "Sin resultados";
      $("[data-empty-state]").hidden = n > 0;

      // Etiquetas de filtros activos (se pueden quitar una por una)
      const chips = [];
      Object.entries(etiquetas).forEach(([k, fn]) => { if (f[k]) chips.push([k, fn(f[k], f)]); });
      f.c.forEach((k) => chips.push([`c:${k}`, CAR[k] || k]));
      $("[data-active]").innerHTML = chips.length ? chips.map(([k, t]) => `<button type="button" class="fchip" data-remove="${esc(k)}">${esc(t)}<span aria-hidden="true">×</span></button>`).join("") +
        `<button type="button" class="fchip fchip--clear" data-clear>Limpiar filtros</button>` : "";
      const nAdv = AVANZADOS.filter((k) => f[k]).length + f.c.length;
      $("[data-more-count]").textContent = nAdv ? nAdv : "";

      // Dirección compartible con los filtros
      const q = new URLSearchParams();
      Object.entries(f).forEach(([k, v]) => { if (k === "c") { if (v.length) q.set("c", v.join(",")); } else if (v && !(k === "moneda" && !f.pmin && !f.pmax) && !(k === "orden" && v === "reciente")) q.set(k, v); });
      if (modoDemo) q.set("demo", "1");
      history.replaceState(null, "", `${location.pathname}${q.toString() ? `?${q}` : ""}${location.hash}`);
      observeReveals(grid);
    }

    const abrirMas = (open) => {
      more.hidden = !open;
      $("[data-more-btn]").setAttribute("aria-expanded", open);
      document.body.classList.toggle("filters-open", open && matchMedia("(max-width: 760px)").matches);
    };
    $("[data-more-btn]").addEventListener("click", () => abrirMas(more.hidden));
    $$("[data-more-close]").forEach((b) => b.addEventListener("click", () => abrirMas(false)));
    $("[data-apply]").addEventListener("click", () => { abrirMas(false); $(".results-bar").scrollIntoView({ behavior: "smooth", block: "start" }); });
    form.addEventListener("submit", (e) => e.preventDefault());
    form.addEventListener("change", render);
    $('[name="orden"]').addEventListener("change", render);
    let tq; form.addEventListener("input", (e) => { if (e.target.matches("input[type=text], input[type=number], input[type=search]")) { clearTimeout(tq); tq = setTimeout(render, 250); } });
    document.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-remove]");
      if (rm) {
        const k = rm.dataset.remove;
        if (k.startsWith("c:")) form.querySelector(`[name="c"][value="${CSS.escape(k.slice(2))}"]`).checked = false;
        else if (k === "tour") form.tour.checked = false;
        else form[k].value = "";
        render();
      }
      if (e.target.closest("[data-clear]")) {
        form.reset();
        form.querySelector('[name="op"][value=""]').checked = true;
        render();
      }
    });
    if (params.get("mas")) abrirMas(true);
    render();
  });

  /* ---------- Servicios ---------- */
  const svcEl = $("[data-services]");
  if (svcEl) svcEl.innerHTML = S.servicios.map((s, i) => `
    <article class="service reveal" id="${esc(s.id)}" style="--d:${(i % 2) * 0.1}s">
      <span class="service__num">${String(i + 1).padStart(2, "0")}</span>
      <div><p class="service__group">${esc(s.grupo)}${s.estado === "proximamente" ? ' <em class="soon">Próximamente</em>' : ""}</p>
      <h3>${esc(s.titulo)}</h3><p>${esc(s.texto)}</p>
      ${s.estado === "proximamente" ? "" : `<a class="link-arrow" href="contacto.html?interes=cotizar&servicio=${esc(s.id)}">Cotizar</a>`}</div>
    </article>`).join("");

  /* ---------- Tour 3D de muestra y mosaico ---------- */
  const demo = $("[data-tour-demo]");
  if (demo) {
    const p = S.propiedades.find((x) => x.tour3d);
    demo.innerHTML = p ? `<div class="tour"><iframe src="${esc(p.tour3d)}" allow="xr-spatial-tracking; fullscreen" allowfullscreen loading="lazy" title="Tour 3D de ejemplo"></iframe></div><p class="tour-demo__cap">Tour 3D de ejemplo</p>`
      : `<div class="tour tour--empty"><div>${isotipo()}<strong>Tour 3D</strong></div></div>`;
  }
  const mosaic = $("[data-mosaic]");
  if (mosaic) {
    const fotos = S.propiedades.flatMap((p) => p.fotos).slice(0, 6);
    mosaic.innerHTML = fotos.map((f, i) => `<figure class="reveal" style="--d:${(i % 3) * 0.08}s"><img src="${esc(f)}" alt="Fotografía de propiedad" loading="lazy"></figure>`).join("");
  }

  /* ---------- Buscador de la portada ---------- */
  const search = $("#buscador");
  if (search) {
    const form = $("#search-form");
    const tabs = $$(".search__tab", search);
    const indicator = $(".search__indicator", search);
    const labels = { comprar: "Buscar", arrendar: "Buscar", vender: "Evaluar mi propiedad", cotizar: "Cotizar" };
    const hints = {
      comprar: "Casas, departamentos, terrenos y activos comerciales en venta.",
      arrendar: "Propiedades disponibles para arriendo.",
      vender: "Te contactamos para evaluar tu propiedad y proponerte una estrategia de venta.",
      cotizar: "Corretaje, administración, consultoría técnica, remodelaciones y más."
    };
    let mode = "comprar";
    const moveIndicator = () => { const t = tabs.find((x) => x.dataset.mode === mode); indicator.style.width = `${t.offsetWidth}px`; indicator.style.transform = `translateX(${t.offsetLeft}px)`; };
    const setMode = (m) => {
      mode = m;
      tabs.forEach((t) => { const on = t.dataset.mode === m; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", on); });
      $$("[data-show]", form).forEach((f) => (f.hidden = !f.dataset.show.split(" ").includes(m)));
      $("[data-label]", form).textContent = labels[m];
      $("[data-hint]", search).textContent = hints[m];
      form.dataset.mode = m;
      moveIndicator();
    };
    tabs.forEach((t) => t.addEventListener("click", () => setMode(t.dataset.mode)));
    addEventListener("resize", moveIndicator);
    document.fonts?.ready.then(moveIndicator);
    setMode("comprar");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      const q = new URLSearchParams();
      const add = (k, v) => v && q.set(k, v);
      if (mode === "comprar" || mode === "arrendar") {
        add("op", mode); add("tipo", f.tipo); add("comuna", f.comuna); add("dorm", f.dorm);
        location.href = `propiedades.html?${q}`;
      } else {
        add("interes", mode); add("servicio", mode === "cotizar" ? f.servicio : ""); add("tipo", mode === "vender" ? f.tipo : ""); add("comuna", f.comuna);
        location.href = `contacto.html?${q}`;
      }
    });
  }

  /* ---------- Contacto ---------- */
  const tel = $("[data-tel]");
  if (tel) { tel.textContent = c.telefono; tel.href = `tel:${c.telefono.replace(/\s/g, "")}`; }
  const mail = $("[data-mail]");
  if (mail) { mail.textContent = c.email; mail.href = `mailto:${c.email}`; }
  const wa = $("[data-wa]");
  if (wa) wa.href = waLink("Hola, quiero hacer una consulta.");
  const cform = $("#contact-form");
  if (cform) {
    const svcField = $("[data-servicio-field]", cform);
    const syncSvc = () => (svcField.hidden = cform.interes.value !== "cotizar");
    ["interes", "servicio", "tipo", "comuna"].forEach((k) => {
      const v = params.get(k);
      if (v && [...cform[k].options].some((o) => o.value === v)) cform[k].value = v;
    });
    cform.interes.addEventListener("change", syncSvc); syncSvc();
    cform.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(cform));
      const interes = cform.interes.selectedOptions[0].text;
      const svc = d.interes === "cotizar" ? `\nServicio: ${cform.servicio.selectedOptions[0].text}` : "";
      const msg = `Hola, soy ${d.nombre}.\nMe interesa: ${interes}${svc}${d.tipo ? `\nTipo: ${d.tipo}` : ""}${d.comuna ? `\nComuna: ${d.comuna}` : ""}\n${d.mensaje || ""}\nCorreo: ${d.email}${d.telefono ? `\nTeléfono: ${d.telefono}` : ""}`;
      window.open(waLink(msg), "_blank");
    });
  }

  /* ---------- Ficha de propiedad ---------- */
  const modal = $("#modal");
  let current = null;
  const ICON = {
    dorm: '<path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 18h18M3 14h18M6 10V7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3M12 10V7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/>',
    bano: '<path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/>',
    const: '<path d="M3 21V9l9-6 9 6v12M3 21h18M9 21v-6h6v6"/>',
    terreno: '<path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3V7zM9 4v13M15 7v13"/>',
    estac: '<path d="M5 17h14M6 17l1.5-5h9L18 17M7 17v2M17 17v2M8.5 14.5h.01M15.5 14.5h.01M9 12l1-3h4l1 3"/>'
  };
  const icon = (k) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  const nfm = new Intl.NumberFormat("es-CL");
  const stats = (p) => [
    p.dormitorios && ["dorm", p.dormitorios, p.dormitorios === 1 ? "Dormitorio" : "Dormitorios"],
    p.banos && ["bano", p.banos, p.banos === 1 ? "Baño" : "Baños"],
    p.m2Construidos && ["const", `${nfm.format(p.m2Construidos)} m²`, "Construidos"],
    p.m2Terreno && ["terreno", `${nfm.format(p.m2Terreno)} m²`, "Terreno"],
    p.estacionamientos && ["estac", p.estacionamientos, p.estacionamientos === 1 ? "Estacionamiento" : "Estacionamientos"]
  ].filter(Boolean);

  const CARS = Object.fromEntries((S.caracteristicas || []).flatMap((g) => g.items));
  const carsFicha = (p) => p.caracteristicas?.length
    ? `<section class="ficha__sec"><h3>Características</h3><ul class="ficha__cars">${p.caracteristicas.filter((k) => CARS[k]).map((k) => `<li>${esc(CARS[k])}</li>`).join("")}</ul></section>` : "";

  function openProp(id, { push = true } = {}) {
    const p = S.propiedades.find((x) => String(x.id) === String(id));
    if (!p) return;
    current = p;
    const n = p.fotos.length;
    const estado = p.estado === "Reservada" ? "Reservada" : p.operacion;
    const waMsg = `Hola, me interesa la propiedad "${p.titulo}" (código ${p.id}).`;
    const visita = `contacto.html?interes=${p.operacion === "Venta" ? "comprar" : "arrendar"}&tipo=${encodeURIComponent(p.tipo)}&comuna=${encodeURIComponent(p.comuna)}`;
    const side = p.fotos.slice(1, 3);
    const photos = `
      <div class="ficha__photos ficha__photos--${Math.min(n, 3)}">
        <button class="ficha__ph ficha__ph--main" data-i="0" aria-label="Ver foto 1 de ${n}"><img src="${esc(p.fotos[0])}" alt="${esc(p.titulo)}"></button>
        ${side.map((f, k) => `<button class="ficha__ph" data-i="${k + 1}" aria-label="Ver foto ${k + 2} de ${n}"><img src="${esc(f)}" alt="Foto ${k + 2}" loading="lazy">
          ${k === side.length - 1 && n > 3 ? `<span class="ficha__more">+${n - 3} ${n - 3 === 1 ? "foto" : "fotos"}</span>` : ""}</button>`).join("")}
      </div>
      <div class="ficha__carousel" data-carousel>${p.fotos.map((f, i) => `<button class="ficha__slide" data-i="${i}"><img src="${esc(f)}" alt="Foto ${i + 1}" loading="lazy"></button>`).join("")}</div>
      ${n > 1 ? `<span class="ficha__count" data-count-car>1 / ${n}</span>` : ""}
      <button class="ficha__allbtn" data-i="0">Ver ${n === 1 ? "la foto" : `las ${n} fotos`}</button>`;
    const descr = (p.descripcion || "").split(/\n+/).filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join("") || "<p>Pronto agregaremos la descripción de esta propiedad.</p>";
    const detalles = [["Operación", p.operacion], ["Tipo", p.tipo], ["Comuna", p.comuna], ["Código", p.id]]
      .filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");

    $("#modal-body").innerHTML = `
      <article class="ficha">
        <header class="ficha__head">
          <div>
            <p class="ficha__kicker"><span class="ficha__badge ${p.estado === "Reservada" ? "is-reservada" : ""}">${esc(estado)}</span>${esc(p.tipo)} · ${esc(p.comuna)}</p>
            <h2 class="ficha__title" id="ficha-title">${esc(p.titulo)}</h2>
          </div>
          <div class="ficha__headprice"><span>${p.operacion === "Arriendo" ? "Arriendo" : "Precio"}</span><strong>${esc(p.precio)}</strong></div>
        </header>

        <div class="ficha__media">
          ${p.tour3d ? `<div class="ficha__switch" role="tablist">
            <button role="tab" class="is-active" data-view="fotos">Fotos (${n})</button>
            <button role="tab" data-view="tour"><b>3D</b> Tour virtual</button></div>` : ""}
          <div data-pane="fotos">${photos}</div>
          ${p.tour3d ? `<div data-pane="tour" hidden><div class="tour"><iframe data-src="${esc(p.tour3d)}" allow="xr-spatial-tracking; fullscreen" allowfullscreen title="Tour 3D de ${esc(p.titulo)}"></iframe></div></div>` : ""}
        </div>

        <div class="ficha__body">
          <div class="ficha__main">
            ${stats(p).length ? `<ul class="ficha__stats">${stats(p).map(([k, v, t]) => `<li>${icon(k)}<strong>${esc(v)}</strong><span>${t}</span></li>`).join("")}</ul>` : ""}
            <section class="ficha__sec"><h3>Descripción</h3>${descr}</section>
            ${p.tour3d ? `<button class="ficha__tourcta" data-view="tour"><span>3D</span><div><strong>Recorre esta propiedad en 3D</strong><small>Muévete por cada ambiente desde tu pantalla</small></div></button>`
              : `<div class="ficha__tourcta is-soon"><span>3D</span><div><strong>Tour 3D próximamente</strong><small>Esta propiedad está en proceso de escaneo.</small></div></div>`}
            ${carsFicha(p)}
            <section class="ficha__sec"><h3>Detalles</h3><dl class="ficha__dl">${detalles}</dl></section>
          </div>

          <aside class="ficha__aside">
            <div class="ficha__card">
              <span class="ficha__card-k">${p.operacion === "Arriendo" ? "Valor de arriendo" : "Precio de venta"}</span>
              <p class="ficha__price">${esc(p.precio)}</p>
              <a class="btn btn--wa" target="_blank" rel="noopener" href="${waLink(waMsg)}">Consultar por WhatsApp</a>
              <a class="btn btn--line-dark" href="${visita}">Agendar una visita</a>
              <button class="ficha__share" data-share>Copiar enlace de la ficha</button>
              <p class="ficha__resp">${esc(c.respuesta || "")}</p>
            </div>
          </aside>
        </div>

        <div class="ficha__bar">
          <div><span>${p.operacion === "Arriendo" ? "Arriendo" : "Precio"}</span><strong>${esc(p.precio)}</strong></div>
          <a class="btn btn--wa" target="_blank" rel="noopener" href="${waLink(waMsg)}">WhatsApp</a>
        </div>
      </article>`;

    const car = $("[data-carousel]", modal), cnt = $("[data-count-car]", modal);
    if (car && cnt) car.addEventListener("scroll", () => { cnt.textContent = `${Math.round(car.scrollLeft / car.clientWidth) + 1} / ${n}`; }, { passive: true });
    modal.setAttribute("aria-hidden", "false");
    modal.setAttribute("aria-labelledby", "ficha-title");
    $(".modal__panel", modal).scrollTop = 0;
    document.body.classList.add("no-scroll");
    if (push) history.replaceState(null, "", `${location.pathname}${location.search}#ficha=${encodeURIComponent(p.id)}`);
    $(".modal__close", modal).focus({ preventScroll: true });
  }
  function closeModal() {
    modal.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll"); $("#modal-body").innerHTML = "";
    if (location.hash.startsWith("#ficha=")) history.replaceState(null, "", location.pathname + location.search);
  }
  function switchView(v) {
    $$(".ficha__switch [data-view]", modal).forEach((b) => b.classList.toggle("is-active", b.dataset.view === v));
    $$("[data-pane]", modal).forEach((p) => (p.hidden = p.dataset.pane !== v));
    const fr = $("iframe[data-src]", modal);
    if (v === "tour" && fr && !fr.src) fr.src = fr.dataset.src; // el tour se carga solo al pedirlo
    if (v === "tour") $(".ficha__media", modal).scrollIntoView({ behavior: "smooth", block: "start" });
  }
  document.addEventListener("click", (e) => { const card = e.target.closest(".card--prop"); if (card) openProp(card.dataset.id); });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.classList?.contains("card--prop")) openProp(e.target.dataset.id); });
  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) return closeModal();
    const view = e.target.closest("[data-view]"); if (view) return switchView(view.dataset.view);
    const ph = e.target.closest("[data-i]"); if (ph) return openLb(+ph.dataset.i);
    const share = e.target.closest("[data-share]");
    if (share) navigator.clipboard?.writeText(location.href).then(() => { share.textContent = "Enlace copiado"; setTimeout(() => (share.textContent = "Copiar enlace de la ficha"), 2000); });
  });
  const fichaHash = decodeURIComponent((location.hash.match(/^#ficha=(.+)$/) || [])[1] || "");
  if (fichaHash) openProp(fichaHash, { push: false });
  const lb = $("#lightbox"); let lbI = 0;
  const showLb = () => { $("#lightbox-img").src = current.fotos[lbI]; $("#lightbox-count").textContent = `${lbI + 1} / ${current.fotos.length}`;
    lb.classList.toggle("is-single", current.fotos.length < 2); };
  const openLb = (i) => { lbI = i; showLb(); lb.setAttribute("aria-hidden", "false"); };
  const moveLb = (d) => { lbI = (lbI + d + current.fotos.length) % current.fotos.length; showLb(); };
  const closeLb = () => lb.setAttribute("aria-hidden", "true");
  lb.addEventListener("click", (e) => { const a = e.target.dataset.lb; if (a === "close" || e.target === lb) closeLb(); else if (a === "prev") moveLb(-1); else if (a === "next") moveLb(1); });
  document.addEventListener("keydown", (e) => {
    if (lb.getAttribute("aria-hidden") === "false") { if (e.key === "Escape") closeLb(); if (e.key === "ArrowLeft") moveLb(-1); if (e.key === "ArrowRight") moveLb(1); }
    else if (e.key === "Escape" && modal.getAttribute("aria-hidden") === "false") closeModal();
  });

  /* ---------- Menú móvil ---------- */
  const toggle = $(".nav-toggle"), navEl = $("#nav"), header = $("#header");
  toggle.addEventListener("click", () => { const o = navEl.classList.toggle("is-open"); toggle.setAttribute("aria-expanded", o); header.classList.toggle("menu-open", o); });

  /* =====================================================================
     ANIMACIONES AL HACER SCROLL
     ===================================================================== */
  observeReveals();
  requestAnimationFrame(() => document.body.classList.add("is-loaded"));

  // 2) Efectos ligados a la posición del scroll
  const parallax = $$("[data-parallax]");
  const parallaxImgs = $$("[data-parallax-img]");
  const scaleEls = $$("[data-scale]");
  const timelines = $$("[data-timeline]");
  const progress = $("[data-progress]");
  const tickerTrack = $("[data-ticker]");
  let lastY = scrollY, tickerX = 0, tickerDir = 1, ticking = false;

  function onScroll() {
    const y = scrollY, vh = innerHeight;
    header.classList.toggle("is-scrolled", y > 30);
    if (progress) progress.style.transform = `scaleX(${y / Math.max(1, document.documentElement.scrollHeight - vh)})`;
    if (!reduceMotion) {
      parallax.forEach((el) => (el.style.transform = `translate3d(0, ${y * parseFloat(el.dataset.parallax)}px, 0)`));
      parallaxImgs.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        const off = (r.top + r.height / 2 - vh / 2) * parseFloat(img.dataset.parallaxImg);
        img.style.transform = `translate3d(0, ${off}px, 0) scale(1.15)`;
      });
      scaleEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        const t = Math.min(1, Math.max(0, 1 - r.top / vh));
        el.style.transform = `scale(${0.86 + t * 0.14})`; el.style.opacity = 0.25 + t * 0.75;
      });
    }
    timelines.forEach((tl) => {
      const r = tl.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
      tl.style.setProperty("--progress", t);
      $$("li", tl).forEach((li) => li.classList.toggle("is-active", li.getBoundingClientRect().top < vh * 0.6));
    });
    if (y !== lastY) tickerDir = y > lastY ? 1 : -1;
    lastY = y; ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  // 3) Cinta que avanza sola y cambia de sentido según el scroll
  if (tickerTrack && !reduceMotion) {
    const loop = () => {
      const w = tickerTrack.firstElementChild.offsetWidth;
      tickerX -= 0.6 * tickerDir;
      if (tickerX <= -w) tickerX += w;
      if (tickerX > 0) tickerX -= w;
      tickerTrack.style.transform = `translate3d(${tickerX}px,0,0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})();
