/* Análisis de fallas con estrías y paleoesfuerzos.
   Convenciones: esfuerzo de compresión positivo, σ1 ≥ σ2 ≥ σ3. Para cada falla, n es la normal que apunta hacia el bloque
   de techo y s el vector unitario del deslizamiento del techo respecto del muro. Con un tensor σ, el deslizamiento
   predicho (hipótesis de Wallace, 1951, y Bott, 1959) es paralelo a  −[σn − (nᵀσn) n].
   Φ = (σ2 − σ3)/(σ1 − σ3) (Angelier, 1979; Delvaux y Sperner, 2003 lo llaman R). */
(function (root) {
  "use strict";
  var esNodo = typeof module !== "undefined" && module.exports;
  var G = esNodo ? require("./geometria.js") : root.Geometria;
  var E = esNodo ? require("./estadistica.js") : root.Estadistica;

  function mulMV(M, v) { return [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]]; }

  /** Tensor a partir de ejes principales (filas unitarias e1, e2, e3) y valores (σ1, σ2, σ3). */
  function tensorDesdeEjes(ejes, vals) {
    var T = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (var k = 0; k < 3; k++) for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) T[i][j] += vals[k] * ejes[k][i] * ejes[k][j];
    return T;
  }
  /** Tensor reducido normalizado (σ1 = 1, σ2 = Φ, σ3 = 0). */
  function tensorReducido(ejes, phi) { return tensorDesdeEjes(ejes, [1, phi, 0]); }

  /** Componentes en una falla: esfuerzo normal, de cizalla, dirección de deslizamiento predicha y ángulo de desajuste. */
  function resolver(T, n, s) {
    var t = mulMV(T, n), sn = G.dot(n, t);
    var tau = [t[0] - sn * n[0], t[1] - sn * n[1], t[2] - sn * n[2]];
    var mt = G.norma(tau);
    var pred = mt > 0 ? [-tau[0] / mt, -tau[1] / mt, -tau[2] / mt] : null;
    var r = { sn: sn, tau: mt, pred: pred };
    if (s && pred) r.desajuste = G.angulo(s, pred);
    return r;
  }

  /** Separa un tensor simétrico en ejes principales (compresión positiva) y Φ. */
  function principales(T) {
    var e = E.eigSim(T), v = e.valores;
    var phi = (v[0] - v[2]) > 0 ? (v[1] - v[2]) / (v[0] - v[2]) : NaN;
    return { ejes: e.vectores, valores: v, phi: phi };
  }

  // ------------------------------------------------------------------ inversión lineal de Michael (1984)
  /** Mínimos cuadrados de Michael (1984): supone |τ| igual en todas las fallas (=1) y traza nula.
      Incógnitas t = (σ11, σ12, σ13, σ22, σ23), con σ33 = −σ11 − σ22. Devuelve el tensor desviador. */
  function michael(fallas) {
    var AtA = [], Atb = [0, 0, 0, 0, 0];
    for (var i = 0; i < 5; i++) AtA.push([0, 0, 0, 0, 0]);
    // Cada columna de A es la cizalla predicha −[σn − (nᵀσn)n] para el tensor base de esa incógnita (el problema es lineal en σ).
    var BASES = [
      [[1, 0, 0], [0, 0, 0], [0, 0, -1]], [[0, 1, 0], [1, 0, 0], [0, 0, 0]], [[0, 0, 1], [0, 0, 0], [1, 0, 0]],
      [[0, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 0, 0], [0, 0, 1], [0, 1, 0]]
    ];
    fallas.forEach(function (f) {
      var n = f.n, s = f.s;
      var cols = BASES.map(function (Bm) {
        var t = mulMV(Bm, n), sn = G.dot(n, t);
        return [-(t[0] - sn * n[0]), -(t[1] - sn * n[1]), -(t[2] - sn * n[2])];
      });
      for (var r = 0; r < 3; r++) {
        var a = cols.map(function (c) { return c[r]; }), b = s[r];
        for (var p = 0; p < 5; p++) { Atb[p] += a[p] * b; for (var q = 0; q < 5; q++) AtA[p][q] += a[p] * a[q]; }
      }
    });
    var t = resolverSistema(AtA, Atb);
    if (!t) return null;
    var T = [[t[0], t[1], t[2]], [t[1], t[3], t[4]], [t[2], t[4], -t[0] - t[3]]];
    return T;
  }
  /** Eliminación gaussiana con pivoteo parcial. */
  function resolverSistema(A, b) {
    var n = b.length, M = A.map(function (f, i) { return f.slice().concat([b[i]]); });
    for (var c = 0; c < n; c++) {
      var piv = c;
      for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      if (Math.abs(M[piv][c]) < 1e-12) return null;
      var tmp = M[c]; M[c] = M[piv]; M[piv] = tmp;
      for (r = c + 1; r < n; r++) { var f = M[r][c] / M[c][c]; for (var k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    var x = new Array(n);
    for (r = n - 1; r >= 0; r--) { var s = M[r][n]; for (k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
    return x;
  }

  // ------------------------------------------------------------------ búsqueda directa del mínimo desajuste
  /** Función objetivo: media de sin²(α/2) = (1 − cos α)/2 (Angelier, 1979; función f2 de Delvaux y Sperner, 2003). */
  function costo(fallas, ejes, phi) {
    var c = 0;
    for (var k = 0; k < fallas.length; k++) {
      var f = fallas[k], n = f.n, s = f.s;
      var n1 = G.dot(n, ejes[0]), n2 = G.dot(n, ejes[1]), s1 = G.dot(s, ejes[0]), s2 = G.dot(s, ejes[1]);
      var sn = n1 * n1 + phi * n2 * n2, t2 = n1 * n1 + phi * phi * n2 * n2 - sn * sn;
      var cosA = t2 > 1e-24 ? -(n1 * s1 + phi * n2 * s2) / Math.sqrt(t2) : 0;
      c += (1 - cosA) / 2;
    }
    return c / fallas.length;
  }
  /** Ejes a partir de tres ángulos (σ1: dirección y ángulo desde la vertical; ψ: giro de σ2 alrededor de σ1). */
  function ejesDesdeAngulos(tr, th, psi) {
    var e1 = [Math.sin(th) * Math.cos(tr), Math.sin(th) * Math.sin(tr), Math.cos(th)];
    var ref = Math.abs(e1[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
    var u = G.unit(G.cross(e1, ref)), w = G.cross(e1, u);
    var e2 = G.suma(G.escalar(u, Math.cos(psi)), G.escalar(w, Math.sin(psi)));
    return [e1, e2, G.cross(e1, e2)];
  }
  /** Puntos casi uniformes sobre el hemisferio inferior (espiral de Fibonacci). */
  function fibonacciHemisferio(m) {
    var out = [], ga = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < m; i++) {
      var z = (i + 0.5) / m, r = Math.sqrt(1 - z * z), a = i * ga;
      out.push([r * Math.cos(a), r * Math.sin(a), z]);
    }
    return out;
  }
  /** Rotación pequeña de los ejes con un vector de rotación (Rodrigues). */
  function rotar(v, w) {
    var th = G.norma(w);
    if (th < 1e-15) return v;
    var k = G.escalar(w, 1 / th), c = Math.cos(th), s = Math.sin(th);
    return G.suma(G.suma(G.escalar(v, c), G.escalar(G.cross(k, v), s)), G.escalar(k, G.dot(k, v) * (1 - c)));
  }
  /** Nelder–Mead en 4 dimensiones (rotación de los ejes + Φ). */
  function refinar(fallas, ejes0, phi0, iter) {
    iter = iter || 600;
    function f(x) {
      var phi = x[3]; if (phi < 0 || phi > 1) return 10 + Math.abs(phi - Math.min(1, Math.max(0, phi)));
      var w = [x[0], x[1], x[2]];
      return costo(fallas, [rotar(ejes0[0], w), rotar(ejes0[1], w), rotar(ejes0[2], w)], phi);
    }
    var paso = [0.05, 0.05, 0.05, 0.08];
    var simp = [[0, 0, 0, phi0]];
    for (var i = 0; i < 4; i++) { var p = simp[0].slice(); p[i] += (i === 3 && phi0 > 0.9) ? -paso[i] : paso[i]; simp.push(p); }
    var fv = simp.map(f);
    for (var it = 0; it < iter; it++) {
      var ord = [0, 1, 2, 3, 4].sort(function (a, b) { return fv[a] - fv[b]; });
      simp = ord.map(function (k) { return simp[k]; }); fv = ord.map(function (k) { return fv[k]; });
      if (Math.abs(fv[4] - fv[0]) < 1e-13 && it > 50) break;
      var c = [0, 0, 0, 0];
      for (i = 0; i < 4; i++) for (var d = 0; d < 4; d++) c[d] += simp[i][d] / 4;
      var xr = c.map(function (v, d) { return v + (v - simp[4][d]); }), fr = f(xr);
      if (fr < fv[0]) {
        var xe = c.map(function (v, d) { return v + 2 * (v - simp[4][d]); }), fe = f(xe);
        if (fe < fr) { simp[4] = xe; fv[4] = fe; } else { simp[4] = xr; fv[4] = fr; }
      } else if (fr < fv[3]) { simp[4] = xr; fv[4] = fr; }
      else {
        var xc = c.map(function (v, d) { return v + 0.5 * (simp[4][d] - v); }), fc = f(xc);
        if (fc < fv[4]) { simp[4] = xc; fv[4] = fc; }
        else for (i = 1; i < 5; i++) { simp[i] = simp[i].map(function (v, d) { return simp[0][d] + 0.5 * (v - simp[0][d]); }); fv[i] = f(simp[i]); }
      }
    }
    var b = simp[0], w = [b[0], b[1], b[2]];
    var ej = [rotar(ejes0[0], w), rotar(ejes0[1], w), rotar(ejes0[2], w)];
    // reortonormaliza
    ej[0] = G.unit(ej[0]); ej[1] = G.unit(G.resta(ej[1], G.escalar(ej[0], G.dot(ej[0], ej[1])))); ej[2] = G.cross(ej[0], ej[1]);
    return { ejes: ej, phi: Math.min(1, Math.max(0, b[3])), costo: fv[0] };
  }
  /** Búsqueda en rejilla (σ1 sobre el hemisferio, giro de σ2, Φ) seguida de un refinamiento local de los mejores candidatos. */
  function busquedaDirecta(fallas, opc) {
    opc = opc || {};
    var puntos = fibonacciHemisferio(opc.puntos || 700), giros = opc.giros || 36, nphi = opc.nphi || 11;
    var mejores = [];
    function anotar(c, ej, phi) {
      mejores.push({ c: c, ejes: ej, phi: phi });
      if (mejores.length > 60) { mejores.sort(function (a, b) { return a.c - b.c; }); mejores.length = 30; }
    }
    var nf = fallas.length, N1 = new Float64Array(nf), N2 = new Float64Array(nf), S1 = new Float64Array(nf), S2 = new Float64Array(nf);
    puntos.forEach(function (e1) {
      var ref = Math.abs(e1[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
      var u = G.unit(G.cross(e1, ref)), w = G.cross(e1, u);
      for (var g = 0; g < giros; g++) {
        var psi = Math.PI * g / giros, e2 = G.suma(G.escalar(u, Math.cos(psi)), G.escalar(w, Math.sin(psi)));
        for (var k = 0; k < nf; k++) {
          var n = fallas[k].n, s = fallas[k].s;
          N1[k] = n[0] * e1[0] + n[1] * e1[1] + n[2] * e1[2]; N2[k] = n[0] * e2[0] + n[1] * e2[1] + n[2] * e2[2];
          S1[k] = s[0] * e1[0] + s[1] * e1[1] + s[2] * e1[2]; S2[k] = s[0] * e2[0] + s[1] * e2[1] + s[2] * e2[2];
        }
        for (var q = 0; q < nphi; q++) {
          var phi = q / (nphi - 1), c = 0;
          for (k = 0; k < nf; k++) {
            var sn = N1[k] * N1[k] + phi * N2[k] * N2[k], t2 = N1[k] * N1[k] + phi * phi * N2[k] * N2[k] - sn * sn;
            c += t2 > 1e-24 ? (1 + (N1[k] * S1[k] + phi * N2[k] * S2[k]) / Math.sqrt(t2)) / 2 : 0.5;
          }
          c /= nf;
          if (mejores.length < 30 || c < mejores[mejores.length - 1].c) anotar(c, [e1, e2, G.cross(e1, e2)], phi);
        }
      }
    });
    mejores.sort(function (a, b) { return a.c - b.c; });
    var inicios = [];
    mejores.forEach(function (m) { // candidatos distintos entre sí
      if (inicios.length >= (opc.inicios || 6)) return;
      if (inicios.every(function (o) { return G.anguloEjes(o.ejes[0], m.ejes[0]) > 8 || G.anguloEjes(o.ejes[2], m.ejes[2]) > 8 || Math.abs(o.phi - m.phi) > 0.15; })) inicios.push(m);
    });
    if (opc.extra) opc.extra.forEach(function (x) { inicios.push(x); });
    var mejor = null;
    inicios.forEach(function (m) {
      var r = refinar(fallas, m.ejes, m.phi);
      if (!mejor || r.costo < mejor.costo) mejor = r;
    });
    return mejor;
  }

  // ------------------------------------------------------------------ resultados comunes
  /** Normaliza la salida: ejes con σ1, σ2, σ3, Φ, desajustes, régimen y SHmax. */
  function describir(ejes, phi, fallas) {
    var T = tensorReducido(ejes, phi);
    var des = fallas.map(function (f) { return resolver(T, f.n, f.s); });
    var a = des.map(function (d) { return d.desajuste; }).filter(isFinite);
    var media = a.reduce(function (x, y) { return x + y; }, 0) / (a.length || 1);
    var ord = a.slice().sort(function (x, y) { return x - y; });
    var mediana = ord.length ? (ord.length % 2 ? ord[(ord.length - 1) / 2] : (ord[ord.length / 2 - 1] + ord[ord.length / 2]) / 2) : NaN;
    return {
      ejes: ejes, phi: phi, tensor: T,
      lineas: ejes.map(G.vectorALinea),
      fallas: des, desajusteMedio: media, desajusteMediana: mediana,
      rms: Math.sqrt(a.reduce(function (x, y) { return x + y * y; }, 0) / (a.length || 1)),
      regimen: regimen(ejes, phi), shmax: shmax(ejes, phi)
    };
  }

  /** Índice de régimen R' (Delvaux et al., 1997): R' = Φ si σ1 es el eje más vertical, 2 − Φ si lo es σ2, 2 + Φ si lo es σ3. */
  function regimen(ejes, phi) {
    var vert = ejes.map(function (e) { return Math.abs(e[2]); });
    var k = vert.indexOf(Math.max.apply(null, vert));
    var Rp = k === 0 ? phi : (k === 1 ? 2 - phi : 2 + phi);
    var nombre;
    if (Rp < 0.25) nombre = "extensión radial";
    else if (Rp < 0.75) nombre = "extensión pura";
    else if (Rp < 1.25) nombre = "extensión con desgarre (transtensión)";
    else if (Rp < 1.75) nombre = "desgarre puro";
    else if (Rp < 2.25) nombre = "compresión con desgarre (transpresión)";
    else if (Rp < 2.75) nombre = "compresión pura";
    else nombre = "compresión radial";
    var incl = Math.asin(Math.min(1, vert[k])) * G.DEG;
    return { Rprima: Rp, nombre: nombre, ejeVertical: k + 1, inmersionEjeVertical: incl };
  }

  /** Dirección del esfuerzo horizontal máximo (Lund y Townend, 2007, ecs. 6–7) para el tensor reducido (σ1=1, σ2=Φ, σ3=0). */
  function shmax(ejes, phi) {
    var S = [1, phi, 0], num = 0, den = 0;
    for (var k = 0; k < 3; k++) {
      var sN = ejes[k][0], sE = ejes[k][1];
      num += 2 * S[k] * sN * sE; den += S[k] * (sN * sN - sE * sE);
    }
    if (Math.abs(num) < 1e-14 && Math.abs(den) < 1e-14) return { azimut: NaN, indefinido: true };
    var a = 0.5 * Math.atan2(num, den);
    function Sn(al) { var c = Math.cos(al), s = Math.sin(al), t = 0; for (var k = 0; k < 3; k++) { var p = ejes[k][0] * c + ejes[k][1] * s; t += S[k] * p * p; } return t; }
    if (Sn(a + Math.PI / 2) > Sn(a)) a += Math.PI / 2;
    var az = G.az360(a * G.DEG); if (az >= 180) az -= 180;
    // diferencia entre los esfuerzos horizontales: si es casi nula, la dirección no está definida
    var dif = Math.abs(Sn(a) - Sn(a + Math.PI / 2));
    return { azimut: az, diferencia: dif, indefinido: dif < 0.02 };
  }

  // ------------------------------------------------------------------ cinemática
  /** Ejes P, T y B de cada falla (P y T a 45° del plano, en el plano de movimiento; Marrett y Allmendinger, 1990). */
  function ejesPT(f) {
    var n = f.n, s = f.s;
    return { P: G.unit(G.resta(n, s)), T: G.unit(G.suma(n, s)), B: G.unit(G.cross(n, s)) };
  }
  /** Ejes cinemáticos medios ("Bingham enlazado", Marrett y Allmendinger, 1990; Allmendinger et al., 2012):
      autovectores de M = Σ (n sᵀ + s nᵀ)/2. El autovalor mayor da T (extensión) y el menor P (acortamiento). */
  function binghamEnlazado(fallas) {
    var M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    fallas.forEach(function (f) { for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) M[i][j] += (f.n[i] * f.s[j] + f.s[i] * f.n[j]) / 2 / fallas.length; });
    var e = E.eigSim(M);
    return { T: e.vectores[0], B: e.vectores[1], P: e.vectores[2], valores: e.valores,
      // solución de plano de falla equivalente: los dos planos a 45° de P y T
      planos: [G.planoDesdeNormal(G.unit(G.suma(e.vectores[0], e.vectores[2]))), G.planoDesdeNormal(G.unit(G.resta(e.vectores[0], e.vectores[2])))] };
  }
  /** Diedros rectos (Angelier y Mechler, 1977): porcentaje de fallas para las que la dirección v cae en el diedro de acortamiento (P). */
  function diedroP(f, v) { return G.dot(v, f.n) * G.dot(v, f.s) < 0; }
  function rejillaDiedros(fallas, opc) {
    opc = opc || {};
    var N = opc.n || 81, tipo = opc.proyeccion || "area", vals = new Float64Array(N * N), d = 2.08 / (N - 1), x0 = -1.04;
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) {
      var v = G.desproyectar(x0 + i * d, x0 + j * d, tipo), c = 0;
      for (var k = 0; k < fallas.length; k++) if (diedroP(fallas[k], v)) c++;
      vals[j * N + i] = 100 * c / fallas.length;
    }
    // máximos y mínimos sobre el hemisferio completo (rejilla de Fibonacci densa)
    var pts = fibonacciHemisferio(opc.puntosMax || 4000), mx = -1, mn = 101, vmx = [], vmn = [];
    pts.forEach(function (v) {
      var c = 0; for (var k = 0; k < fallas.length; k++) if (diedroP(fallas[k], v)) c++;
      c = 100 * c / fallas.length;
      if (c > mx) { mx = c; vmx = [v]; } else if (c === mx) vmx.push(v);
      if (c < mn) { mn = c; vmn = [v]; } else if (c === mn) vmn.push(v);
    });
    return { n: N, x0: x0, d: d, valores: vals, max: mx, min: mn, centroP: E.fabrica(vmx).ejes[0], centroT: E.fabrica(vmn).ejes[0], nP: vmx.length, nT: vmn.length };
  }

  // ------------------------------------------------------------------ remuestreo (Michael, 1987)
  function generadorAleatorio(semilla) {
    var a = semilla >>> 0 || 1;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  /** Remuestreo con reemplazo. metodo: "michael" o "directa" (refina desde la mejor solución). */
  function remuestreo(fallas, mejor, metodo, B, semilla) {
    var rnd = generadorAleatorio(semilla || 12345), out = [];
    for (var b = 0; b < B; b++) {
      var m = [];
      for (var k = 0; k < fallas.length; k++) m.push(fallas[Math.floor(rnd() * fallas.length)]);
      var ejes, phi;
      if (metodo === "michael") {
        var T = michael(m); if (!T) continue;
        var p = principales(T); ejes = p.ejes; phi = p.phi;
      } else {
        var r = refinar(m, mejor.ejes, mejor.phi, 300); ejes = r.ejes; phi = r.phi;
      }
      out.push({ ejes: ejes, phi: phi });
    }
    // intervalos: ángulo de cada eje remuestreado con el eje de la mejor solución; percentil 95
    function pct(arr, q) { var o = arr.slice().sort(function (a, b) { return a - b; }); if (!o.length) return NaN; var i = (o.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return o[lo] + (o[hi] - o[lo]) * (i - lo); }
    var conos = [0, 1, 2].map(function (k) { return pct(out.map(function (o) { return G.anguloEjes(o.ejes[k], mejor.ejes[k]); }), 0.95); });
    var phis = out.map(function (o) { return o.phi; });
    return { muestras: out, conos: conos, phi025: pct(phis, 0.025), phi975: pct(phis, 0.975), B: out.length };
  }

  /** Análisis completo de un conjunto de fallas con sentido conocido. */
  function invertir(fallas, opc) {
    opc = opc || {};
    var usadas = fallas.filter(function (f) { return f.s; });
    if (usadas.length < 4) return { error: "Hacen falta al menos 4 fallas con sentido de movimiento conocido (hay " + usadas.length + ")." };
    var res = { n: usadas.length };
    var Tm = michael(usadas);
    if (Tm) {
      var pm = principales(Tm);
      res.michael = describir(pm.ejes, pm.phi, usadas);
      res.michael.tauMedia = usadas.reduce(function (a, f) { return a + resolver(Tm, f.n, f.s).tau; }, 0) / usadas.length;
    }
    var extra = res.michael ? [{ ejes: res.michael.ejes, phi: res.michael.phi }] : [];
    var bd = busquedaDirecta(usadas, { extra: extra, puntos: opc.puntos, giros: opc.giros, nphi: opc.nphi });
    res.directa = describir(bd.ejes, bd.phi, usadas);
    res.directa.costo = bd.costo;
    if (opc.B) {
      if (res.michael) res.michael.remuestreo = remuestreo(usadas, res.michael, "michael", opc.B, opc.semilla);
      res.directa.remuestreo = remuestreo(usadas, res.directa, "directa", Math.min(opc.B, opc.Bdirecta || 300), opc.semilla);
    }
    res.cinematica = binghamEnlazado(usadas);
    return res;
  }

  /** Datos sintéticos: fallas con deslizamiento exactamente paralelo a la cizalla resuelta de un tensor dado,
      más ruido angular opcional en la estría (grados, distribución normal en el plano). */
  function sinteticas(ejes, phi, m, ruido, semilla) {
    var rnd = generadorAleatorio(semilla || 7), T = tensorReducido(ejes, phi), out = [];
    function normal() { var u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    while (out.length < m) {
      var z = rnd(), a = 2 * Math.PI * rnd(), r = Math.sqrt(1 - z * z);
      var n = [r * Math.cos(a), r * Math.sin(a), -z]; // normal hacia arriba
      var rr = resolver(T, n, null);
      if (rr.tau < 0.15) continue; // planos con poca cizalla: no se reactivarían
      var s = rr.pred;
      if (ruido) { var b = G.cross(n, s), g = normal() * ruido * G.RAD; s = G.unit(G.suma(G.escalar(s, Math.cos(g)), G.escalar(b, Math.sin(g)))); }
      var pl = G.planoDesdeNormal(n);
      out.push({ dd: pl.dd, dip: pl.dip, n: G.normalPlano(pl.dd, pl.dip), s: s });
    }
    return out;
  }

  var API = { tensorDesdeEjes: tensorDesdeEjes, tensorReducido: tensorReducido, resolver: resolver, principales: principales,
    michael: michael, costo: costo, ejesDesdeAngulos: ejesDesdeAngulos, refinar: refinar, busquedaDirecta: busquedaDirecta,
    describir: describir, regimen: regimen, shmax: shmax, ejesPT: ejesPT, binghamEnlazado: binghamEnlazado, diedroP: diedroP,
    rejillaDiedros: rejillaDiedros, remuestreo: remuestreo, invertir: invertir, sinteticas: sinteticas, fibonacciHemisferio: fibonacciHemisferio,
    generadorAleatorio: generadorAleatorio };
  if (esNodo) module.exports = API;
  else root.Esfuerzos = API;
})(this);
