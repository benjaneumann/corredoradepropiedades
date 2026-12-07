/* Lógica del sitio. No necesitas editar este archivo: los contenidos están en config.js */
(function () {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const get = (path) => path.split(".").reduce((o, k) => (o ? o[k] : ""), S);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Colores y título */
  const root = document.documentElement.style;
  Object.entries(S.colores).forEach(([k, v]) => root.setProperty(`--${k}`, v));
  const pageTitle = document.body.dataset.page === "inicio" ? S.marca.eslogan : document.title;
  document.title = `${pageTitle} | ${S.marca.nombre}`;

  /* Marca la opción del menú de la página actual */
  $$(`[data-nav="${document.body.dataset.page}"]`).forEach((a) => { a.classList.add("is-current"); a.setAttribute("aria-current", "page"); });

  /* Textos simples */
  $$("[data-bind]").forEach((el) => (el.textContent = get(el.dataset.bind)));

  /* Logo */
  $$("[data-logo]").forEach((el) => {
    el.innerHTML = S.marca.logo
      ? `<img src="${esc(S.marca.logo)}" alt="${esc(S.marca.nombre)}">`
      : `<span class="brand__initials">${esc(S.marca.iniciales)}</span>`;
    if (S.marca.logo) el.classList.add("has-img");
  });

  /* Si una foto no carga, se muestra un recuadro neutro en su lugar */
  const FALLBACK = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#e6e3dc"/><text x="200" y="158" font-family="sans-serif" font-size="18" fill="#6b7080" text-anchor="middle">Foto de la propiedad</text></svg>');
  document.addEventListener("error", (e) => { const t = e.target; if (t.tagName === "IMG" && t.src !== FALLBACK) t.src = FALLBACK; }, true);

  /* Portada */
  const heroBg = $("[data-hero-bg]");
  if (heroBg) heroBg.style.backgroundImage = `url('${S.hero.imagen}')`;

  /* Contacto */
  const c = S.contacto;
  const tel = $("[data-tel]");
  if (tel) { tel.textContent = c.telefono; tel.href = `tel:${c.telefono.replace(/\s/g, "")}`; }
  const mail = $("[data-mail]");
  if (mail) { mail.textContent = c.email; mail.href = `mailto:${c.email}`; }
  const waLink = (msg) => `https://wa.me/${c.whatsapp}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`;
  $("#wa-float").href = waLink(`Hola, quiero información sobre ${S.marca.nombre}.`);
  $("#social").innerHTML = Object.entries(c.redes)
    .map(([k, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${k[0].toUpperCase() + k.slice(1)}</a>`).join("");
  $("#year").textContent = new Date().getFullYear();

  /* Servicios y valores */
  const svcCard = (s) => `<article class="card card--svc"><div class="card__icon">${s.icono}</div><h4>${esc(s.titulo)}</h4><p>${esc(s.texto)}</p></article>`;
  if ($("#svc-corretaje")) $("#svc-corretaje").innerHTML = S.servicios.corretaje.map(svcCard).join("");
  if ($("#svc-ingenieria")) $("#svc-ingenieria").innerHTML = S.servicios.ingenieria.map(svcCard).join("");
  if ($("#values")) $("#values").innerHTML = S.nosotros.valores.map((v) => `<li>${esc(v)}</li>`).join("");

  /* Propiedades */
  const feats = (p) => [
    p.dormitorios && `${p.dormitorios} dorm.`,
    p.banos && `${p.banos} baños`,
    p.m2Construidos && `${p.m2Construidos} m² const.`,
    p.m2Terreno && `${p.m2Terreno} m² terreno`,
    p.estacionamientos && `${p.estacionamientos} estac.`
  ].filter(Boolean);

  const propCard = (p) => `
    <article class="card card--prop" data-op="${esc(p.operacion)}" data-id="${esc(p.id)}" tabindex="0">
      <div class="card__media">
        <img src="${esc(p.fotos[0])}" alt="${esc(p.titulo)}" loading="lazy">
        <span class="tag">${esc(p.operacion)}</span>
        ${p.tour3d ? `<span class="tag tag--3d">Tour 3D</span>` : ""}
      </div>
      <div class="card__body">
        <p class="card__loc">${esc(p.tipo)} · ${esc(p.comuna)}</p>
        <h4>${esc(p.titulo)}</h4>
        <p class="card__feats">${feats(p).slice(0, 3).map(esc).join(" · ")}</p>
        <div class="card__foot"><strong>${esc(p.precio)}</strong><span class="link">Ver ficha →</span></div>
      </div>
    </article>`;

  const grid = $("#props-grid");
  if (grid) grid.innerHTML = S.propiedades.map(propCard).join("");

  $$(".chip").forEach((b) => b.addEventListener("click", () => {
    $$(".chip").forEach((x) => x.classList.remove("is-active"));
    b.classList.add("is-active");
    const f = b.dataset.filter;
    $$(".card--prop").forEach((card) => (card.hidden = f !== "Todas" && card.dataset.op !== f));
  }));

  /* Ficha (modal) */
  const modal = $("#modal");
  let current = null;

  function openProp(id) {
    const p = S.propiedades.find((x) => x.id === id);
    if (!p) return;
    current = p;
    const tour = p.tour3d
      ? `<div class="tour"><iframe src="${esc(p.tour3d)}" allow="xr-spatial-tracking; fullscreen" allowfullscreen loading="lazy" title="Tour 3D"></iframe></div>`
      : `<div class="tour tour--empty"><div><strong>Tour 3D próximamente</strong><span>Esta propiedad está en proceso de escaneo.</span></div></div>`;
    $("#modal-body").innerHTML = `
      <div class="ficha__tabs">
        <button class="chip is-active" data-tab="tour">Tour 3D</button>
        <button class="chip" data-tab="fotos">Fotos (${p.fotos.length})</button>
      </div>
      <div class="ficha__pane" data-pane="tour">${tour}</div>
      <div class="ficha__pane" data-pane="fotos" hidden>
        <div class="gallery">${p.fotos.map((f, i) => `<img src="${esc(f)}" alt="Foto ${i + 1}" data-i="${i}" loading="lazy">`).join("")}</div>
      </div>
      <div class="ficha__info">
        <div>
          <p class="card__loc">${esc(p.operacion)} · ${esc(p.tipo)} · ${esc(p.comuna)}</p>
          <h3>${esc(p.titulo)}</h3>
          <ul class="feats">${feats(p).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
          <p>${esc(p.descripcion)}</p>
        </div>
        <aside class="ficha__cta">
          <p class="ficha__price">${esc(p.precio)}</p>
          <a class="btn" target="_blank" rel="noopener" href="${waLink(`Hola, me interesa la propiedad "${p.titulo}" (${p.id}).`)}">Consultar por WhatsApp</a>
          <a class="btn btn--ghost-dark" href="contacto.html">Agendar visita</a>
        </aside>
      </div>`;
    if (!p.tour3d) switchTab("fotos");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }
  function closeModal() {
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    $("#modal-body").innerHTML = ""; // detiene el iframe
  }
  function switchTab(t) {
    $$("[data-tab]", modal).forEach((b) => b.classList.toggle("is-active", b.dataset.tab === t));
    $$("[data-pane]", modal).forEach((p) => (p.hidden = p.dataset.pane !== t));
  }

  grid?.addEventListener("click", (e) => { const c = e.target.closest(".card--prop"); if (c) openProp(c.dataset.id); });
  grid?.addEventListener("keydown", (e) => { if (e.key === "Enter") { const c = e.target.closest(".card--prop"); if (c) openProp(c.dataset.id); } });
  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeModal();
    const tab = e.target.closest("[data-tab]"); if (tab) switchTab(tab.dataset.tab);
    const img = e.target.closest(".gallery img"); if (img) openLb(+img.dataset.i);
  });

  /* Visor de fotos */
  const lb = $("#lightbox"); let lbI = 0;
  function openLb(i) { lbI = i; $("#lightbox-img").src = current.fotos[i]; lb.setAttribute("aria-hidden", "false"); }
  function moveLb(d) { lbI = (lbI + d + current.fotos.length) % current.fotos.length; $("#lightbox-img").src = current.fotos[lbI]; }
  const closeLb = () => lb.setAttribute("aria-hidden", "true");
  lb.addEventListener("click", (e) => {
    const a = e.target.dataset.lb;
    if (a === "close" || e.target === lb) closeLb(); else if (a === "prev") moveLb(-1); else if (a === "next") moveLb(1);
  });
  document.addEventListener("keydown", (e) => {
    if (lb.getAttribute("aria-hidden") === "false") {
      if (e.key === "Escape") closeLb(); if (e.key === "ArrowLeft") moveLb(-1); if (e.key === "ArrowRight") moveLb(1);
    } else if (e.key === "Escape" && modal.getAttribute("aria-hidden") === "false") closeModal();
  });

  /* Menú móvil y encabezado */
  const toggle = $(".nav-toggle"), nav = $("#nav");
  toggle.addEventListener("click", () => { const o = nav.classList.toggle("is-open"); toggle.setAttribute("aria-expanded", o); });
  $$("#nav a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("is-open")));
  const header = $("#header");
  const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 40);
  addEventListener("scroll", onScroll); onScroll();

  /* Formulario → WhatsApp */
  $("#contact-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const msg = `Hola, soy ${d.nombre}.\nMe interesa: ${d.interes}\n${d.mensaje || ""}\nCorreo: ${d.email}${d.telefono ? `\nTeléfono: ${d.telefono}` : ""}`;
    window.open(waLink(msg), "_blank");
  });
})();
