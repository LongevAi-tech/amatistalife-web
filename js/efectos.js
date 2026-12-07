/* Amatista Life · efectos de la web de marca (v8). Sin dependencias.
   Solo se carga en la web (no en las landings). Con «reducir movimiento» todo queda quieto y legible. */
(function () {
  "use strict";
  var H = document.documentElement, B = document.body;
  H.classList.add("js");
  var reducir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducir) H.classList.add("no-anima");
  var raton = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var limita = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var suave = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var alPintar = [], pidiendo = false;
  var pintar = function () { pidiendo = false; for (var i = 0; i < alPintar.length; i++) alPintar[i](); };
  var pedir = function () { if (!pidiendo) { pidiendo = true; requestAnimationFrame(pintar); } };
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  var partir = function (el) {   // envuelve cada palabra en <span class="tw">
    var nodos = [];
    (function rec(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (h) {
        if (h.nodeType === 3) {
          var frag = document.createDocumentFragment();
          h.textContent.split(/(\s+)/).forEach(function (pz) {
            if (!pz) return;
            if (/^\s+$/.test(pz)) frag.appendChild(document.createTextNode(pz));
            else { var s = document.createElement("span"); s.className = "tw"; s.textContent = pz; frag.appendChild(s); nodos.push(s); }
          });
          h.parentNode.replaceChild(frag, h);
        } else if (h.nodeType === 1) rec(h);
      });
    })(el);
    return nodos;
  };

  /* ---------- 1. Entrada: el símbolo del logo se llena (una vez por visita, en la portada) ---------- */
  var heroe = $(".h-heroe");
  var visto = false;
  try { visto = sessionStorage.getItem("amatista-intro") === "1"; sessionStorage.setItem("amatista-intro", "1"); } catch (e) { visto = false; }
  var simbolo = $(".cpi-marca .logo-simbolo"), letras = $(".cpi-marca .logo-letras");
  if (heroe && !visto && !reducir && simbolo && letras) {
    var c = document.createElement("div");
    c.className = "c-intro"; c.setAttribute("aria-hidden", "true");
    c.innerHTML = '<div class="ci-logo">' + simbolo.outerHTML + letras.outerHTML + "</div>";
    B.appendChild(c);
    var cerrado = false;
    var cerrar = function () { if (cerrado) return; cerrado = true; c.classList.add("fuera"); setTimeout(function () { c.remove(); }, 1000); };
    setTimeout(cerrar, 2100);
    c.addEventListener("click", cerrar);
  }

  /* ---------- 2. Desplazamiento suave con la rueda del mouse (escritorio) ---------- */
  if (raton && !reducir) {
    H.style.scrollBehavior = "auto";
    var objetivo = window.scrollY, actual = window.scrollY, corriendo = false;
    var maxY = function () { return document.documentElement.scrollHeight - window.innerHeight; };
    var paso = function () {
      actual += (objetivo - actual) * .11;
      if (Math.abs(objetivo - actual) < .6) actual = objetivo;
      window.scrollTo(0, actual);
      if (actual !== objetivo) requestAnimationFrame(paso); else corriendo = false;
    };
    var ir = function (y) { objetivo = limita(y, 0, maxY()); if (!corriendo) { corriendo = true; actual = window.scrollY; requestAnimationFrame(paso); } };
    window.addEventListener("wheel", function (e) {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (B.classList.contains("menu-abierto")) return;
      e.preventDefault();
      var d = e.deltaY * (e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (!corriendo) objetivo = window.scrollY;
      ir(objetivo + d);
    }, { passive: false });
    window.addEventListener("scroll", function () { if (!corriendo) objetivo = actual = window.scrollY; }, { passive: true });
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      var dest = document.getElementById(a.getAttribute("href").slice(1));
      if (!dest) return;
      e.preventDefault();
      ir(dest.getBoundingClientRect().top + window.scrollY - 20);
      history.replaceState(null, "", a.getAttribute("href"));
    });
  }

  /* ---------- 3. La barra se esconde al bajar y vuelve al subir ---------- */
  var barra = $("#barra"), yAntes = window.scrollY;
  alPintar.push(function () {
    if (!barra) return;
    var y = window.scrollY;
    if (y > yAntes + 4 && y > window.innerHeight * .8) barra.classList.add("oculta");
    else if (y < yAntes - 4 || y < 80) barra.classList.remove("oculta");
    yAntes = y;
  });

  /* ---------- 4. Portada: la casa se abre, el titular se parte y aparece el manifiesto ---------- */
  if (heroe && !reducir) {
    heroe.classList.add("anima");
    var fijo = $(".hh-fijo", heroe), ventana = $(".hh-ventana", heroe), vimg = $(".hh-ventana img", heroe);
    var l1 = $(".hh-l1", heroe), l2 = $(".hh-l2", heroe), detalles = $$(".hh-marca, .hh-lugar, .hh-bajar", heroe);
    var mani = $(".hh-manifiesto", heroe), palabras = partir($("[data-lineas-heroe]", heroe));
    var base = null;
    var medir = function () {
      [l1, l2].forEach(function (x) { x.style.transform = ""; });
      var f = fijo.getBoundingClientRect(), a = l1.getBoundingClientRect(), b = l2.getBoundingClientRect();
      base = { arriba: a.bottom - f.top + 14, abajo: b.top - f.top - 14, l1: a.bottom - f.top, l2: f.bottom - b.top };
    };
    medir(); window.addEventListener("resize", medir);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { medir(); pedir(); });
    alPintar.push(function () {
      var r = heroe.getBoundingClientRect(), vh = window.innerHeight, vw = document.documentElement.clientWidth;
      if (r.bottom < 0) return;
      var p = limita(-r.top / Math.max(1, r.height - vh), 0, 1), e = suave(limita(p / .45, 0, 1));
      var h0 = Math.max(120, base.abajo - base.arriba), w0 = Math.min(h0 * .8, vw * .6), x0 = (vw - w0) / 2, y0 = base.arriba;
      var w = w0 + (vw - w0) * e, h = h0 + (vh - h0) * e, x = x0 * (1 - e), y = y0 * (1 - e);
      var techo = (w / 2) * (1 - e);
      var pt = function (px, py) { return (px / vw * 100).toFixed(2) + "% " + (py / vh * 100).toFixed(2) + "%"; };
      ventana.style.clipPath = "polygon(" + [pt(x + w / 2, y), pt(x + w, y + techo), pt(x + w, y + h), pt(x, y + h), pt(x, y + techo)].join(",") + ")";
      vimg.style.transform = "scale(" + (1.16 - .16 * e).toFixed(4) + ")";
      ventana.style.setProperty("--velo", (.04 + .5 * limita((p - .4) / .2, 0, 1)).toFixed(3));
      l1.style.transform = "translate3d(0," + (-e * (base.l1 + 40)).toFixed(1) + "px,0)";
      l2.style.transform = "translate3d(0," + (e * (base.l2 + 40)).toFixed(1) + "px,0)";
      l1.style.opacity = l2.style.opacity = limita(1 - e * 1.4, 0, 1).toFixed(3);
      detalles.forEach(function (n) { n.style.opacity = limita(1 - e * 2.5, 0, 1).toFixed(3); });
      var t = limita((p - .48) / .08, 0, 1);
      mani.style.opacity = t.toFixed(3); mani.classList.toggle("ver", t > .5);
      var k = Math.round(limita((p - .52) / .36, 0, 1) * palabras.length);
      palabras.forEach(function (s, i) { s.classList.toggle("on", i < k); });
    });
  }

  /* ---------- 5. Texto que aparece mientras se lee ---------- */
  $$("[data-lineas]").forEach(function (el) {
    var nodos = partir(el);
    if (reducir) { nodos.forEach(function (s) { s.classList.add("on"); }); return; }
    alPintar.push(function () {
      var r = el.getBoundingClientRect(), vh = window.innerHeight;
      var k = Math.round(limita((vh * .88 - r.top) / (r.height + vh * .3), 0, 1) * nodos.length);
      nodos.forEach(function (s, j) { s.classList.toggle("on", j < k); });
    });
  });

  /* ---------- 6. ¿Para quién busca? (selector con marca deslizante) ---------- */
  $$(".d-lectores").forEach(function (sec) {
    var tabs = $$('[role="tab"]', sec), marca = $(".dl-marca", sec);
    var mover = function (b) { if (!marca) return; marca.style.setProperty("--x", b.offsetLeft + "px"); marca.style.setProperty("--w", b.offsetWidth + "px"); };
    var elegir = function (b) {
      tabs.forEach(function (t) {
        var on = t === b, panel = document.getElementById(t.getAttribute("aria-controls"));
        t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1;
        panel.hidden = !on; panel.classList.toggle("activo", on);
      });
      mover(b);
    };
    tabs.forEach(function (b, i) {
      b.addEventListener("click", function () { elegir(b); });
      b.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; elegir(n); n.focus(); e.preventDefault(); }
      });
    });
    var inicial = function () { mover(tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0]); };
    inicial(); window.addEventListener("resize", inicial);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(inicial);
  });

  /* ---------- 7. Lo que pasa aquí: la foto fija cambia con lo que se lee ---------- */
  $$(".p-pilares").forEach(function (sec) {
    var arts = $$(".pp-lista article", sec), fotos = $$(".pp-fotos img", sec), actual = 0;
    if (!("IntersectionObserver" in window)) return;
    var activa = function (k) {
      if (k === actual || k < 0) return;
      fotos.forEach(function (f, i) { f.classList.toggle("sale", i === actual); f.classList.toggle("activa", i === k); });
      arts.forEach(function (a, i) { a.classList.toggle("activo", i === k); });
      actual = k;
    };
    arts[0].classList.add("activo");
    var io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) activa(arts.indexOf(en.target)); }); }, { rootMargin: "-45% 0px -45% 0px" });
    arts.forEach(function (a) { io.observe(a); });
  });

  /* ---------- 8. Rieles: flechas, arrastrar y teclado ---------- */
  var riel = function (lista, ant, sig) {
    if (!lista) return;
    var paso = function () { return Math.max(300, lista.clientWidth * .7); };
    if (ant) ant.addEventListener("click", function () { lista.scrollBy({ left: -paso(), behavior: reducir ? "auto" : "smooth" }); });
    if (sig) sig.addEventListener("click", function () { lista.scrollBy({ left: paso(), behavior: reducir ? "auto" : "smooth" }); });
    var x0 = 0, s0 = 0, abajo = false, movio = false;
    lista.addEventListener("mousedown", function (e) { abajo = true; movio = false; x0 = e.pageX; s0 = lista.scrollLeft; });
    window.addEventListener("mousemove", function (e) { if (!abajo) return; var dx = e.pageX - x0; if (Math.abs(dx) > 4) { movio = true; lista.classList.add("arrastrando"); } lista.scrollLeft = s0 - dx; });
    window.addEventListener("mouseup", function () { if (abajo) { abajo = false; lista.classList.remove("arrastrando"); } });
    lista.addEventListener("click", function (e) { if (movio) e.preventDefault(); }, true);
    lista.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { lista.scrollBy({ left: paso(), behavior: "smooth" }); e.preventDefault(); }
      if (e.key === "ArrowLeft") { lista.scrollBy({ left: -paso(), behavior: "smooth" }); e.preventDefault(); }
    });
  };
  $$(".u-dia").forEach(function (s) { riel($("[data-riel]", s), $(".c-ant", s), $(".c-sig", s)); });
  $$(".w-casa").forEach(function (s) { riel($(".wc-riel", s), $(".wc-ant", s), $(".wc-sig", s)); });

  /* ---------- 9. Voces que rotan ---------- */
  $$(".v-voces").forEach(function (sec) {
    var citas = $$(".vv-citas blockquote", sec), puntos = $$(".vv-nav button", sec), i = 0, quieto = false, enVista = false;
    var ver = function (k) { i = k; citas.forEach(function (q, j) { q.classList.toggle("activa", j === k); }); puntos.forEach(function (b, j) { b.setAttribute("aria-pressed", j === k ? "true" : "false"); }); };
    puntos.forEach(function (b, j) { b.addEventListener("click", function () { quieto = true; ver(j); }); });
    sec.addEventListener("mouseenter", function () { quieto = true; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { enVista = e[0].isIntersecting; }, { threshold: .4 }).observe(sec);
    if (!reducir) setInterval(function () { if (enVista && !quieto && !document.hidden) ver((i + 1) % citas.length); }, 6500);
  });

  /* ---------- 10. Las opciones: filtro ---------- */
  $$(".c-soluciones").forEach(function (sec) {
    var botones = $$("[data-filtro]", sec), items = $$(".cs-lista li", sec);
    botones.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filtro");
        botones.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        items.forEach(function (li) {
          var si = f === "todas" || (" " + li.getAttribute("data-tipo") + " ").indexOf(" " + f + " ") > -1;
          li.classList.toggle("oculta", !si); li.classList.remove("entra");
          if (si && !reducir) { void li.offsetWidth; li.classList.add("entra"); }
        });
      });
    });
  });

  /* ---------- 11. Escalera: los pasos se encienden al aparecer ---------- */
  $$(".ee-pasos").forEach(function (ol) {
    var lis = $$("li", ol);
    var encender = function () { ol.style.setProperty("--avance", "1"); lis.forEach(function (li, i) { setTimeout(function () { li.classList.add("visto"); }, reducir ? 0 : 250 + i * 380); }); };
    if (!("IntersectionObserver" in window) || reducir) { encender(); return; }
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); encender(); } }, { threshold: .4 });
    io.observe(ol);
  });

  /* ---------- 12. Imágenes que aparecen al entrar ---------- */
  if ("IntersectionObserver" in window && !reducir) {
    var rv = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visto"); rv.unobserve(en.target); } }); }, { rootMargin: "0px 0px -12% 0px" });
    $$(".vv-foto, .cs-foto, .ll-lista, .fv-in, .ud-cabeza").forEach(function (el) { el.classList.add("revela"); rv.observe(el); });
  }

  /* ---------- 13. Cursor propio y botones magnéticos (solo mouse) ---------- */
  if (raton && !reducir) {
    var cur = document.createElement("div"); cur.className = "cursor"; cur.setAttribute("aria-hidden", "true"); B.appendChild(cur);
    var cx = -100, cy = -100, tx = -100, ty = -100, moviendo = false;
    var mueve = function () {
      cx += (tx - cx) * .2; cy += (ty - cy) * .2;
      cur.style.setProperty("--cx", cx.toFixed(1) + "px"); cur.style.setProperty("--cy", cy.toFixed(1) + "px");
      if (Math.abs(tx - cx) > .3 || Math.abs(ty - cy) > .3) requestAnimationFrame(mueve); else moviendo = false;
    };
    document.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!moviendo) { moviendo = true; requestAnimationFrame(mueve); }
      var el = e.target.closest && e.target.closest("[data-cursor]");
      if (el) { cur.textContent = el.getAttribute("data-cursor"); cur.classList.add("ver"); } else cur.classList.remove("ver");
    });
    $$("[data-magnetico]").forEach(function (b) {
      b.style.transition = "transform .5s cubic-bezier(.2,.8,.2,1)";
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        b.style.transform = "translate(" + (dx * .18).toFixed(1) + "px," + (dy * .3).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* ---------- 14. Piezas de las páginas internas ---------- */
  $$(".wm-paneles").forEach(function (cont) {
    var paneles = $$(".wm-panel", cont);
    var abre = function (p) { paneles.forEach(function (q) { var on = q === p; q.classList.toggle("abierto", on); $(".wm-btn", q).setAttribute("aria-expanded", on ? "true" : "false"); }); };
    paneles.forEach(function (p) {
      $(".wm-btn", p).addEventListener("click", function () { abre(p); });
      p.addEventListener("mouseenter", function () { if (window.matchMedia("(hover: hover) and (min-width: 900px)").matches) abre(p); });
    });
  });
  var vid = $("#w-video"), vbtn = $("#w-video-btn");
  if (vid && vbtn) {
    var vsec = vid.closest(".w-video"), pausado = reducir, enVista = false;
    if (reducir) { vsec.classList.add("quieto"); vbtn.setAttribute("aria-pressed", "true"); }
    var actualiza = function () { if (enVista && !pausado) { var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); } else vid.pause(); };
    vbtn.addEventListener("click", function () { pausado = !pausado; vbtn.setAttribute("aria-pressed", pausado ? "true" : "false"); vsec.classList.toggle("quieto", pausado); if (!pausado) enVista = true; actualiza(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { enVista = e[0].isIntersecting; actualiza(); }, { threshold: .35 }).observe(vid);
  }

  pintar();
  window.addEventListener("load", pedir);
})();
