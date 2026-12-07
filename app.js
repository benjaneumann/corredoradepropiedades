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
        <img alt="" id="lightbox-img" />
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
  if (S.supabase?.url && S.supabase?.clave) {
    S.ejemplo = false;
    S.propiedades = [];
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const cols = "id,codigo,titulo,operacion,tipo,comuna,moneda,precio,dormitorios,banos,m2_construidos,m2_terreno,estacionamientos,descripcion,tour3d,fotos,estado,destacada";
      const res = await fetch(`${S.supabase.url.replace(/\/$/, "")}/rest/v1/propiedades_publicas?select=${cols}&order=destacada.desc,creado_en.desc`,
        { headers: { apikey: S.supabase.clave }, signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const nf = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 });
      S.propiedades = (await res.json()).map((p) => ({
        id: p.codigo || p.id, titulo: p.titulo, operacion: p.operacion, tipo: p.tipo, comuna: p.comuna,
        precio: p.precio == null ? "Consultar" : `${p.moneda === "UF" ? "UF " : "$"}${nf.format(p.precio)}${p.operacion === "Arriendo" ? " / mes" : ""}`,
        dormitorios: p.dormitorios, banos: p.banos, m2Construidos: p.m2_construidos, m2Terreno: p.m2_terreno, estacionamientos: p.estacionamientos,
        descripcion: p.descripcion || "", tour3d: p.tour3d || "", fotos: p.fotos?.length ? p.fotos : [FALLBACK], estado: p.estado
      }));
    } catch (err) { console.warn("No se pudieron cargar las propiedades:", err); }
    clearTimeout(timer);
  }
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
    const form = $("#filters");
    const opMap = { comprar: "Venta", arrendar: "Arriendo", Venta: "Venta", Arriendo: "Arriendo" };
    const op = opMap[params.get("op")] || "";
    form.querySelector(`[name="op"][value="${op}"]`).checked = true;
    ["tipo", "comuna", "dorm"].forEach((k) => { if (params.get(k)) form[k].value = params.get(k); });
    const render = () => {
      const f = Object.fromEntries(new FormData(form));
      const list = S.propiedades.filter((p) => (!f.op || p.operacion === f.op) && (!f.tipo || p.tipo === f.tipo) &&
        (!f.comuna || p.comuna === f.comuna) && (!f.dorm || (p.dormitorios || 0) >= +f.dorm));
      grid.innerHTML = list.map(propCard).join("");
      $("[data-count]").textContent = `${list.length} ${list.length === 1 ? "propiedad" : "propiedades"}`;
      $("[data-empty-state]").hidden = list.length > 0;
      const q = new URLSearchParams(Object.entries(f).filter(([, v]) => v));
      history.replaceState(null, "", q.toString() ? `?${q}` : location.pathname);
      observeReveals(grid);
    };
    form.addEventListener("change", render);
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
  function openProp(id) {
    const p = S.propiedades.find((x) => x.id === id);
    if (!p) return;
    current = p;
    const tour = p.tour3d
      ? `<div class="tour"><iframe src="${esc(p.tour3d)}" allow="xr-spatial-tracking; fullscreen" allowfullscreen loading="lazy" title="Tour 3D"></iframe></div>`
      : `<div class="tour tour--empty"><div>${isotipo()}<strong>Tour 3D próximamente</strong><span>Esta propiedad está en proceso de escaneo.</span></div></div>`;
    $("#modal-body").innerHTML = `
      <div class="ficha__tabs"><button class="chip is-active" data-tab="tour">Tour 3D</button><button class="chip" data-tab="fotos">Fotos (${p.fotos.length})</button></div>
      <div data-pane="tour">${tour}</div>
      <div data-pane="fotos" hidden><div class="gallery">${p.fotos.map((f, i) => `<img src="${esc(f)}" alt="Foto ${i + 1}" data-i="${i}" loading="lazy">`).join("")}</div></div>
      <div class="ficha__info">
        <div><p class="card__loc">${esc(p.operacion)} · ${esc(p.tipo)} · ${esc(p.comuna)}</p><h3>${esc(p.titulo)}</h3>
          <ul class="feats">${feats(p).map((f) => `<li>${esc(f)}</li>`).join("")}</ul><p>${esc(p.descripcion)}</p></div>
        <aside class="ficha__cta"><p class="ficha__price">${esc(p.precio)}</p>
          <a class="btn" target="_blank" rel="noopener" href="${waLink(`Hola, me interesa la propiedad "${p.titulo}" (${p.id}).`)}">Consultar por WhatsApp</a>
          <a class="btn btn--line-dark" href="contacto.html?interes=${p.operacion === "Venta" ? "comprar" : "arrendar"}&tipo=${encodeURIComponent(p.tipo)}&comuna=${encodeURIComponent(p.comuna)}">Agendar visita</a></aside>
      </div>`;
    if (!p.tour3d) switchTab("fotos");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }
  function closeModal() { modal.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll"); $("#modal-body").innerHTML = ""; }
  function switchTab(t) {
    $$("[data-tab]", modal).forEach((b) => b.classList.toggle("is-active", b.dataset.tab === t));
    $$("[data-pane]", modal).forEach((p) => (p.hidden = p.dataset.pane !== t));
  }
  document.addEventListener("click", (e) => { const card = e.target.closest(".card--prop"); if (card) openProp(card.dataset.id); });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.classList?.contains("card--prop")) openProp(e.target.dataset.id); });
  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeModal();
    const tab = e.target.closest("[data-tab]"); if (tab) switchTab(tab.dataset.tab);
    const img = e.target.closest(".gallery img"); if (img) openLb(+img.dataset.i);
  });
  const lb = $("#lightbox"); let lbI = 0;
  const openLb = (i) => { lbI = i; $("#lightbox-img").src = current.fotos[i]; lb.setAttribute("aria-hidden", "false"); };
  const moveLb = (d) => { lbI = (lbI + d + current.fotos.length) % current.fotos.length; $("#lightbox-img").src = current.fotos[lbI]; };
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
