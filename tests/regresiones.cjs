// node --test tests/regresiones.cjs
const { test } = require("node:test");
const assert = require("node:assert/strict");
const D = require("../js/datos.js");
const planos = t => D.leerPlanos(t, "dd");

for (const t of ["\t120\t45", "120;;45", "120\t\t45", "120; ;45", "120,,45", "120//45", ";120;45"]) {
  test("Plano con hueco " + JSON.stringify(t), () => {
    const r = planos("20 10\n" + t + "\n30/40");
    assert.deepEqual(r.items.map(p => p.dd), [20, 30]);
    assert.equal(r.errores[0].linea, 2);
    assert.match(r.errores[0].texto, /vac[ií]|falta/i);
  });
}
test("Una línea no se desplaza entre columnas", () => {
  assert.equal(D.leerLineas("120;;45", "tp").items.length, 0);
});
test("Una falla no se desplaza entre columnas", () => {
  assert.equal(D.leerFallas("120;45;;120;45;N", "dd", "tp").items.length, 0);
});
test("Un exponente fuera de rango no equivale a horizontal", () => {
  assert.equal(planos("120 1e-400").items.length, 0);
  assert.equal(D.leerLineas("120 1e-400", "tp").items.length, 0);
  assert.equal(planos("120 0e-400").items[0].dip, 0);
});
test("Cuadrantes, pares, grados, comentarios y etiqueta opcional", () => {
  const r = planos("# comentario\n120/45\nN30E 45SE\n120° 45°\n120,5;45,5;Loma\n120\t45\t\n120;45;");
  assert.deepEqual(r.errores, []);
  assert.deepEqual(r.items.map(p => [p.dd, p.dip]), [[120,45],[120,45],[120,45],[120.5,45.5],[120,45],[120,45]]);
  assert.equal(r.items[3].etiqueta, "Loma");
  assert.equal(D.leerFallas("120/45,120/45 N", "dd", "tp").items.length, 1);
});
