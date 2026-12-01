/* Amatista Life · sitio y landings (v2). Sin dependencias. Configuración en js/config.js
   La página dice quién es con <body data-pagina data-angulo data-wa-msg data-raiz> (lo pone build.py). */
(function () {
  "use strict";
  var C = window.AMATISTA || {};
  var V = C.visita || {};
  var B = document.body, H = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var peso = function (n) { return "$" + Math.round(n).toLocaleString("es-MX"); };
  var radio = function (n) { var r = $('input[name="' + n + '"]:checked'); return r ? r.value : ""; };
  var params = new URLSearchParams(location.search);
  var raiz = B.getAttribute("data-raiz") || "";
  var reducir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 0. Letra grande (A+) ---------- */
  try { if (localStorage.getItem("amatista-letra") === "1") H.classList.add("letra-grande"); } catch (e) { /* sin almacenamiento */ }
  var letra = $("#letra");
  if (letra) {
    letra.setAttribute("aria-pressed", H.classList.contains("letra-grande") ? "true" : "false");
    letra.addEventListener("click", function () {
      var on = H.classList.toggle("letra-grande");
      letra.setAttribute("aria-pressed", on ? "true" : "false");
      try { localStorage.setItem("amatista-letra", on ? "1" : "0"); } catch (e) { /* sin almacenamiento */ }
    });
  }

  /* ---------- 1. Ángulo (gancho del anuncio) y UTM ---------- */
  var angulos = C.angulos || {};
  var fijo = B.getAttribute("data-angulo");
  var claveAng = (params.get("a") || "").toLowerCase();
  var ang = fijo || (angulos[claveAng] ? claveAng : (B.getAttribute("data-pagina") || "web"));
  var utm = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) { var v = params.get(k); if (v) utm[k] = v.slice(0, 80); });
  var ref = [ang, utm.utm_campaign, utm.utm_content].filter(Boolean).join("/");

  /* ---------- 2. Píxel de Meta (solo si hay ID) y eventos ---------- */
  if (C.pixelId) {
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */
    window.fbq("init", C.pixelId); window.fbq("track", "PageView");
  }
  function track(evento, datos, estandar) {
    datos = datos || {};
    try { if (window.fbq) window.fbq(estandar === false ? "trackCustom" : "track", evento, datos); } catch (e) { /* sin píxel */ }
    try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: evento }, datos)); } catch (e) { /* sin GTM */ }
  }
  function enviarWebhook(datos) {
    if (!C.webhook) return;
    try { fetch(C.webhook, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(datos) }).catch(function () {}); } catch (e) { /* sin red */ }
  }

  /* ---------- 3. Barra, menú y WhatsApp ---------- */
  var barra = $("#barra");
  var solida = function () { if (barra) barra.classList.toggle("solida", window.scrollY > 40 || !B.classList.contains("con-heroe")); };
  window.addEventListener("scroll", solida, { passive: true }); solida();
  var waBase = "https://wa.me/" + (C.whatsapp || "524448490679");
  var waLink = function (msg) { return waBase + "?text=" + encodeURIComponent(msg); };
  var conRef = function (m) { return m + (ref ? " (ref: " + ref + ")" : ""); };
  var msgPagina = B.getAttribute("data-wa-msg") || "Hola, quiero información sobre Amatista Life.";
  $$("[data-wa]").forEach(function (a) {
    a.href = waLink(conRef(a.getAttribute("data-wa-msg") || msgPagina));
    a.addEventListener("click", function () { track("Contact", { lugar: a.getAttribute("data-wa") }); });
  });
  $$("[data-cta]").forEach(function (a) { a.addEventListener("click", function () { track("ClicAgendar", { lugar: a.getAttribute("data-cta") }, false); }); });
  $$("#mapa-link, #listo-mapa").forEach(function (a) { if (C.mapa) a.href = C.mapa; });
  var pag = B.getAttribute("data-pagina");
  $$("[data-nav]").forEach(function (a) { if (a.getAttribute("data-nav") === pag) a.setAttribute("aria-current", "page"); });
  var menuBtn = $("#menu-btn"), menu = $("#menu");
  if (menuBtn && menu) {
    var cerrarMenu = function () { B.classList.remove("menu-abierto"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.setAttribute("aria-label", "Abrir menú"); };
    menuBtn.addEventListener("click", function () {
      var abierto = B.classList.toggle("menu-abierto");
      menuBtn.setAttribute("aria-expanded", abierto ? "true" : "false");
      menuBtn.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", cerrarMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrarMenu(); });
  }

  /* ---------- 4. Un día en Amatista: la foto cambia con la hora ---------- */
  var ud = $("#un-dia");
  if (ud) {
    var horas = $$(".ud-horas button", ud), udImg = $("#ud-img"), udFrase = $("#ud-frase"), udI = 0, tocado = false, enVista = false;
    horas.forEach(function (b) { var pre = new Image(); pre.src = raiz + "img/" + b.getAttribute("data-img") + ".jpg"; });
    var irHora = function (n) {
      udI = n;
      horas.forEach(function (b, k) { b.setAttribute("aria-selected", k === n ? "true" : "false"); });
      var b = horas[n];
      udImg.classList.add("cambiando");
      setTimeout(function () {
        udImg.src = raiz + "img/" + b.getAttribute("data-img") + ".jpg";
        udImg.alt = b.getAttribute("data-alt");
        udFrase.textContent = b.getAttribute("data-frase");
        udImg.classList.remove("cambiando");
      }, reducir ? 0 : 380);
    };
    horas.forEach(function (b, k) { b.addEventListener("click", function () { tocado = true; irHora(k); }); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { enVista = e[0].isIntersecting; }, { threshold: 0.4 }).observe(ud);
    if (!reducir) setInterval(function () { if (enVista && !tocado && !document.hidden) irHora((udI + 1) % horas.length); }, 5200);
  }

  /* ---------- 5. Calendario de cuidado (16 semanas) ---------- */
  var matriz = $("#matriz");
  if (matriz) {
    var filas = [
      { n: "Enfermería", f: "24 horas, todos los días", barra: true },
      { n: "Médico familiar", f: "cada semana", cada: 1 },
      { n: "Psicología", f: "cada 3 semanas", cada: 3 },
      { n: "Fisioterapia", f: "valoración cada 4 semanas", cada: 4 },
      { n: "Nutrición", f: "cada 6 semanas", cada: 6 },
      { n: "Geriatría", f: "valoración cada 16 semanas", cada: 16 }
    ];
    var html = '<div class="m-fila m-cab" aria-hidden="true"><div class="m-nombre"><span>Semana</span></div><div class="m-celdas"><span class="m-c ing-h" title="Ingreso"></span>';
    for (var s = 1; s <= 16; s++) html += '<span class="m-c">' + s + "</span>";
    html += "</div></div>";
    filas.forEach(function (f) {
      html += '<div class="m-fila"><div class="m-nombre"><b>' + f.n + "</b><span>" + f.f + '</span></div><div class="m-celdas">';
      if (f.barra) { html += '<span class="m-barra"></span>'; }
      else {
        html += '<span class="m-c ing"></span>';
        for (var w = 1; w <= 16; w++) html += '<span class="m-c' + (w % f.cada === 0 ? " on" : "") + '" style="transition-delay:' + (w * 45) + 'ms"></span>';
      }
      html += "</div></div>";
    });
    matriz.innerHTML = html;
    matriz.setAttribute("role", "img");
    matriz.setAttribute("aria-label", "Calendario de 16 semanas: enfermería 24 horas todos los días; médico familiar cada semana; psicología cada 3 semanas; fisioterapia, valoración cada 4 semanas; nutrición cada 6 semanas; geriatría cada 16 semanas; y valoración de todas las áreas al ingresar.");
    if ("IntersectionObserver" in window && !reducir) {
      matriz.classList.add("anima");
      var io = new IntersectionObserver(function (ents) { ents.forEach(function (e) { if (e.isIntersecting) { matriz.classList.remove("anima"); io.disconnect(); } }); }, { threshold: 0.35 });
      io.observe(matriz);
    }
  }

  /* ---------- 6. Habitaciones ---------- */
  var estados = { disponible: "Disponible", pregunte: "Pregunte disponibilidad", ocupada: "Ocupada por ahora" };
  var habs = C.habitaciones || [];
  var cont = $("#cuartos"), selHab = $("#f-hab");
  if (cont) {
    cont.innerHTML = habs.map(function (h) {
      var est = estados[h.estado] ? h.estado : "pregunte";
      return '<article class="cuarto"><p class="c-estado ' + est + '">' + estados[est] + "</p><h3>" + h.nombre + "</h3>" +
        '<ul class="c-datos"><li><svg class="ic"><use href="#i-escalera"/></svg>' + h.planta + "</li><li><svg class=\"ic\"><use href=\"#i-cama\"/></svg>" + h.privacidad + "</li>" +
        '<li><svg class="ic"><use href="#i-gota"/></svg>' + h.bano + "</li></ul>" +
        '<p class="c-precio"><strong>' + peso(h.mensual) + "</strong><span>al mes · unos " + peso(h.mensual / 30) + " por día</span></p>" +
        (est === "ocupada" ? "" : '<a class="enlace-linea c-ver" href="#agenda" data-hab="' + h.id + '"><span>Quiero verla en mi visita</span></a>') + "</article>";
    }).join("");
  }
  if (selHab) habs.forEach(function (h) { var o = document.createElement("option"); o.value = h.nombre; o.textContent = h.nombre + " · " + peso(h.mensual); selHab.appendChild(o); });
  $$("[data-hab]").forEach(function (a) {
    a.addEventListener("click", function () {
      var h = habs.filter(function (x) { return x.id === a.getAttribute("data-hab"); })[0];
      if (h && selHab) selHab.value = h.nombre;
      track("ViewContent", { content_name: h ? h.nombre : "" });
    });
  });

  /* ---------- 7. Agenda por pasos (residencia, Club de Día, Day Pass, estancia) ---------- */
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function corto(d, op) { return d.toLocaleDateString("es-MX", op).replace(".", ""); }
  var NOMBRES = { residencia: "visita guiada a la Residencia", club: "visita guiada al Club de Día", daypass: "Day Pass de prueba", estancia: "visita para una estancia temporal" };
  var form = $("#agenda-form");
  var fechas = [];
  function servicio() { var r = $('input[name="servicio"]:checked'); return r ? r.value : (form ? (form.getAttribute("data-servicio") || "residencia") : "residencia"); }
  function aplica(id) { var el = $("#" + id); return !!el && !el.closest("[data-solo][hidden]"); } // el campo aplica a este servicio
  function pintarServicio() {
    if (!form) return;
    var sv = servicio();
    $$("[data-solo]", form).forEach(function (el) {
      var ok = el.getAttribute("data-solo").split(" ").indexOf(sv) > -1;
      el.hidden = !ok;
      $$("input, select", el).forEach(function (i) { i.disabled = !ok; });
    });
    var lg = $("#l-dia"); if (lg) lg.textContent = sv === "daypass" ? "¿Qué día viene a su Day Pass?" : "¿Qué día le acomoda?";
  }
  if (form) {
    var d = new Date(); d.setHours(12, 0, 0, 0);
    var diasOk = V.dias || [1, 2, 3, 4, 5, 6], cerrado = V.cerrado || [];
    while (fechas.length < (V.diasAMostrar || 10)) { d.setDate(d.getDate() + 1); if (diasOk.indexOf(d.getDay()) > -1 && cerrado.indexOf(iso(d)) === -1) fechas.push(new Date(d)); }
    $("#dias-sel").innerHTML = fechas.map(function (f, i) {
      return '<label class="tile"><input type="radio" name="dia" id="d-' + i + '" value="' + iso(f) + '"><span><small>' + corto(f, { weekday: "short" }) + "</small><strong>" + f.getDate() + "</strong><small>" + corto(f, { month: "short" }) + "</small></span></label>";
    }).join("");
    $("#horas-sel").innerHTML = (V.horarios || []).map(function (h, i) {
      var comida = V.conComida && h === V.horaComida;
      return '<label class="tile"><input type="radio" name="hora" id="h-' + i + '" value="' + h + '"><span><strong>' + h + "</strong><small>" + (comida ? "con comida" : "con café") + "</small></span></label>";
    }).join("");
    var pasoComida = $("#paso-comida span");
    if (pasoComida) pasoComida.textContent = V.conComida ? "Café y pan de la casa frente a la presa. Si viene a las " + V.horaComida + ", comen juntos: ideal para venir con su mamá o su papá." : "Con un café, para resolver sus dudas sin prisa.";
    $$('input[name="servicio"]', form).forEach(function (r) { r.addEventListener("change", pintarServicio); });
    pintarServicio();

    var pasos = $$(".paso", form), actual = 0;
    var bSig = $("#paso-sig"), bAtras = $("#paso-atras"), bEnviar = $("#paso-enviar");
    function err(id, mal, campo) { var e = $("#" + id); if (e) e.hidden = !mal; if (campo) campo.setAttribute("aria-invalid", mal ? "true" : "false"); return mal; }
    function digitos() { return $("#f-tel").value.replace(/\D/g, "").replace(/^52(?=\d{10}$)/, "").replace(/^1(?=\d{10}$)/, ""); }
    function validar(n) {
      var m = [];
      if (n === 0) m.push(err("e-quien", !radio("quien")));
      if (n === 1) { m.push(err("e-dia", !radio("dia"))); m.push(err("e-hora", aplica("horas-sel") && !radio("hora"))); }
      if (n === 2) {
        m.push(err("e-cuando", aplica("f-cuando") && !$("#f-cuando").value, $("#f-cuando")));
        m.push(err("e-dias", aplica("f-dias") && !$("#f-dias").value, $("#f-dias")));
        m.push(err("e-transporte", aplica("f-transporte") && !radio("transporte")));
      }
      if (n === 3) { m.push(err("e-nombre", $("#f-nombre").value.trim().length < 2, $("#f-nombre"))); m.push(err("e-tel", digitos().length !== 10, $("#f-tel"))); }
      return !m.some(Boolean);
    }
    function irPaso(n, foco) {
      actual = n;
      pasos.forEach(function (p, k) { p.hidden = k !== n; });
      bAtras.hidden = n === 0; bSig.hidden = n === pasos.length - 1; bEnviar.hidden = n !== pasos.length - 1;
      $("#avance-txt").textContent = "Paso " + (n + 1) + " de " + pasos.length;
      $("#avance-i").style.width = ((n + 1) / pasos.length * 100) + "%";
      if (foco) {
        var t = $(".paso-t", pasos[n]); if (t) t.focus({ preventScroll: true });
        var caja = form.closest(".agenda");
        if (caja && caja.getBoundingClientRect().top < 0) caja.scrollIntoView({ behavior: reducir ? "auto" : "smooth", block: "start" });
      }
      if (n === 1) track("AgendaPaso", { paso: 2 }, false);
    }
    bSig.addEventListener("click", function () { if (validar(actual)) irPaso(actual + 1, true); });
    bAtras.addEventListener("click", function () { irPaso(Math.max(0, actual - 1), true); });
    irPaso(0, false);

    function ics(fechaIso, hora, titulo, minutos) {
      var p = fechaIso.split("-").map(Number), hm = hora.split(":").map(Number);
      var ini = new Date(Date.UTC(p[0], p[1] - 1, p[2], hm[0] + 6, hm[1])); // centro de México = UTC-6
      var fin = new Date(ini.getTime() + minutos * 60000);
      var f = function (x) { return x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); };
      return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Amatista Life//Visita//ES", "BEGIN:VEVENT", "UID:" + Date.now() + "@amatistalife.com",
        "DTSTAMP:" + f(new Date()), "DTSTART:" + f(ini), "DTEND:" + f(fin), "SUMMARY:" + titulo + " · Amatista Life",
        "LOCATION:Camino a Cerro Prieto km 1.8\\, Mexquitic de Carmona\\, S.L.P.", "DESCRIPTION:Admisiones: " + (C.whatsappVisible || "") + "\\n" + (C.mapa || ""),
        "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (actual < pasos.length - 1) { if (validar(actual)) irPaso(actual + 1, true); return; } // Enter en un paso intermedio = Siguiente
      for (var k = 0; k < pasos.length; k++) { if (!validar(k)) { irPaso(k, true); return; } }
      var sv = servicio(), nombre = $("#f-nombre").value.trim(), tel = digitos();
      var dia = radio("dia"), hora = sv === "daypass" ? "9:00" : radio("hora"), quien = radio("quien"), transporte = radio("transporte");
      var f = fechas.filter(function (x) { return iso(x) === dia; })[0] || new Date(dia + "T12:00:00");
      var fechaLarga = f.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
      var para = quien === "mí" ? "para mí" : "para " + quien;
      var hab = aplica("f-hab") ? $("#f-hab").value : "", colonia = aplica("f-colonia") ? $("#f-colonia").value.trim() : "";
      var msg = "Hola, soy " + nombre + ". Quiero apartar un" + (sv === "daypass" ? "" : "a") + " " + NOMBRES[sv] + " de Amatista Life el " + fechaLarga + (sv === "daypass" ? " (de 9:00 a 16:00)" : " a las " + hora) + ". Es " + para + ".";
      if (aplica("f-cuando")) msg += " Lo pensamos: " + $("#f-cuando").value.toLowerCase() + ".";
      if (aplica("f-dias")) msg += " Días por semana: " + $("#f-dias").value.toLowerCase() + ".";
      if (aplica("f-transporte")) msg += " Transporte: " + transporte + (colonia ? " (colonia " + colonia + ")" : "") + ".";
      if (hab) msg += " Me interesa: " + hab + ".";
      msg = conRef(msg + " Mi WhatsApp: " + tel + ".");
      var datos = { tipo: sv, creado: new Date().toISOString(), fecha: dia, hora: hora, nombre: nombre, telefono: tel, quien: quien,
        cuando: aplica("f-cuando") ? $("#f-cuando").value : "", dias_semana: aplica("f-dias") ? $("#f-dias").value : "", transporte: transporte, colonia: colonia,
        habitacion: hab, angulo: ang, pagina: location.href.split("#")[0] };
      Object.keys(utm).forEach(function (k2) { datos[k2] = utm[k2]; });
      enviarWebhook(datos);
      track("Schedule", { content_name: sv, angulo: ang });
      var url = waLink(msg);
      $("#listo-wa").href = url;
      $("#listo-t").textContent = (sv === "daypass" ? "Su Day Pass está casi listo, " : "Su visita está casi lista, ") + nombre.split(/\s+/)[0];
      $("#listo-p").textContent = fechaLarga.charAt(0).toUpperCase() + fechaLarga.slice(1) + (sv === "daypass" ? ", de 9:00 a 16:00. " : " a las " + hora + ". ") +
        (C.webhook ? "Ya recibimos sus datos: le escribimos por WhatsApp en menos de 10 minutos para confirmar." : "Toque el botón para mandar sus datos a Admisiones por WhatsApp. Le confirmamos en menos de 10 minutos.");
      $("#listo-wa .btn-t").textContent = C.webhook ? "Escribirnos ahora por WhatsApp" : "Enviar a Admisiones por WhatsApp";
      var icsLink = $("#listo-ics");
      icsLink.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics(dia, hora, sv === "daypass" ? "Day Pass" : "Visita guiada", sv === "daypass" ? 420 : (V.minutos || 60)));
      icsLink.setAttribute("download", "amatista-life.ics");
      form.hidden = true;
      var listo = $("#listo"); listo.hidden = false; listo.focus();
      listo.scrollIntoView({ behavior: reducir ? "auto" : "smooth", block: "start" });
      if (!C.webhook) { try { window.open(url, "_blank", "noopener"); } catch (e) { /* queda el botón */ } }
    });
    /* Los errores de texto se quitan al escribir, no al salir del campo (eso movería la página y se perdería el siguiente clic). */
    $$("input, select", form).forEach(function (el) {
      var evento = (el.type === "radio" || el.tagName === "SELECT") ? "change" : "input";
      el.addEventListener(evento, function () {
        var e = el.closest(".campo, .paso > div, .paso"); if (!e) return;
        $$(".error", e).forEach(function (x) { if (x.previousElementSibling && x.previousElementSibling.contains(el) || x.closest(".campo") === el.closest(".campo")) x.hidden = true; });
        if (el.name === "dia") $("#e-dia").hidden = true;
        if (el.name === "hora") $("#e-hora").hidden = true;
        el.removeAttribute("aria-invalid");
      });
    });
  }

  /* ---------- 8. ¿Qué le conviene? ---------- */
  var qf = $("#quiz-form");
  if (qf) {
    var agendaLocal = $("#agenda") ? "#agenda" : raiz + "visita/";
    qf.addEventListener("change", function () {
      var a = radio("qz1"), b = radio("qz2"), c = radio("qz3");
      if (!(a && b && c)) return;
      var r;
      if (a === "dia") r = b === "no"
        ? { t: "Un Day Pass de prueba", p: "Un solo día, de 9:00 a 16:00, con transporte si lo necesita. Sin compromiso: si le gusta, después viene la membresía.", h: raiz + "club-de-dia/#agenda", bt: "Reservar un día" }
        : { t: "El Club de Día", p: "De 9:00 a 16:00, de 2 a 6 días por semana, mientras usted trabaja. Empiece con un Day Pass o una visita.", h: raiz + "club-de-dia/", bt: "Ver el Club de Día" };
      else if (a === "pausa") r = { t: "Una estancia temporal", p: "Unos días o unas semanas con fecha de regreso, con enfermería 24 horas, comidas y actividades.", h: raiz + "estancia-temporal/", bt: "Ver estancias" };
      else if (b === "no") r = { t: "Una comida en Amatista", p: "Cuando no quiere ni hablarlo, lo mejor es que venga a comer y conozca, sin compromiso. La decisión se toma con ella o con él.", h: agendaLocal, bt: "Agendar visita con comida" };
      else if (c === "luego") r = { t: "Una visita sin prisa", p: "Para decidir con información: precio, habitaciones y fechas del cuidado, en 60 minutos y sin compromiso.", h: raiz + "residencia/", bt: "Ver la Residencia" };
      else r = { t: "La Residencia Permanente", p: "Enfermería 24 horas, médico cada semana y un plan con fechas, desde $25,500 al mes. El siguiente paso es la visita guiada.", h: agendaLocal, bt: "Agendar visita guiada" };
      $("#quiz-vacio").hidden = true; $("#quiz-ok").hidden = false;
      $("#quiz-titulo").textContent = r.t; $("#quiz-por").textContent = r.p;
      $("#quiz-btn").href = r.h; $("#quiz-btn-t").textContent = r.bt;
      track("QuizCompletado", { resultado: r.t }, false);
    });
  }

  /* ---------- 9. Formulario para empresas ---------- */
  var fe = $("#empresa-form");
  if (fe) {
    fe.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var g = function (id) { return $("#" + id); };
      var tel = g("e-tel-in").value.replace(/\D/g, "").replace(/^52(?=\d{10}$)/, "");
      var checks = [["ee-nombre", g("e-nombre-in").value.trim().length < 2, g("e-nombre-in")], ["ee-empresa", g("e-empresa-in").value.trim().length < 2, g("e-empresa-in")],
        ["ee-colab", !g("e-colab-in").value, g("e-colab-in")], ["ee-tel", tel.length !== 10, g("e-tel-in")]];
      var mal = checks.map(function (c) { $("#" + c[0]).hidden = !c[1]; c[2].setAttribute("aria-invalid", c[1] ? "true" : "false"); return c[1]; });
      if (mal.some(Boolean)) return;
      var msg = conRef("Hola, soy " + g("e-nombre-in").value.trim() + (g("e-puesto-in").value.trim() ? ", " + g("e-puesto-in").value.trim() : "") + " de " + g("e-empresa-in").value.trim() +
        ". Quiero una propuesta del Club de Día Corporativo de Amatista Life. Colaboradores en la empresa: " + g("e-colab-in").value + ". Mi WhatsApp: " + tel + ".");
      enviarWebhook({ tipo: "empresa", creado: new Date().toISOString(), nombre: g("e-nombre-in").value.trim(), puesto: g("e-puesto-in").value.trim(),
        empresa: g("e-empresa-in").value.trim(), colaboradores: g("e-colab-in").value, telefono: tel, angulo: ang, pagina: location.href.split("#")[0] });
      track("Lead", { content_name: "empresa", angulo: ang });
      $("#empresa-wa").href = waLink(msg);
      fe.hidden = true; var ok = $("#empresa-listo"); ok.hidden = false; ok.focus();
      if (!C.webhook) { try { window.open(waLink(msg), "_blank", "noopener"); } catch (e) { /* queda el botón */ } }
    });
  }

  /* ---------- 10. Calculadora «Haga la cuenta» ---------- */
  var campos = $$("#cuenta-form input");
  if (campos.length) {
    var minimo = habs.length ? Math.min.apply(null, habs.map(function (h) { return h.mensual; })) : 25500;
    var usada = false;
    var num = function (el) { return Number(el.value.replace(/\D/g, "")) || 0; };
    var calcular = function () {
      var casa = campos.reduce(function (t, el) { return t + num(el); }, 0), tope = Math.max(casa, minimo);
      $("#r-casa").textContent = peso(casa); $("#r-am").textContent = peso(minimo);
      $("#b-casa").style.width = (casa / tope * 100) + "%"; $("#b-am").style.width = (minimo / tope * 100) + "%";
      var t = $("#r-txt");
      if (!casa) { t.textContent = "Escriba al menos una cifra para comparar."; return; }
      if (!usada) { usada = true; track("CalculadoraUsada", {}, false); }
      t.textContent = casa >= minimo
        ? "Hoy pagan " + peso(casa) + " al mes. En Amatista, desde " + peso(minimo) + ", con enfermería 24 horas, médico cada semana, comidas y actividades."
        : "Hoy pagan " + peso(casa) + " al mes. La diferencia es de " + peso(minimo - casa) + ", unos " + peso((minimo - casa) / 30) + " por día, con enfermería 24 horas, médico cada semana, terapias y actividades.";
    };
    campos.forEach(function (el) { el.addEventListener("input", calcular); el.addEventListener("blur", function () { var n = num(el); el.value = n ? n.toLocaleString("es-MX") : ""; }); });
    calcular();
  }

  /* ---------- 11. Reseñas de Google ---------- */
  var G = C.google || {};
  if ($("#google-link")) {
    if (G.url) $("#google-link").href = G.url;
    if (G.calificacion && G.resenas) $("#google-txt").textContent = G.calificacion + " de 5 en Google · " + G.resenas + " reseñas";
  }

  /* ---------- 12. Barra fija en el celular ---------- */
  var fija = $("#fija");
  if (fija && "IntersectionObserver" in window && $("#inicio")) {
    var heroeVisible = true, agendaVisible = false;
    var pintar = function () {
      var ver = !heroeVisible && !agendaVisible;
      fija.classList.toggle("ver", ver); fija.setAttribute("aria-hidden", ver ? "false" : "true");
      $$("a", fija).forEach(function (a) { a.tabIndex = ver ? 0 : -1; });
    };
    new IntersectionObserver(function (e) { heroeVisible = e[0].isIntersecting; pintar(); }).observe($("#inicio"));
    var ag = $("#agenda") || $("#empresa");
    if (ag) new IntersectionObserver(function (e) { agendaVisible = e[0].isIntersecting; pintar(); }).observe(ag);
  }
})();
