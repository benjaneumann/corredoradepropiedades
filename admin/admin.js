/* NEUMANN Gestión Inmobiliaria — Portal de administración.
   Usa Supabase (base de datos, usuarios y fotos). La seguridad real está en la
   base de datos (esquema.sql): solo los usuarios de la tabla "administradores"
   pueden ver o cambiar datos, aunque alguien modifique este archivo. */

const S = window.SITE;
const cfg = S.supabase || {};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const views = ["v-cargando", "v-config", "v-login", "v-nueva-clave", "v-app"];
const show = (id) => views.forEach((v) => ($("#" + v).hidden = v !== id));

const nf = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 });
const money = (v, mon) => v == null || v === "" ? "—" : mon === "UF" ? `UF ${nf.format(v)}` : `$${nf.format(v)}`;
const fecha = (d) => d ? new Date(d + (d.length === 10 ? "T12:00:00" : "")).toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const hoy = () => new Date().toISOString().slice(0, 10);
const pill = (t, cls = t) => `<span class="pill pill--${esc(String(cls).replace(/\s/g, "-"))}">${esc(t)}</span>`;
const opts = (list, sel, empty) => (empty != null ? `<option value="">${esc(empty)}</option>` : "") +
  list.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(sel ?? "") ? "selected" : ""}>${esc(t)}</option>`; }).join("");

const ESTADOS_PROP = ["Disponible", "Reservada", "Vendida", "Arrendada", "Retirada"];
const ESTADOS_OP = { Venta: ["En curso", "Cerrada", "Cancelada"], Arriendo: ["En curso", "Vigente", "Terminada", "Cancelada"] };
const TIPOS_CONTACTO = ["Propietario", "Comprador", "Arrendatario", "Cliente", "Otro"];

/* ---------- Avisos ---------- */
let toastT;
function toast(text, error = false) {
  const t = $("#toast");
  t.textContent = text; t.classList.toggle("is-error", error); t.classList.add("is-on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), error ? 6000 : 3000);
}
const traducir = (e) => {
  const m = e?.message || String(e);
  if (/Invalid login credentials/i.test(m)) return "Correo o clave incorrectos.";
  if (/Email not confirmed/i.test(m)) return "El correo aún no está confirmado.";
  if (/row-level security|permission denied/i.test(m)) return "No tienes permiso para hacer esto.";
  if (/Failed to fetch|NetworkError/i.test(m)) return "No hay conexión con el servidor. Revisa tu internet.";
  if (/duplicate key.*codigo/i.test(m)) return "Ya existe una propiedad con ese código.";
  if (/rate limit/i.test(m)) return "Demasiados intentos. Espera unos minutos.";
  return m;
};

/* ---------- Arranque ---------- */
if (!cfg.url || !cfg.clave) { show("v-config"); throw new Error("Falta configurar Supabase en config.js"); }
let createClient;
try { ({ createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm")); }
catch (err) {
  show("v-config");
  $("#v-config h1").textContent = "Sin conexión";
  $("#v-config p").textContent = "No se pudo cargar el portal. Revisa tu conexión a internet y recarga la página.";
  throw err;
}
const sb = createClient(cfg.url, cfg.clave, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
let usuario = null;
let recuperando = /type=recovery/.test(location.hash);

sb.auth.onAuthStateChange((evento, sesion) => {
  if (evento === "PASSWORD_RECOVERY") { recuperando = true; show("v-nueva-clave"); return; }
  if (evento === "SIGNED_OUT") { usuario = null; show("v-login"); }
  if (evento === "SIGNED_IN" && sesion && !usuario && !recuperando) setTimeout(() => entrar(sesion.user), 0);
});

(async () => {
  const { data } = await sb.auth.getSession();
  if (recuperando) return show("v-nueva-clave");
  if (data.session) entrar(data.session.user); else show("v-login");
})();

async function entrar(user) {
  if (usuario?.id === user.id) return;
  const { data: esAdmin, error } = await sb.rpc("es_admin");
  if (error || !esAdmin) {
    await sb.auth.signOut();
    show("v-login");
    $("#f-login [data-msg]").textContent = error ? traducir(error) : "Esta cuenta no tiene acceso al portal. Pide a un administrador que te habilite.";
    return;
  }
  usuario = user;
  $("[data-user]").textContent = user.email;
  show("v-app");
  route();
}

/* ---------- Inicio de sesión ---------- */
$("#f-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, msg = $("[data-msg]", f), btn = $("button[type=submit]", f);
  msg.textContent = ""; btn.disabled = true;
  const { data, error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.clave.value });
  btn.disabled = false;
  if (error) { msg.textContent = traducir(error); return; }
  f.clave.value = "";
  entrar(data.user);
});
$("#b-olvide").addEventListener("click", async () => {
  const f = $("#f-login"), msg = $("[data-msg]", f), email = f.email.value.trim();
  if (!email) { msg.textContent = "Escribe tu correo y vuelve a presionar «Olvidé mi clave»."; return; }
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
  msg.classList.toggle("is-ok", !error);
  msg.textContent = error ? traducir(error) : "Si el correo está registrado, te llegará un enlace para crear una clave nueva.";
});
$("#f-nueva-clave").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, msg = $("[data-msg]", f);
  const { data, error } = await sb.auth.updateUser({ password: f.clave.value });
  if (error) { msg.textContent = traducir(error); return; }
  recuperando = false;
  history.replaceState(null, "", location.pathname);
  toast("Clave actualizada.");
  entrar(data.user);
});
$("#b-salir").addEventListener("click", () => sb.auth.signOut());
$("#b-menu").addEventListener("click", () => $("#v-app").classList.toggle("menu-open"));
$(".side").addEventListener("click", (e) => { if (e.target.closest("a[data-nav]")) $("#v-app").classList.remove("menu-open"); });

/* ---------- Navegación ---------- */
const secciones = { resumen: verResumen, propiedades: verPropiedades, operaciones: verOperaciones, contactos: verContactos, cuenta: verCuenta };
const titulos = { resumen: "Resumen", propiedades: "Propiedades", operaciones: "Ventas y arriendos", contactos: "Contactos", cuenta: "Mi cuenta" };
addEventListener("hashchange", () => usuario && route());
function route() {
  if (/access_token|type=recovery/.test(location.hash)) return;
  const s = location.hash.slice(1).split("/")[0];
  const key = secciones[s] ? s : "resumen";
  $$("[data-nav]").forEach((a) => a.classList.toggle("is-current", a.dataset.nav === key));
  $("[data-title]").textContent = titulos[key];
  $("[data-actions]").innerHTML = "";
  $("#content").innerHTML = `<div class="screen--center" style="padding:4rem"><div class="spinner"></div></div>`;
  secciones[key]().catch((e) => { $("#content").innerHTML = `<div class="panel"><p class="msg">${esc(traducir(e))}</p></div>`; });
}
const accion = (html, fn) => { const a = $("[data-actions]"); a.insertAdjacentHTML("beforeend", html); a.lastElementChild.addEventListener("click", fn); };

/* ---------- Datos ---------- */
async function q(promesa) { const { data, error } = await promesa; if (error) throw error; return data; }
const cargarProps = () => q(sb.from("propiedades").select("*").order("creado_en", { ascending: false }));
const cargarContactos = () => q(sb.from("contactos").select("*").order("nombre"));
const cargarOps = () => q(sb.from("operaciones").select("*, propiedad:propiedades(id,titulo,codigo,comuna), cliente:contactos(id,nombre)").order("fecha", { ascending: false }));

/* ---------- Panel lateral ---------- */
const drawer = $("#drawer");
function abrirPanel(titulo, html) {
  $("[data-drawer-title]").textContent = titulo;
  $("#drawer-body").innerHTML = html;
  $("#drawer-body").scrollTop = 0;
  drawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}
function cerrarPanel() { drawer.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll"); }
drawer.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) cerrarPanel(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && drawer.getAttribute("aria-hidden") === "false") cerrarPanel(); });

const leer = (form) => {
  const d = {};
  $$("[name]", form).forEach((el) => {
    if (el.type === "checkbox") d[el.name] = el.checked;
    else if (el.type === "number") d[el.name] = el.value === "" ? null : Number(el.value);
    else d[el.name] = el.value.trim() === "" ? null : el.value.trim();
  });
  return d;
};

/* =====================================================================
   RESUMEN
   ===================================================================== */
async function verResumen() {
  const [props, ops] = await Promise.all([cargarProps(), cargarOps()]);
  const anio = new Date().getFullYear();
  const delAnio = ops.filter((o) => o.fecha?.startsWith(String(anio)));
  const ventasCerradas = delAnio.filter((o) => o.tipo === "Venta" && o.estado === "Cerrada");
  const arriendosVig = ops.filter((o) => o.tipo === "Arriendo" && o.estado === "Vigente");
  const comisiones = delAnio.filter((o) => ["Cerrada", "Vigente", "Terminada"].includes(o.estado));
  const comCLP = comisiones.filter((o) => o.comision_moneda === "CLP").reduce((a, o) => a + (+o.comision || 0), 0);
  const comUF = comisiones.filter((o) => o.comision_moneda === "UF").reduce((a, o) => a + (+o.comision || 0), 0);
  const en60 = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
  const porVencer = arriendosVig.filter((o) => o.fecha_termino && o.fecha_termino <= en60).sort((a, b) => a.fecha_termino.localeCompare(b.fecha_termino));
  const enCurso = ops.filter((o) => o.estado === "En curso");

  accion(`<button class="btn btn--small">+ Propiedad</button>`, () => formPropiedad());
  $("#content").innerHTML = `
    <div class="stats">
      <div class="stat"><p class="stat__label">Publicadas en el sitio</p><p class="stat__value">${props.filter((p) => p.publicada && ["Disponible", "Reservada"].includes(p.estado)).length}</p></div>
      <div class="stat"><p class="stat__label">Disponibles</p><p class="stat__value">${props.filter((p) => p.estado === "Disponible").length} <small>de ${props.length}</small></p></div>
      <div class="stat"><p class="stat__label">Ventas cerradas ${anio}</p><p class="stat__value">${ventasCerradas.length}</p></div>
      <div class="stat"><p class="stat__label">Arriendos vigentes</p><p class="stat__value">${arriendosVig.length}</p></div>
      <div class="stat"><p class="stat__label">Comisiones ${anio}</p><p class="stat__value" style="font-size:1.45rem">${money(comCLP, "CLP")}${comUF ? `<br><small>+ ${money(comUF, "UF")}</small>` : ""}</p></div>
    </div>
    <div class="cols">
      <div class="panel"><h2>Operaciones en curso</h2>${enCurso.length ? `<div class="list">${enCurso.slice(0, 8).map((o) =>
        `<div class="list__item"><span>${pill(o.tipo)} ${esc(o.propiedad?.titulo || "Sin propiedad")}</span><span class="cell-sub">${esc(o.cliente?.nombre || "")}</span></div>`).join("")}</div>`
        : `<p class="panel__empty">No hay operaciones en curso.</p>`}</div>
      <div class="panel"><h2>Arriendos que terminan en los próximos 60 días</h2>${porVencer.length ? `<div class="list">${porVencer.map((o) =>
        `<div class="list__item"><span>${esc(o.propiedad?.titulo || "Sin propiedad")}<br><span class="cell-sub">${esc(o.cliente?.nombre || "")}</span></span><strong>${fecha(o.fecha_termino)}</strong></div>`).join("")}</div>`
        : `<p class="panel__empty">Ningún arriendo vence pronto.</p>`}</div>
    </div>`;
}

/* =====================================================================
   PROPIEDADES
   ===================================================================== */
let cacheProps = [];
async function verPropiedades() {
  cacheProps = await cargarProps();
  accion(`<button class="btn btn--small">+ Nueva propiedad</button>`, () => formPropiedad());
  $("#content").innerHTML = `
    <div class="toolbar">
      <input type="search" placeholder="Buscar por título, código o comuna" data-f="texto">
      <select data-f="operacion">${opts(["Venta", "Arriendo"], "", "Venta y arriendo")}</select>
      <select data-f="estado">${opts(ESTADOS_PROP, "", "Todos los estados")}</select>
      <span class="toolbar__count" data-count></span>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th class="hide-xs"></th><th>Propiedad</th><th class="hide-sm">Operación</th><th>Precio</th><th>Estado</th><th class="hide-sm">Sitio web</th></tr></thead>
      <tbody data-rows></tbody></table></div>`;
  const pintar = () => {
    const f = Object.fromEntries($$("[data-f]").map((el) => [el.dataset.f, el.value.toLowerCase()]));
    const list = cacheProps.filter((p) => (!f.operacion || p.operacion.toLowerCase() === f.operacion) && (!f.estado || p.estado.toLowerCase() === f.estado) &&
      (!f.texto || [p.titulo, p.codigo, p.comuna, p.direccion].join(" ").toLowerCase().includes(f.texto)));
    $("[data-count]").textContent = `${list.length} de ${cacheProps.length}`;
    $("[data-rows]").innerHTML = list.length ? list.map((p) => `
      <tr data-id="${p.id}">
        <td class="hide-xs">${p.fotos?.[0] ? `<img class="thumb" src="${esc(p.fotos[0])}" alt="" loading="lazy">` : `<div class="thumb"></div>`}</td>
        <td><div class="cell-title">${esc(p.titulo)}</div><div class="cell-sub">${esc(p.tipo)} · ${esc(p.comuna)}${p.codigo ? ` · ${esc(p.codigo)}` : ""}</div></td>
        <td class="hide-sm">${pill(p.operacion)}</td>
        <td class="num">${money(p.precio, p.moneda)}${p.operacion === "Arriendo" && p.precio != null ? " /mes" : ""}</td>
        <td>${pill(p.estado)}</td>
        <td class="hide-sm">${p.publicada ? pill("Publicada", "pub") : pill("Oculta", "nopub")}</td>
      </tr>`).join("") : `<tr class="empty-row"><td colspan="6">${cacheProps.length ? "No hay propiedades con esos filtros." : "Aún no hay propiedades. Agrega la primera con «+ Nueva propiedad»."}</td></tr>`;
  };
  $$("[data-f]").forEach((el) => el.addEventListener("input", pintar));
  $("[data-rows]").addEventListener("click", (e) => { const tr = e.target.closest("tr[data-id]"); if (tr) formPropiedad(cacheProps.find((p) => p.id === tr.dataset.id)); });
  pintar();
}

async function formPropiedad(p = null) {
  const contactos = await cargarContactos().catch(() => []);
  const nuevo = !p;
  p = p || { operacion: "Venta", moneda: "UF", estado: "Disponible", publicada: false, fotos: [] };
  let fotos = [...(p.fotos || [])];
  const fotosOriginales = [...fotos];
  const subidasNuevas = [];

  abrirPanel(nuevo ? "Nueva propiedad" : "Editar propiedad", `
    <form class="form" id="f-prop" novalidate>
      <div class="form__grid">
        <label class="field form__full"><span>Título *</span><input name="titulo" required maxlength="120" value="${esc(p.titulo)}" placeholder="Ej: Casa con jardín en sector residencial"></label>
        <label class="field"><span>Operación *</span><select name="operacion">${opts(["Venta", "Arriendo"], p.operacion)}</select></label>
        <label class="field"><span>Tipo *</span><select name="tipo">${opts(S.tiposPropiedad, p.tipo)}</select></label>
        <label class="field"><span>Comuna *</span><select name="comuna">${opts([...new Set([...S.comunas, ...S.comunasFuturas, ...(p.comuna ? [p.comuna] : [])])], p.comuna)}</select></label>
        <label class="field"><span>Código interno <small>(opcional)</small></span><input name="codigo" value="${esc(p.codigo)}" placeholder="Ej: PDLP-CASA-01"></label>
        <label class="field"><span>Precio <small data-precio-hint>${p.operacion === "Arriendo" ? "(mensual)" : ""}</small></span><input name="precio" type="number" min="0" step="any" value="${esc(p.precio)}"></label>
        <label class="field"><span>Moneda</span><select name="moneda">${opts([["UF", "UF"], ["CLP", "Pesos ($)"]], p.moneda)}</select></label>
      </div>

      <p class="form__section">Estado y publicación</p>
      <div class="form__grid">
        <label class="field"><span>Estado</span><select name="estado">${opts(ESTADOS_PROP, p.estado)}</select></label>
        <div class="field"><span>&nbsp;</span>
          <label class="check"><input type="checkbox" name="publicada" ${p.publicada ? "checked" : ""}> Mostrar en el sitio web</label>
          <label class="check"><input type="checkbox" name="destacada" ${p.destacada ? "checked" : ""}> Destacar en la portada</label></div>
        <p class="note form__full">Solo se ven en el sitio las propiedades marcadas para mostrarse y en estado Disponible o Reservada.</p>
      </div>

      <p class="form__section">Características</p>
      <div class="form__grid form__grid--3">
        <label class="field"><span>Dormitorios</span><input name="dormitorios" type="number" min="0" value="${esc(p.dormitorios)}"></label>
        <label class="field"><span>Baños</span><input name="banos" type="number" min="0" value="${esc(p.banos)}"></label>
        <label class="field"><span>Estacionamientos</span><input name="estacionamientos" type="number" min="0" value="${esc(p.estacionamientos)}"></label>
        <label class="field"><span>m² construidos</span><input name="m2_construidos" type="number" min="0" step="any" value="${esc(p.m2_construidos)}"></label>
        <label class="field"><span>m² terreno</span><input name="m2_terreno" type="number" min="0" step="any" value="${esc(p.m2_terreno)}"></label>
      </div>
      <p class="form__section">Equipamiento <small style="text-transform:none;letter-spacing:0;color:var(--gris)">(se usa en los filtros del sitio)</small></p>
      <div class="cars-admin">${(S.caracteristicas || []).map((g) => `<fieldset><legend>${esc(g.grupo)}</legend>
        ${g.items.map(([k, t]) => `<label class="check"><input type="checkbox" data-car value="${esc(k)}" ${(p.caracteristicas || []).includes(k) ? "checked" : ""}> ${esc(t)}</label>`).join("")}</fieldset>`).join("")}</div>
      <label class="field"><span>Descripción</span><textarea name="descripcion" rows="4">${esc(p.descripcion)}</textarea></label>
      <label class="field"><span>Tour 3D <small>(enlace Matterport, opcional)</small></span><input name="tour3d" type="url" value="${esc(p.tour3d)}" placeholder="https://my.matterport.com/show/?m=CODIGO"></label>

      <p class="form__section">Fotos</p>
      <p class="cell-sub" style="margin-top:-.5rem">La primera foto es la portada. Se reducen automáticamente antes de subirlas.</p>
      <div class="photos" data-photos></div>
      <input type="file" accept="image/*" multiple hidden data-file>

      <p class="form__section">Datos internos <small style="text-transform:none;letter-spacing:0;color:var(--gris)">(no se publican)</small></p>
      <div class="form__grid">
        <label class="field form__full"><span>Dirección</span><input name="direccion" value="${esc(p.direccion)}"></label>
        <label class="field form__full"><span>Propietario</span><select name="propietario_id">${opts(contactos.map((c) => [c.id, `${c.nombre}${c.telefono ? " · " + c.telefono : ""}`]), p.propietario_id, "Sin asignar")}</select></label>
        <label class="field form__full"><span>Notas internas</span><textarea name="notas_internas" rows="3">${esc(p.notas_internas)}</textarea></label>
      </div>

      <p class="msg" data-msg></p>
      <div class="form__foot">
        ${nuevo ? "<span></span>" : `<button type="button" class="btn btn--danger" data-borrar>Eliminar</button>`}
        <div><button type="button" class="btn btn--line" data-close>Cancelar</button><button type="submit" class="btn btn--dark">Guardar</button></div>
      </div>
    </form>`);

  const form = $("#f-prop");
  form.operacion.addEventListener("change", () => ($("[data-precio-hint]", form).textContent = form.operacion.value === "Arriendo" ? "(mensual)" : ""));

  /* Fotos */
  const cont = $("[data-photos]", form), input = $("[data-file]", form);
  let subiendo = 0;
  const pintarFotos = () => {
    cont.innerHTML = fotos.map((u, i) => `<div class="photo"><img src="${esc(u)}" alt="Foto ${i + 1}">${i === 0 ? `<span class="photo__badge">Portada</span>` : ""}
      <div class="photo__tools"><span><button type="button" data-mv="-1" data-i="${i}" title="Mover antes" ${i === 0 ? "disabled" : ""}>‹</button>
      <button type="button" data-mv="1" data-i="${i}" title="Mover después" ${i === fotos.length - 1 ? "disabled" : ""}>›</button></span>
      <button type="button" data-del="${i}" title="Quitar foto">✕</button></div></div>`).join("") +
      Array.from({ length: subiendo }, () => `<div class="photo photo--loading"><div class="spinner"></div></div>`).join("") +
      `<button type="button" class="photo photo--add" data-add><span><strong>+</strong>Agregar fotos</span></button>`;
  };
  cont.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if ("add" in b.dataset) return input.click();
    if (b.dataset.del != null) fotos.splice(+b.dataset.del, 1);
    if (b.dataset.mv) { const i = +b.dataset.i, j = i + +b.dataset.mv; [fotos[i], fotos[j]] = [fotos[j], fotos[i]]; }
    pintarFotos();
  });
  input.addEventListener("change", async () => {
    const files = [...input.files]; input.value = "";
    subiendo += files.length; pintarFotos();
    await Promise.all(files.map(async (file) => {
      try {
        const blob = await reducirImagen(file);
        const ruta = `propiedades/${p.id || "nuevas"}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
        const { error } = await sb.storage.from("fotos").upload(ruta, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (error) throw error;
        const url = sb.storage.from("fotos").getPublicUrl(ruta).data.publicUrl;
        fotos.push(url); subidasNuevas.push(url);
      } catch (err) { toast(`No se pudo subir ${file.name}: ${traducir(err)}`, true); }
      subiendo--; pintarFotos();
    }));
  });
  pintarFotos();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("[data-msg]", form), btn = $("button[type=submit]", form);
    if (subiendo) { msg.textContent = "Espera a que terminen de subir las fotos."; return; }
    const d = leer(form);
    if (!d.titulo) { msg.textContent = "El título es obligatorio."; form.titulo.focus(); return; }
    if (d.tour3d) d.tour3d = d.tour3d.replace(/&amp;/g, "&"); // enlaces copiados con "&amp;"
    if (d.tour3d && !/^https:\/\//.test(d.tour3d)) { msg.textContent = "El enlace del tour 3D debe comenzar con https://"; return; }
    d.fotos = fotos;
    d.caracteristicas = $$("[data-car]:checked", form).map((el) => el.value);
    btn.disabled = true; msg.textContent = "";
    try {
      if (nuevo) await q(sb.from("propiedades").insert(d));
      else await q(sb.from("propiedades").update(d).eq("id", p.id));
      borrarFotos(fotosOriginales.filter((u) => !fotos.includes(u)));
      cerrarPanel(); toast(nuevo ? "Propiedad creada." : "Cambios guardados."); route();
    } catch (err) {
      msg.textContent = /caracteristicas/i.test(err?.message || "")
        ? "Falta actualizar la base de datos para guardar el equipamiento: ejecuta supabase/migracion-02-caracteristicas.sql en el SQL Editor de Supabase."
        : traducir(err);
      btn.disabled = false;
    }
  });
  $("[data-close]", form).addEventListener("click", () => borrarFotos(subidasNuevas));
  $("[data-borrar]", form)?.addEventListener("click", async () => {
    if (!confirm(`¿Eliminar «${p.titulo}»? Esta acción no se puede deshacer. Las ventas y arriendos asociados se conservan sin propiedad.`)) return;
    try { await q(sb.from("propiedades").delete().eq("id", p.id)); borrarFotos([...fotosOriginales, ...subidasNuevas]); cerrarPanel(); toast("Propiedad eliminada."); route(); }
    catch (err) { $("[data-msg]", form).textContent = traducir(err); }
  });
}

/* Quita del almacenamiento las fotos que ya no se usan (solo las de este portal) */
function borrarFotos(urls) {
  const pref = "/storage/v1/object/public/fotos/";
  const rutas = urls.filter((u) => u.includes(pref)).map((u) => decodeURIComponent(u.split(pref)[1]));
  if (rutas.length) sb.storage.from("fotos").remove(rutas).catch(() => {});
}

/* Reduce la foto a máximo 1800 px y la convierte a JPEG */
async function reducirImagen(file, max = 1800) {
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) throw new Error("El archivo no es una imagen compatible.");
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("No se pudo procesar la imagen."))), "image/jpeg", 0.84));
}

/* =====================================================================
   VENTAS Y ARRIENDOS
   ===================================================================== */
let cacheOps = [];
async function verOperaciones() {
  cacheOps = await cargarOps();
  accion(`<button class="btn btn--small btn--line">+ Arriendo</button>`, () => formOperacion(null, "Arriendo"));
  accion(`<button class="btn btn--small">+ Venta</button>`, () => formOperacion(null, "Venta"));
  $("#content").innerHTML = `
    <div class="toolbar">
      <input type="search" placeholder="Buscar por propiedad o cliente" data-f="texto">
      <select data-f="tipo">${opts([["Venta", "Ventas"], ["Arriendo", "Arriendos"]], "", "Ventas y arriendos")}</select>
      <select data-f="estado">${opts([...new Set([...ESTADOS_OP.Venta, ...ESTADOS_OP.Arriendo])], "", "Todos los estados")}</select>
      <span class="toolbar__count" data-count></span>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Tipo</th><th>Propiedad</th><th class="hide-sm">Cliente</th><th>Monto</th><th class="hide-sm">Comisión</th><th>Estado</th><th class="hide-sm">Fecha</th></tr></thead>
      <tbody data-rows></tbody></table></div>`;
  const pintar = () => {
    const f = Object.fromEntries($$("[data-f]").map((el) => [el.dataset.f, el.value.toLowerCase()]));
    const list = cacheOps.filter((o) => (!f.tipo || o.tipo.toLowerCase() === f.tipo) && (!f.estado || o.estado.toLowerCase() === f.estado) &&
      (!f.texto || [o.propiedad?.titulo, o.propiedad?.codigo, o.cliente?.nombre, o.notas].join(" ").toLowerCase().includes(f.texto)));
    $("[data-count]").textContent = `${list.length} de ${cacheOps.length}`;
    $("[data-rows]").innerHTML = list.length ? list.map((o) => `
      <tr data-id="${o.id}">
        <td>${pill(o.tipo)}</td>
        <td><div class="cell-title">${esc(o.propiedad?.titulo || "Sin propiedad")}</div><div class="cell-sub">${esc(o.propiedad?.comuna || "")}</div></td>
        <td class="hide-sm">${esc(o.cliente?.nombre || "—")}</td>
        <td class="num">${money(o.monto, o.moneda)}${o.tipo === "Arriendo" && o.monto != null ? " /mes" : ""}</td>
        <td class="num hide-sm">${money(o.comision, o.comision_moneda)}</td>
        <td>${pill(o.estado)}</td>
        <td class="hide-sm">${o.tipo === "Arriendo" && o.fecha_inicio ? `${fecha(o.fecha_inicio)}<div class="cell-sub">hasta ${fecha(o.fecha_termino)}</div>` : fecha(o.fecha)}</td>
      </tr>`).join("") : `<tr class="empty-row"><td colspan="7">${cacheOps.length ? "No hay operaciones con esos filtros." : "Aún no hay ventas ni arriendos registrados."}</td></tr>`;
  };
  $$("[data-f]").forEach((el) => el.addEventListener("input", pintar));
  $("[data-rows]").addEventListener("click", (e) => { const tr = e.target.closest("tr[data-id]"); if (tr) formOperacion(cacheOps.find((o) => o.id === tr.dataset.id)); });
  pintar();
}

async function formOperacion(o = null, tipo = "Venta") {
  const [props, contactos] = await Promise.all([cargarProps(), cargarContactos()]);
  const nuevo = !o;
  o = o || { tipo, estado: "En curso", fecha: hoy(), moneda: tipo === "Venta" ? "UF" : "CLP", comision_moneda: "CLP" };
  const esArr = o.tipo === "Arriendo";
  const propsTipo = props.filter((p) => p.operacion === o.tipo || p.id === o.propiedad_id);
  const etiquetaCliente = esArr ? "Arrendatario" : "Comprador";

  abrirPanel(`${nuevo ? "Registrar" : "Editar"} ${esArr ? "arriendo" : "venta"}`, `
    <form class="form" id="f-op" novalidate>
      <div class="form__grid">
        <label class="field form__full"><span>Propiedad</span><select name="propiedad_id">${opts(propsTipo.map((p) => [p.id, `${p.titulo} · ${p.comuna}${p.codigo ? " · " + p.codigo : ""}`]), o.propiedad_id, "Seleccionar…")}</select></label>
        <label class="field form__full"><span>${etiquetaCliente}</span>
          <select name="cliente_id">${opts(contactos.map((c) => [c.id, `${c.nombre}${c.rut ? " · " + c.rut : ""}`]), o.cliente_id, "Seleccionar…")}</select>
          <small><button type="button" class="link" data-nuevo-contacto>+ Crear contacto nuevo</button></small></label>
        <label class="field"><span>Estado</span><select name="estado">${opts(ESTADOS_OP[o.tipo], o.estado)}</select></label>
        <label class="field"><span>${esArr ? "Fecha de firma" : "Fecha de cierre o promesa"}</span><input type="date" name="fecha" value="${esc(o.fecha)}"></label>
        <label class="field"><span>${esArr ? "Arriendo mensual" : "Precio de venta"}</span><input type="number" name="monto" min="0" step="any" value="${esc(o.monto)}"></label>
        <label class="field"><span>Moneda</span><select name="moneda">${opts([["UF", "UF"], ["CLP", "Pesos ($)"]], o.moneda)}</select></label>
        <label class="field"><span>Comisión NEUMANN</span><input type="number" name="comision" min="0" step="any" value="${esc(o.comision)}"></label>
        <label class="field"><span>Moneda comisión</span><select name="comision_moneda">${opts([["CLP", "Pesos ($)"], ["UF", "UF"]], o.comision_moneda)}</select></label>
      </div>
      ${esArr ? `
      <p class="form__section">Contrato de arriendo</p>
      <div class="form__grid">
        <label class="field"><span>Inicio</span><input type="date" name="fecha_inicio" value="${esc(o.fecha_inicio)}"></label>
        <label class="field"><span>Término</span><input type="date" name="fecha_termino" value="${esc(o.fecha_termino)}"></label>
        <label class="field"><span>Día de pago</span><input type="number" name="dia_pago" min="1" max="31" value="${esc(o.dia_pago)}"></label>
        <label class="field"><span>Garantía</span><input type="number" name="garantia" min="0" step="any" value="${esc(o.garantia)}"></label>
      </div>` : ""}
      <label class="field"><span>Notas</span><textarea name="notas" rows="3">${esc(o.notas)}</textarea></label>
      <label class="check"><input type="checkbox" data-sync checked> Actualizar también el estado de la propiedad (${esArr ? "Arrendada" : "Vendida"} / Reservada)</label>
      <p class="msg" data-msg></p>
      <div class="form__foot">
        ${nuevo ? "<span></span>" : `<button type="button" class="btn btn--danger" data-borrar>Eliminar</button>`}
        <div><button type="button" class="btn btn--line" data-close>Cancelar</button><button type="submit" class="btn btn--dark">Guardar</button></div>
      </div>
    </form>`);

  const form = $("#f-op");
  $("[data-nuevo-contacto]", form).addEventListener("click", async () => {
    const nombre = prompt(`Nombre del ${etiquetaCliente.toLowerCase()}:`);
    if (!nombre?.trim()) return;
    const telefono = prompt("Teléfono (opcional):") || null;
    try {
      const [c] = await q(sb.from("contactos").insert({ nombre: nombre.trim(), telefono, tipo: etiquetaCliente }).select());
      form.cliente_id.insertAdjacentHTML("beforeend", `<option value="${c.id}">${esc(c.nombre)}</option>`);
      form.cliente_id.value = c.id; toast("Contacto creado. Puedes completar sus datos en Contactos.");
    } catch (err) { toast(traducir(err), true); }
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("[data-msg]", form), btn = $("button[type=submit]", form);
    const d = leer(form); d.tipo = o.tipo;
    if (d.dia_pago != null && (d.dia_pago < 1 || d.dia_pago > 31)) { msg.textContent = "El día de pago debe estar entre 1 y 31."; return; }
    if (d.fecha_inicio && d.fecha_termino && d.fecha_termino < d.fecha_inicio) { msg.textContent = "La fecha de término es anterior a la de inicio."; return; }
    d.fecha = d.fecha || hoy();
    btn.disabled = true; msg.textContent = "";
    try {
      if (nuevo) await q(sb.from("operaciones").insert(d));
      else await q(sb.from("operaciones").update(d).eq("id", o.id));
      if ($("[data-sync]", form).checked && d.propiedad_id) {
        const nuevoEstado = { "En curso": "Reservada", Cerrada: "Vendida", Vigente: "Arrendada", Terminada: "Disponible", Cancelada: "Disponible" }[d.estado];
        if (nuevoEstado) await q(sb.from("propiedades").update({ estado: nuevoEstado }).eq("id", d.propiedad_id));
      }
      cerrarPanel(); toast(nuevo ? "Operación registrada." : "Cambios guardados."); route();
    } catch (err) { msg.textContent = traducir(err); btn.disabled = false; }
  });
  $("[data-borrar]", form)?.addEventListener("click", async () => {
    if (!confirm("¿Eliminar este registro? Esta acción no se puede deshacer.")) return;
    try { await q(sb.from("operaciones").delete().eq("id", o.id)); cerrarPanel(); toast("Registro eliminado."); route(); }
    catch (err) { $("[data-msg]", form).textContent = traducir(err); }
  });
}

/* =====================================================================
   CONTACTOS
   ===================================================================== */
let cacheContactos = [];
async function verContactos() {
  cacheContactos = await cargarContactos();
  accion(`<button class="btn btn--small">+ Nuevo contacto</button>`, () => formContacto());
  $("#content").innerHTML = `
    <div class="toolbar">
      <input type="search" placeholder="Buscar por nombre, RUT, teléfono o correo" data-f="texto">
      <select data-f="tipo">${opts(TIPOS_CONTACTO, "", "Todos")}</select>
      <span class="toolbar__count" data-count></span>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Nombre</th><th>Tipo</th><th>Teléfono</th><th class="hide-sm">Correo</th></tr></thead>
      <tbody data-rows></tbody></table></div>`;
  const pintar = () => {
    const f = Object.fromEntries($$("[data-f]").map((el) => [el.dataset.f, el.value.toLowerCase()]));
    const list = cacheContactos.filter((c) => (!f.tipo || c.tipo.toLowerCase() === f.tipo) &&
      (!f.texto || [c.nombre, c.rut, c.telefono, c.email].join(" ").toLowerCase().includes(f.texto)));
    $("[data-count]").textContent = `${list.length} de ${cacheContactos.length}`;
    $("[data-rows]").innerHTML = list.length ? list.map((c) => `
      <tr data-id="${c.id}"><td><div class="cell-title">${esc(c.nombre)}</div>${c.rut ? `<div class="cell-sub">${esc(c.rut)}</div>` : ""}</td>
      <td>${pill(c.tipo, "x")}</td><td>${esc(c.telefono || "—")}</td><td class="hide-sm">${esc(c.email || "—")}</td></tr>`).join("")
      : `<tr class="empty-row"><td colspan="4">${cacheContactos.length ? "Sin resultados." : "Aún no hay contactos."}</td></tr>`;
  };
  $$("[data-f]").forEach((el) => el.addEventListener("input", pintar));
  $("[data-rows]").addEventListener("click", (e) => { const tr = e.target.closest("tr[data-id]"); if (tr) formContacto(cacheContactos.find((c) => c.id === tr.dataset.id)); });
  pintar();
}

function formContacto(c = null) {
  const nuevo = !c;
  c = c || { tipo: "Propietario" };
  abrirPanel(nuevo ? "Nuevo contacto" : "Editar contacto", `
    <form class="form" id="f-contacto" novalidate>
      <div class="form__grid">
        <label class="field form__full"><span>Nombre *</span><input name="nombre" required value="${esc(c.nombre)}"></label>
        <label class="field"><span>Tipo</span><select name="tipo">${opts(TIPOS_CONTACTO, c.tipo)}</select></label>
        <label class="field"><span>RUT</span><input name="rut" value="${esc(c.rut)}" placeholder="12.345.678-9"></label>
        <label class="field"><span>Teléfono</span><input name="telefono" type="tel" value="${esc(c.telefono)}"></label>
        <label class="field"><span>Correo</span><input name="email" type="email" value="${esc(c.email)}"></label>
        <label class="field form__full"><span>Notas</span><textarea name="notas" rows="4">${esc(c.notas)}</textarea></label>
      </div>
      <p class="msg" data-msg></p>
      <div class="form__foot">
        ${nuevo ? "<span></span>" : `<button type="button" class="btn btn--danger" data-borrar>Eliminar</button>`}
        <div><button type="button" class="btn btn--line" data-close>Cancelar</button><button type="submit" class="btn btn--dark">Guardar</button></div>
      </div>
    </form>`);
  const form = $("#f-contacto");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("[data-msg]", form), d = leer(form);
    if (!d.nombre) { msg.textContent = "El nombre es obligatorio."; return; }
    try {
      if (nuevo) await q(sb.from("contactos").insert(d)); else await q(sb.from("contactos").update(d).eq("id", c.id));
      cerrarPanel(); toast("Contacto guardado."); route();
    } catch (err) { msg.textContent = traducir(err); }
  });
  $("[data-borrar]", form)?.addEventListener("click", async () => {
    if (!confirm(`¿Eliminar a ${c.nombre}? Las propiedades y operaciones asociadas quedarán sin este contacto.`)) return;
    try { await q(sb.from("contactos").delete().eq("id", c.id)); cerrarPanel(); toast("Contacto eliminado."); route(); }
    catch (err) { $("[data-msg]", form).textContent = traducir(err); }
  });
}

/* =====================================================================
   MI CUENTA
   ===================================================================== */
async function verCuenta() {
  const admins = await q(sb.from("administradores").select("email, nombre, creado_en").order("creado_en"));
  $("#content").innerHTML = `
    <div class="cols">
      <form class="panel form" id="f-clave">
        <h2>Cambiar mi clave</h2>
        <p class="cell-sub">Sesión iniciada como <strong>${esc(usuario.email)}</strong></p>
        <label class="field"><span>Nueva clave (mínimo 8 caracteres)</span><input type="password" name="clave" minlength="8" autocomplete="new-password" required></label>
        <label class="field"><span>Repetir nueva clave</span><input type="password" name="clave2" autocomplete="new-password" required></label>
        <p class="msg" data-msg></p>
        <button class="btn btn--dark" type="submit">Actualizar clave</button>
      </form>
      <div class="panel">
        <h2>Administradores con acceso</h2>
        <div class="list">${admins.map((a) => `<div class="list__item"><span>${esc(a.nombre || "")}<br><span class="cell-sub">${esc(a.email)}</span></span><span class="cell-sub">desde ${fecha(a.creado_en)}</span></div>`).join("")}</div>
        <p class="note" style="margin-top:1rem">Para agregar a otro administrador, créalo en Supabase (Authentication → Users → Add user) y habilítalo con la instrucción indicada en <code>admin/LEEME.md</code>.</p>
      </div>
    </div>`;
  $("#f-clave").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, msg = $("[data-msg]", f);
    msg.classList.remove("is-ok");
    if (f.clave.value.length < 8) { msg.textContent = "La clave debe tener al menos 8 caracteres."; return; }
    if (f.clave.value !== f.clave2.value) { msg.textContent = "Las claves no coinciden."; return; }
    const { error } = await sb.auth.updateUser({ password: f.clave.value });
    msg.classList.toggle("is-ok", !error);
    msg.textContent = error ? traducir(error) : "Clave actualizada.";
    if (!error) f.reset();
  });
}
