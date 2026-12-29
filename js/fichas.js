/* Preguntas, dibujos e informe de la red estereográfica. Las piezas comunes (vistas, controles, informe) están en js/marco.js. */
/* global Marco, Estereo, Geometria, Estadistica, Esfuerzos, Datos, Metodologia */
(function () {
  "use strict";
  var B = Estereo, M = Marco, D = M.D, sig = M.sig, esc = M.esc, G = Geometria, E = Estadistica;
  var COLOR = { planos: "#a9c2ff", patron: "#ffd166", fallas: "#ffa98f", esfuerzos: "#8be0b4" };
  var AZUL = "#2b6fd6", ROJO = "#e0452f", VERDE = "#1f8f5f", ORO = "#c78a00", cuentaRec = 0, que = "planos", nuevo = {}, fa = {}, ver = "planos";
  function p3(n) { return ("00" + (((Math.round(n) % 360) + 360) % 360)).slice(-3); }
  function lin(l) { return p3(l.trend) + "/" + ("0" + Math.round(l.plunge)).slice(-2); }
  function pla(p) { return p3(p.dd) + "/" + ("0" + Math.round(p.dip)).slice(-2); }
  function polos() { return B.planos().map(function (p) { return G.poloPlano(p.dd, p.dip); }); }
  function vlin() { return B.lineas().map(function (l) { return G.lineaAVector(l.trend, l.plunge); }); }
  function fallas() { return B.fallas().items; }
  function conSentido() { return fallas().filter(function (x) { return x.s; }); }
  function rumbo(a) { return ["norte", "noreste", "este", "sureste", "sur", "suroeste", "oeste", "noroeste"][Math.round(((a % 360) + 360) % 360 / 45) % 8]; }

  // ---------------------------------------------------------------- dibujos
  /* Red de igual área. c: {x, y, r}; q: { planos [[dd, dip, color, grueso]], puntos [[vector, color, forma]], estrias [[fallas, malas]], curvas, ejes [[v, texto, color]], cono [v, ángulo], shmax } */
  function red(c, u, q) {
    var id = "rec" + (++cuentaRec), h = D.circ(c.x, c.y, c.r, "#fff") + "<clipPath id='" + id + "'>" + D.circ(c.x, c.y, c.r, "#000") + "</clipPath><g clip-path='url(#" + id + ")'>", P = function (v) { var p = G.proyectar(v, "area"); return [c.x + c.r * p.x, c.y - c.r * p.y]; };
    (q.curvas || []).forEach(function (z, k) { var d = z.lineas.map(function (l) { return "M" + l.map(function (p) { return D.n(c.x + c.r * p[0]) + " " + D.n(c.y - c.r * p[1]); }).join("L") + "Z"; }).join(""); if (d) h += "<path d='" + d + "' fill-rule='evenodd' fill='" + mezcla((k + 1) / q.curvas.length) + "' stroke='#1c1a3a' stroke-opacity='.35' stroke-width='" + D.n(u * 0.07) + "'/>"; }); h += "</g>";
    h += D.trazo([[c.x - u * 0.3, c.y], [c.x + u * 0.3, c.y]], D.tinta, u * 0.1) + D.trazo([[c.x, c.y - u * 0.3], [c.x, c.y + u * 0.3]], D.tinta, u * 0.1);
    (q.planos || []).forEach(function (z) { h += D.trazo(G.circuloMayor(z[0], z[1], 48).map(P), z[2] || AZUL, u * (z[3] || 0.16), z[4] || ""); });
    if (q.cono) G.circuloMenor(q.cono[0], q.cono[1], 72).forEach(function (t) { h += D.trazo(t.map(P), ROJO, u * 0.17, "stroke-dasharray='" + D.n(u * 0.35) + " " + D.n(u * 0.35) + "'"); });
    (q.puntos || []).forEach(function (z) { var p = P(z[0]), t = u * (z[3] || 0.3); h += z[2] === "tri" ? D.forma([[p[0], p[1] - t * 1.25], [p[0] + t * 1.1, p[1] + t * 0.8], [p[0] - t * 1.1, p[1] + t * 0.8]], z[1], D.borde(u * 0.09)) : D.circ(p[0], p[1], t, z[1], z[2] === "fino" ? "opacity='.35'" : D.borde(u * 0.09)); });
    (q.estrias || []).forEach(function (z) { var s = z[0], v = s[2] < 0 ? G.neg(s) : s, p = P(v), a = Math.hypot(s[0], s[1]); h += D.circ(p[0], p[1], u * 0.17, z[1] || D.tinta); if (a > 0.02) { var x = s[1] / a, y = -s[0] / a, L = u * 1.15, e = [p[0] + L * x, p[1] + L * y]; h += D.trazo([p, e], z[1] || D.tinta, u * 0.14) + D.forma([[e[0] + x * u * 0.45, e[1] + y * u * 0.45], [e[0] - y * u * 0.26, e[1] + x * u * 0.26], [e[0] + y * u * 0.26, e[1] - x * u * 0.26]], z[1] || D.tinta); } });
    h += D.circ(c.x, c.y, c.r, "none", D.borde(u * 0.2));
    if (isFinite(q.shmax)) [0, Math.PI].forEach(function (b) { var a = q.shmax * G.RAD + b, x = Math.sin(a), y = -Math.cos(a), f = c.r + u * 1.25; h += D.trazo([[c.x + f * x, c.y + f * y], [c.x + (c.r + u * 0.45) * x, c.y + (c.r + u * 0.45) * y]], ROJO, u * 0.3); f = c.r + u * 0.12; h += D.forma([[c.x + f * x, c.y + f * y], [c.x + (f + u * 0.6) * x - y * u * 0.36, c.y + (f + u * 0.6) * y + x * u * 0.36], [c.x + (f + u * 0.6) * x + y * u * 0.36, c.y + (f + u * 0.6) * y - x * u * 0.36]], ROJO); });
    if (q.norte !== false) h += D.trazo([[c.x, c.y - c.r], [c.x, c.y - c.r - u * 0.35]], D.tinta, u * 0.2) + D.letra(c.x, c.y - c.r - u * 0.5, u * 0.95, "N", { halo: false });
    (q.ejes || []).forEach(function (z) { var p = P(z[0]); h += D.circ(p[0], p[1], u * 0.78, "#fff", "stroke='" + z[2] + "' stroke-width='" + D.n(u * 0.2) + "'") + D.letra(p[0], p[1] + u * 0.27, u * 0.78, z[1], { halo: false, c: z[2] }); });
    return h;
  }
  function mezcla(t) { var a = [255, 236, 190], b = [224, 69, 47]; return "rgb(" + a.map(function (x, i) { return Math.round(x + (b[i] - x) * Math.pow(t, 0.8)); }).join(",") + ")"; }
  // Recuadro con capas inclinadas, dobladas o cortadas por una falla. Va en un svg propio para que nada se salga.
  var ROCA = ["#f0d79a", "#c98f6a", "#e9b872", "#a9765b", "#f0d79a", "#c98f6a", "#e9b872"];
  function cuadro(x, y, w, h, dentro, u) { return "<svg x='" + D.n(x) + "' y='" + D.n(y) + "' width='" + D.n(w) + "' height='" + D.n(h) + "' viewBox='0 0 " + D.n(w) + " " + D.n(h) + "'>" + dentro + "</svg>" + D.rect(x, y, w, h, "none", D.borde(u * 0.2)); }
  function inclinadas(x, y, w, h, u, dip) {
    var t = Math.tan(Math.min(84, dip) * Math.PI / 180), g = h / 4.2 / Math.max(0.3, Math.cos(Math.min(75, dip) * Math.PI / 180)), s = D.rect(0, 0, w, h, "#e9b872"), n = Math.ceil((h + w * t) / g) + 1;
    for (var k = 0; k <= n; k++) { var a = -w * t + k * g; s += D.forma([[0, a], [w, a + w * t], [w, a + w * t + g], [0, a + g]], ROCA[k % 4], "stroke='#1c1a3a' stroke-width='" + D.n(u * 0.09) + "'"); } return cuadro(x, y, w, h, s, u);
  }
  function plegadas(x, y, w, h, u) { var s = D.rect(0, 0, w, h, "#e9b872"), g = h / 4; for (var k = -2; k < 6; k++) { var a = [], b = []; for (var i = 0; i <= 30; i++) { var X = w * i / 30, d = Math.cos(i / 30 * Math.PI * 3) * h * 0.26; a.push([X, k * g + d]); b.unshift([X, (k + 1) * g + d]); } s += D.forma(a.concat(b), ROCA[(k + 4) % 4], "stroke='#1c1a3a' stroke-width='" + D.n(u * 0.09) + "'"); } return cuadro(x, y, w, h, s, u); }
  // Bloque según el régimen: 1 extensión, 2 desgarre, 3 compresión. La falla buza a la izquierda: el techo es la izquierda.
  function regimen(x, y, w, h, u, cual) {
    var s = "", d = h * 0.13, F = [0.66, 0.34], k, yy, X = function (t) { return w * (F[0] + (F[1] - F[0]) * t / h); };
    if (cual === 2) {
      s = D.rect(0, 0, w, h, "#9fcf7f"); [[0, w / 2, -d], [w / 2, w, d]].forEach(function (z) { for (k = 0; k < 3; k++) s += D.rect(z[0], h * (0.12 + k * 0.3) + z[2] / 2, z[1] - z[0], h * 0.1, k === 1 ? "#d8cfc0" : "#7db35f"); }); s += D.trazo([[w / 2, 0], [w / 2, h]], ROJO, u * 0.28);
      s += flecha(w * 0.36, h * 0.72, w * 0.36, h * 0.28, u) + flecha(w * 0.64, h * 0.28, w * 0.64, h * 0.72, u); return cuadro(x, y, w, h, s, u);
    }
    s = D.rect(0, 0, w, h, "#d6effb"); var b = cual === 1 ? d : -d, bx = (F[1] - F[0]) * w * b / h, g = h * 0.19;
    for (k = 0; k < 6; k++) { yy = h * 0.26 + k * g; s += D.forma([[X(yy), yy], [w, yy], [w, yy + g + 1], [X(yy + g), yy + g + 1]], ROCA[k], "stroke='#1c1a3a' stroke-width='" + D.n(u * 0.08) + "'"); }
    for (k = -1; k < 6; k++) { yy = h * 0.26 + k * g; if (k >= 0) s += D.forma([[-w, yy + b], [X(yy) + bx, yy + b], [X(yy + g) + bx, yy + g + b + 1], [-w, yy + g + b + 1]], ROCA[k], "stroke='#1c1a3a' stroke-width='" + D.n(u * 0.08) + "'"); }
    s += D.trazo([[X(h * 0.26 + Math.min(0, b)) , h * 0.26 + Math.min(0, b)], [X(h), h]], ROJO, u * 0.28); var m = h * 0.7;
    s += cual === 1 ? flecha(w * 0.24, m, w * 0.06, m, u) + flecha(w * 0.76, m, w * 0.94, m, u) : flecha(w * 0.05, m, w * 0.24, m, u) + flecha(w * 0.95, m, w * 0.76, m, u); return cuadro(x, y, w, h, s, u);
  }
  function flecha(x0, y0, x1, y1, u) { var a = Math.hypot(x1 - x0, y1 - y0), x = (x1 - x0) / a, y = (y1 - y0) / a, t = u * 0.6, e = [x1 - x * t, y1 - y * t], l = [[x0, y0], e], p = [[x1, y1], [e[0] - y * t * 0.75, e[1] + x * t * 0.75], [e[0] + y * t * 0.75, e[1] - x * t * 0.75]]; return D.trazo(l, "#fff", u * 0.75) + D.forma(p, "#fff", "stroke='#fff' stroke-width='" + D.n(u * 0.4) + "'") + D.trazo(l, D.tinta, u * 0.36) + D.forma(p, D.tinta); }

  // Red a la izquierda y, si hay sitio, un bloque a la derecha.
  function lamina(o, q, lado, dice) {
    var u = o.letra, r = o.h / 2 - u * (o.sinTexto ? 1.1 : 1.75), ancho = o.w > o.h * 1.45 && !!lado, x = ancho ? Math.max(r + u * 1.6, o.w * 0.29) : o.w / 2, y = o.h / 2 + u * (o.sinTexto ? 0.35 : 0.4), h = D.rect(0, 0, o.w, o.h, "#e8edff");
    if (ancho) { var x0 = x + r + u * 2.1, w = Math.min(o.w - x0 - u * 1, o.h * 1.05), a = Math.min(o.h * 0.62, w * 0.8); h += lado(x0 + (o.w - x0 - u - w) / 2, (o.h - a) / 2 - (o.pieLado && !o.sinTexto ? u * 0.6 : 0), w, a, u); if (o.pieLado && !o.sinTexto) h += D.letra(x0 + (o.w - x0 - u) / 2, (o.h + a) / 2 + u * 0.75, u * 0.9, o.pieLado, { halo: "#e8edff" }); }
    return D.svg(o, h + red({ x: x, y: y, r: r }, u, q), dice || "Red estereográfica, hemisferio inferior");
  }
  function finos(l) { return l.length > 40 ? 0.08 : l.length > 15 ? 0.11 : 0.18; }
  function redPlanos(o) {
    var l = B.planos(), g = finos(l), dip = l.length ? l.reduce(function (s, p) { return s + p.dip; }, 0) / l.length : 0; if (l.length === 1) o.pieLado = "buza " + Math.round(dip) + "° al " + rumbo(l[0].dd);
    return lamina(o, { planos: l.map(function (p) { return [p.dd, p.dip, AZUL, g]; }), puntos: polos().map(function (v) { return [v, "#1c1a3a", "", l.length > 40 ? 0.18 : 0.26]; }).concat(vlin().map(function (v) { return [v, VERDE, "tri", 0.32]; })) }, l.length === 1 ? function (x, y, w, h, u) { return inclinadas(x, y, w, h, u, dip); } : null, "Red con " + l.length + " planos y " + B.lineas().length + " líneas");
  }

  // ---------------------------------------------------------------- patrón
  function serie() { var a = polos(), b = vlin(); if (ver === "planos" && a.length < 2 && b.length > 1) ver = "lineas"; if (ver === "lineas" && b.length < 2 && a.length > 1) ver = "planos"; return ver === "planos" ? a : b; }
  function analiza(vs, esPolo) {
    if (vs.length < 2) return null; var f = E.fabrica(vs), m = E.fisher(vs, true), t = f.R >= f.P && f.R >= f.Gi ? "dispersos" : f.P >= f.Gi ? "agrupados" : "guirnalda";
    return { f: f, m: m, tipo: t, media: G.vectorALinea(m.media), plano: esPolo ? G.planoDesdePolo(m.media) : null, eje: G.vectorALinea(f.ejes[2]), circulo: G.planoDesdeNormal(f.ejes[2]), polo: esPolo };
  }
  function nombreTipo(a) { return a.tipo === "agrupados" ? (a.polo ? "Se agrupan" : "Se agrupan") : a.tipo === "guirnalda" ? (a.polo ? "Forman un pliegue" : "Están en un plano") : "Van en todas direcciones"; }
  function contornos(vs) { if (vs.length < 5) return []; var r = E.rejillaDensidad(vs, { proyeccion: "area", metodo: B.valor("r-metodo"), unidad: "sigma", k: M.leer(B.valor("r-k")) || 3, n: 61 }); return E.niveles(r.max, 2, 2).map(function (n) { return { nivel: n, lineas: E.curvas(r, n) }; }); }
  function redPatron(o) {
    var vs = serie(), a = analiza(vs, ver === "planos"), q = { curvas: contornos(vs), puntos: vs.map(function (v) { return [v, ver === "planos" ? "#1c1a3a" : VERDE, ver === "planos" ? "" : "tri", vs.length > 40 ? 0.17 : 0.24]; }) }, lado = null;
    if (a) {
      if (a.tipo === "agrupados") { q.cono = a.m.valido && a.m.a95 < 60 ? [a.m.media, a.m.a95] : null; q.puntos.push([a.m.media, ROJO, "", 0.42]); if (a.plano) { q.planos = [[a.plano.dd, a.plano.dip, ROJO, 0.24]]; o.pieLado = "plano medio " + pla(a.plano); lado = function (x, y, w, h, u) { return inclinadas(x, y, w, h, u, a.plano.dip); }; } }
      else if (a.tipo === "guirnalda") { q.planos = [[a.circulo.dd, a.circulo.dip, ROJO, 0.24]]; q.ejes = [[a.f.ejes[2], a.polo ? "π" : "⊥", ROJO]]; if (a.polo) { o.pieLado = "eje " + lin(a.eje); lado = plegadas; } }
    }
    return lamina(o, q, lado);
  }

  // ---------------------------------------------------------------- fallas
  function clase(d) { var r = d.rake; if (!d.s || !isFinite(r)) return "?"; r = ((r + 180) % 360 + 360) % 360 - 180; return r > 45 && r < 135 ? "I" : r < -45 && r > -135 ? "N" : Math.abs(r) <= 45 ? "S" : "D"; }
  var CLASE = { N: ["normal", "normales"], I: ["inversa", "inversas"], D: ["dextral", "dextrales"], S: ["sinestral", "sinestrales"], "?": ["sin sentido", "sin sentido"] };
  function cuenta(l) { var c = { N: 0, I: 0, D: 0, S: 0, "?": 0 }; l.forEach(function (d) { c[clase(d)]++; }); return ["N", "I", "D", "S", "?"].filter(function (k) { return c[k]; }).sort(function (a, b) { return c[b] - c[a]; }).map(function (k) { return [k, c[k]]; }); }
  function malas() { var u = B.ultimo(), s = B.solucion(), o = {}; if (u && s) u.datos.filter(function (d) { return d.s; }).forEach(function (d, i) { if (s.fallas[i].desajuste > B.umbral()) o[d.linea] = s.fallas[i].desajuste; }); return o; }
  function redFallas(o, marcar) {
    var l = fallas(), m = marcar ? malas() : {}, g = finos(l), c = cuenta(l)[0], lado = null, k = c && { N: 1, I: 3, D: 2, S: 2 }[c[0]];
    if (k && l.length) { lado = function (x, y, w, h, u) { return regimen(x, y, w, h, u, k); }; o.pieLado = c[1] === l.length ? (l.length === 1 ? "falla " + CLASE[c[0]][0] : "todas " + CLASE[c[0]][1]) : "la mayoría, " + CLASE[c[0]][1]; }
    if (k === 2) { lado = null; o.pieLado = ""; }
    return lamina(o, { planos: l.map(function (d) { return [d.dd, d.dip, m[d.linea] ? ROJO : AZUL, g]; }), estrias: l.filter(function (d) { return d.s; }).map(function (d) { return [d.s, m[d.linea] ? ROJO : null]; }) }, lado, "Red con " + l.length + " fallas y la dirección en que se movió el techo");
  }
  function redEsfuerzos(o) {
    var s = B.solucion(); if (!s) return redFallas(o, false); var q = { planos: fallas().map(function (d) { return [d.dd, d.dip, "#b9c6ea", 0.08]; }), puntos: [], shmax: s.shmax.indefinido ? NaN : s.shmax.azimut }, C = [ROJO, ORO, AZUL];
    if (s.remuestreo) s.remuestreo.muestras.slice(0, 200).forEach(function (m) { for (var k = 0; k < 3; k++) q.puntos.push([m.ejes[k], C[k], "fino", 0.13]); });
    q.ejes = s.ejes.map(function (e, k) { return [e, ["σ1", "σ2", "σ3"][k], C[k]]; }); o.pieLado = corto(s.regimen); return lamina(o, q, function (x, y, w, h, u) { return regimen(x, y, w, h, u, s.regimen.ejeVertical); }, "Red con los tres ejes de esfuerzo");
  }
  function corto(r) { return r.nombre.split(" (")[0]; }
  function Mayus(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  // ---------------------------------------------------------------- agregar una medida sin escribir el formato
  function agrega(id, fila) { var t = B.valor(id).replace(/\s+$/, ""); B.poner(id, (t ? t + "\n" : "") + fila); }
  function ang(t, a, b, n) { var x = M.leer(t); return x >= a && x <= b ? x : "Escribe " + n + " entre " + a + " y " + b + "."; }
  function guardaN(o, k, a, b, n) { return function (t) { if (!t.trim()) { o[k] = ""; return; } var x = ang(t, a, b, n); if (typeof x === "string") return x; o[k] = x; }; }
  function lista(errs) { return errs.length ? errs.slice(0, 2).join(" ") + (errs.length > 2 ? " Y " + (errs.length - 2) + " más." : "") : ""; }

  var F = {
    planos: {
      nombre: "Los planos", da: "Capas, foliaciones, diaclasas y líneas", panel: "red", banda: "Planos y líneas, con su red.",
      pregunta: function () { return "¿Qué mediste con la brújula?"; },
      estado: function () { var a = B.planos().length, b = B.lineas().length, t = []; if (a) t.push(M.plural(a, "plano", "planos")); if (b) t.push(M.plural(b, "línea", "líneas")); return { hay: a + b > 0, texto: M.unir(t), falta: "Agregar" }; },
      datos: function () {
        var p = que === "planos", r = B.valor("r-fplano") === "rhr", id = p ? "r-planos" : "r-lineas";
        return M.chips("que", [["planos", "Planos"], ["lineas", "Líneas"]], que) + M.dos(M.campo("n1", p ? r ? "Rumbo, buzando a la derecha" : "Hacia dónde buza" : "Hacia dónde se hunde", nuevo.a, "°"), M.campo("n2", p ? "Cuánto buza" : "Cuánto se hunde", nuevo.b, "°")) + M.accion("agrega", p ? "Agregar plano" : "Agregar línea") +
          (p ? M.lista("fplano", "Así están escritos", [["dd", "Dirección de buzamiento y buzamiento, 120 45"], ["rhr", "Rumbo de mano derecha y buzamiento, 030 45"]], B.valor("r-fplano")) : M.lista("flinea", "Así están escritas", [["tp", "Dirección e inmersión, 120 30"], ["pt", "Inmersión y dirección, 30 120"]], B.valor("r-flinea"))) +
          M.et("O pega tu lista, una medida por fila.") + M.pega("texto", B.valor(id), p ? "120 45\n118 50\nN30E 45SE" : "120 30\n125 28", 4, p ? "Lista de planos" : "Lista de líneas") + "<div class='f-chips'>" + M.archivo("a-red") + "</div>";
      },
      escena: redPlanos, ejemplo: function () { return !!B.ejemplo("r"); },
      resultado: function () {
        var a = B.planos(), b = B.lineas(), e = B.mensajes("r-err-planos").concat(B.mensajes("r-err-lineas")); if (!a.length && !b.length) return { tit: "Tus medidas", vacio: e.length ? "No entiendo los datos" : "Sin medidas", nota: "Con una sola ya se dibuja.", aviso: lista(e) };
        if (a.length + b.length === 1) return a.length ? { tit: "El plano buza al " + rumbo(a[0].dd), valor: pla(a[0]), clase: "largo", nota: "Su polo está en " + lin(G.vectorALinea(polos()[0])) + ". El rumbo es " + p3(a[0].dd - 90) + "°.", aviso: lista(e) } : { tit: "La línea se hunde al " + rumbo(b[0].trend), valor: lin(b[0]), clase: "largo", aviso: lista(e) };
        return { tit: "En la red hay", valor: String(a.length || b.length), u: a.length ? a.length === 1 ? "plano" : "planos" : "líneas", nota: (a.length && b.length ? "Y " + M.plural(b.length, "línea", "líneas") + ". " : "") + (a.length ? "Cada curva es un plano y cada punto negro su polo." : ""), aviso: lista(e) };
      },
      acciones: {
        que: function (v) { que = v; nuevo = {}; }, n1: function (t) { return guardaN(nuevo, "a", 0, 360, "un ángulo")(t); }, n2: function (t) { return guardaN(nuevo, "b", 0, 90, "un ángulo")(t); },
        agrega: function () { if (!(nuevo.a >= 0 && nuevo.b >= 0) || nuevo.a === "" || nuevo.b === "") return "Pon los dos ángulos."; agrega(que === "planos" ? "r-planos" : "r-lineas", que === "lineas" && B.valor("r-flinea") === "pt" ? nuevo.b + " " + nuevo.a : nuevo.a + " " + nuevo.b); nuevo = {}; },
        fplano: function (v) { B.poner("r-fplano", v); }, flinea: function (v) { B.poner("r-flinea", v); }, texto: function (t) { var id = que === "planos" ? "r-planos" : "r-lineas"; if (t !== B.valor(id)) B.poner(id, t); }
      },
      arte: function (o) { return lamina(o, { planos: [[120, 35, AZUL], [135, 48, AZUL], [100, 60, AZUL], [150, 28, AZUL]], puntos: [[120, 35], [135, 48], [100, 60], [150, 28]].map(function (p) { return [G.poloPlano(p[0], p[1]), "#1c1a3a", "", 0.3]; }) }, function (x, y, w, h, u) { return inclinadas(x, y, w, h, u, 32); }); }
    },
    patron: {
      nombre: "El patrón", da: "Si se agrupan o forman un pliegue", panel: "patron", banda: "Contornos de densidad, media, eje π y estadística.",
      pregunta: function () { return "¿Siguen algún patrón?"; },
      estado: function () { var a = analiza(serie(), ver === "planos"); return { hay: !!a, texto: a ? nombreTipo(a) : "" }; },
      datos: function () {
        var vs = serie(), a = analiza(vs, ver === "planos"); return (polos().length > 1 && vlin().length > 1 ? M.chips("ver", [["planos", "Planos"], ["lineas", "Líneas"]], ver) : "") + M.et("El color marca dónde se juntan más " + (ver === "planos" ? "los polos de los planos." : "las líneas.")) +
          (a ? "<div class='f-lista'>" + [[a.polo ? "Plano medio" : "Línea media", a.polo ? pla(a.plano) : lin(a.media)], ["Cono del 95 %", a.m.valido ? sig(a.m.a95, 2) + "°" : "sin definir"], [a.polo ? "Eje de pliegue, π" : "Normal al plano", lin(a.eje)], ["Forma, K", isFinite(a.f.K) ? sig(a.f.K, 2) : "∞"]].map(function (z) { return "<div class='f-dato'><b>" + z[1] + "</b><span>" + z[0] + "</span></div>"; }).join("") + "</div>" : "") +
          M.pista("K mayor que 1 indica grupo; menor que 1, guirnalda (Woodcock, 1977).");
      },
      escena: redPatron, ejemplo: function () { return !!B.ejemplo("r"); },
      resultado: function () {
        var vs = serie(), a = analiza(vs, ver === "planos"); if (!a) return { tit: "El patrón", vacio: "Hacen falta 2 medidas", nota: "Con 10 o más el patrón se ve claro." }; var n = nombreTipo(a), av = vs.length < 10 ? "Con " + vs.length + " medidas el patrón puede ser casualidad." : "";
        if (a.tipo === "agrupados") return { tit: n + (a.polo ? ". Plano medio" : ". Línea media"), valor: a.polo ? pla(a.plano) : lin(a.media), clase: "largo", nota: a.m.valido ? "La media verdadera estaría a menos de " + sig(a.m.a95, 2) + "° con 95 %." : "", aviso: av };
        if (a.tipo === "guirnalda") return { tit: n + (a.polo ? ". Eje" : " que buza"), valor: a.polo ? lin(a.eje) : pla(a.circulo), clase: "largo", nota: a.polo ? "Los polos caen sobre un círculo, como en un pliegue cilíndrico." : "Las líneas caen sobre un mismo plano.", aviso: av };
        return { tit: "El patrón", vacio: n, nota: "No hay una orientación que mande.", aviso: av };
      },
      acciones: { ver: function (v) { ver = v; } },
      arte: function (o) { var vs = []; for (var i = 0; i < 26; i++) { var a = -62 + i * 5; vs.push(G.poloPlano(a > 0 ? 95 : 275, Math.abs(a) + (i % 3) * 3)); } return lamina(o, { curvas: contornos(vs), puntos: vs.map(function (v) { return [v, "#1c1a3a", "", 0.2]; }) }, plegadas); }
    },
    fallas: {
      nombre: "Las fallas", da: "Planos con estrías y su movimiento", panel: "fallas", banda: "Fallas con estrías, su red y el desajuste de cada una.",
      pregunta: function () { return "¿Cómo se movieron las fallas?"; },
      estado: function () { var l = fallas(), c = cuenta(l); return { hay: l.length > 0, texto: l.length ? M.plural(l.length, "falla", "fallas") + (c.length === 1 ? ", " + CLASE[c[0][0]][l.length === 1 ? 0 : 1] : "") : "", falta: "Agregar" }; },
      datos: function () {
        var rk = B.valor("f-festria") === "rake", r = B.valor("f-fplano") === "rhr";
        return M.dos(M.campo("dd", r ? "Rumbo, buzando a la derecha" : "Hacia dónde buza", fa.dd, "°"), M.campo("dip", "Cuánto buza", fa.dip, "°")) + (rk ? M.dos(M.campo("rk", "Rake de la estría", fa.rk, "°")) : M.dos(M.campo("t", "Hacia dónde va la estría", fa.t, "°"), M.campo("p", "Cuánto se hunde", fa.p, "°")) + M.chips("s", [["N", "Normal"], ["I", "Inversa"], ["D", "Dextral"], ["S", "Sinestral"], ["?", "No sé"]], fa.s || "?", "Movimiento")) + M.accion("agrega", "Agregar falla") +
          M.dos(M.lista("fplano", "Plano escrito como", [["dd", "Dirección y buzamiento"], ["rhr", "Rumbo y buzamiento"]], B.valor("f-fplano")), M.lista("festria", "Estría escrita como", [["tp", "Dirección, inmersión y sentido"], ["rake", "Rake"]], B.valor("f-festria"))) + M.et("O pega tu lista, una falla por fila.") + M.pega("texto", B.valor("f-texto"), rk ? "120 60 -90\n115 55 -80" : "120 60 135 58 N\n300 65 290 64 N", 4, "Lista de fallas") + "<div class='f-chips'>" + M.archivo("a-fallas") + "</div>";
      },
      escena: function (o) { return redFallas(o, true); }, ejemplo: function () { return B.ejemplo("f") ? B.ejemplo("f") === "sint" ? true : "Caso publicado" : false; },
      resultado: function () {
        var r = B.fallas(), l = r.items, e = r.errores.concat(r.avisos).map(function (z) { return "Fila " + z.linea + ": " + z.texto + "."; }), c = cuenta(l); if (!l.length) return { tit: "Tus fallas", vacio: e.length ? "No entiendo los datos" : "Sin fallas", nota: "La flecha dirá hacia dónde se movió el bloque de arriba.", aviso: lista(e) };
        if (l.length === 1) return { tit: "La falla es", valor: Mayus(CLASE[clase(l[0])][0]), nota: isFinite(l[0].rake) && l[0].s ? "Rake de " + Math.round(l[0].rake) + "° en un plano " + pla(l[0]) + "." : "Sin el sentido no se sabe qué tipo de falla es.", aviso: lista(e) };
        return { tit: "Hay " + l.length + " fallas", filas: c.slice(0, 4).map(function (z) { return [Mayus(CLASE[z[0]][1]), z[1]]; }), nota: (Object.keys(malas()).length ? "Las rojas no cuadran con el resto. " : "") + "La flecha dice hacia dónde se movió el bloque de arriba.", aviso: lista(e) };
      },
      acciones: {
        dd: function (t) { return guardaN(fa, "dd", 0, 360, "un ángulo")(t); }, dip: function (t) { return guardaN(fa, "dip", 0, 90, "un ángulo")(t); }, t: function (t) { return guardaN(fa, "t", 0, 360, "un ángulo")(t); }, p: function (t) { return guardaN(fa, "p", 0, 90, "un ángulo")(t); }, rk: function (t) { return guardaN(fa, "rk", -180, 180, "un rake")(t); }, s: function (v) { fa.s = v; },
        agrega: function () { var rk = B.valor("f-festria") === "rake", k = rk ? ["dd", "dip", "rk"] : ["dd", "dip", "t", "p"]; if (k.some(function (z) { return typeof fa[z] !== "number"; })) return "Faltan ángulos por poner."; agrega("f-texto", k.map(function (z) { return fa[z]; }).join(" ") + (rk ? "" : " " + (fa.s || "?"))); fa = { s: fa.s }; },
        fplano: function (v) { B.poner("f-fplano", v); }, festria: function (v) { B.poner("f-festria", v); }, texto: function (t) { if (t !== B.valor("f-texto")) B.poner("f-texto", t); }
      },
      arte: function (o) { var l = [[60, 55, -85], [235, 60, -95], [70, 48, -100], [245, 65, -80], [50, 62, -90]]; return lamina(o, { planos: l.map(function (z) { return [z[0], z[1], AZUL]; }), estrias: l.map(function (z) { return [G.vectorRake(G.az360(z[0] - 90), z[1], z[2])]; }) }, function (x, y, w, h, u) { return regimen(x, y, w, h, u, 1); }); }
    },
    esfuerzos: {
      nombre: "Los esfuerzos", da: "Cómo se estiró o se comprimió", panel: "esfuerzos", banda: "Inversión de esfuerzos, incertidumbre, diedros y Mohr.",
      pregunta: function () { return "¿Qué fuerza movió la roca?"; },
      estado: function () { var s = B.solucion(); return { hay: !!s, texto: s ? Mayus(corto(s.regimen)) + ", σ1 " + lin(s.lineas[0]) : "" }; },
      datos: function () {
        var s = B.solucion(), r = s && s.remuestreo; return M.et("Se buscan los esfuerzos que mejor explican el movimiento de todas las fallas a la vez.") + (s ? "<div class='f-lista'>" + s.lineas.map(function (l, k) { return "<div class='f-dato'><b>" + lin(l) + "</b><span>" + ["σ1, el mayor", "σ2, el intermedio", "σ3, el menor"][k] + (r ? "; ±" + Math.round(r.conos[k]) + "°" : "") + "</span></div>"; }).join("") + "<div class='f-dato'><b>" + s.phi.toFixed(2) + "</b><span>Φ, forma del tensor</span></div></div>" : "") +
          M.chips("metodo", [["directa", "Búsqueda directa"], ["michael", "Lineal, Michael"]], B.valor("f-metodo"), "Método") + M.pista("Si los dos métodos dan lo mismo, el resultado es más confiable.");
      },
      escena: redEsfuerzos, ejemplo: function () { return B.ejemplo("f") ? B.ejemplo("f") === "sint" ? true : "Caso publicado" : false; },
      resultado: function () {
        var s = B.solucion(), n = conSentido().length; if (!s) return { tit: "Los esfuerzos", vacio: B.calculando() ? "Calculando…" : n < 4 ? "Hacen falta 4 fallas" : "No se pudo calcular", nota: n < 4 ? "Tienes " + n + " con sentido de movimiento conocido." : B.error() };
        return { tit: "Régimen", valor: Mayus(corto(s.regimen)), clase: "nombre", filas: s.shmax.indefinido ? null : [["SHmax", p3(s.shmax.azimut) + "°", ""]], nota: (s.shmax.indefinido ? "" : "SHmax es la dirección horizontal que más aprieta. ") + "Las fallas se apartan " + sig(s.desajusteMedio, 2) + "° de lo que predicen esos esfuerzos.", aviso: B.avisos()[0] || "" };
      },
      acciones: { metodo: function (v) { B.poner("f-metodo", v); } },
      arte: function (o) { return lamina(o, { ejes: [[G.lineaAVector(150, 82), "σ1", ROJO], [G.lineaAVector(330, 8), "σ2", ORO], [G.lineaAVector(60, 2), "σ3", AZUL]], shmax: 150 }, function (x, y, w, h, u) { return regimen(x, y, w, h, u, 1); }); }
    }
  };
  M.alArchivo("a-red", ".csv,.txt,.tsv,.dat,text/plain", function (t) { B.poner(que === "planos" ? "r-planos" : "r-lineas", t); }); M.alArchivo("a-fallas", ".csv,.txt,.tsv,.dat,text/plain", function (t) { B.poner("f-texto", t); });

  // ---------------------------------------------------------------- informe
  var EJ = { AVB: "Agia Varvara, Creta (Angelier, 1990)", TYM: "Tymbaki, Creta (Angelier, 1990)", KAM: "Kamogawa, Japón (Angelier, 1990)", MD1: "Arroyo Montado, México (Angelier, 1990)" };
  function informe(ancho) {
    B.alDia(); var pl = B.planos(), li = B.lineas(), fl = fallas(), s = B.solucion(), cif = [], sec = [], sup = [], fal = [], rev = [], bien = [], refs = [], t, ej = [];
    if (B.ejemplo("r")) ej.push("Los planos y líneas son de ejemplo, inventados para probar la página."); if (B.ejemplo("f")) ej.push("Las fallas son " + (EJ[B.ejemplo("f")] ? "un caso publicado: " + EJ[B.ejemplo("f")] : "de ejemplo, inventadas para probar la página") + ".");
    if (pl.length) cif.push(["planos", "Planos", String(pl.length), ""]); if (li.length) cif.push(["planos", "Líneas", String(li.length), ""]);
    if (pl.length + li.length) {
      var f = pl.map(function (p, i) { return ["Plano", pla(p), lin(G.vectorALinea(polos()[i])), p.etiqueta || ""]; }).concat(li.map(function (l) { return ["Línea", lin(l), "—", l.etiqueta || ""]; })), mas = f.length - 24, et = f.some(function (z) { return z[3]; });
      t = M.tabla([["Medida"], ["Orientación"], ["Polo"]].concat(et ? [["Nota"]] : []), f.slice(0, 24).map(function (z) { return et ? z : z.slice(0, 3); }));
      sec.push({ t: "Los planos", html: M.figura(redPlanos(M.caja(ancho, 420)), (pl.length ? "Curvas: planos. Puntos: sus polos. " : "") + (li.length ? "Triángulos: líneas. " : "") + "Red de igual área, hemisferio inferior.") + t.html + "<p class='nota'>Orientación: dirección de buzamiento y buzamiento para los planos; dirección e inmersión para las líneas." + (mas > 0 ? " Se muestran 24 de " + f.length + "; todas están en el CSV." : "") + "</p>", txt: t.txt.concat(mas > 0 ? ["y " + mas + " más"] : []) });
      rev = rev.concat(B.mensajes("r-err-planos"), B.mensajes("r-err-lineas"));
    }
    [["planos", polos(), "Los planos"], ["lineas", vlin(), "Las líneas"]].forEach(function (z) {
      var a = analiza(z[1], z[0] === "planos"); if (!a) return; var g = ver; ver = z[0]; var fig = redPatron(M.caja(ancho, 420)); ver = g;
      t = M.tabla([["Valor"], [z[2], 1]], [[a.polo ? "Plano medio (Fisher)" : "Línea media (Fisher)", a.polo ? pla(a.plano) : lin(a.media)], ["Cono del 95 %", a.m.valido ? sig(a.m.a95, 2) + "°" : "sin definir"], ["Concentración, κ", isFinite(a.m.k) ? sig(a.m.k) : "∞"], [a.polo ? "Eje π" : "Normal al mejor plano", lin(a.eje)], ["Autovalores", a.f.S.map(function (x) { return x.toFixed(3); }).join(", ")], ["Forma K y fuerza C (Woodcock)", (isFinite(a.f.K) ? sig(a.f.K, 2) : "∞") + " y " + (isFinite(a.f.C) ? sig(a.f.C, 2) : "∞")], ["Índices P, G y R (Vollmer)", [a.f.P, a.f.Gi, a.f.R].map(function (x) { return x.toFixed(2); }).join(", ")]]);
      sec.push({ t: "El patrón de " + z[2].toLowerCase(), html: "<p>" + nombreTipo(a) + ".</p>" + M.figura(fig, z[1].length > 4 ? "Contornos cada 2 σ sobre lo esperado al azar." : "") + t.html, txt: [nombreTipo(a) + "."].concat(t.txt) });
      if (a.tipo === "agrupados") cif.push(["patron", a.polo ? "Plano medio" : "Línea media", a.polo ? pla(a.plano) : lin(a.media), ""]); else if (a.tipo === "guirnalda" && a.polo) cif.push(["patron", "Eje del pliegue", lin(a.eje), ""]);
      refs.push("Fisher", "Woodcock", "Vollmer, F. W. (1990)"); if (z[1].length > 4) refs.push("Vollmer, F. W. (1995)", "Kamb"); if (z[1].length < 10) rev.push("Con " + z[1].length + (z[0] === "planos" ? " planos" : " líneas") + " el patrón puede ser casualidad."); if (sup.indexOf(S1) < 0) sup.push(S1);
    });
    if (fl.length) {
      var ma = malas(); cif.push(["fallas", "Fallas", String(fl.length), ""]);
      t = M.tabla([["Fila"], ["Plano"], ["Estría"], ["Tipo"], ["Rake", 1]].concat(s ? [["Desajuste", 1]] : []), fl.slice(0, 40).map(function (d) { var i = conSentido().map(function (x) { return x.linea; }).indexOf(d.linea), r = [d.linea, pla(d), d.s || d.estria ? lin(G.vectorALinea(d.s || d.estria)) : "—", CLASE[clase(d)][0], isFinite(d.rake) && d.s ? Math.round(d.rake) + "°" : "—"]; return s ? r.concat([i >= 0 ? Math.round(s.fallas[i].desajuste) + "°" : "—"]) : r; }));
      sec.push({ t: "Las fallas", html: "<p>" + Mayus(M.unir(cuenta(fl).map(function (z) { return z[1] + " " + CLASE[z[0]][z[1] === 1 ? 0 : 1]; }))) + ".</p>" + M.figura(redFallas(M.caja(ancho, 420), true), "Flecha: hacia dónde se movió el bloque de arriba." + (Object.keys(ma).length ? " En rojo, las que se apartan más de " + B.umbral() + "°." : "")) + t.html + (fl.length > 40 ? "<p class='nota'>Se muestran 40 de " + fl.length + "; todas están en el CSV.</p>" : ""), txt: t.txt });
      B.fallas().errores.concat(B.fallas().avisos).forEach(function (e) { rev.push("Falla de la fila " + e.linea + ": " + e.texto + "."); });
      if (!s) fal.push(B.calculando() ? "El cálculo de los esfuerzos todavía está en marcha." : B.error() || "Los esfuerzos.");
    }
    if (s) {
      var u = B.ultimo().res, otro = B.valor("f-metodo") === "michael" ? u.directa : u.michael, b = s.remuestreo; cif.push(["esfuerzos", "Régimen", Mayus(corto(s.regimen)), ""], ["esfuerzos", "σ1", lin(s.lineas[0]), ""]); if (!s.shmax.indefinido) cif.push(["esfuerzos", "SHmax", p3(s.shmax.azimut) + "°", ""]);
      t = M.tabla([["Valor"], ["Resultado", 1], ["95 %", 1]], s.lineas.map(function (l, k) { return ["σ" + (k + 1), lin(l), b ? "± " + Math.round(b.conos[k]) + "°" : "—"]; }).concat([["Φ", s.phi.toFixed(2), b ? b.phi025.toFixed(2) + " a " + b.phi975.toFixed(2) : "—"], ["SHmax", s.shmax.indefinido ? "sin definir" : p3(s.shmax.azimut) + "°", "—"], ["Índice R′", s.regimen.Rprima.toFixed(2), "—"], ["Desajuste medio", s.desajusteMedio.toFixed(1) + "°", "—"]]));
      sec.push({ t: "Los esfuerzos", html: "<p>" + Mayus(s.regimen.nombre) + ".</p>" + M.figura(redEsfuerzos(M.caja(ancho, 420)), "Nubes: ejes de los remuestreos. Flechas rojas: compresión horizontal máxima.") + t.html, txt: [Mayus(s.regimen.nombre) + "."].concat(t.txt) });
      if (otro) { var dif = Math.max.apply(null, [0, 1, 2].map(function (k) { return G.anguloEjes(s.ejes[k], otro.ejes[k]); })); if (dif <= 20) bien.push("Los dos métodos dan ejes a menos de " + Math.ceil(dif) + "° uno del otro."); else rev.push("Los dos métodos dan ejes que difieren hasta " + Math.round(dif) + "°."); }
      rev = rev.concat(B.avisos()); sup.push("Todas las fallas respondieron a los mismos esfuerzos y resbalaron en la dirección de la mayor cizalla (Wallace y Bott).", "La estría medida es de ese movimiento y no de uno anterior o posterior.");
      refs.push("Wallace", "Bott", "Michael, A. J. (1984)", "Angelier, J. (1990)", "Delvaux, D., Moeys"); if (!s.shmax.indefinido) refs.push("Lund"); if (B.avisos().length) refs.push("Delvaux, D. y Sperner"); fal.push("La edad del movimiento: la inversión no dice cuándo ocurrió.");
      var ss = fl.length - conSentido().length; if (ss) fal.push(ss + (ss === 1 ? " falla no entró" : " fallas no entraron") + " porque no se conoce hacia dónde se movió.");
    }
    if (pl.length && !li.length && !fl.length) fal.push("Las estrías o lineaciones, si las hay, para saber cómo se movieron las rocas.");
    return { nombre: fl.length && !pl.length ? "Fallas con estrías" : "Medidas estructurales", tipo: "Informe estructural", ejemplo: ej.join(" "), cifras: cif, secciones: sec, bien: bien, revisar: rev, supuesto: sup, falta: fal, refs: M.referencias(Metodologia.HTML, refs), pie: "Hecho con Red estereográfica. Los ángulos se dan respecto al norte que usaste al medir." };
  }
  var S1 = "Cada medida es independiente y representa un plano o una línea que se extiende sin cambiar.";

  M.iniciar({
    clave: "red-estereografica-v1", color: COLOR, orden: ["planos", "patron", "fallas", "esfuerzos"], datos: ["planos", "fallas"], fichas: F, paneles: ["red", "patron", "fallas", "esfuerzos", "metodologia"], metodo: "metodologia", abrirPanel: B.abrirPanel,
    tuEstudio: "Tu afloramiento", ejNombre: "Por ejemplo, Corte del río", ejSitio: "Por ejemplo, Archidona", pregunta: "¿Qué mediste en la roca?", sub: "Con la brújula alcanza: una medida ya se dibuja y varias muestran el patrón.", conQue: "Agrega un plano, una línea o una falla.",
    controles: {}, hayDatos: function () { return B.planos().length + B.lineas().length + fallas().length > 0; }, ejemplo: { es: function () { return !!(B.ejemplo("r") || B.ejemplo("f")); }, abrir: B.abrirEjemplo, texto: "Hay datos de ejemplo puestos para probar la página." }, informe: informe
  });
})();
