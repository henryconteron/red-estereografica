/* Lectura de datos de orientación escritos a mano o pegados desde una hoja de cálculo.
   Separadores: espacios, tabuladores, comas, punto y coma o barra (120/45). Una coma entre dos cifras es decimal
   si las columnas van separadas de otra forma (120,5;45 o 120,5 45). Si sobran números, la fila es un error. Las líneas que empiezan con # se ignoran.
   Una columna de texto al final (después de los números y letras de cuadrante/sentido) se toma como etiqueta. */
(function (root) {
  "use strict";
  var G = (typeof module !== "undefined" && module.exports) ? require("./geometria.js") : root.Geometria;
  var N = (typeof module !== "undefined" && module.exports) ? require("../vendor/nucleo/nucleo.js") : root.Nucleo;

  var SENTIDOS = { N: "N", NORMAL: "N", I: "I", R: "I", INV: "I", INVERSA: "I", INVERSO: "I", REVERSE: "I", T: "I", D: "D", DX: "D", DEXTRAL: "D", S: "S", SX: "S", SIN: "S", SINESTRAL: "S", SINISTRAL: "S", L: "S", X: "?", "?": "?", U: "?", "+": "+", V: "+" };
  var NOMBRE_SENTIDO = { "+": "según el vector", N: "normal", I: "inversa", D: "dextral", S: "sinestral", "?": "desconocido" };

  /** ¿La coma entre cifras es decimal en esta línea? Lo es si otro signo separa las columnas. */
  function comaDecimal(linea) {
    if (!/\d,\d/.test(linea)) return false;
    if (/[;\t]/.test(linea)) return true;
    if (linea.indexOf("/") >= 0) // en 120/45,030/60 la coma separa pares; en 120,5/45 es decimal
      return !linea.split(",").filter(function (p) { return /\d/.test(p); }).every(function (p) { return p.indexOf("/") >= 0; });
    // con espacios: decimal si hay dos números o más y ninguno tiene más de una coma (120,5 45); no en 120,45 cuesta
    var numeros = linea.trim().split(/\s+/).map(function (f) { return f.replace(/,$/, ""); }).filter(function (f) { return /^[NS]?[+-]?\d[\d.,]*[NSEWO]{0,3}$/i.test(f); });
    return numeros.length >= 2 && numeros.every(function (f) { return f.split(",").length <= 2; });
  }
  function fichas(linea) {
    // separa números de letras pegadas (45SE → 45 SE) salvo rumbos por cuadrantes (N30E)
    linea = linea.replace(/[°º](?!\d)/g, ""); // 120° 45° y N30°E valen; 45°30' no, y se avisa
    if (comaDecimal(linea)) linea = linea.replace(/(\d),(?=\d)/g, "$1.");
    var t = linea.replace(/[;,\t/]+/g, " ").trim();
    if (!t) return [];
    var out = [];
    t.split(/\s+/).forEach(function (f) {
      if (/^[NS]\d+(\.\d+)?[EOW]$/i.test(f)) { out.push(f.toUpperCase()); return; }
      var s = G.separarCuadrante(f);
      if (s) { out.push(s[0], s[1]); return; }
      out.push(f);
    });
    return out;
  }
  function esNumero(f) { return /^[+-]?\d+(\.\d+)?$/.test(String(f).replace(",", ".")); }
  function esAzimut(f) { return isFinite(G.leerAzimut(f)); }
  function esCuadrante(f) { return isFinite(G.azimutCuadrante(f)); }
  function lineasDe(texto, errores) {
    var filas = [];
    String(texto || "").split(/\r\n?|\n/).forEach(function (l, i) {
      // Conservar tabuladores hasta comprobar los huecos. Un separador final puede ser una etiqueta vacía.
      var t = l.replace(/#.*$/, "");
      if (!t.trim()) return;
      if (/^[^\S\t]*[;,\t/]|[;,\t/][^\S\t]*[;,\t/]/.test(t)) {
        errores.push({ linea: i + 1, texto: "hay una columna vacía, revisa los separadores" });
        return;
      }
      filas.push({ n: i + 1, t: t.trim() });
    });
    return filas;
  }
  function num(t) {
    var v = N.numero(t);
    // Con el núcleo anterior, una cantidad demasiado pequeña podía parecer un ángulo de cero grados.
    if (v === 0 && /[1-9]/.test(String(t).split(/[eE]/)[0])) return NaN;
    return v;
  }

  /** Lee un plano desde las fichas f a partir de la posición i. Devuelve {dd, dip, usadas} o {error}. */
  function leerPlano(f, i, formato) {
    if (f.length < i + 2) return { error: "faltan datos del plano" };
    var a = G.leerAzimut(f[i]), dip = num(f[i + 1]);
    if (!isFinite(a)) return { error: "no se entiende «" + f[i] + "» como azimut" };
    if (!isFinite(dip)) return { error: "no se entiende «" + f[i + 1] + "» como buzamiento" };
    if (dip < 0 || dip > 90) return { error: "el buzamiento debe estar entre 0° y 90°" };
    if (a < 0 || a > 360) return { error: "el azimut debe estar entre 0° y 360°" };
    var cuad = f[i + 2] !== undefined && esCuadrante(f[i + 2]) && (!modoFallas || (f[i + 3] !== undefined && (esNumero(f[i + 3]) || esAzimut(f[i + 3])))) ? f[i + 2] : null;
    var esCuadranteAz = /^[NS]\d/i.test(f[i]);
    if (cuad) {
      var dd = G.ddDesdeRumboCuadrante(a, cuad);
      if (!isFinite(dd)) return { error: "el cuadrante «" + cuad + "» no indica hacia qué lado buza el plano" };
      return { dd: dd, dip: dip, usadas: 3 };
    }
    if (esCuadranteAz) return { error: "con un rumbo por cuadrantes (" + f[i] + ") hay que indicar hacia dónde buza, p. ej. 45SE" };
    if (formato === "rhr") return { dd: G.az360(a + 90), dip: dip, usadas: 2 };
    return { dd: G.az360(a), dip: dip, usadas: 2 };
  }
  // En una falla, una letra tras el buzamiento es cuadrante solo si le sigue otro número (la estría o el rake);
  // si es lo último de la fila es el sentido de movimiento (N puede ser norte o normal; S, sur o sinestral).
  var modoFallas = false;

  function etiqueta(f, desde) { return f.slice(desde).join(" "); }

  /** Planos: devuelve {items: [{dd, dip, linea, etiqueta}], errores: [{linea, texto}]} */
  function leerPlanos(texto, formato) {
    modoFallas = false;
    var items = [], errores = [];
    lineasDe(texto, errores).forEach(function (l) {
      var f = fichas(l.t), p = leerPlano(f, 0, formato);
      if (p.error) { errores.push({ linea: l.n, texto: p.error }); return; }
      var resto = f.slice(p.usadas);
      if (resto.length && esNumero(resto[0])) { errores.push({ linea: l.n, texto: "sobran números (¿es una falla con estría?)" }); return; }
      items.push({ dd: p.dd, dip: p.dip, linea: l.n, etiqueta: etiqueta(f, p.usadas) });
    });
    return { items: items, errores: errores };
  }

  /** Líneas: dirección de inmersión e inmersión (o "inmersión/dirección" si formato = "pt"). */
  function leerLineas(texto, formato) {
    var items = [], errores = [];
    lineasDe(texto, errores).forEach(function (l) {
      var f = fichas(l.t);
      if (f.length < 2) { errores.push({ linea: l.n, texto: "faltan datos" }); return; }
      var a = f[0], b = f[1];
      if (formato === "pt") { var x = a; a = b; b = x; }
      var t = G.leerAzimut(a), p = num(b);
      if (!isFinite(t)) { errores.push({ linea: l.n, texto: "no se entiende «" + a + "» como dirección" }); return; }
      if (!isFinite(p) || p < 0 || p > 90) { errores.push({ linea: l.n, texto: "la inmersión debe estar entre 0° y 90°" }); return; }
      if (f.length > 2 && esNumero(f[2])) { errores.push({ linea: l.n, texto: "sobran números" }); return; }
      items.push({ trend: G.az360(t), plunge: p, linea: l.n, etiqueta: etiqueta(f, 2) });
    });
    return { items: items, errores: errores };
  }

  /** Fallas con estrías.
      formatoPlano: "dd" o "rhr" (o cuadrante explícito en el dato).
      formatoEstria: "tp" (dirección e inmersión de la estría + sentido) o "rake" (rake de Aki y Richards, sentido opcional).
      Devuelve items con n (normal hacia el techo), s (deslizamiento del techo, unitario, o null si no hay sentido),
      estria (vector de la estría proyectada al plano), desvio (grados entre la estría medida y el plano). */
  function leerFallas(texto, formatoPlano, formatoEstria, tolerancia) {
    modoFallas = true;
    tolerancia = tolerancia === undefined ? 10 : tolerancia;
    var items = [], errores = [], avisos = [];
    lineasDe(texto, errores).forEach(function (l) {
      var f = fichas(l.t), p = leerPlano(f, 0, formatoPlano);
      if (p.error) { errores.push({ linea: l.n, texto: p.error }); return; }
      var i = p.usadas, n = G.normalPlano(p.dd, p.dip), it = { linea: l.n, dd: p.dd, dip: p.dip, n: n, sentido: "?" };
      var est;
      if (formatoEstria === "rake") {
        if (f.length < i + 1 || !esNumero(f[i])) { errores.push({ linea: l.n, texto: "falta el rake" }); return; }
        var rk = num(f[i]);
        if (rk < -180 || rk > 360) { errores.push({ linea: l.n, texto: "el rake debe estar entre −180° y 180°" }); return; }
        if (rk > 180) rk -= 360;
        est = G.vectorRake(G.az360(p.dd - 90), p.dip, rk);
        it.s = est; it.desvio = 0; it.rake = rk;
        i += 1;
        if (f[i] !== undefined && SENTIDOS[String(f[i]).toUpperCase()]) {
          var sx = SENTIDOS[String(f[i]).toUpperCase()]; i++;
          var chk = sentidoDe(n, est);
          if (sx !== "?" && chk.indexOf(sx) < 0) avisos.push({ linea: l.n, texto: "el rake " + rk + "° indica " + chk.map(function (c) { return NOMBRE_SENTIDO[c]; }).join(" y ") + ", no " + NOMBRE_SENTIDO[sx] + "; se usa el rake" });
        }
        else if (f[i] !== undefined && esNumero(f[i])) { errores.push({ linea: l.n, texto: "sobran números después del rake; revisa los separadores y los decimales" }); return; }
        it.sentido = sentidoDe(n, est).join("");
      } else {
        if (f.length < i + 2) { errores.push({ linea: l.n, texto: "faltan la dirección y la inmersión de la estría" }); return; }
        var t = G.leerAzimut(f[i]), pl = num(f[i + 1]);
        if (!isFinite(t) || !isFinite(pl) || pl < 0 || pl > 90) { errores.push({ linea: l.n, texto: "la estría debe ser dirección (0–360) e inmersión (0–90)" }); return; }
        i += 2;
        var v = G.lineaAVector(t, pl), dv = G.dot(v, n);
        it.desvio = Math.asin(Math.min(1, Math.abs(dv))) * G.DEG;
        if (it.desvio > 45) { errores.push({ linea: l.n, texto: "la estría está a " + it.desvio.toFixed(0) + "° del plano" }); return; }
        est = G.unit(G.resta(v, G.escalar(n, dv)));
        if (it.desvio > tolerancia) avisos.push({ linea: l.n, texto: "la estría está a " + it.desvio.toFixed(1) + "° del plano; se proyecta sobre él" });
        var sen = f[i] !== undefined ? SENTIDOS[String(f[i]).toUpperCase()] : undefined;
        if (sen) i++;
        else if (f[i] !== undefined && esNumero(f[i])) { errores.push({ linea: l.n, texto: "sobran números después de la estría; revisa los separadores y los decimales" }); return; }
        else sen = "?";
        it.estria = est;
        if (sen === "?") { it.s = null; }
        else if (sen === "+") {
          it.s = G.dot(est, v) >= 0 ? est : G.neg(est); // el techo se mueve hacia la dirección escrita
        }
        else {
          var r = signoPorSentido(n, est, sen);
          if (r.error) { errores.push({ linea: l.n, texto: r.error }); return; }
          if (r.aviso) avisos.push({ linea: l.n, texto: r.aviso });
          it.s = r.s;
        }
        it.sentidoDado = sen;
        it.sentido = it.s ? sentidoDe(n, it.s).join("") : "?";
        if (it.s) it.rake = G.rakeDeVector(p.dd, p.dip, it.s);
      }
      if (!it.estria) it.estria = it.s;
      it.etiqueta = etiqueta(f, i);
      items.push(it);
    });
    modoFallas = false;
    return { items: items, errores: errores, avisos: avisos };
  }

  /** Componentes del movimiento: "N"/"I" según la componente vertical del techo y "D"/"S" según la de rumbo.
      Con el cabeceo p de la estría (ángulo con el rumbo, 0–90°): se nombra la componente de buzamiento si p ≥ 20°
      y la de rumbo si p ≤ 70°. */
  function sentidoDe(n, s) {
    var out = [], h = G.cross(n, [0, 0, 1]), hn = G.norma(h);
    var aRumbo = hn > 1e-9 ? Math.abs(G.dot(s, G.escalar(h, 1 / hn))) : 1; // cos del cabeceo
    var pitch = Math.acos(Math.min(1, aRumbo)) * G.DEG;
    var rumbo = G.dot(G.cross(n, s), [0, 0, 1]);
    if (pitch >= 20 && Math.abs(s[2]) > 1e-12) out.push(s[2] > 0 ? "N" : "I");
    if (pitch <= 70 && Math.abs(rumbo) > 1e-12) out.push(rumbo > 0 ? "D" : "S");
    if (!out.length) out.push(s[2] >= 0 ? "N" : "I");
    return out;
  }

  /** Elige el sentido del vector de la estría según el sentido de movimiento dado. */
  function signoPorSentido(n, est, sen) {
    var vert = est[2], c = G.dot(G.cross(n, est), [0, 0, 1]);
    var s;
    if (sen === "N" || sen === "I") {
      if (Math.abs(vert) < Math.sin(1 * G.RAD)) return { error: "la estría es horizontal: el sentido debe ser dextral (D) o sinestral (S)" };
      s = (vert > 0) === (sen === "N") ? est : G.neg(est);
      var av = Math.abs(vert) < Math.sin(10 * G.RAD) ? "la estría es casi horizontal (inmersión < 10°): el sentido normal/inverso es poco fiable; mejor indicar D o S" : null;
      return { s: s, aviso: av };
    }
    // D o S
    if (Math.abs(c) < Math.sin(2 * G.RAD)) return { error: "la estría sigue la línea de máxima pendiente: el sentido debe ser normal (N) o inverso (I)" };
    s = (c > 0) === (sen === "D") ? est : G.neg(est);
    return { s: s, aviso: Math.abs(c) < Math.sin(10 * G.RAD) ? "la estría está a menos de 10° de la línea de máxima pendiente: el sentido D/S es poco fiable; mejor indicar N o I" : null };
  }

  var API = { leerPlanos: leerPlanos, leerLineas: leerLineas, leerFallas: leerFallas, sentidoDe: sentidoDe, signoPorSentido: signoPorSentido, fichas: fichas, NOMBRE_SENTIDO: NOMBRE_SENTIDO };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.Datos = API;
})(this);
