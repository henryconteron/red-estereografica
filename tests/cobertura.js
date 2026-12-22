/* ¿Con qué frecuencia el «cono del 95 %» contiene el eje verdadero?
   Genera poblaciones sintéticas con un esfuerzo conocido, orientado al azar, y las invierte con los valores de la página
   (500 remuestreos; 300 en la búsqueda directa). Tarda unos 9 minutos con 300 repeticiones; no corre en cada cambio.
   Uso: node tests/cobertura.js [repeticiones] > cobertura.csv      (el resumen sale por la consola de errores) */
"use strict";
const S = require("../js/esfuerzos.js"), G = require("../js/geometria.js");
const reps = +process.argv[2] || 300, escenarios = [], cuenta = new Map();
for (const N of [10, 20, 40]) for (const phi of [0.1, 0.5, 0.9]) escenarios.push([N, phi, 10]);
for (const N of [10, 20, 40]) escenarios.push([N, 0.5, 20]);
console.log("fallas,phi,ruido_grados,repeticion,metodo,error1,error2,error3,cono1,cono2,cono3,phi_estimado,phi_2.5,phi_97.5");
for (let r = 0; r < reps; r++) escenarios.forEach(([N, phi, ruido], k) => {
  const rnd = S.generadorAleatorio(1e6 * (k + 1) + r + 1);
  const ejes = S.ejesDesdeAngulos(2 * Math.PI * rnd(), Math.acos(rnd()), Math.PI * rnd());
  const res = S.invertir(S.sinteticas(ejes, phi, N, ruido, 5e7 + 1e5 * (k + 1) + r), { B: 500, Bdirecta: 300, semilla: 2026 });
  for (const m of ["michael", "directa"]) {
    const s = res[m]; if (!s) continue;
    const b = s.remuestreo, err = [0, 1, 2].map((i) => G.anguloEjes(s.ejes[i], ejes[i]));
    console.log([N, phi, ruido, r, m, ...err.map((x) => x.toFixed(3)), ...b.conos.map((x) => x.toFixed(3)), s.phi.toFixed(4), b.phi025.toFixed(4), b.phi975.toFixed(4)].join(","));
    const clave = [m.padEnd(8), "ruido " + ruido + "°", "Φ " + phi, String(N).padStart(2) + " fallas"].join("  "), c = cuenta.get(clave) || { n: 0, d: [0, 0, 0, 0] };
    c.n++; err.forEach((x, i) => { if (x <= b.conos[i]) c.d[i]++; }); if (b.phi025 <= phi && phi <= b.phi975) c.d[3]++;
    cuenta.set(clave, c);
  }
});
console.error("Cobertura en % (σ1, σ2, σ3, Φ)");
[...cuenta].sort().forEach(([k, c]) => console.error(k + "  " + c.d.map((x) => (100 * x / c.n).toFixed(1).padStart(5)).join(" ")));
