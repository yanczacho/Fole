import test from "node:test"; import assert from "node:assert/strict";
import { montarExercicio, listarExercicios, CATEGORIAS, NIVEIS } from "../src/exercicios.js"; import { MUSICAS, montarMusica } from "../src/repertorio.js";
import { pecaParaMusica } from "../src/peca.js"; import { INSTRUMENTOS, CORDAS, somDoBotao, BAIXARIAS } from "../src/mecanica.js"; import { montarCompassos } from "../src/musica.js";
const LIM = { teclado: [36, 96], violao: [40, 83], acordeon: [53, 89] };
function conferir(p) {
  const m = pecaParaMusica(p), [lo, hi] = LIM[p.instr], comps = montarCompassos(m.midi, m.grade);
  assert.ok(p.titulo && p.dica && p.bpm > 30, p.id); assert.ok(m.midi.notas.some(n => n.mao === "D") || p.nivel === 0, p.id);
  for (const n of m.midi.notas) {
    if (!n.bt) assert.ok(n.nota >= lo && n.nota <= hi, `${p.id} ${p.titulo}: nota ${n.nota}`);
    else { const b = BAIXARIAS[80]; assert.ok(b.fileiras.includes(n.bt.f) && n.bt.col >= b.de && n.bt.col <= b.ate, p.id); assert.ok(somDoBotao(n.bt.f, n.bt.col).includes(n.nota)); }
    if (p.instr === "violao") assert.equal(CORDAS[n.c] + n.f, n.nota, p.id);
    assert.ok(n.fim > n.ini && n.fim <= comps.fim + 0.05, `${p.id}: nota passa do fim`);
  }
  if (p.instr === "violao") for (const g of Map.groupBy(m.midi.notas, n => n.tick).values()) assert.equal(new Set(g.map(n => n.c)).size, g.length, `${p.id}: duas notas na mesma corda`);
  return m;
}
for (const i of Object.keys(INSTRUMENTOS)) test(`Exercícios de ${i}: 15 por nível em 5 níveis e 5 tipos, todos tocáveis`, () => {
  let q = 0; for (const c of Object.keys(CATEGORIAS)) for (let v = 0; v < NIVEIS.length; v++) { const t = new Set(); for (const x of listarExercicios(i, c, v)) { conferir(montarExercicio(i, c, v, x.n)); t.add(x.titulo); q++; } assert.equal(t.size, 15, `${i} ${c} ${v}`); }
  assert.equal(q, 375);
});
for (const i of Object.keys(INSTRUMENTOS)) test(`Músicas de ${i}: 15 em 3 níveis`, () => { assert.equal(MUSICAS.length, 15); for (let k = 0; k < 15; k++) for (let v = 0; v < 3; v++) conferir(montarMusica(k, i, v)); });
test("Mesma música tem os mesmos compassos e tom nos três instrumentos (treino a dois)", () => {
  for (let k = 0; k < 15; k++) for (let v = 0; v < 3; v++) { const l = Object.keys(INSTRUMENTOS).map(i => montarMusica(k, i, v)); for (const p of l) { assert.equal(p.fim, l[0].fim, `${p.titulo} ${v}`); assert.deepEqual(p.tom, l[0].tom); assert.equal(p.bpm, l[0].bpm); } }
});
test("Hanon nº 1 igual à partitura", () => { const n = montarExercicio("teclado", "articulacao", 2, 0).notas.filter(x => x.mao === "D").map(x => x.n); assert.deepEqual(n.slice(0, 9), [60, 64, 65, 67, 69, 67, 65, 64, 62]); const k = 14 * 8; assert.deepEqual(n.slice(k, k + 8), [91, 88, 86, 84, 83, 84, 86, 88]); assert.equal(n.at(-1), 60); });
test("Ode, Minueto e Für Elise começam com as notas certas", () => {
  const t = (k, v = 2) => montarMusica(k, "teclado", v).notas.filter(n => n.mao === "D"); const top = l => [...Map.groupBy([...l].sort((a, b) => a.t - b.t), n => n.t).values()].map(g => Math.max(...g.map(n => n.n)));
  assert.deepEqual(top(t(0, 1)).slice(0, 8), [71, 71, 72, 74, 74, 72, 71, 69]); assert.deepEqual(top(t(2)).slice(0, 6), [74, 67, 69, 71, 72, 74]); assert.deepEqual(top(t(4)).slice(0, 9), [76, 75, 76, 75, 76, 71, 74, 72, 69]);
});
