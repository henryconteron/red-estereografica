/* Estadística de orientaciones: tensor de orientación (Scheidegger, 1965; Woodcock, 1977), índices de fábrica
   (Woodcock, 1977; Vollmer, 1990), media de Fisher (1953), círculo mayor de mejor ajuste (eje π de un pliegue),
   densidad de Kamb (1959) y sus versiones suavizadas (Vollmer, 1995), y curvas de nivel por cuadrados en marcha. */
(function (root) {
  "use strict";
  var G = (typeof module !== "undefined" && module.exports) ? require("./geometria.js") : root.Geometria;

  /** Autovalores y autovectores de una matriz simétrica 3×3 (método de Jacobi). Devuelve valores en orden
      decreciente y vectores como filas unitarias. */
  function eigSim(M) {
    var a = [[M[0][0], M[0][1], M[0][2]], [M[1][0], M[1][1], M[1][2]], [M[2][0], M[2][1], M[2][2]]];
    var v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (var it = 0; it < 100; it++) {
      var off = a[0][1] * a[0][1] + a[0][2] * a[0][2] + a[1][2] * a[1][2];
      if (off < 1e-30) break;
      for (var p = 0; p < 2; p++) for (var q = p + 1; q < 3; q++) {
        if (Math.abs(a[p][q]) < 1e-300) continue;
        var th = (a[q][q] - a[p][p]) / (2 * a[p][q]);
        var t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        var c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (var k = 0; k < 3; k++) { // A = Jᵀ A J
          var akp = a[k][p], akq = a[k][q];
          a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq;
        }
        for (k = 0; k < 3; k++) {
          var apk = a[p][k], aqk = a[q][k];
          a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk;
        }
        for (k = 0; k < 3; k++) {
          var vkp = v[k][p], vkq = v[k][q];
          v[k][p] = c * vkp - s * vkq; v[k][q] = s * vkp + c * vkq;
        }
      }
    }
    var idx = [0, 1, 2].sort(function (i, j) { return a[j][j] - a[i][i]; });
    return {
      valores: idx.map(function (i) { return a[i][i]; }),
      vectores: idx.map(function (i) { return G.unit([v[0][i], v[1][i], v[2][i]]); })
    };
  }

  /** Tensor de orientación normalizado T = (1/n) Σ x xᵀ. */
  function tensorOrientacion(vs) {
    var T = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], n = vs.length;
    vs.forEach(function (x) { x = G.unit(x); for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) T[i][j] += x[i] * x[j] / n; });
    return T;
  }

  /** Análisis de autovectores con índices de fábrica. */
  function fabrica(vs) {
    var e = eigSim(tensorOrientacion(vs)), S = e.valores.map(function (x) { return Math.max(x, 0); });
    var r = {
      n: vs.length, S: S, ejes: e.vectores,
      K: (S[1] > 0 && S[2] > 0 && S[1] !== S[2]) ? Math.log(S[0] / S[1]) / Math.log(S[1] / S[2]) : (S[2] <= 0 ? 0 : Infinity),
      C: S[2] > 0 ? Math.log(S[0] / S[2]) : Infinity,
      P: S[0] - S[1], Gi: 2 * (S[1] - S[2]), R: 3 * S[2]
    };
    r.B = r.P + r.Gi;
    return r;
  }

  /** Media de Fisher (1953) de vectores (axiales si axial = true: se orientan hacia el primer autovector antes de sumar).
      Devuelve la media, R, k = (n−1)/(n−R) y el semiángulo del cono de confianza del 95 % (a95). */
  function fisher(vs, axial, p) {
    p = p || 0.05;
    var n = vs.length;
    if (n < 2) return null;
    var ref = axial ? eigSim(tensorOrientacion(vs)).vectores[0] : null;
    var s = [0, 0, 0];
    vs.forEach(function (x) { x = G.unit(x); if (ref && G.dot(x, ref) < 0) x = G.neg(x); s = G.suma(s, x); });
    var R = G.norma(s), media = G.unit(s);
    var k = n > R ? (n - 1) / (n - R) : Infinity;
    var arg = 1 - (n - R) / R * (Math.pow(1 / p, 1 / (n - 1)) - 1);
    var a95 = arg <= -1 ? 180 : Math.acos(Math.min(1, arg)) * G.DEG;
    // semiángulo que contiene el 63 % de los datos (desviación angular): θ63 ≈ 81/√k (Butler, 1992)
    return { media: media, R: R, Rbar: R / n, k: k, a95: a95, valido: arg > -1, theta63: isFinite(k) ? 81 / Math.sqrt(k) : 0 };
  }

  /** Círculo mayor que mejor ajusta un conjunto de polos (eje π = autovector menor). */
  function cicloMejorAjuste(vs) {
    var f = fabrica(vs), eje = f.ejes[2];
    var pl = G.planoDesdeNormal(eje);
    return { eje: eje, plano: pl, fabrica: f };
  }

  // ------------------------------------------------------------------ densidad
  /** Núcleos de conteo (Kamb, 1959; Vollmer, 1995). Para n datos y parámetro k (desviaciones estándar entre la
      densidad esperada de una distribución uniforme y cero), devuelve el peso de un dato a distancia angular θ
      (c = |cos θ|, datos axiales) y la media μ y desviación σ esperadas en un punto para datos uniformes. */
  function nucleo(metodo, n, k) {
    k = k || 3;
    if (metodo === "exponencial") {
      var f = 2 * (1 + n / (k * k));
      return {
        peso: function (c) { return Math.exp(f * (c - 1)); },
        // E[w] con c uniforme en [0,1] (datos axiales uniformes en la esfera): (1 − e^−f)/f
        mu: n * (1 - Math.exp(-f)) / f,
        sigma: Math.sqrt(n * ((1 - Math.exp(-2 * f)) / (2 * f) - Math.pow((1 - Math.exp(-f)) / f, 2))),
        radio: Math.acos(1 - 1 / f) * G.DEG, f: f
      };
    }
    var a = k * k / (n + k * k), c0 = 1 - a; // casquete de área relativa a (fracción del hemisferio)
    if (metodo === "kamb") {
      return {
        peso: function (c) { return c >= c0 ? 1 : 0; },
        mu: n * a, sigma: Math.sqrt(n * a * (1 - a)), radio: Math.acos(c0) * G.DEG, area: a
      };
    }
    if (metodo === "lineal") { // inverso lineal de Vollmer (1995): peso 2(c−c0)/(1−c0); media del peso = a
      var fl = 2 / (1 - c0);
      var m2 = 4 / 3 * a; // E[w²] = ∫ (2(c−c0)/a)² dc = 4a/3
      return { peso: function (c) { return c >= c0 ? fl * (c - c0) : 0; }, mu: n * a, sigma: Math.sqrt(n * (m2 - a * a)), radio: Math.acos(c0) * G.DEG, area: a };
    }
    throw new Error("método de conteo desconocido: " + metodo);
  }

  /** Densidad en una rejilla sobre la proyección. Devuelve {nx, ny, x0, dx, valores (en la unidad pedida), max}.
      unidad: "sigma" (desviaciones estándar de la densidad uniforme, como Kamb: el valor uniforme es k) o "mud"
      (múltiplos de la densidad uniforme). Los nodos fuera del círculo toman el valor del borde para cerrar las curvas. */
  function rejillaDensidad(vs, opc) {
    opc = opc || {};
    var N = opc.n || 81, tipo = opc.proyeccion || "area", metodo = opc.metodo || "exponencial", k = opc.k || 3;
    var nd = vs.length, nu = nucleo(metodo, nd, k);
    var xs = vs.map(G.unit), vals = new Float64Array(N * N), max = -Infinity, min = Infinity;
    var d = 2.08 / (N - 1), x0 = -1.04;
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) {
      var x = x0 + i * d, y = x0 + j * d;
      var v = G.desproyectar(x, y, tipo); // fuera del círculo se recorta al borde
      var s = 0;
      for (var q = 0; q < nd; q++) s += nu.peso(Math.abs(v[0] * xs[q][0] + v[1] * xs[q][1] + v[2] * xs[q][2]));
      var val = opc.unidad === "mud" ? s / nu.mu : s / nu.sigma;
      vals[j * N + i] = val;
      if (x * x + y * y <= 1) { if (val > max) max = val; if (val < min) min = val; }
    }
    return { n: N, x0: x0, d: d, valores: vals, max: max, min: min, nucleo: nu };
  }
  /** Densidad en un punto (para pruebas y para la lectura bajo el cursor). */
  function densidadEn(vs, v, opc) {
    opc = opc || {};
    var nu = nucleo(opc.metodo || "exponencial", vs.length, opc.k || 3), s = 0;
    vs.forEach(function (x) { s += nu.peso(Math.abs(G.dot(G.unit(x), G.unit(v)))); });
    return opc.unidad === "mud" ? s / nu.mu : s / nu.sigma;
  }

  // ------------------------------------------------------------------ curvas de nivel
  /** Curvas de nivel por cuadrados en marcha sobre una rejilla regular (valores[j*n+i], x = x0+i·d, y = x0+j·d).
      La rejilla se rodea de un borde con −∞ para que todas las curvas queden cerradas (sirven como polígonos de relleno). */
  function curvas(rej, nivel) {
    var n = rej.n, V = rej.valores;
    function val(i, j) { return (i < 0 || j < 0 || i >= n || j >= n) ? -Infinity : V[j * n + i]; }
    function pos(i, j) { return [rej.x0 + i * rej.d, rej.x0 + j * rej.d]; }
    function interp(i1, j1, i2, j2) {
      var a = val(i1, j1), b = val(i2, j2), p1 = pos(i1, j1), p2 = pos(i2, j2);
      var t;
      if (!isFinite(a)) t = 0; else if (!isFinite(b)) t = 1; else t = (nivel - a) / (b - a);
      if (!isFinite(a) || !isFinite(b)) { // borde: el punto queda sobre el nodo interior
        t = isFinite(a) ? 0 : 1;
      }
      return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
    }
    // aristas: clave única por arista de celda
    function claveH(i, j) { return "h" + i + "_" + j; } // arista (i,j)-(i+1,j)
    function claveV(i, j) { return "v" + i + "_" + j; } // arista (i,j)-(i,j+1)
    var segs = [];
    for (var j = -1; j < n; j++) for (var i = -1; i < n; i++) {
      var a = val(i, j) >= nivel, b = val(i + 1, j) >= nivel, c = val(i + 1, j + 1) >= nivel, dd = val(i, j + 1) >= nivel;
      var caso = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (dd ? 8 : 0);
      if (caso === 0 || caso === 15) continue;
      var E = { s: [claveH(i, j), function () { return interp(i, j, i + 1, j); }],
                e: [claveV(i + 1, j), function () { return interp(i + 1, j, i + 1, j + 1); }],
                n: [claveH(i, j + 1), function () { return interp(i, j + 1, i + 1, j + 1); }],
                o: [claveV(i, j), function () { return interp(i, j, i, j + 1); }] };
      var pares;
      switch (caso) {
        case 1: case 14: pares = [["s", "o"]]; break;
        case 2: case 13: pares = [["s", "e"]]; break;
        case 3: case 12: pares = [["o", "e"]]; break;
        case 4: case 11: pares = [["e", "n"]]; break;
        case 6: case 9: pares = [["s", "n"]]; break;
        case 7: case 8: pares = [["o", "n"]]; break;
        case 5: case 10: {
          var vs4 = [val(i, j), val(i + 1, j), val(i + 1, j + 1), val(i, j + 1)].filter(isFinite);
          var centro = vs4.length === 4 ? (vs4[0] + vs4[1] + vs4[2] + vs4[3]) / 4 >= nivel : false;
          if (caso === 5) pares = centro ? [["s", "e"], ["n", "o"]] : [["s", "o"], ["e", "n"]];
          else pares = centro ? [["s", "o"], ["e", "n"]] : [["s", "e"], ["n", "o"]];
          break;
        }
      }
      pares.forEach(function (pr) { segs.push([E[pr[0]][0], E[pr[0]][1](), E[pr[1]][0], E[pr[1]][1]()]); });
    }
    // unir segmentos en polilíneas por sus claves de arista
    var porClave = {};
    segs.forEach(function (s, k) { (porClave[s[0]] = porClave[s[0]] || []).push(k); (porClave[s[2]] = porClave[s[2]] || []).push(k); });
    var usado = new Uint8Array(segs.length), lineas = [];
    for (var k0 = 0; k0 < segs.length; k0++) {
      if (usado[k0]) continue;
      usado[k0] = 1;
      var linea = [segs[k0][1], segs[k0][3]], extremo = segs[k0][2], inicio = segs[k0][0];
      var avanzar = function (clave, alFinal) {
        for (;;) {
          var cand = (porClave[clave] || []).filter(function (q) { return !usado[q]; });
          if (!cand.length) return;
          var q = cand[0]; usado[q] = 1;
          var sq = segs[q], sig, p;
          if (sq[0] === clave) { sig = sq[2]; p = sq[3]; } else { sig = sq[0]; p = sq[1]; }
          if (alFinal) linea.push(p); else linea.unshift(p);
          clave = sig;
        }
      };
      avanzar(extremo, true);
      avanzar(inicio, false);
      lineas.push(linea);
    }
    return lineas;
  }

  /** Niveles de contorno automáticos: de 'desde' en pasos de 'paso' hasta el máximo. */
  function niveles(max, desde, paso) {
    var out = [];
    for (var v = desde; v <= max + 1e-9 && out.length < 40; v += paso) out.push(+v.toFixed(6));
    return out;
  }

  var API = { eigSim: eigSim, tensorOrientacion: tensorOrientacion, fabrica: fabrica, fisher: fisher, cicloMejorAjuste: cicloMejorAjuste,
    nucleo: nucleo, rejillaDensidad: rejillaDensidad, densidadEn: densidadEn, curvas: curvas, niveles: niveles };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.Estadistica = API;
})(this);
