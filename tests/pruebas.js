/* Pruebas de la red estereográfica y paleoesfuerzos. Uso: node tests/pruebas.js (Node 18+).
   Las comparaciones con mplstereonet y numpy usan los archivos de referencia de tests/referencias/
   (generados con tests/python/*.py). */
"use strict";
var path = require("path"), fs = require("fs");
var G = require(path.join(__dirname, "../js/geometria.js"));
var Da = require(path.join(__dirname, "../js/datos.js"));
var E = require(path.join(__dirname, "../js/estadistica.js"));
var S = require(path.join(__dirname, "../js/esfuerzos.js"));
var Ej = require(path.join(__dirname, "../js/ejemplos.js"));

var total = 0, fallas = 0;
function ok(c, m) { total++; if (!c) { fallas++; console.log("FALLA: " + m); } }
function cerca(a, b, tol, m) { ok(Math.abs(a - b) <= tol, m + " (" + a + " vs " + b + ")"); }
function seccion(t) { console.log("· " + t); }
function difAz(a, b) { var d = Math.abs(G.az360(a - b)); return Math.min(d, 360 - d); }
function ref(n) { var p = path.join(__dirname, "referencias", n); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null; }

// ------------------------------------------------------------------ 1. geometría
seccion("vectores, polos y notaciones");
cerca(G.lineaAVector(0, 0)[0], 1, 1e-15, "línea 000/00 apunta al norte");
cerca(G.lineaAVector(90, 0)[1], 1, 1e-15, "línea 090/00 apunta al este");
cerca(G.lineaAVector(123, 90)[2], 1, 1e-15, "inmersión 90 apunta abajo");
var pol = G.vectorALinea(G.poloPlano(120, 30));
cerca(pol.trend, 300, 1e-9, "polo de 120/30: dirección 300"); cerca(pol.plunge, 60, 1e-9, "polo de 120/30: inmersión 60");
var pv = G.vectorALinea(G.poloPlano(45, 90)); cerca(pv.plunge, 0, 1e-9, "polo de plano vertical horizontal");
var ph = G.vectorALinea(G.poloPlano(200, 0)); cerca(ph.plunge, 90, 1e-9, "polo de plano horizontal vertical");
[[0, 0], [37, 12], [181, 89], [359, 45], [270, 1]].forEach(function (c) {
  var p = G.planoDesdePolo(G.poloPlano(c[0], c[1]));
  ok(difAz(p.dd, c[0]) < 1e-9 && Math.abs(p.dip - c[1]) < 1e-9 || c[1] === 0, "polo→plano ida y vuelta " + c);
  var l = G.vectorALinea(G.lineaAVector(c[0], c[1]));
  ok(difAz(l.trend, c[0]) < 1e-9 || c[1] === 90, "línea ida y vuelta " + c);
});
ok(G.normalPlano(90, 30)[2] < 0 && G.normalPlano(90, 30)[1] > 0, "la normal al techo apunta arriba y hacia el buzamiento");
cerca(G.leerAzimut("N30E"), 30, 0, "N30E"); cerca(G.leerAzimut("S30E"), 150, 0, "S30E");
cerca(G.leerAzimut("S30W"), 210, 0, "S30W"); cerca(G.leerAzimut("N30O"), 330, 0, "N30O");
cerca(G.ddDesdeRumboCuadrante(30, "SE"), 120, 0, "030 SE → 120"); cerca(G.ddDesdeRumboCuadrante(30, "NW"), 300, 0, "030 NW → 300");
cerca(G.ddDesdeRumboCuadrante(210, "SE"), 120, 0, "210 SE → 120");
ok(isNaN(G.ddDesdeRumboCuadrante(0, "N")), "cuadrante paralelo al rumbo es ambiguo");

seccion("rake (Aki y Richards)");
function rk(dd, dip, lam) { return G.vectorRake(G.az360(dd - 90), dip, lam); }
var n = G.normalPlano(90, 60);
ok(rk(90, 60, -90)[2] > 0.86, "rake −90: el techo baja (normal)");
ok(rk(90, 60, 90)[2] < -0.86, "rake 90: el techo sube (inversa)");
cerca(G.dot(rk(90, 60, 37), n), 0, 1e-15, "el vector del rake está en el plano");
[-170, -90, -10, 0, 45, 90, 180].forEach(function (l) { cerca(G.rakeDeVector(90, 60, rk(90, 60, l)), l === 180 ? 180 : l, 1e-9, "rake ida y vuelta " + l); });
ok(Da.sentidoDe(n, rk(90, 60, 0)).join("") === "S", "rake 0 es sinestral");
ok(Da.sentidoDe(n, rk(90, 60, 180)).join("") === "D", "rake 180 es dextral");
ok(Da.sentidoDe(n, rk(90, 60, -90)).join("") === "N", "rake −90 es normal");
ok(Da.sentidoDe(n, rk(90, 60, 90)).join("") === "I", "rake 90 es inversa");
// falla vertical N–S con normal al este: dextral → el bloque este va al sur
var nv = G.normalPlano(90, 90);
ok(Da.sentidoDe(nv, [-1, 0, 0]).join("") === "D", "bloque este hacia el sur = dextral");

seccion("proyecciones");
var c = G.proyectar([0, 0, 1], "area"); ok(Math.hypot(c.x, c.y) < 1e-15, "vertical al centro");
var h = G.proyectar([0, 1, 0], "area"); cerca(h.x, 1, 1e-12, "horizontal este en el primitivo (área)");
var h2 = G.proyectar([1, 0, 0], "angulo"); cerca(h2.y, 1, 1e-12, "horizontal norte en el primitivo (ángulo)");
var v45 = G.lineaAVector(0, 45);
cerca(G.proyectar(v45, "area").y, Math.SQRT2 * Math.sin(Math.PI / 8), 1e-12, "igual área a 45°");
cerca(G.proyectar(v45, "angulo").y, Math.tan(Math.PI / 8), 1e-12, "igual ángulo a 45°");
for (var q = 0; q < 50; q++) {
  var t = q * 7.3 % 360, p = (q * 13.1) % 90, v = G.lineaAVector(t, p);
  ["area", "angulo"].forEach(function (tp) { var pr = G.proyectar(v, tp), w = G.desproyectar(pr.x, pr.y, tp); ok(G.angulo(v, w) < 1e-6, "proyección ida y vuelta " + tp + " " + t + "/" + p); });
}
var cm = G.circuloMayor(120, 40, 30);
ok(cm.every(function (x) { return Math.abs(G.dot(x, G.normalPlano(120, 40))) < 1e-12 && x[2] >= -1e-12; }), "círculo mayor en el plano y en el hemisferio inferior");

seccion("polos idénticos a mplstereonet 0.6.3");
var R = ref("mplstereonet.json");
if (R) {
  var mx = 0;
  R.strikes.forEach(function (s, i) { var l = G.vectorALinea(G.poloPlano(G.az360(s + 90), R.dips[i])); mx = Math.max(mx, G.anguloEjes(G.lineaAVector(l.trend, l.plunge), G.lineaAVector(R.pole_bd[i], R.pole_pl[i]))); });
  ok(mx < 1e-6, "40 polos coinciden con mplstereonet (máx " + mx + "°)");
} else console.log("  (sin referencia de mplstereonet)");

// ------------------------------------------------------------------ 2. lectura de datos
seccion("lectura de datos");
var lp = Da.leerPlanos("120/45 cuesta\n030 45 SE\nN30E 45SE\n# comentario\n120 95\nhola 3", "dd");
ok(lp.items.length === 3 && lp.errores.length === 2, "planos: 3 válidos y 2 errores");
ok(lp.items.every(function (x) { return x.dd === 120 && x.dip === 45; }), "las tres notaciones dan 120/45");
ok(lp.items[0].etiqueta === "cuesta", "etiqueta al final");
var lr = Da.leerPlanos("030 45", "rhr"); ok(lr.items[0].dd === 120, "regla de la mano derecha");
var ll = Da.leerLineas("30/120", "pt"); ok(ll.items[0].trend === 120 && ll.items[0].plunge === 30, "inmersión/dirección");
var lf = Da.leerFallas("090 60 090 60 N\n090 60 090 60 I\n090 90 000 0 D\n090 60 -90\n090 60 270 10 N", "dd", "tp");
ok(lf.items[0].s[2] > 0 && lf.items[1].s[2] < 0, "sentido N baja el techo, I lo sube");
ok(lf.items[2].s[0] < -0.99, "falla vertical dextral: techo (este) hacia el sur");
ok(lf.errores.length === 2, "rake en formato de estría y estría lejos del plano dan error");
var lfr = Da.leerFallas("090 60 -90\n090 60 180 N", "dd", "rake");
ok(lfr.items.length === 2 && lfr.items[0].s[2] > 0, "rake −90 se lee normal");
ok(lfr.avisos.length === 1, "rake que contradice el sentido escrito da aviso");
var lfa = Da.leerFallas("090 60 090 52 N", "dd", "tp", 10); ok(lfa.avisos.length === 0 && lfa.items[0].desvio > 7, "estría a 8° del plano se acepta sin aviso");
var lfb = Da.leerFallas("090 60 090 45 N", "dd", "tp", 10); ok(lfb.avisos.length === 1, "estría a 15° del plano avisa");
var lfn = Da.leerFallas("090 30 000 0 N", "dd", "tp"); ok(lfn.errores.length === 1, "estría horizontal con N es un error");
var lfs = Da.leerFallas("090 60 090 60", "dd", "tp"); ok(lfs.items.length === 1 && lfs.items[0].s === null, "sin sentido: se lee pero sin vector");
var lfp = Da.leerFallas("090 60 090 60 +\n090 60 270 0 +", "dd", "tp"); ok(lfp.errores.length === 1 && lfp.items[0].s[2] > 0, "sentido + sigue la dirección escrita");
var lfq = Da.leerFallas("030 60 SE 120 60 N", "dd", "tp"); ok(lfq.items.length === 1 && lfq.items[0].dd === 120, "falla con rumbo y cuadrante");

seccion("coma decimal");
function mismos(a, b, campos) { return a.length === b.length && a.every(function (x, i) { return campos.every(function (c) { return Math.abs(x[c] - b[i][c]) < 1e-9; }); }); }
[["punto y coma", ";"], ["tabulador", "\t"], ["espacio", " "]].forEach(function (q) {
  function fila(v, coma) { return v.map(function (x) { return coma ? String(x).replace(".", ",") : String(x); }).join(q[1]); }
  function par(leer, filas, campos, texto) {
    var a = leer(filas.map(function (v) { return fila(v, true); }).join("\n")), b = leer(filas.map(function (v) { return fila(v, false); }).join("\n"));
    ok(b.items.length === filas.length && !a.errores.length && mismos(a.items, b.items, campos), texto + " con coma decimal y " + q[0] + " se lee igual que con punto");
  }
  par(function (t) { return Da.leerPlanos(t, "dd"); }, [[120.5, 45], [120, 45.5], [120.5, 45.2]], ["dd", "dip"], "planos");
  par(function (t) { return Da.leerLineas(t, "tp"); }, [[120.5, 30], [45, 12.5]], ["trend", "plunge"], "líneas");
  par(function (t) { return Da.leerFallas(t, "dd", "tp"); }, [[120.5, 60.2, 120, 60, "N"], [120, 60.5, 120, 60.5, "I"]], ["dd", "dip", "rake"], "fallas con estría");
  par(function (t) { return Da.leerFallas(t, "dd", "rake"); }, [[120.5, 60, -90], [120, 60.5, -90], [120, 60, -87.5, "N"]], ["dd", "dip", "rake"], "fallas con rake");
});
var cb = Da.leerPlanos("120,5/45,2", "dd"); ok(cb.items.length === 1 && cb.items[0].dd === 120.5 && cb.items[0].dip === 45.2, "barra con coma decimal");
var cq = Da.leerPlanos("N30,5E 45,5SE", "dd"); ok(cq.items.length === 1 && Math.abs(cq.items[0].dd - 120.5) < 1e-9 && cq.items[0].dip === 45.5, "rumbo por cuadrantes con coma decimal");
// la coma sigue sirviendo de separador cuando es el único
var cs = Da.leerPlanos("120,45\n120, 45\n120,45,cuesta\n120.5,45.2", "dd"); ok(cs.items.length === 4 && cs.items[1].dip === 45 && cs.items[2].etiqueta === "cuesta" && cs.items[3].dd === 120.5, "coma como separador en planos");
var cf = Da.leerFallas("120,60,-90\n120,60,-90,N", "dd", "rake"); ok(cf.items.length === 2 && cf.items[1].rake === -90, "coma como separador en fallas");
var cg = Da.leerFallas("120/45,120/45,N", "dd", "tp"); ok(cg.items.length === 1 && cg.items[0].dip === 45, "pares con barra separados por coma");
// si sobran números no se sabe qué quiso decir la fila: error, nunca una lectura a medias
["120,5,60,-90", "120;60;-90;45", "120,60,5,-90"].forEach(function (t) { var r = Da.leerFallas(t, "dd", "rake"); ok(!r.items.length && r.errores.length === 1, "rake: «" + t + "» da error"); });
["120,5,60,2,150,50,N", "120 60 120 60 45 N"].forEach(function (t) { var r = Da.leerFallas(t, "dd", "tp"); ok(!r.items.length && r.errores.length === 1, "estría: «" + t + "» da error"); });
var cd = Da.leerPlanos("120,45 2a muestra", "dd"); ok(!cd.items.length && cd.errores.length === 1, "una etiqueta que empieza con cifra no vuelve decimal la coma");
var ce = Da.leerFallas("120 60 -90 N 7", "dd", "rake"); ok(ce.items.length === 1 && ce.items[0].etiqueta === "7", "una etiqueta numérica después del sentido se conserva");

Object.keys(Ej.ANGELIER).forEach(function (k) { var r = Da.leerFallas(Ej.ANGELIER[k].texto, "dd", "tp"); ok(r.items.length === Ej.ANGELIER[k].n && !r.errores.length, "ejemplo " + k + " se lee completo"); });

// ------------------------------------------------------------------ 3. estadística
seccion("autovalores, fábrica, Fisher");
var M = [[2, 1, 0.5], [1, 3, 0.2], [0.5, 0.2, 1]], e = E.eigSim(M);
e.vectores.forEach(function (v, k) { var Mv = [0, 1, 2].map(function (i) { return M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2]; }); ok(Mv.every(function (x, i) { return Math.abs(x - e.valores[k] * v[i]) < 1e-12; }), "M v = λ v (" + k + ")"); });
var RN = ref("numpy_eig.json");
if (RN) RN.casos.forEach(function (cs, j) { var ee = E.eigSim(cs.M); cs.valores.forEach(function (x, k) { cerca(ee.valores[k], x, 1e-12, "autovalor " + k + " igual a numpy, caso " + j); }); });
var punt = E.fabrica([[0, 0, 1], [0, 0, 1], [0, 0, -1]]); cerca(punt.S[0], 1, 1e-12, "datos idénticos: S1 = 1"); cerca(punt.P, 1, 1e-12, "P = 1");
var guir = []; for (var a = 0; a < 360; a += 10) guir.push([Math.cos(a * G.RAD), Math.sin(a * G.RAD), 0]);
var fg = E.fabrica(guir); cerca(fg.S[0], 0.5, 1e-12, "guirnalda perfecta S1 = 0.5"); cerca(fg.S[2], 0, 1e-12, "S3 = 0"); cerca(fg.Gi, 1, 1e-12, "G = 1");
var uni = S.fibonacciHemisferio(4000), fu = E.fabrica(uni);
cerca(fu.S[0], 1 / 3, 2e-3, "uniforme: S1 ≈ 1/3"); cerca(fu.R, 1, 6e-3, "uniforme: R ≈ 1");
// Fisher: caso a mano con tres vectores
var fv = [G.lineaAVector(0, 80), G.lineaAVector(120, 80), G.lineaAVector(240, 80)], fi = E.fisher(fv, false);
cerca(fi.R, 3 * Math.sin(80 * G.RAD), 1e-12, "R de Fisher");
var arg = 1 - (3 - fi.R) / fi.R * (Math.pow(20, 1 / 2) - 1);
cerca(fi.a95, Math.acos(arg) * G.DEG, 1e-9, "α95 de Fisher");
ok(G.vectorALinea(fi.media).plunge > 89.999, "media vertical");
var fax = E.fisher([G.lineaAVector(10, 2), G.lineaAVector(190, 2), G.lineaAVector(12, 5)], true);
ok(G.vectorALinea(fax.media).plunge < 6 && fax.R > 2.9, "Fisher axial junta líneas casi horizontales opuestas");
var pli = Da.leerPlanos(Ej.pliegue(), "dd").items.map(function (p) { return G.poloPlano(p.dd, p.dip); });
var cb = E.cicloMejorAjuste(pli); ok(G.anguloEjes(cb.eje, G.lineaAVector(40, 15)) < 4, "eje π del pliegue sintético cerca de 040/15 (" + G.anguloEjes(cb.eje, G.lineaAVector(40, 15)).toFixed(2) + "°)");

seccion("densidad (Kamb, Vollmer)");
var RK = ref("mplstereonet.json");
if (RK) ["exponencial", "kamb", "lineal"].forEach(function (m) {
  var nu = E.nucleo(m, RK.mplxyz.length, 3);
  RK.cnt.forEach(function (cn, j) {
    var s = 0; RK.mplxyz.forEach(function (x) { s += nu.peso(Math.abs(x[0] * cn[0] + x[1] * cn[1] + x[2] * cn[2])); });
    cerca(s, RK[m][j][0], 1e-9, "suma de pesos " + m + " nodo " + j + " igual a mplstereonet");
    if (m !== "lineal") cerca(nu.sigma, RK[m][j][1], m === "exponencial" ? 1e-5 : 1e-12, "σ " + m + " igual a mplstereonet");
  });
});
// esperanza con datos uniformes: la media de la densidad debe ser k (σ) o 1 (MUD)
["exponencial", "kamb", "lineal"].forEach(function (m) {
  var rnd = S.generadorAleatorio(9), sumS = 0, sumM = 0, rep = 60, nd = 50;
  for (var r = 0; r < rep; r++) {
    var dat = []; for (var i = 0; i < nd; i++) { var z = rnd() * 2 - 1, f = 2 * Math.PI * rnd(), rr = Math.sqrt(1 - z * z); dat.push([rr * Math.cos(f), rr * Math.sin(f), z]); }
    var nodo = G.lineaAVector(rnd() * 360, rnd() * 90);
    sumS += E.densidadEn(dat, nodo, { metodo: m, unidad: "sigma", k: 3 }); sumM += E.densidadEn(dat, nodo, { metodo: m, unidad: "mud", k: 3 });
  }
  cerca(sumM / rep, 1, 0.12, "uniforme: densidad media 1 MUD (" + m + ")");
  cerca(sumS / rep, E.nucleo(m, nd, 3).mu / E.nucleo(m, nd, 3).sigma, 0.4, "uniforme: densidad media μ/σ (" + m + ")");
});
["exponencial", "kamb"].forEach(function (m) { var nu = E.nucleo(m, 50, 3); cerca(nu.mu / nu.sigma, 3, 1e-5, "μ/σ = k (" + m + ")"); });
var rj = E.rejillaDensidad(pli, { metodo: "exponencial", n: 41 });
ok(rj.max > 6, "los polos del pliegue tienen máximos marcados");
var cv = E.curvas(rj, 8); ok(cv.length >= 2, "curvas de nivel cerradas en los dos flancos (" + cv.length + ")");
ok(cv.every(function (l) { var a = l[0], b = l[l.length - 1]; return Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.1; }), "las curvas se cierran");

// ------------------------------------------------------------------ 4. esfuerzos
seccion("predicción de Wallace y Bott");
var ejV = [[0, 0, 1], [1, 0, 0], [0, 1, 0]]; // σ1 vertical, σ2 N–S, σ3 E–O
var rN = S.resolver(S.tensorReducido(ejV, 0.5), G.normalPlano(90, 60), null); cerca(rN.pred[2], Math.sin(60 * G.RAD), 1e-12, "σ1 vertical: falla de 60° es normal pura");
var ejH = [[0, 1, 0], [1, 0, 0], [0, 0, 1]]; // σ1 E–O, σ3 vertical
var rI = S.resolver(S.tensorReducido(ejH, 0.5), G.normalPlano(90, 30), null); cerca(rI.pred[2], -Math.sin(30 * G.RAD), 1e-12, "σ1 horizontal: falla de 30° es inversa pura");
var ejD = [G.lineaAVector(45, 0), [0, 0, 1], G.lineaAVector(135, 0)]; // σ1 NE, σ2 vertical
var rD = S.resolver(S.tensorReducido(ejD, 0.5), G.normalPlano(90, 90), null);
ok(Da.sentidoDe(G.normalPlano(90, 90), rD.pred).join("") === "D", "σ1 NE–SO: falla N–S vertical es dextral");

seccion("inversión con datos sintéticos sin ruido");
[[30, 70, 40, 0.3], [300, 5, 10, 0.5], [120, 10, 100, 0.8], [200, 40, 60, 0.15], [0, 2, 90, 0.6]].forEach(function (c, j) {
  var ej = S.ejesDesdeAngulos(c[0] * G.RAD, (90 - c[1]) * G.RAD, c[2] * G.RAD);
  var fs0 = S.sinteticas(ej, c[3], 40, 0, 100 + j);
  var r = S.invertir(fs0, {});
  var d = r.directa;
  ok([0, 1, 2].every(function (k) { return G.anguloEjes(d.ejes[k], ej[k]) < 0.1; }), "búsqueda directa recupera los ejes, caso " + j + " (" + [0, 1, 2].map(function (k) { return G.anguloEjes(d.ejes[k], ej[k]).toFixed(3); }) + ")");
  cerca(d.phi, c[3], 0.01, "búsqueda directa recupera Φ, caso " + j);
  ok(d.desajusteMedio < 0.1, "desajuste nulo, caso " + j);
  ok(G.anguloEjes(r.michael.ejes[0], ej[0]) < 15, "Michael cerca del σ1 verdadero, caso " + j);
});

seccion("Michael: implementación independiente (numpy) y casos de Angelier (1990)");
var RM = ref("michael_numpy.json");
if (RM) Object.keys(RM).forEach(function (k) {
  var items = Da.leerFallas(Ej.ANGELIER[k].texto, "dd", "tp").items;
  var T = S.michael(items), p = S.principales(T);
  var nT = Math.sqrt(T.reduce(function (a, f) { return a + f.reduce(function (b, x) { return b + x * x; }, 0); }, 0));
  var nR = Math.sqrt(RM[k].tensor.reduce(function (a, f) { return a + f.reduce(function (b, x) { return b + x * x; }, 0); }, 0));
  var dif = 0; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) dif = Math.max(dif, Math.abs(T[i][j] - RM[k].tensor[i][j]));
  ok(dif < 5e-3 * nR, k + ": tensor de Michael igual al de numpy (dif. máx. " + dif.toExponential(2) + ")");
  cerca(p.phi, RM[k].phi, 5e-3, k + ": Φ de Michael igual al de numpy");
  [0, 1, 2].forEach(function (q) { ok(G.anguloEjes(p.ejes[q], RM[k].ejes[q]) < 0.5, k + ": eje " + (q + 1) + " igual al de numpy"); });
});

seccion("Agia Varvara contra Angelier (1990, tabla 2, exploración 4-D)");
(function () {
  var d = S.invertir(Da.leerFallas(Ej.ANGELIER.AVB.texto, "dd", "tp").items, { B: 0, Bdirecta: 0 }).directa;
  [[73, 73], [240, 17], [331, 4]].forEach(function (p, k) { var a = G.anguloEjes(d.ejes[k], G.lineaAVector(p[0], p[1])); ok(a < 2, "σ" + (k + 1) + " a " + a.toFixed(1) + "° del publicado"); });
  cerca(d.phi, 0.30, 0.03, "Φ publicado"); cerca(d.desajusteMedio, 7, 0.6, "desajuste medio publicado");
})();

seccion("Tymbaki y Arroyo Montado contra Angelier (1990, tabla 1, inversión directa)");
(function () {
  // Inversión directa de Angelier (1990), escrita aquí aparte: minimiza la suma de |λs − τ|² con λ = √3/2 y el tensor
  // [cos ψ, α, γ; α, cos(ψ + 2π/3), β; γ, β, cos(ψ + 4π/3)]. Con ψ fijo es un problema lineal en α, β, γ.
  var L = Math.sqrt(3) / 2;
  function tau(T, n) { var t = T.map(function (f) { return G.dot(f, n); }), m = G.dot(t, n); return t.map(function (v, i) { return v - m * n[i]; }); }
  function tensor(ps, x) { return [[Math.cos(ps), x[0], x[2]], [x[0], Math.cos(ps + 2 * Math.PI / 3), x[1]], [x[2], x[1], Math.cos(ps + 4 * Math.PI / 3)]]; }
  var BASE = [[[0, 1, 0], [1, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 0, 1], [0, 0, 0], [1, 0, 0]]];
  function det(m) { return G.dot(m[0], G.cross(m[1], m[2])); }
  function cramer(A, b) { var d = det(A); return [0, 1, 2].map(function (c) { return det(A.map(function (f, i) { return f.map(function (v, j) { return j === c ? b[i] : v; }); })) / d; }); }
  function conPsi(F, ps) {
    var A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0], T0 = tensor(ps, [0, 0, 0]);
    F.forEach(function (f) {
      var r = tau(T0, f.n).map(function (v, i) { return -L * f.s[i] - v; }), J = BASE.map(function (B) { return tau(B, f.n); }); // compresión positiva: τ se opone a la estría
      for (var i = 0; i < 3; i++) { b[i] += G.dot(J[i], r); for (var j = 0; j < 3; j++) A[i][j] += G.dot(J[i], J[j]); }
    });
    var T = tensor(ps, cramer(A, b)), c = 0;
    F.forEach(function (f) { tau(T, f.n).forEach(function (v, i) { c += Math.pow(-L * f.s[i] - v, 2); }); });
    return { T: T, c: c };
  }
  function invd(F) { var m = null; for (var g = 0; g < 3600; g++) { var r = conPsi(F, g * Math.PI / 1800); if (!m || r.c < m.c) m = r; } return m; }
  // σ1, σ2, σ3 (dirección, inmersión), Φ y RUP (%) publicados.
  [["TYM", [[232, 80], [55, 10], [325, 0]], 0.23, 35], ["MD1", [[17, 78], [191, 12], [281, 1]], 0.52, 44]].forEach(function (q) {
    var F = Da.leerFallas(Ej.ANGELIER[q[0]].texto, "dd", "tp").items, r = invd(F), p = S.principales(r.T), rup = 0;
    q[1].forEach(function (e, k) { var a = G.anguloEjes(p.ejes[k], G.lineaAVector(e[0], e[1])); ok(a < 3, q[0] + ": σ" + (k + 1) + " de la inversión directa a " + a.toFixed(1) + "° del publicado"); });
    F.forEach(function (f) { rup += Math.hypot.apply(null, tau(r.T, f.n).map(function (v, i) { return -L * f.s[i] - v; })) / L; }); rup *= 100 / F.length;
    cerca(p.phi, q[2], 0.03, q[0] + ": Φ de la inversión directa"); cerca(rup, q[3], 3, q[0] + ": RUP publicado");
    // La búsqueda de la página minimiza el ángulo, no υ: se parece al publicado y ajusta los ángulos al menos igual.
    var d = S.invertir(F, { B: 0, Bdirecta: 0 }).directa;
    q[1].forEach(function (e, k) { var a = G.anguloEjes(d.ejes[k], G.lineaAVector(e[0], e[1])); ok(a < 12, q[0] + ": σ" + (k + 1) + " de la página a " + a.toFixed(1) + "° del publicado"); console.log("  " + q[0] + " σ" + (k + 1) + ": página a " + a.toFixed(1) + "° del publicado"); });
  });
  // Ángulo entre la estría medida y la calculada, falla por falla (Angelier, 1990, columna ANG de la inversión directa).
  var ANG = {AVB: [3, 3, 6, 16, 3, 15, 3, 16, 0, 4, 12, 0, 1, 14, 5, 25, 7, 6, 1, 9, 8, 0, 8, 3, 17, 12, 6, 178, 15, 12, 11, 7, 0], TYM: [22, 5, 1, 4, 0, 9, 1, 1, 22, 4, 11, 7, 4, 19, 4, 16, 2, 1, 21, 12, 0, 11, 62, 3, 4, 19, 22, 31, 7, 14, 25, 8, 24, 20, 14, 6, 5, 24], MD1: [70, 29, 0, 4, 31, 19, 12, 0, 16, 35, 20, 1, 35, 53, 1, 6, 9, 5, 40, 11], KAM: [59, 61, 41, 37, 6, 4, 18, 46, 12, 19, 47, 40, 35, 50, 18, 23, 1, 9, 7, 22, 22, 29, 4, 8, 6, 2, 34, 17, 10, 5, 8, 16, 23, 0, 11, 49, 12, 11, 1, 3, 20, 1, 13, 53, 30, 0, 12, 14, 6, 11]};
  Object.keys(ANG).forEach(function (k) {
    var F = Da.leerFallas(Ej.ANGELIER[k].texto, "dd", "tp").items, r = invd(F), n = F.length, mio = F.map(function (f) { var t = tau(r.T, f.n); return Math.acos(Math.max(-1, Math.min(1, -G.dot(t, f.s) / Math.hypot.apply(null, t)))) / G.RAD; });
    function media(v) { return v.reduce(function (a, b) { return a + b; }, 0) / v.length; }
    ok(n === ANG[k].length, k + ": mismas fallas que el artículo");
    cerca(media(mio), media(ANG[k]), 2.5, k + ": desajuste medio publicado");
    var dif = mio.map(function (v, i) { return Math.abs(v - ANG[k][i]); });
    ok(media(dif) < 5, k + ": diferencia media por falla de " + media(dif).toFixed(1) + "°");
    console.log("  " + k + ": desajuste medio " + media(mio).toFixed(1) + "° contra " + media(ANG[k]).toFixed(1) + "° publicado; por falla difiere " + media(dif).toFixed(1) + "° en promedio y " + Math.max.apply(null, dif).toFixed(1) + "° como máximo");
  });
  var kam = S.invertir(Da.leerFallas(Ej.ANGELIER.KAM.texto, "dd", "tp").items, { B: 0, Bdirecta: 0 }).directa;
  cerca(kam.desajusteMedio, 19.0, 0.5, "Kamogawa: la búsqueda de la página ajusta igual que la exploración 4D publicada");
})();

seccion("remuestreo con ruido");
(function () {
  var ej = S.ejesDesdeAngulos(300 * G.RAD, 80 * G.RAD, 20 * G.RAD), fs1 = S.sinteticas(ej, 0.4, 40, 8, 77);
  var r = S.invertir(fs1, { B: 200, Bdirecta: 150, semilla: 3 }), d = r.directa;
  [0, 2].forEach(function (k) { ok(G.anguloEjes(d.ejes[k], ej[k]) <= d.remuestreo.conos[k] + 1e-9, "eje verdadero " + (k + 1) + " dentro del cono del 95 % (" + G.anguloEjes(d.ejes[k], ej[k]).toFixed(1) + "° ≤ " + d.remuestreo.conos[k].toFixed(1) + "°)"); });
  ok(0.4 >= d.remuestreo.phi025 - 1e-9 && 0.4 <= d.remuestreo.phi975 + 1e-9, "Φ verdadero dentro del intervalo (" + d.remuestreo.phi025.toFixed(2) + "–" + d.remuestreo.phi975.toFixed(2) + ")");
  ok(d.desajusteMedio > 3 && d.desajusteMedio < 12, "desajuste medio del orden del ruido (" + d.desajusteMedio.toFixed(1) + "°)");
  ok(d.costo <= S.costo(fs1, ej, 0.4) + 1e-12, "la búsqueda directa no queda peor que el tensor verdadero");
})();

seccion("régimen y SHmax");
cerca(S.regimen(ejV, 0.3).Rprima, 0.3, 1e-12, "R′ con σ1 vertical");
cerca(S.regimen([[1, 0, 0], [0, 0, 1], [0, 1, 0]], 0.3).Rprima, 1.7, 1e-12, "R′ con σ2 vertical");
cerca(S.regimen(ejH, 0.3).Rprima, 2.3, 1e-12, "R′ con σ3 vertical");
cerca(S.shmax(ejH, 0.5).azimut, 90, 1e-9, "SHmax = dirección de σ1 horizontal");
cerca(S.shmax(ejV, 0.5).azimut, 0, 1e-9, "σ1 vertical: SHmax = dirección de σ2");
ok(S.shmax(ejV, 0).indefinido, "σ1 vertical y Φ = 0: SHmax indefinido");
for (var cs = 0; cs < 30; cs++) { // contra búsqueda numérica del máximo del esfuerzo normal horizontal
  var rnd = S.generadorAleatorio(500 + cs), ej2 = S.ejesDesdeAngulos(rnd() * 6.28, rnd() * 3.14, rnd() * 6.28), ph = rnd();
  var T2 = S.tensorReducido(ej2, ph), mejor = -1, az = 0;
  for (var aa = 0; aa < 180; aa += 0.01) { var cc = Math.cos(aa * G.RAD), ss = Math.sin(aa * G.RAD), sn = cc * cc * T2[0][0] + 2 * cc * ss * T2[0][1] + ss * ss * T2[1][1]; if (sn > mejor) { mejor = sn; az = aa; } }
  var sh = S.shmax(ej2, ph);
  if (!sh.indefinido) ok(difAz(2 * sh.azimut, 2 * az) / 2 < 0.02, "SHmax igual a la búsqueda numérica, caso " + cs + " (" + sh.azimut.toFixed(2) + " vs " + az.toFixed(2) + ")");
}

seccion("cinemática y diedros rectos");
var fN = { n: G.normalPlano(90, 45), s: rk(90, 45, -90) }, pt = S.ejesPT(fN);
ok(G.vectorALinea(pt.P).plunge > 89.9, "falla normal de 45°: P vertical"); ok(G.vectorALinea(pt.T).plunge < 0.1, "T horizontal");
var bf = S.binghamEnlazado([fN]); ok(G.anguloEjes(bf.P, pt.P) < 1e-9 && G.anguloEjes(bf.T, pt.T) < 1e-9, "Bingham enlazado de una falla = sus P y T");
(function () {
  var ej = S.ejesDesdeAngulos(30 * G.RAD, 20 * G.RAD, 40 * G.RAD), fs2 = S.sinteticas(ej, 0.3, 40, 0, 3);
  var c1 = 0; fs2.forEach(function (f) { if (S.diedroP(f, ej[0])) c1++; });
  ok(c1 === fs2.length, "σ1 cae en el diedro de acortamiento de todas las fallas");
  var c3 = 0; fs2.forEach(function (f) { if (S.diedroP(f, ej[2])) c3++; });
  ok(c3 === 0, "σ3 no cae en ninguno");
  var rd = S.rejillaDiedros(fs2, { n: 31, puntosMax: 2000 }); ok(rd.max === 100 && rd.min === 0, "diedros: máximo 100 % y mínimo 0 %");
})();

seccion("FaultKin 8 (Kelsch, 2023)");
(function () {
  var K = JSON.parse(fs.readFileSync(path.join(__dirname, "referencias/faultkin.json"), "utf8")), grupos = {}, peor = 0;
  function dif(a, b) { return Math.abs(((a - b) % 360 + 540) % 360 - 180); }
  var fallas303 = K.fallas.map(function (q) {
    var it = Da.leerFallas(q[0] + " " + q[1] + " " + q[2], "rhr", "rake").items[0], t = G.vectorALinea(S.ejesPT(it).T), d = dif(t.trend, q[3]);
    if (t.plunge < 8) d = Math.min(d, 180 - d); // casi horizontal: el extremo que se nombra puede ser el otro
    peor = Math.max(peor, d);
    if (q[4]) (grupos[q[4]] = grupos[q[4]] || []).push(it);
    return it;
  });
  ok(fallas303.length === 303 && peor < 1.01, "eje T de 303 fallas: la mayor diferencia es " + peor.toFixed(2) + "°");
  var cerca = 0;
  Object.keys(K.T_grupos).forEach(function (g) {
    var b = S.binghamEnlazado(grupos[g]), d = dif(G.vectorALinea(b.T).trend, K.T_grupos[g][0]); d = Math.min(d, 180 - d);
    ok(grupos[g].length === K.T_grupos[g][1], g + ": " + grupos[g].length + " fallas");
    if (g === "Black Gap norte 2") ok(d < 10, g + ": a " + d.toFixed(1) + "° (sin explicar)");
    else if (g === "Sierra del Carmen 2") ok(Math.max(b.valores[0], -b.valores[2]) < 0.1, g + ": sentidos opuestos, la media casi se anula");
    else { ok(d <= 0.5 && b.valores[0] > 0.25, g + ": T medio a " + d.toFixed(2) + "°"); cerca++; }
  });
  ok(cerca === 7, "siete grupos coinciden");
})();

seccion("ejemplo sintético de la página");
(function () {
  var r = S.invertir(Da.leerFallas(Ej.fallasSinteticas(), "dd", "tp").items, {});
  ok(G.anguloEjes(r.directa.ejes[0], G.lineaAVector(300, 10)) < 5, "σ1 cerca de 300/10");
})();

seccion("grados escritos y números a medias");
(function () {
  function uno(t, formato) { var r = Da.leerPlanos(t, formato || "dd"); return r.errores.length ? "error" : r.items[0].dd + "/" + r.items[0].dip; }
  ok(uno("120° 45°") === "120/45", "120° 45°"); ok(uno("120°/45°") === "120/45", "120°/45°"); ok(uno("120,5°;45°") === "120.5/45", "120,5°;45°");
  ok(uno("N30°E 45°SE", "rhr") === uno("N30E 45SE", "rhr") && uno("N30E 45SE", "rhr") !== "error", "N30°E 45°SE");
  ["120 45-5", "120 45.5.3", "120 45°30'"].forEach(function (t) { ok(uno(t) === "error", "«" + t + "» es un error visible"); });
})();

console.log((fallas ? fallas + " de " : "") + total + " pruebas " + (fallas ? "fallaron" : "correctas"));
process.exit(fallas ? 1 : 0);
