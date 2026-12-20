/* Dibujo de la red estereográfica en SVG (hemisferio inferior) y gráficos auxiliares (Mohr, histograma). */
(function (root) {
  "use strict";
  var G = root.Geometria, NS = "http://www.w3.org/2000/svg";
  var R = 200, C = 230; // radio y centro en píxeles

  function el(tag, attrs, padre, texto) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    if (texto !== undefined) e.textContent = texto;
    if (padre) padre.appendChild(e);
    return e;
  }
  function f2(v) { return Math.round(v * 100) / 100; }

  /** Crea una red vacía. opc: {proyeccion, retícula (bool), titulo, pie} */
  function Red(cont, opc) {
    opc = opc || {};
    this.tipo = opc.proyeccion || "area";
    var alto = 2 * C + (opc.pie ? 34 : 0);
    var svg = el("svg", { viewBox: "0 0 " + (2 * C) + " " + alto, class: "red", role: "img", "aria-label": opc.titulo || "Red estereográfica" });
    this.svg = svg;
    var idc = "rc" + Math.random().toString(36).slice(2, 8);
    var defs = el("defs", {}, svg);
    var cp = el("clipPath", { id: idc }, defs); el("circle", { cx: C, cy: C, r: R }, cp);
    var m = el("marker", { id: idc + "f", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
    el("path", { d: "M0,0 L10,5 L0,10 z", class: "punta" }, m);
    this.idFlecha = idc + "f";
    el("circle", { cx: C, cy: C, r: R, class: "fondo-red" }, svg);
    this.capaDensidad = el("g", { "clip-path": "url(#" + idc + ")" }, svg);
    this.capaReticula = el("g", { class: "reticula", "clip-path": "url(#" + idc + ")" }, svg);
    this.capaPlanos = el("g", { "clip-path": "url(#" + idc + ")" }, svg);
    this.capaPuntos = el("g", {}, svg);
    this.capaEtiquetas = el("g", {}, svg);
    el("circle", { cx: C, cy: C, r: R, class: "primitivo" }, svg);
    el("line", { x1: C, y1: C - R, x2: C, y2: C - R - 10, class: "primitivo" }, svg);
    el("text", { x: C, y: C - R - 14, class: "etq-n", "text-anchor": "middle" }, svg, "N");
    el("line", { x1: C - 5, y1: C, x2: C + 5, y2: C, class: "cruz" }, svg);
    el("line", { x1: C, y1: C - 5, x2: C, y2: C + 5, class: "cruz" }, svg);
    for (var a = 90; a < 360; a += 90) {
      var r1 = R, r2 = R + 6, t = a * G.RAD;
      el("line", { x1: C + r1 * Math.sin(t), y1: C - r1 * Math.cos(t), x2: C + r2 * Math.sin(t), y2: C - r2 * Math.cos(t), class: "primitivo" }, svg);
    }
    if (opc.reticula) this.reticula();
    if (opc.pie) el("text", { x: 8, y: alto - 10, class: "pie-red" }, svg, opc.pie);
    if (opc.titulo) el("text", { x: 8, y: 16, class: "tit-red" }, svg, opc.titulo);
    cont.innerHTML = "";
    cont.appendChild(svg);
  }
  Red.prototype.xy = function (v) { var p = G.proyectar(v, this.tipo); return [C + R * p.x, C - R * p.y]; };
  Red.prototype.ruta = function (vs) {
    var d = "", self = this, prev = null;
    vs.forEach(function (v, i) {
      var p = self.xy(v);
      var salto = prev && Math.hypot(p[0] - prev[0], p[1] - prev[1]) > R * 0.5;
      d += (i === 0 || salto ? "M" : "L") + f2(p[0]) + "," + f2(p[1]);
      prev = p;
    });
    return d;
  };
  /** Retícula de 10° de una red ecuatorial (Schmidt o Wulff): círculos mayores de rumbo N–S y círculos menores alrededor del eje N–S. */
  Red.prototype.reticula = function () {
    var g = this.capaReticula, self = this;
    for (var d = 10; d < 90; d += 10) {
      [90, 270].forEach(function (dd) { el("path", { d: self.ruta(G.circuloMayor(dd, d, 60)) }, g); });
    }
    for (var c = 10; c < 90; c += 10) { // círculos menores alrededor del eje N–S horizontal
      [[1, 0, 0], [-1, 0, 0]].forEach(function (e) {
        G.circuloMenor(e, c, 90).forEach(function (tr) { el("path", { d: self.ruta(tr) }, g); });
      });
    }
    el("line", { x1: C - R, y1: C, x2: C + R, y2: C }, g);
    el("line", { x1: C, y1: C - R, x2: C, y2: C + R }, g);
  };
  Red.prototype.plano = function (dd, dip, clase, titulo) {
    var p = el("path", { d: this.ruta(G.circuloMayor(dd, dip, 90)), class: "plano " + (clase || "") }, this.capaPlanos);
    if (titulo) el("title", {}, p, titulo);
    return p;
  };
  Red.prototype.cono = function (eje, ang, clase) {
    var self = this;
    G.circuloMenor(eje, ang, 120).forEach(function (tr) { el("path", { d: self.ruta(tr), class: "cono " + (clase || "") }, self.capaPlanos); });
  };
  /** Punto: forma = "circulo" | "cuadrado" | "triangulo" | "rombo" | "cruz" */
  Red.prototype.punto = function (v, clase, forma, tam, titulo) {
    var p = this.xy(v), t = tam || 3.2, e, g = this.capaPuntos;
    switch (forma) {
      case "cuadrado": e = el("rect", { x: f2(p[0] - t), y: f2(p[1] - t), width: f2(2 * t), height: f2(2 * t), class: "pt " + clase }, g); break;
      case "triangulo": e = el("path", { d: "M" + f2(p[0]) + "," + f2(p[1] - 1.25 * t) + "L" + f2(p[0] + 1.1 * t) + "," + f2(p[1] + 0.8 * t) + "L" + f2(p[0] - 1.1 * t) + "," + f2(p[1] + 0.8 * t) + "Z", class: "pt " + clase }, g); break;
      case "rombo": e = el("path", { d: "M" + f2(p[0]) + "," + f2(p[1] - 1.3 * t) + "L" + f2(p[0] + 1.3 * t) + "," + f2(p[1]) + "L" + f2(p[0]) + "," + f2(p[1] + 1.3 * t) + "L" + f2(p[0] - 1.3 * t) + "," + f2(p[1]) + "Z", class: "pt " + clase }, g); break;
      case "cruz": e = el("path", { d: "M" + f2(p[0] - t) + "," + f2(p[1]) + "H" + f2(p[0] + t) + "M" + f2(p[0]) + "," + f2(p[1] - t) + "V" + f2(p[1] + t), class: "pt cruz-pt " + clase }, g); break;
      default: e = el("circle", { cx: f2(p[0]), cy: f2(p[1]), r: t, class: "pt " + clase }, g);
    }
    if (titulo) el("title", {}, e, titulo);
    return e;
  };
  /** Eje principal etiquetado (σ1, σ2, σ3, P, T, B…). */
  Red.prototype.eje = function (v, texto, clase, titulo) {
    var p = this.xy(v), g = el("g", { class: "eje " + (clase || "") }, this.capaEtiquetas);
    el("circle", { cx: f2(p[0]), cy: f2(p[1]), r: 9 }, g);
    el("text", { x: f2(p[0]), y: f2(p[1] + 4), "text-anchor": "middle" }, g, texto);
    if (titulo) el("title", {}, g, titulo);
    return g;
  };
  /** Estría sobre su plano: punto en la estría y flecha en la dirección del movimiento horizontal del techo
      (hacia afuera en fallas normales, hacia el centro en inversas; convención de Angelier). */
  Red.prototype.estria = function (s, clase, titulo) {
    var v = s[2] < 0 ? G.neg(s) : s, p = this.xy(v);
    var h = Math.hypot(s[0], s[1]);
    var g = el("g", { class: "estria " + (clase || "") }, this.capaPuntos);
    el("circle", { cx: f2(p[0]), cy: f2(p[1]), r: 2.2 }, g);
    if (h > 1e-6) {
      var ux = s[1] / h, uy = -s[0] / h, L = 15;
      el("line", { x1: f2(p[0]), y1: f2(p[1]), x2: f2(p[0] + L * ux), y2: f2(p[1] + L * uy), "marker-end": "url(#" + this.idFlecha + ")" }, g);
    }
    if (titulo) el("title", {}, g, titulo);
    return g;
  };
  /** Rellenos y curvas de densidad. curvas: [{nivel, lineas: [[[x,y],…]]}] con x, y en coordenadas de la red. */
  Red.prototype.densidad = function (curvas, relleno) {
    var g = this.capaDensidad, nC = curvas.length;
    curvas.forEach(function (c, k) {
      var d = c.lineas.map(function (l) { return "M" + l.map(function (p) { return f2(C + R * p[0]) + "," + f2(C - R * p[1]); }).join("L") + "Z"; }).join("");
      if (!d) return;
      if (relleno) el("path", { d: d, class: "banda-dens", "fill-rule": "evenodd", style: "fill:" + rampa((k + 1) / nC) }, g);
      el("path", { d: d, class: "curva-dens" + (k === 0 ? " primera" : "") }, g);
    });
  };
  /** Rampa de color para la densidad (de crema claro a marrón rojizo, legible en claro y oscuro). */
  function rampa(t) {
    var a = [253, 236, 206], b = [176, 58, 46];
    var c = a.map(function (x, i) { return Math.round(x + (b[i] - x) * Math.pow(t, 0.9)); });
    return "rgb(" + c.join(",") + ")";
  }
  Red.prototype.texto = function (x, y, t, clase) { return el("text", { x: x, y: y, class: clase || "pie-red" }, this.svg, t); };
  Red.prototype.radio = R; Red.prototype.centro = C;

  // ------------------------------------------------------------------ Mohr (normalizado, σ1 = 1, σ3 = 0)
  function mohr(cont, phi, puntos) {
    var W = 460, H = 280, m = { i: 46, d: 14, s: 16, b: 38 };
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "grafico red", role: "img", "aria-label": "Diagrama de Mohr normalizado" });
    var sx = function (x) { return m.i + (W - m.i - m.d) * (x + 0.04) / 1.08; };
    var esc = (W - m.i - m.d) / 1.08;
    var sy = function (y) { return H - m.b - esc * y; };
    el("line", { x1: sx(-0.04), y1: sy(0), x2: sx(1.04), y2: sy(0), class: "eje-graf" }, svg);
    el("line", { x1: sx(0), y1: sy(0), x2: sx(0), y2: m.s, class: "eje-graf" }, svg);
    [[0, 1], [0, phi], [phi, 1]].forEach(function (p, k) {
      var c = (p[0] + p[1]) / 2, r = (p[1] - p[0]) / 2;
      if (r <= 0) return;
      el("path", { d: "M" + f2(sx(c - r)) + "," + f2(sy(0)) + " A" + f2(r * esc) + "," + f2(r * esc) + " 0 0 1 " + f2(sx(c + r)) + "," + f2(sy(0)), class: "circ-mohr" + (k ? " menor" : "") }, svg);
    });
    puntos.forEach(function (p) { var c = el("circle", { cx: f2(sx(p.sn)), cy: f2(sy(p.tau)), r: 3.4, class: "pt-mohr" + (p.mal ? " mal" : "") }, svg); if (p.titulo) el("title", {}, c, p.titulo); });
    [[0, "σ3"], [phi, "σ2"], [1, "σ1"]].forEach(function (p) { el("text", { x: f2(sx(p[0])), y: sy(0) + 16, "text-anchor": "middle", class: "marca" }, svg, p[1]); });
    el("text", { x: sx(0.5), y: H - 6, "text-anchor": "middle", class: "etiqueta" }, svg, "esfuerzo normal (σ1 = 1, σ3 = 0)");
    el("text", { x: 14, y: sy(0.25), class: "etiqueta", transform: "rotate(-90 14 " + sy(0.25) + ")", "text-anchor": "middle" }, svg, "cizalla");
    cont.innerHTML = ""; cont.appendChild(svg);
    return svg;
  }
  // ------------------------------------------------------------------ histograma de desajustes
  function histograma(cont, valores, paso, max) {
    var W = 460, H = 200, m = { i: 40, d: 12, s: 12, b: 36 };
    var nb = Math.ceil(max / paso), cuentas = new Array(nb).fill(0);
    valores.forEach(function (v) { var k = Math.min(nb - 1, Math.floor(v / paso)); cuentas[k]++; });
    var cm = Math.max.apply(null, cuentas.concat([1]));
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "grafico red", role: "img", "aria-label": "Histograma de desajustes angulares" });
    var bw = (W - m.i - m.d) / nb;
    cuentas.forEach(function (c, k) {
      var h = (H - m.s - m.b) * c / cm;
      el("rect", { x: f2(m.i + k * bw + 1), y: f2(H - m.b - h), width: f2(bw - 2), height: f2(h), class: "barra-hist" + ((k + 1) * paso > 30 ? " alta" : "") }, svg);
    });
    el("line", { x1: m.i, y1: H - m.b, x2: W - m.d, y2: H - m.b, class: "eje-graf" }, svg);
    for (var v = 0; v <= max; v += 30) el("text", { x: f2(m.i + v / paso * bw), y: H - m.b + 14, "text-anchor": "middle", class: "marca" }, svg, v + "°");
    el("text", { x: m.i - 6, y: m.s + 8, "text-anchor": "end", class: "marca" }, svg, String(cm));
    el("text", { x: (W + m.i) / 2, y: H - 4, "text-anchor": "middle", class: "etiqueta" }, svg, "ángulo entre la estría y la cizalla predicha");
    cont.innerHTML = ""; cont.appendChild(svg);
    return svg;
  }

  // ------------------------------------------------------------------ exportación
  var PROPS = ["fill", "stroke", "stroke-width", "stroke-dasharray", "opacity", "fill-opacity", "stroke-opacity", "font-size", "font-family", "font-weight", "fill-rule"];
  function conEstilos(svg) {
    var copia = svg.cloneNode(true), orig = svg.querySelectorAll("*"), dest = copia.querySelectorAll("*");
    for (var i = 0; i < orig.length; i++) {
      var cs = getComputedStyle(orig[i]), st = "";
      PROPS.forEach(function (p) { var v = cs.getPropertyValue(p); if (v) st += p + ":" + v + ";"; });
      dest[i].setAttribute("style", st);
    }
    var fondo = getComputedStyle(document.body).getPropertyValue("--panel") || "#fff";
    var r = document.createElementNS(NS, "rect");
    r.setAttribute("width", "100%"); r.setAttribute("height", "100%"); r.setAttribute("fill", fondo.trim() || "#fff");
    copia.insertBefore(r, copia.firstChild);
    copia.setAttribute("xmlns", NS);
    return copia;
  }
  function svgTexto(svg) { return new XMLSerializer().serializeToString(conEstilos(svg)); }
  function aPNG(svg, escala, listo) {
    var vb = svg.viewBox.baseVal, w = vb.width * escala, h = vb.height * escala;
    var img = new Image(), url = URL.createObjectURL(new Blob([svgTexto(svg)], { type: "image/svg+xml" }));
    img.onload = function () {
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      c.toBlob(listo, "image/png");
    };
    img.src = url;
  }

  root.Dibujo = { Red: Red, mohr: mohr, histograma: histograma, svgTexto: svgTexto, aPNG: aPNG, rampa: rampa, el: el };
})(this);
