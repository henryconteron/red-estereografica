/* Datos de ejemplo. Fallas: cuatro conjuntos de Angelier (1990, Geophys. J. Int. 103, 363–376), tal como los distribuye
   el paquete de R structr (T. Stephan, conjunto angelier1990): dirección de buzamiento, buzamiento, dirección e inmersión
   de la estría. Se cargan con el sentido «+»: el bloque de techo se mueve hacia la dirección escrita (ver Metodología).
   Se corrigieron nueve filas mal transcritas en ese paquete: 17, 23, 25, 28, 34, 39 y 48 de Kamogawa, 20 de Tymbaki y
   14 de Arroyo Montado. */
(function (root) {
  "use strict";
  var ANGELIER = {
 "AVB": {
  "nombre": "Agia Varvara (Creta, Grecia)",
  "texto": "329 71 10.4 65.4 +\n315 65 357.2 57.8 +\n312 70 1.8 60.6 +\n317 63 330.0 62.4 +\n134 56 146.4 55.4 +\n162 65 141.5 63.5 +\n153 70 128.2 68.1 +\n316 61 330.2 60.2 +\n340 73 356.7 72.3 +\n342 72 338.8 72.0 +\n323 86 40.9 71.6 +\n330 74 21.3 65.4 +\n317 77 24.9 58.5 +\n325 65 18.8 51.7 +\n165 52 124.2 44.1 +\n309 85 24.8 70.4 +\n312 71 1.7 62.0 +\n329 63 6.2 57.4 +\n319 58 354.9 52.3 +\n317 57 338.3 55.1 +\n174 56 136.8 49.7 +\n319 40 346.8 36.6 +\n159 51 121.2 44.3 +\n167 32 140.4 29.2 +\n322 54 12.0 41.5 +\n149 67 111.0 61.7 +\n317 65 9.7 52.4 +\n151 86 70.3 66.7 +\n317 74 29.4 46.5 +\n301 69 11.3 41.3 +\n149 65 160.7 64.5 +\n146 56 126.8 54.5 +\n340 80 334.3 80.0 +",
  "n": 33
 },
 "KAM": {
  "nombre": "Kamogawa (península de Boso, Japón)",
  "texto": "146 66 95.8 55.2 +\n149 67 97.7 55.8 +\n121 55 79.4 46.9 +\n150 52 132.5 50.7 +\n89 36 82.8 35.8 +\n52 70 10.2 64.0 +\n27 55 357.5 51.2 +\n330 67 47.3 27.4 +\n2 60 356.0 59.9 +\n34 64 351.3 56.4 +\n136 39 210.2 12.4 +\n140 40 120.7 38.4 +\n65 55 105.4 47.4 +\n31 73 106.3 39.8 +\n24 70 344.0 64.6 +\n154 20 203.8 13.2 +\n48 35 41.9 34.8 +\n70 40 50.7 38.4 +\n60 43 41.2 41.4 +\n186 50 176.7 49.6 +\n130 40 181.6 27.5 +\n206 29 176.9 25.8 +\n40 35 31.5 34.7 +\n70 40 52.0 38.6 +\n46 82 333.4 64.8 +\n191 20 204.8 19.5 +\n141 52 210.7 23.9 +\n51 85 347.3 78.8 +\n55 78 36.4 77.4 +\n32 77 70.1 73.7 +\n78 76 9.2 55.4 +\n37 77 334.9 63.8 +\n142 23 204.0 11.3 +\n29 46 30.4 46.0 +\n350 77 37.9 71.0 +\n54 17 5.7 11.5 +\n54 17 39.4 16.5 +\n26 49 42.5 47.8 +\n13 68 31.1 67.0 +\n144 44 173.3 40.1 +\n339 50 16.2 43.5 +\n26 60 24.0 60.0 +\n358 57 33.2 51.5 +\n319 46 18.8 27.5 +\n149 51 216.0 25.8 +\n154 60 203.1 48.6 +\n157 42 183.1 39.0 +\n163 45 175.6 44.3 +\n150 43 175.2 40.2 +\n11 85 93.6 55.7 +",
  "n": 50
 },
 "MD1": {
  "nombre": "Arroyo Montado (Baja California, México)",
  "texto": "123 64 185.4 43.5 +\n293 50 330.2 43.5 +\n255 37 294.1 30.3 +\n83 50 102.8 48.3 +\n240 66 321.6 18.2 +\n223 45 284.1 25.8 +\n253 55 308.6 38.9 +\n200 54 239.7 46.6 +\n208 54 271.7 31.3 +\n213 52 287.0 19.5 +\n240 71 288.2 62.7 +\n33 60 103.7 29.8 +\n231 69 252.4 67.6 +\n255 75 213.3 70.2 +\n231 66 295.1 44.4 +\n53 66 127.1 31.6 +\n73 70 145.9 39.0 +\n268 64 314.8 54.5 +\n78 58 151.0 25.1 +\n235 64 284.3 53.2 +",
  "n": 20
 },
 "TYM": {
  "nombre": "Tymbaki (Creta, Grecia)",
  "texto": "137 61 117.0 59.5 +\n128 59 146.9 57.6 +\n2 80 287.5 56.6 +\n324 68 294.4 65.1 +\n317 63 291.9 60.6 +\n22 88 295.3 58.9 +\n346 78 280.0 62.4 +\n138 60 157.4 58.5 +\n349 61 357.2 60.7 +\n159 56 155.4 55.9 +\n141 70 189.3 61.3 +\n308 50 314.2 49.8 +\n150 51 167.2 49.7 +\n171 62 197.2 59.4 +\n328 62 315.4 61.4 +\n306 61 277.1 57.7 +\n126 60 152.5 57.2 +\n129 63 139.9 62.6 +\n160 72 101.2 57.9 +\n141 53 139.3 53.0 +\n281 47 296.9 45.9 +\n329 45 298.0 40.6 +\n204 74 262.2 61.4 +\n297 42 298.3 42.0 +\n306 56 311.4 55.9 +\n129 77 204.0 48.3 +\n149 61 196.6 50.6 +\n340 58 8.4 54.6 +\n153 67 175.1 65.4 +\n120 58 169.7 46.0 +\n122 69 108.3 68.4 +\n133 63 146.0 62.4 +\n115 68 107.0 67.8 +\n341 48 348.4 47.8 +\n340 69 334.4 68.9 +\n287 68 312.2 65.9 +\n6 70 322.5 63.3 +\n359 71 2.1 71.0 +",
  "n": 38
 }
};

  var esNodo = typeof module !== "undefined" && module.exports;
  var G = esNodo ? require("./geometria.js") : root.Geometria;
  var S = esNodo ? require("./esfuerzos.js") : root.Esfuerzos;

  function r1(x) { return Math.round(x * 10) / 10; }
  /** Pliegue cilíndrico sintético: polos de la estratificación alrededor de un eje 040/15, flancos con ruido de ~5°. */
  function pliegue() {
    var rnd = S.generadorAleatorio(41), eje = G.lineaAVector(40, 15), lineas = [];
    var u = G.unit(G.cross(eje, [0, 0, 1])), w = G.cross(eje, u);
    for (var i = 0; i < 46; i++) {
      var a = (rnd() < 0.5 ? -1 : 1) * (25 + 50 * rnd()) * G.RAD; // dos flancos
      var p = G.suma(G.escalar(u, Math.cos(a)), G.escalar(w, Math.sin(a)));
      p = G.unit(G.suma(p, [(rnd() - 0.5) * 0.17, (rnd() - 0.5) * 0.17, (rnd() - 0.5) * 0.17]));
      var pl = G.planoDesdePolo(p);
      lineas.push(Math.round(pl.dd) + " " + Math.round(pl.dip));
    }
    return lineas.join("\n");
  }
  /** Lineaciones sintéticas agrupadas alrededor de 120/30 (distribución de Fisher con κ ≈ 40). */
  function lineaciones() {
    var rnd = S.generadorAleatorio(5), m = G.lineaAVector(120, 30), out = [], k = 40;
    var u = G.unit(G.cross(m, [0, 0, 1])), w = G.cross(m, u);
    for (var i = 0; i < 35; i++) {
      var c = 1 + Math.log(1 - rnd() * (1 - Math.exp(-2 * k))) / k, s = Math.sqrt(Math.max(0, 1 - c * c)), f = 2 * Math.PI * rnd();
      var v = G.suma(G.escalar(m, c), G.suma(G.escalar(u, s * Math.cos(f)), G.escalar(w, s * Math.sin(f))));
      var l = G.vectorALinea(v);
      out.push(Math.round(l.trend) + " " + Math.round(l.plunge));
    }
    return out.join("\n");
  }
  /** Fallas sintéticas de un tensor conocido (σ1 = 300/10, σ3 vertical cercano, Φ = 0.4) con 8° de ruido en la estría. */
  function fallasSinteticas() {
    var e1 = G.lineaAVector(300, 10), e3 = G.lineaAVector(30, 0);
    e3 = G.unit(G.resta(e3, G.escalar(e1, G.dot(e1, e3)))); // ortogonaliza
    var e2 = G.cross(e3, e1);
    var f = S.sinteticas([e1, e2, e3], 0.4, 30, 8, 11);
    return f.map(function (x) {
      // la estría se escribe como línea del hemisferio inferior, con el sentido de la componente que domina
      var lv = G.vectorALinea(x.s), sentido = sentidoCampo(x);
      return Math.round(x.dd) + " " + Math.round(x.dip) + " " + r1(lv.trend) + " " + r1(lv.plunge) + " " + sentido;
    }).join("\n");
  }
  function sentidoCampo(x) {
    // N/I si la estría tiene más de 45° de cabeceo, D/S si tiene menos (lo que anotaría un geólogo en el campo)
    var vert = Math.abs(x.s[2]), h = Math.abs(G.dot(G.cross(x.n, x.s), [0, 0, 1]));
    if (vert >= h) return x.s[2] > 0 ? "N" : "I";
    return G.dot(G.cross(x.n, x.s), [0, 0, 1]) > 0 ? "D" : "S";
  }

  var API = { ANGELIER: ANGELIER, pliegue: pliegue, lineaciones: lineaciones, fallasSinteticas: fallasSinteticas,
    tensorSintetico: { s1: [300, 10], phi: 0.4, ruido: 8 } };
  if (esNodo) module.exports = API;
  else root.Ejemplos = API;
})(this);
