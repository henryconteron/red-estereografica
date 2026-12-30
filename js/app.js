/* Interfaz: lectura de datos, dibujo de las redes, resultados, guardado y exportación. */
(function () {
  "use strict";
  var G = window.Geometria, Da = window.Datos, E = window.Estadistica, S = window.Esfuerzos, Ej = window.Ejemplos, Dib = window.Dibujo;
  var N = window.Nucleo, esc = N.esc, descargar = N.descargar;

  function $(id) { return document.getElementById(id); }
  function num(id) { return N.numero($(id).value); }
  function p3(n) { n = Math.round(n); n = ((n % 360) + 360) % 360; return ("00" + n).slice(-3); }
  function p2(n) { n = Math.round(n); return ("0" + n).slice(-2); }
  function lin(l) { return p3(l.trend) + "/" + p2(l.plunge); }
  function pla(p) { return p3(p.dd) + "/" + p2(p.dip); }
  function f(v, d) { return isFinite(v) ? v.toFixed(d === undefined ? 1 : d) : "—"; }
  function avisoEstado(t) { var n = $("nota-estado"); n.textContent = t; n.classList.remove("oculta"); clearTimeout(avisoEstado.t); avisoEstado.t = setTimeout(function () { n.classList.add("oculta"); }, 4000); }
  function cifra(t, v, s, cls) { return "<div class='cifra " + (cls || "") + "'><span>" + esc(t) + "</span><b>" + v + "</b>" + (s ? "<small>" + s + "</small>" : "") + "</div>"; }
  function listaMensajes(errores, avisos) {
    var h = "";
    (errores || []).forEach(function (e) { h += "<li class='err'>Fila " + e.linea + ": " + esc(e.texto) + " (se omite)</li>"; });
    (avisos || []).forEach(function (e) { h += "<li class='av'>Fila " + e.linea + ": " + esc(e.texto) + "</li>"; });
    return h ? "<ul class='lista-errores'>" + h + "</ul>" : "";
  }

  // ------------------------------------------------------------------ pestañas
  var pestana = "red";
  function abrirPanel(id, sinPaso) {
    document.querySelectorAll(".pestanas button").forEach(function (o) { var si = o.dataset.panel === id; o.classList.toggle("activa", si); o.setAttribute("aria-selected", si); });
    document.querySelectorAll(".panel").forEach(function (p) { p.classList.toggle("activo", p.id === id); });
    pestana = id; Marco.detalle(id, sinPaso);
    // La misma red acompaña a las dos secciones que hablan de ella.
    if (id === "red") document.querySelector("#red .col-res").appendChild($("r-tarjeta")); if (id === "patron") $("r-sitio2").appendChild($("r-tarjeta"));
    if (id === "fallas") $("f-sitio1").appendChild($("f-tarjeta")); if (id === "esfuerzos") $("f-salida").insertBefore($("f-tarjeta"), $("f-salida").children[1] || null);
    if (id === "metodologia" && !$("metodologia").querySelector("h2")) window.Metodologia.pintar($("metodologia"));
  }
  document.querySelectorAll(".pestanas button").forEach(function (b) { b.addEventListener("click", function () { abrirPanel(b.dataset.panel); }); });
  function deFallas() { return pestana === "fallas" || pestana === "esfuerzos"; }

  // ------------------------------------------------------------------ estado guardado
  var CLAVE = "red-estereografica-v1";
  var CAMPOS = ["r-planos", "r-lineas", "r-fplano", "r-flinea", "r-proy", "r-como", "r-cont-de", "r-metodo", "r-unidad", "r-k", "r-desde", "r-paso", "r-ret", "r-media", "r-ajuste",
    "f-texto", "f-fplano", "f-festria", "f-metodo", "f-B", "f-umbral", "f-ret", "f-nubes", "f-vista"];
  var ej = { r: "", f: "" }; // qué ejemplo está puesto, para no confundirlo con medidas
  function leerEstado() { var e = { v: 2, ejR: ej.r, ejF: ej.f }; CAMPOS.forEach(function (id) { var el = $(id); e[id] = el.type === "checkbox" ? el.checked : el.value; }); return e; }
  // Una opción que ya no existe, o un valor de otro tipo, deja el campo como estaba.
  function ponerEstado(e) {
    ej.r = e.ejR === "pliegue" || e.ejR === "lineas" ? e.ejR : ""; ej.f = e.ejF === "sint" || typeof e.ejF === "string" && Object.hasOwn(Ej.ANGELIER, e.ejF) ? e.ejF : "";
    CAMPOS.forEach(function (id) {
      var v = e[id], el = $(id); if (el.type === "checkbox") { if (typeof v === "boolean") el.checked = v; return; }
      if (typeof v === "number") v = String(v); if (typeof v !== "string") return;
      if (el.tagName !== "SELECT" || Array.from(el.options).some(function (o) { return o.value === v; })) el.value = v;
    });
  }
  function guardar() { Marco.guardarEn(CLAVE, JSON.stringify(leerEstado())); }
  // La versión anterior abría con dos ejemplos y los guardaba: si siguen intactos, no son datos de la persona.
  function quitarInicial(e) {
    if (e.v === 2) return e; if (e["r-planos"] === Ej.pliegue() && !(e["r-lineas"] || "").trim()) e["r-planos"] = "";
    Object.keys(Ej.ANGELIER).forEach(function (k) { if (e["f-texto"] === Ej.ANGELIER[k].texto) { if (k === "AVB") e["f-texto"] = ""; else e.ejF = k; } }); return e;
  }

  // ------------------------------------------------------------------ PLANOS Y LÍNEAS
  var redR = null, datosR = null;
  function leerRed() {
    var pl = Da.leerPlanos($("r-planos").value, $("r-fplano").value);
    var li = Da.leerLineas($("r-lineas").value, $("r-flinea").value);
    $("r-err-planos").innerHTML = listaMensajes(pl.errores) + (pl.items.length ? "<p class='nota pie'>" + pl.items.length + " planos.</p>" : "");
    $("r-err-lineas").innerHTML = listaMensajes(li.errores) + (li.items.length ? "<p class='nota pie'>" + li.items.length + " líneas.</p>" : "");
    return { planos: pl.items, lineas: li.items };
  }
  function dibujarRed() {
    var d = leerRed(), tipo = $("r-proy").value, como = $("r-como").value;
    datosR = d;
    var red = new Dib.Red($("r-red"), { proyeccion: tipo, reticula: $("r-ret").checked, pie: (tipo === "area" ? "Igual área (Schmidt)" : "Igual ángulo (Wulff)") + ", hemisferio inferior" });
    redR = red;
    var polos = d.planos.map(function (p) { return G.poloPlano(p.dd, p.dip); });
    var vl = d.lineas.map(function (l) { return G.lineaAVector(l.trend, l.plunge); });
    // contornos
    var contDe = $("r-cont-de").value, datosCont = contDe === "polos" ? polos : (contDe === "lineas" ? vl : []);
    $("r-barra").classList.add("oculto");
    var est = "";
    if (datosCont.length >= 3) {
      var opc = { proyeccion: tipo, metodo: $("r-metodo").value, unidad: $("r-unidad").value, k: num("r-k") || 3, n: 91 };
      var rej = E.rejillaDensidad(datosCont, opc), desde = num("r-desde"), paso = num("r-paso");
      if (!(paso > 0)) paso = 2; if (!(desde >= 0)) desde = paso;
      var niv = E.niveles(rej.max, desde, paso);
      var curvas = niv.map(function (n) { return { nivel: n, lineas: E.curvas(rej, n) }; });
      red.densidad(curvas, true);
      var u = opc.unidad === "mud" ? "MUD" : "σ";
      if (niv.length) {
        var grad = "linear-gradient(90deg," + niv.map(function (_, k) { return Dib.rampa((k + 1) / niv.length); }).join(",") + ")";
        $("r-barra").innerHTML = "<span>" + f(niv[0], 1) + " " + u + "</span><span class='grad' style='background:" + grad + "'></span><span>" + f(niv[niv.length - 1], 1) + " " + u + "</span><span>· máx. " + f(rej.max, 1) + " " + u + "</span>";
        $("r-barra").classList.remove("oculto");
      }
      est += "<p class='nota pie'>Contornos de " + (contDe === "polos" ? "polos" : "líneas") + ": " + $("r-metodo").selectedOptions[0].textContent.toLowerCase() + ", k = " + f(opc.k, 1) +
        (opc.metodo === "exponencial" ? " (radio de conteo equivalente ≈ " + f(rej.nucleo.radio, 1) + "°)" : " (casquete de " + f(rej.nucleo.radio, 1) + "°, " + f(100 * rej.nucleo.area, 2) + " % del hemisferio)") +
        ". Con datos uniformes la densidad esperada es " + (opc.unidad === "mud" ? "1 MUD" : f(opc.k, 1) + " σ") + "; máximo " + f(rej.max, 2) + " " + u + ".</p>";
    }
    if (como !== "polos") d.planos.forEach(function (p) { red.plano(p.dd, p.dip, "", pla(p) + (p.etiqueta ? " " + p.etiqueta : "")); });
    if (como !== "circulos") d.planos.forEach(function (p, i) { red.punto(polos[i], "", "circulo", 3, "Polo de " + pla(p)); });
    d.lineas.forEach(function (l, i) { red.punto(vl[i], "linea", "triangulo", 3.6, "Línea " + lin(l) + (l.etiqueta ? " " + l.etiqueta : "")); });
    // estadística
    function bloque(nombre, vs, esPolo) {
      if (vs.length < 2) return "";
      var fb = E.fabrica(vs), fi = E.fisher(vs, true), h = "<h3>" + nombre + " (n = " + vs.length + ")</h3><div class='tabla'><table><thead><tr><th>Eje</th><th class='num'>Autovalor</th><th>Orientación</th>" + (esPolo ? "<th>Plano normal al eje</th>" : "") + "</tr></thead><tbody>";
      fb.ejes.forEach(function (e, k) {
        h += "<tr><td>e" + (k + 1) + "</td><td class='num'>" + f(fb.S[k], 3) + "</td><td>" + lin(G.vectorALinea(e)) + "</td>" + (esPolo ? "<td>" + pla(G.planoDesdeNormal(e)) + "</td>" : "") + "</tr>";
      });
      h += "</tbody></table></div><div class='cifras'>";
      if (fi) h += cifra(esPolo ? "Polo medio (Fisher)" : "Línea media (Fisher)", lin(G.vectorALinea(fi.media)), (esPolo ? "plano " + pla(G.planoDesdePolo(fi.media)) + " · " : "") + "α95 = " + (fi.valido ? f(fi.a95, 1) + "°" : "sin definir") + ", κ ≈ " + (isFinite(fi.k) ? f(fi.k, 1) : "∞"));
      h += cifra("Forma (Woodcock)", "K = " + (isFinite(fb.K) ? f(fb.K, 2) : "∞"), "C = " + (isFinite(fb.C) ? f(fb.C, 2) : "∞") + (isFinite(fb.K) ? (fb.K > 1 ? " · agrupamiento" : " · guirnalda") : ""));
      h += cifra("Índices de Vollmer", "P " + f(fb.P, 2) + " · G " + f(fb.Gi, 2) + " · R " + f(fb.R, 2), "B = " + f(fb.B, 2));
      if (esPolo) h += cifra("Eje π (mejor círculo)", lin(G.vectorALinea(fb.ejes[2])), "círculo " + pla(G.planoDesdeNormal(fb.ejes[2])), "destacada");
      h += "</div>";
      if (fi && $("r-media").checked) {
        red.punto(fi.media, "", "cuadrado", 4.2, "Media de Fisher " + lin(G.vectorALinea(fi.media)));
        if (fi.valido && fi.a95 < 60) red.cono(fi.media, fi.a95, "");
      }
      if (esPolo && $("r-ajuste").checked) {
        var pl = G.planoDesdeNormal(fb.ejes[2]);
        red.plano(pl.dd, pl.dip, "ajuste", "Círculo de mejor ajuste " + pla(pl));
        red.eje(fb.ejes[2], "π", "e", "Eje π " + lin(G.vectorALinea(fb.ejes[2])));
      }
      return h;
    }
    est = bloque("Polos de los planos", polos, true) + bloque("Líneas", vl, false) + est;
    $("r-est").innerHTML = est || "<p class='nota'>Con dos datos o más aparece aquí la estadística.</p>";
    var ley = [];
    if (d.planos.length && como !== "polos") ley.push("<span><i style='background:var(--c-plano);border-radius:0;height:2px'></i>planos</span>");
    if (d.planos.length && como !== "circulos") ley.push("<span><i style='background:var(--c-polo)'></i>polos</span>");
    if (d.lineas.length) ley.push("<span><i style='background:var(--c-linea)'></i>líneas</span>");
    if ($("r-media").checked && (d.planos.length > 1 || d.lineas.length > 1)) ley.push("<span><i style='background:var(--c-polo);border-radius:0'></i>media y cono α95</span>");
    if ($("r-ajuste").checked && d.planos.length > 1) ley.push("<span><i style='background:var(--acento);border-radius:0;height:2px'></i>mejor círculo y eje π</span>");
    $("r-leyenda").innerHTML = ley.join("");
    activarLectura(red, $("r-lectura")); Marco.refrescar();
  }
  function activarLectura(red, salida) {
    function leer(ev) {
      var pt = red.svg.createSVGPoint(), t = ev.touches ? ev.touches[0] : ev;
      pt.x = t.clientX; pt.y = t.clientY;
      var q = pt.matrixTransform(red.svg.getScreenCTM().inverse());
      var x = (q.x - red.centro) / red.radio, y = (red.centro - q.y) / red.radio;
      if (x * x + y * y > 1) { salida.textContent = ""; return; }
      var v = G.desproyectar(x, y, red.tipo), l = G.vectorALinea(v), p = G.planoDesdePolo(v);
      salida.textContent = "Línea " + lin(l) + " · como polo, plano " + pla(p);
    }
    red.svg.addEventListener("mousemove", leer);
    red.svg.addEventListener("touchstart", leer, { passive: true });
    red.svg.addEventListener("click", leer);
  }
  var tR = null;
  function programarRed() { clearTimeout(tR); tR = setTimeout(alDiaRed, 250); }
  function alDiaRed() { clearTimeout(tR); tR = null; dibujarRed(); guardar(); }
  ["r-planos", "r-lineas"].forEach(function (id) { $(id).addEventListener("input", function () { ej.r = ""; programarRed(); }); });
  ["r-fplano", "r-flinea", "r-proy", "r-como", "r-cont-de", "r-metodo", "r-unidad", "r-k", "r-desde", "r-paso", "r-ret", "r-media", "r-ajuste"].forEach(function (id) { $(id).addEventListener("change", programarRed); });
  $("r-unidad").addEventListener("change", function () {
    if (this.value === "mud") { $("r-desde").value = 1; $("r-paso").value = 1; } else { $("r-desde").value = 2; $("r-paso").value = 2; }
    programarRed();
  });
  $("r-ejemplo").addEventListener("change", function () {
    var v = this.value; this.value = ""; ej.r = v === "vacio" ? "" : v;
    if (v === "pliegue") { $("r-planos").value = Ej.pliegue(); $("r-fplano").value = "dd"; $("r-cont-de").value = "polos"; }
    else if (v === "lineas") { $("r-lineas").value = Ej.lineaciones(); $("r-flinea").value = "tp"; $("r-planos").value = ""; $("r-cont-de").value = "lineas"; }
    else if (v === "vacio") { $("r-planos").value = ""; $("r-lineas").value = ""; }
    programarRed();
  });
  function abrirArchivo(input, destino, alListo) {
    input.addEventListener("change", function () {
      var a = input.files[0]; if (!a) return;
      var lector = new FileReader();
      lector.onload = function () { destino.value = lector.result; input.value = ""; alListo(); };
      lector.readAsText(a);
    });
  }
  abrirArchivo($("r-archivo"), $("r-planos"), function () { ej.r = ""; programarRed(); });

  // ------------------------------------------------------------------ FALLAS
  var ultimo = null, redF = null;
  function notaFormato() {
    $("f-nota-formato").innerHTML = $("f-festria").value === "rake"
      ? "Una fila por falla: plano y <b>rake</b> en grados (convención de Aki y Richards, 1980: ángulo en el plano desde el rumbo con la regla de la mano derecha; positivo si el techo sube, 0° sinestral, 180° dextral). Ejemplo: <code>120 60 -90</code> es normal pura."
      : "Una fila por falla: plano, <b>dirección e inmersión de la estría</b> y <b>sentido</b>: <code>N</code> normal, <code>I</code> inversa, <code>D</code> dextral, <code>S</code> sinestral, <code>+</code> el techo se mueve hacia la dirección escrita, <code>?</code> o nada si no se conoce (la falla se dibuja pero no entra en la inversión). Ejemplo: <code>120 60 135 58 N</code>. La estría se proyecta sobre el plano; si está a más de 10° de él se avisa.";
  }
  function leerFallas() {
    var r = Da.leerFallas($("f-texto").value, $("f-fplano").value, $("f-festria").value, 10);
    var sin = r.items.filter(function (x) { return !x.s; }).length;
    $("f-err").innerHTML = listaMensajes(r.errores, r.avisos) + (r.items.length ? "<p class='nota pie'>" + r.items.length + " fallas" + (sin ? ", " + sin + " sin sentido de movimiento" : "") + ".</p>" : "");
    return r;
  }
  // «porCalcular»: las fallas o las opciones cambiaron y la solución en pantalla todavía es la anterior.
  var error = "", tC = null, porCalcular = false, vez = 0;
  function programarCalculo() { clearTimeout(tC); tC = setTimeout(calcular, 700); }
  function calcular() {
    clearTimeout(tC); clearTimeout(tF); tC = tF = null; var esta = ++vez; porCalcular = false; var r = leerFallas(), B = +$("f-B").value; error = "";
    $("f-vacio1").classList.toggle("oculto", r.items.length > 0);
    if (!r.items.length) { ultimo = null; $("f-calcular").disabled = false; $("f-estado").textContent = ""; $("f-salida").classList.add("oculto"); $("f-tarjeta-tabla").classList.add("oculto"); $("f-tarjeta").classList.add("oculto"); $("f-vacio").classList.remove("oculto"); $("f-vacio").querySelector("p").textContent = "Pon tus fallas en Las fallas y aquí salen los esfuerzos."; return Marco.refrescar(); }
    $("f-estado").textContent = "Calculando…"; $("f-calcular").disabled = true; porCalcular = true; Marco.refrescar();
    setTimeout(function () {
      if (esta !== vez) return; porCalcular = false;
      var t0 = performance.now(), res = S.invertir(r.items, { B: B, Bdirecta: Math.min(B, 300), semilla: 2026 });
      $("f-calcular").disabled = false;
      $("f-estado").textContent = res.error ? "" : "Listo en " + f((performance.now() - t0) / 1000, 1) + " s.";
      $("f-tarjeta").classList.toggle("oculto", !!res.error); $("f-tarjeta-tabla").classList.toggle("oculto", !!res.error); error = res.error || "";
      if (res.error) { $("f-salida").classList.add("oculto"); $("f-vacio").classList.remove("oculto"); $("f-vacio").querySelector("p").textContent = res.error; ultimo = null; Marco.refrescar(); return; }
      ultimo = { datos: r.items, res: res };
      $("f-vacio").classList.add("oculto"); $("f-salida").classList.remove("oculto");
      mostrarFallas(); Marco.refrescar();
    }, 30);
  }
  function solucion() { if (!ultimo) return null; var m = $("f-metodo").value; return ultimo.res[m] || ultimo.res.directa; }
  function mostrarFallas() {
    if (!ultimo) return;
    var sol = solucion(), res = ultimo.res, otro = $("f-metodo").value === "michael" ? res.directa : res.michael, umbral = num("f-umbral") || 30;
    var bs = sol.remuestreo, nombres = ["σ1", "σ2", "σ3"];
    var h = "<div class='cifras'>";
    sol.lineas.forEach(function (l, k) { h += cifra(nombres[k], lin(l), bs ? "cono del 95 %: " + f(bs.conos[k], 0) + "°" : "", k === 0 ? "destacada" : ""); });
    h += cifra("Φ = (σ2−σ3)/(σ1−σ3)", f(sol.phi, 2), bs ? "95 %: " + f(bs.phi025, 2) + "–" + f(bs.phi975, 2) : "");
    h += cifra("Régimen", "R′ = " + f(sol.regimen.Rprima, 2), esc(sol.regimen.nombre));
    h += cifra("SHmax", sol.shmax.indefinido ? "sin definir" : p3(sol.shmax.azimut) + "°", sol.shmax.indefinido ? "los dos esfuerzos horizontales son casi iguales" : "Lund y Townend (2007)");
    h += cifra("Desajuste medio", f(sol.desajusteMedio, 1) + "°", "mediana " + f(sol.desajusteMediana, 1) + "° · " + sol.fallas.filter(function (x) { return x.desajuste > umbral; }).length + " de " + res.n + " > " + umbral + "°", sol.desajusteMedio > 20 ? "aviso" : "");
    h += "</div>";
    var avisos = [];
    if (res.n < 10) avisos.push("Hay solo " + res.n + " fallas con sentido conocido: el resultado está poco restringido (Delvaux y Sperner, 2003, piden al menos 10 para una calidad C).");
    if (sol.desajusteMedio > 20) avisos.push("El desajuste medio supera 20°: puede haber más de una fase de deformación mezclada, sentidos de movimiento equivocados o fallas que no cumplen la hipótesis de Wallace y Bott. Revisa la tabla de fallas.");
    if (sol.regimen.inmersionEjeVertical < 60) avisos.push("Ningún eje principal está cerca de la vertical (el más vertical buza " + f(sol.regimen.inmersionEjeVertical, 0) + "°): el índice R′ y SHmax se interpretan con cuidado.");
    if (bs && bs.conos[1] > 35 && bs.conos[2] > 35) avisos.push("Los conos de σ2 y σ3 son grandes: con estos datos σ2 y σ3 se intercambian fácilmente (Φ cerca de 0) y solo σ1 está bien definido.");
    if (bs && bs.conos[0] > 35 && bs.conos[1] > 35) avisos.push("Los conos de σ1 y σ2 son grandes: σ1 y σ2 se intercambian fácilmente (Φ cerca de 1) y solo σ3 está bien definido.");
    if (otro) {
      var dif = [0, 1, 2].map(function (k) { return G.anguloEjes(sol.ejes[k], otro.ejes[k]); });
      h += "<p class='nota'>La otra solución (" + ($("f-metodo").value === "michael" ? "búsqueda directa" : "lineal de Michael") + ") da σ1 " + lin(otro.lineas[0]) + ", σ2 " + lin(otro.lineas[1]) + ", σ3 " + lin(otro.lineas[2]) + ", Φ = " + f(otro.phi, 2) + ", desajuste medio " + f(otro.desajusteMedio, 1) + "°. Diferencia de ejes: " + dif.map(function (x) { return f(x, 0) + "°"; }).join(", ") + ".</p>";
    }
    var k = res.cinematica;
    h += "<p class='nota'>Ejes cinemáticos medios (Bingham enlazado): P " + lin(G.vectorALinea(k.P)) + ", T " + lin(G.vectorALinea(k.T)) + ", B " + lin(G.vectorALinea(k.B)) + ". Plano de falla equivalente: " + pla(k.planos[0]) + " o " + pla(k.planos[1]) + ".</p>";
    // Una falla sola da 0.5. Muy por debajo, los ejes P de unas son los T de otras y la media no dice nada (0.1 es un criterio propio).
    if (Math.max(k.valores[0], -k.valores[2]) < 0.1) avisos.push("Los ejes P y T medios casi se anulan: hay fallas con sentidos opuestos. Sepáralas en grupos antes de usarlos.");
    h += avisos.map(function (a) { return "<p class='aviso'>" + esc(a) + "</p>"; }).join("");
    $("f-resumen").innerHTML = h;
    dibujarFallas();
    // Mohr e histograma
    var pts = sol.fallas.map(function (x, i) { return { sn: x.sn, tau: x.tau, mal: x.desajuste > umbral, titulo: "Fila " + ultimo.datos.filter(function (d) { return d.s; })[i].linea + ": desajuste " + f(x.desajuste, 0) + "°" }; });
    Dib.mohr($("f-mohr"), sol.phi, pts);
    Dib.histograma($("f-hist"), sol.fallas.map(function (x) { return x.desajuste; }), 10, 180);
    // tabla
    var usadas = ultimo.datos.filter(function (d) { return d.s; });
    var t = "<table><thead><tr><th>Fila</th><th>Plano</th><th>Estría</th><th>Sentido</th><th class='num'>Rake</th><th class='num'>Desajuste</th><th class='num'>σn</th><th class='num'>τ</th><th class='num'>τ/σn</th></tr></thead><tbody>";
    usadas.forEach(function (d, i) {
      var x = sol.fallas[i], mal = x.desajuste > umbral;
      t += "<tr" + (mal ? " class='aviso-txt'" : "") + "><td>" + d.linea + "</td><td>" + pla(d) + "</td><td>" + lin(G.vectorALinea(d.s)) + "</td><td>" + esc(d.sentido.split("").map(function (c) { return Da.NOMBRE_SENTIDO[c] || c; }).join("-")) + "</td><td class='num'>" + f(d.rake, 0) + "°</td><td class='num'>" + f(x.desajuste, 1) + "°</td><td class='num'>" + f(Math.abs(x.sn) < 5e-3 ? 0 : x.sn, 2) + "</td><td class='num'>" + f(x.tau, 2) + "</td><td class='num'>" + (x.sn > 1e-3 ? f(x.tau / x.sn, 2) : "—") + "</td></tr>";
    });
    t += "</tbody></table>";
    $("f-tabla").innerHTML = t + "<p class='nota pie'>σn y τ con el tensor reducido (σ1 = 1, σ3 = 0); τ/σn es la tendencia al deslizamiento relativa (Morris et al., 1996) con presión de poros nula. Las fallas sin sentido no aparecen.</p>";
  }
  function dibujarFallas() {
    if (!ultimo) return;
    var sol = solucion(), res = ultimo.res, tipo = "area", vista = $("f-vista").value, umbral = num("f-umbral") || 30;
    var red = new Dib.Red($("f-red"), { proyeccion: tipo, reticula: $("f-ret").checked, pie: "Igual área (Schmidt), hemisferio inferior · " + res.n + " fallas" });
    redF = red;
    var usadas = ultimo.datos.filter(function (d) { return d.s; }), ley = [];
    if (vista === "diedros") {
      var rej = S.rejillaDiedros(usadas, { proyeccion: tipo, n: 91 });
      var niv = [10, 20, 30, 40, 50, 60, 70, 80, 90].filter(function (n) { return n <= rej.max; });
      red.densidad(niv.map(function (n) { return { nivel: n, lineas: E.curvas(rej, n) }; }), true);
      red.eje(rej.centroP, "P", "P", "Centro del área de máximo acortamiento (" + f(rej.max, 0) + " %): " + lin(G.vectorALinea(rej.centroP)));
      red.eje(rej.centroT, "T", "T", "Centro del área de mínimo (" + f(rej.min, 0) + " %): " + lin(G.vectorALinea(rej.centroT)));
      ley.push("<span>Porcentaje de fallas para las que cada dirección cae en el diedro de acortamiento; curvas cada 10 %. Máximo " + f(rej.max, 0) + " % (P " + lin(G.vectorALinea(rej.centroP)) + "), mínimo " + f(rej.min, 0) + " % (T " + lin(G.vectorALinea(rej.centroT)) + ").</span>");
    } else if (vista === "pt") {
      var vp = [], vt = [];
      usadas.forEach(function (d) { var e = S.ejesPT(d); vp.push(e.P); vt.push(e.T); red.punto(e.P, "P", "circulo", 3, "P de la fila " + d.linea); red.punto(e.T, "T", "circulo", 3, "T de la fila " + d.linea); });
      var k = res.cinematica;
      red.plano(k.planos[0].dd, k.planos[0].dip, "medio", "Plano equivalente " + pla(k.planos[0]));
      red.plano(k.planos[1].dd, k.planos[1].dip, "medio", "Plano equivalente " + pla(k.planos[1]));
      red.eje(k.P, "P", "P", "P medio " + lin(G.vectorALinea(k.P))); red.eje(k.T, "T", "T", "T medio " + lin(G.vectorALinea(k.T))); red.eje(k.B, "B", "B", "B medio " + lin(G.vectorALinea(k.B)));
      ley.push("<span><i style='background:var(--c-p)'></i>P (acortamiento)</span><span><i style='background:var(--c-t)'></i>T (alargamiento)</span><span><i style='background:var(--acento);border-radius:0;height:2px'></i>planos nodales medios (Bingham enlazado)</span>");
    } else {
      ultimo.datos.forEach(function (d) {
        var mal = false;
        if (d.s) { var i = usadas.indexOf(d); mal = sol.fallas[i].desajuste > umbral; }
        red.plano(d.dd, d.dip, "falla" + (mal ? " mal" : ""), "Fila " + d.linea + ": " + pla(d));
        if (d.s) red.estria(d.s, mal ? "mal" : "", "Fila " + d.linea + ": estría " + lin(G.vectorALinea(d.s)) + (mal ? ", desajuste alto" : ""));
        else if (d.estria) red.estria(d.estria, "sin-sentido", "Fila " + d.linea + ": estría sin sentido");
      });
      if ($("f-nubes").checked && sol.remuestreo) sol.remuestreo.muestras.forEach(function (m) { for (var q = 0; q < 3; q++) red.punto(m.ejes[q], "boot" + (q + 1), "circulo", 1.6); });
      ["s1", "s2", "s3"].forEach(function (c, q) { red.eje(sol.ejes[q], ["σ1", "σ2", "σ3"][q], c, ["σ1", "σ2", "σ3"][q] + " " + lin(sol.lineas[q])); });
      if (!sol.shmax.indefinido) {
        var a = sol.shmax.azimut * G.RAD, R = red.radio, C = red.centro;
        [0, Math.PI].forEach(function (b) {
          Dib.el("line", { x1: C + (R + 3) * Math.sin(a + b), y1: C - (R + 3) * Math.cos(a + b), x2: C + (R + 18) * Math.sin(a + b), y2: C - (R + 18) * Math.cos(a + b), class: "shmax" }, red.capaEtiquetas);
        });
      }
      ley.push("<span>Flecha: movimiento horizontal del techo</span><span><i style='background:var(--error)'></i>desajuste &gt; " + umbral + "°</span><span><i style='background:var(--acento);border-radius:0;height:4px'></i>SHmax</span>" + (sol.remuestreo && $("f-nubes").checked ? "<span>Nubes: ejes de " + sol.remuestreo.B + " remuestreos</span>" : ""));
    }
    $("f-leyenda").innerHTML = ley.join("");
    activarLectura(red, $("f-lectura"));
  }
  $("f-calcular").addEventListener("click", function () { calcular(); guardar(); });
  $("f-metodo").addEventListener("change", function () { mostrarFallas(); guardar(); Marco.refrescar(); });
  ["f-vista", "f-ret", "f-nubes"].forEach(function (id) { $(id).addEventListener("change", function () { dibujarFallas(); guardar(); }); });
  $("f-umbral").addEventListener("change", function () { mostrarFallas(); guardar(); });
  $("f-festria").addEventListener("change", function () { notaFormato(); guardar(); calcular(); });
  $("f-fplano").addEventListener("change", function () { guardar(); calcular(); });
  var tF = null;
  $("f-texto").addEventListener("input", function () { ej.f = ""; porCalcular = true; clearTimeout(tC); clearTimeout(tF); tF = setTimeout(function () { tF = null; leerFallas(); guardar(); programarCalculo(); }, 300); });
  $("f-B").addEventListener("change", function () { guardar(); calcular(); });
  $("f-ejemplo").addEventListener("change", function () {
    var v = this.value; this.value = "";
    if (!v) return;
    ponerFallas(v);
  });
  function ponerFallas(v) {
    ej.f = v; $("f-fplano").value = "dd"; $("f-festria").value = "tp"; notaFormato();
    $("f-texto").value = v === "sint" ? Ej.fallasSinteticas() : Ej.ANGELIER[v].texto;
    calcular(); guardar();
  }
  abrirArchivo($("f-archivo"), $("f-texto"), function () { ej.f = ""; calcular(); guardar(); });

  // ------------------------------------------------------------------ exportación
  // Antes de guardar un archivo o un enlace: lo que quedó por redibujar se redibuja, y con las fallas a medio calcular se espera.
  function alDia() {
    if (tR) alDiaRed();
    if (deFallas() && porCalcular) { if (tC || tF) calcular(); avisoEstado("Los esfuerzos se están calculando. Prueba otra vez en un momento."); return false; }
    return true;
  }
  function svgActivo() { var c = deFallas() ? $("f-red") : $("r-red"); return c.querySelector("svg"); }
  $("x-svg").addEventListener("click", function () { if (!alDia()) return; var s = svgActivo(); if (!s) return avisoEstado("No hay red que exportar aquí."); descargar("red-" + pestana + ".svg", Dib.svgTexto(s), "image/svg+xml"); });
  $("x-png").addEventListener("click", function () { if (!alDia()) return; var s = svgActivo(); if (!s) return avisoEstado("No hay red que exportar aquí."); Dib.aPNG(s, 3, function (b) { descargar("red-" + pestana + ".png", b); }); });
  // Las etiquetas son texto incluso cuando comienzan por un signo de fórmula.
  function etiquetaCSV(t) {
    return /^[\s\x00-\x1f]*[=+@＝＋＠－-]/.test(t) ? "'" + t : t;
  }
  $("x-csv").addEventListener("click", function () {
    if (!alDia()) return; var filas = [];
    if (deFallas()) {
      if (!ultimo) return avisoEstado("Primero calcula la inversión.");
      var sol = solucion(), usadas = ultimo.datos.filter(function (d) { return d.s; });
      filas.push(["metodo", $("f-metodo").value], ["n", ultimo.res.n]);
      ["sigma1", "sigma2", "sigma3"].forEach(function (n, k) { filas.push([n + "_direccion", f(sol.lineas[k].trend, 1)], [n + "_inmersion", f(sol.lineas[k].plunge, 1)]); if (sol.remuestreo) filas.push([n + "_cono95", f(sol.remuestreo.conos[k], 1)]); });
      filas.push(["phi", f(sol.phi, 3)], ["R_prima", f(sol.regimen.Rprima, 3)], ["SHmax", sol.shmax.indefinido ? "" : f(sol.shmax.azimut, 1)], ["desajuste_medio", f(sol.desajusteMedio, 2)], []);
      filas.push(["fila", "dir_buz", "buz", "estria_dir", "estria_inm", "sentido", "rake", "desajuste", "sigma_n", "tau"]);
      usadas.forEach(function (d, i) { var l = G.vectorALinea(d.s), x = sol.fallas[i]; filas.push([d.linea, f(d.dd, 1), f(d.dip, 1), f(l.trend, 1), f(l.plunge, 1), d.sentido, f(d.rake, 1), f(x.desajuste, 2), f(x.sn, 4), f(x.tau, 4)]); });
    } else {
      if (!datosR) return avisoEstado("No hay datos.");
      filas.push(["tipo", "dir_buz_o_dir", "buz_o_inm", "polo_dir", "polo_inm", "etiqueta"]);
      datosR.planos.forEach(function (p) { var l = G.vectorALinea(G.poloPlano(p.dd, p.dip)); filas.push(["plano", f(p.dd, 1), f(p.dip, 1), f(l.trend, 1), f(l.plunge, 1), etiquetaCSV(p.etiqueta)]); });
      datosR.lineas.forEach(function (l) { filas.push(["linea", f(l.trend, 1), f(l.plunge, 1), "", "", etiquetaCSV(l.etiqueta)]); });
    }
    descargar("resultados-" + pestana + ".csv", "\ufeff" + N.csv(filas), "text/csv;charset=utf-8");
  });
  $("x-enlace").addEventListener("click", function () {
    var e = leerEstado(), txt = JSON.stringify(e);
    var url = location.origin + location.pathname + "#d=" + encodeURIComponent(btoa(unescape(encodeURIComponent(txt))));
    if (url.length > 60000) return avisoEstado("Los datos son demasiado largos para un enlace; exporta el CSV.");
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { avisoEstado("Enlace copiado."); }, function () { prompt("Copia el enlace:", url); });
  });
  $("x-borrar").addEventListener("click", function () { clearTimeout(tR); tR = null; Marco.guardarEn(CLAVE, null);
    ["r-planos", "r-lineas", "f-texto"].forEach(function (id) { $(id).value = ""; }); ej.r = ej.f = ""; dibujarRed(); calcular(); Marco.borrar(); avisoEstado("Datos borrados.");
  });

  // ------------------------------------------------------------------ lo que usan las fichas y el informe
  window.Estereo = {
    abrirPanel: abrirPanel, alDia: function () { if (tR) alDiaRed(); }, valor: function (id) { return $(id).value; }, planos: function () { return datosR ? datosR.planos : []; }, lineas: function () { return datosR ? datosR.lineas : []; },
    fallas: function () { return Da.leerFallas($("f-texto").value, $("f-fplano").value, $("f-festria").value, 10); }, ultimo: function () { return porCalcular ? null : ultimo; }, solucion: function () { return porCalcular ? null : solucion(); }, error: function () { return error; }, calculando: function () { return porCalcular; }, umbral: function () { return num("f-umbral") || 30; },
    ejemplo: function (cual) { return cual ? ej[cual] : ej.r || ej.f; }, mensajes: function (id) { return Array.from($(id).querySelectorAll("li")).map(function (l) { return l.textContent; }); }, avisos: function () { return ultimo ? Array.from($("f-resumen").querySelectorAll(".aviso")).map(function (p) { return p.textContent; }) : []; },
    // Cambia un campo de la sección completa y vuelve a leer y calcular lo que dependa de él.
    poner: function (id, v) { $(id).value = v; if (id === "r-planos" || id === "r-lineas") ej.r = ""; if (id === "f-texto") ej.f = ""; notaFormato(); if (id.charAt(0) === "r") { dibujarRed(); guardar(); } else { guardar(); if (id === "f-metodo") { mostrarFallas(); Marco.refrescar(); } else calcular(); } },
    abrirEjemplo: function () { $("r-planos").value = Ej.pliegue(); $("r-lineas").value = ""; $("r-fplano").value = "dd"; $("r-cont-de").value = "polos"; ej.r = "pliegue"; dibujarRed(); ponerFallas("AVB"); }
  };

  // ------------------------------------------------------------------ inicio
  function objeto(e) { return e && typeof e === "object" && !Array.isArray(e) ? e : null; }
  var enlace = Marco.sesion({
    clave: CLAVE, ancla: "red", leer: function (t) { var o = objeto(JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(t)))))); return o && (typeof o["r-planos"] === "string" || typeof o["f-texto"] === "string") ? o : null; },
    propio: function (t) { var e = quitarInicial(JSON.parse(t)); return !e.ejR && !!((e["r-planos"] || "") + (e["r-lineas"] || "")).trim() || !e.ejF && !!(e["f-texto"] || "").trim(); }
  });
  if (enlace.malo) avisoEstado("El enlace no se pudo leer.");
  if (enlace.datos) { ponerEstado(enlace.datos); guardar(); }
  else { try { var g = objeto(JSON.parse(Marco.guardado(CLAVE) || "null")); if (g) ponerEstado(quitarInicial(g)); } catch (x) { /* nada */ } }
  notaFormato();
  dibujarRed();
  calcular();
})();
