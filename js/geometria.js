/* Geometría de orientaciones: vectores, conversiones de notación y proyecciones.
   Convención: vectores unitarios en el sistema Norte–Este–Abajo (NED), x = Norte, y = Este, z = Abajo.
   Una línea es (dirección de inmersión, inmersión) en grados; un plano es (dirección de buzamiento, buzamiento).
   Proyección en el hemisferio inferior; red de igual área (Schmidt/Lambert) o de igual ángulo (Wulff). */
(function (root) {
  "use strict";
  var RAD = Math.PI / 180, DEG = 180 / Math.PI;

  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norma(a) { return Math.sqrt(dot(a, a)); }
  function unit(a) { var n = norma(a); return n > 0 ? [a[0] / n, a[1] / n, a[2] / n] : [0, 0, 0]; }
  function escalar(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function suma(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function resta(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function neg(a) { return [-a[0], -a[1], -a[2]]; }
  function az360(a) { a = a % 360; if (a < 0) a += 360; return a; }
  /** Ángulo entre dos vectores en grados (0–180). */
  function angulo(a, b) { var c = dot(unit(a), unit(b)); return Math.acos(Math.max(-1, Math.min(1, c))) * DEG; }
  /** Ángulo entre dos ejes (sin sentido) en grados (0–90). */
  function anguloEjes(a, b) { var c = Math.abs(dot(unit(a), unit(b))); return Math.acos(Math.min(1, c)) * DEG; }

  /** Línea (dirección, inmersión) → vector unitario NED (apunta hacia abajo si la inmersión es positiva). */
  function lineaAVector(trend, plunge) {
    var t = trend * RAD, p = plunge * RAD;
    return [Math.cos(p) * Math.cos(t), Math.cos(p) * Math.sin(t), Math.sin(p)];
  }
  /** Vector → línea en el hemisferio inferior (invierte el vector si apunta hacia arriba). */
  function vectorALinea(v) {
    v = unit(v);
    if (v[2] < 0 || (v[2] === 0 && (v[0] < 0 || (v[0] === 0 && v[1] < 0)))) v = neg(v);
    var p = Math.asin(Math.max(-1, Math.min(1, v[2]))) * DEG;
    var t = (Math.abs(v[0]) < 1e-12 && Math.abs(v[1]) < 1e-12) ? 0 : az360(Math.atan2(v[1], v[0]) * DEG);
    return { trend: t, plunge: p };
  }
  /** Vector → dirección e inmersión con signo (inmersión negativa = hacia arriba). */
  function vectorADireccion(v) {
    v = unit(v);
    var p = Math.asin(Math.max(-1, Math.min(1, v[2]))) * DEG;
    var t = (Math.abs(v[0]) < 1e-12 && Math.abs(v[1]) < 1e-12) ? 0 : az360(Math.atan2(v[1], v[0]) * DEG);
    return { trend: t, plunge: p };
  }
  /** Normal del plano (dirección de buzamiento dd, buzamiento dip) que apunta hacia arriba,
      es decir, hacia el bloque de techo. Para dip = 90 apunta hacia dd. */
  function normalPlano(dd, dip) {
    var a = dd * RAD, d = dip * RAD;
    return [Math.sin(d) * Math.cos(a), Math.sin(d) * Math.sin(a), -Math.cos(d)];
  }
  /** Polo del plano (normal hacia abajo) como vector. */
  function poloPlano(dd, dip) { return neg(normalPlano(dd, dip)); }
  /** Polo → plano. */
  function planoDesdePolo(v) {
    var l = vectorALinea(v);
    return { dd: az360(l.trend + 180), dip: 90 - l.plunge };
  }
  /** Normal (en cualquier sentido) → plano (dirección de buzamiento, buzamiento). */
  function planoDesdeNormal(n) { return planoDesdePolo(n); }
  /** Vector del rumbo (regla de la mano derecha: el plano buza a la derecha). */
  function vectorRumbo(dd) { var s = (dd - 90) * RAD; return [Math.cos(s), Math.sin(s), 0]; }
  /** Vector de la línea de máxima pendiente (hacia abajo). */
  function vectorBuzamiento(dd, dip) { return lineaAVector(dd, dip); }

  /** Vector de deslizamiento del bloque de techo a partir del rake (convención de Aki y Richards, 1980):
      rumbo φ con la regla de la mano derecha, rake λ en (−180, 180]; λ > 0 inverso, λ < 0 normal, 0 sinestral, 180 dextral. */
  function vectorRake(rumbo, dip, rake) {
    var f = rumbo * RAD, d = dip * RAD, l = rake * RAD;
    return [Math.cos(l) * Math.cos(f) + Math.sin(l) * Math.cos(d) * Math.sin(f),
            Math.cos(l) * Math.sin(f) - Math.sin(l) * Math.cos(d) * Math.cos(f),
            -Math.sin(l) * Math.sin(d)];
  }
  /** Rake (Aki y Richards) de un vector de deslizamiento del techo contenido en el plano. */
  function rakeDeVector(dd, dip, s) {
    var u = vectorRumbo(dd), w = neg(vectorBuzamiento(dd, dip)); // w = hacia arriba según el buzamiento
    return Math.atan2(dot(s, w), dot(s, u)) * DEG;
  }

  // ---------------------------------------------------------------- proyecciones
  /** Proyecta un vector en el hemisferio inferior. Devuelve {x, y} en una red de radio 1, con x hacia el Este e y hacia el Norte. */
  function proyectar(v, tipo) {
    v = unit(v);
    if (v[2] < 0) v = neg(v);
    var h = Math.sqrt(v[0] * v[0] + v[1] * v[1]);
    var th = Math.atan2(h, v[2]); // ángulo desde la vertical
    var r = tipo === "angulo" ? Math.tan(th / 2) : Math.SQRT2 * Math.sin(th / 2);
    if (h < 1e-15) return { x: 0, y: 0 };
    return { x: r * v[1] / h, y: r * v[0] / h };
  }
  /** Inversa de la proyección: punto de la red (radio 1) → vector del hemisferio inferior. */
  function desproyectar(x, y, tipo) {
    var rho = Math.sqrt(x * x + y * y);
    if (rho > 1) { x /= rho; y /= rho; rho = 1; }
    var th = tipo === "angulo" ? 2 * Math.atan(rho) : 2 * Math.asin(Math.min(1, rho / Math.SQRT2));
    if (rho < 1e-15) return [0, 0, 1];
    var s = Math.sin(th);
    return [s * y / rho, s * x / rho, Math.cos(th)];
  }
  /** Puntos de un círculo mayor (plano) en el hemisferio inferior, desde el rumbo hasta el rumbo opuesto. */
  function circuloMayor(dd, dip, n) {
    n = n || 90;
    var u = vectorRumbo(dd), w = vectorBuzamiento(dd, dip), out = [];
    for (var i = 0; i <= n; i++) {
      var f = Math.PI * i / n;
      out.push(suma(escalar(u, Math.cos(f)), escalar(w, Math.sin(f))));
    }
    return out;
  }
  /** Círculo menor (cono) de semiángulo a (grados) alrededor del eje e. Devuelve tramos de vectores en el hemisferio inferior
      (se corta donde el cono cruza el círculo primitivo). */
  function circuloMenor(e, a, n) {
    n = n || 120;
    e = unit(e);
    var ref = Math.abs(e[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    var p = unit(cross(e, ref)), q = cross(e, p), ca = Math.cos(a * RAD), sa = Math.sin(a * RAD);
    var tramos = [], actual = [], previo = null;
    for (var i = 0; i <= n; i++) {
      var f = 2 * Math.PI * i / n;
      var v = suma(escalar(e, ca), suma(escalar(p, sa * Math.cos(f)), escalar(q, sa * Math.sin(f))));
      var abajo = v[2] >= 0;
      if (previo !== null && abajo !== previo) {
        // cruce del primitivo: cierra el tramo en el punto horizontal
        if (actual.length) tramos.push(actual);
        actual = [];
      }
      actual.push(abajo ? v : neg(v));
      previo = abajo;
    }
    if (actual.length) tramos.push(actual);
    return tramos;
  }

  // ---------------------------------------------------------------- lectura de notaciones
  /** Lee un azimut: número (0–360) o rumbo por cuadrantes (N30E, S45W, N10O, S80E). Devuelve NaN si no puede. */
  function leerAzimut(t) {
    t = String(t).trim().toUpperCase().replace(",", ".");
    if (/^[+-]?\d+(\.\d+)?$/.test(t)) return parseFloat(t);
    var m = /^([NS])\s*(\d+(?:\.\d+)?)\s*([EOW])$/.exec(t);
    if (!m) { if (/^[NS]$/.test(t)) return t === "N" ? 0 : 180; if (/^[EOW]$/.test(t)) return t === "E" ? 90 : 270; return NaN; }
    var a = parseFloat(m[2]); if (a > 90) return NaN;
    var este = m[3] === "E";
    if (m[1] === "N") return este ? a : az360(360 - a);
    return este ? 180 - a : 180 + a;
  }
  /** Azimut central de un cuadrante o punto cardinal (N, NE, E, SE, S, SW/SO, W/O, NW/NO). */
  var CUADRANTES = { N: 0, NNE: 22.5, NE: 45, ENE: 67.5, E: 90, ESE: 112.5, SE: 135, SSE: 157.5, S: 180, SSW: 202.5, SSO: 202.5, SW: 225, SO: 225, WSW: 247.5, OSO: 247.5, W: 270, O: 270, WNW: 292.5, ONO: 292.5, NW: 315, NO: 315, NNW: 337.5, NNO: 337.5 };
  function azimutCuadrante(t) { t = String(t || "").trim().toUpperCase(); return t in CUADRANTES ? CUADRANTES[t] : NaN; }
  /** Separa un número pegado a un cuadrante: "45SE" → ["45", "SE"]. */
  function separarCuadrante(t) {
    var m = /^(\d+(?:[.,]\d+)?)([A-Z]+)$/i.exec(String(t).trim());
    return m ? [m[1], m[2].toUpperCase()] : null;
  }
  /** Dirección de buzamiento a partir de un rumbo cualquiera y el cuadrante hacia el que buza. */
  function ddDesdeRumboCuadrante(rumbo, cuad) {
    var q = azimutCuadrante(cuad);
    if (!isFinite(q)) return NaN;
    var a = az360(rumbo + 90), b = az360(rumbo - 90);
    function dif(x, y) { var d = Math.abs(az360(x - y)); return Math.min(d, 360 - d); }
    if (Math.abs(dif(a, q) - dif(b, q)) < 1e-9) return NaN; // ambiguo (cuadrante paralelo al rumbo)
    return dif(a, q) < dif(b, q) ? a : b;
  }

  var API = {
    RAD: RAD, DEG: DEG, dot: dot, cross: cross, norma: norma, unit: unit, escalar: escalar, suma: suma, resta: resta, neg: neg,
    az360: az360, angulo: angulo, anguloEjes: anguloEjes,
    lineaAVector: lineaAVector, vectorALinea: vectorALinea, vectorADireccion: vectorADireccion,
    normalPlano: normalPlano, poloPlano: poloPlano, planoDesdePolo: planoDesdePolo, planoDesdeNormal: planoDesdeNormal,
    vectorRumbo: vectorRumbo, vectorBuzamiento: vectorBuzamiento, vectorRake: vectorRake, rakeDeVector: rakeDeVector,
    proyectar: proyectar, desproyectar: desproyectar, circuloMayor: circuloMayor, circuloMenor: circuloMenor,
    leerAzimut: leerAzimut, azimutCuadrante: azimutCuadrante, separarCuadrante: separarCuadrante, ddDesdeRumboCuadrante: ddDesdeRumboCuadrante
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.Geometria = API;
})(this);
