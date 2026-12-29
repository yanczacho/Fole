import test from "node:test"; import assert from "node:assert/strict";
import { montarExercicio, listarExercicios, CATEGORIAS } from "../src/exercicios.js"; import { montarBaixos, BAIXOS } from "../src/baixos.js"; import { MUSICAS, montarMusica } from "../src/repertorio.js"; import { nomeDoTom, tomAtual } from "../src/musica.js"; import { pecaParaMusica } from "../src/peca.js"; import { INSTRUMENTOS } from "../src/mecanica.js";
const I = Object.keys(INSTRUMENTOS), LETRA = { C: "Dó", D: "Ré", E: "Mi", F: "Fá", G: "Sol", A: "Lá", B: "Si" };
const todos = function* () { for (const i of I) for (const c in CATEGORIAS) for (let v = 0; v < 5; v++) for (let n = 0; n < 15; n++) yield montarExercicio(i, c, v, n); for (const c in BAIXOS) for (let v = 0; v < 5; v++) for (let n = 0; n < 15; n++) yield montarBaixos(c, v, n); };
test("O tom pré-selecionado combina com o título de cada exercício", () => {
  let q = 0; for (const p of todos()) {
    const t = p.titulo.replace(/([A-G])([♯♭]?)(?=m\b|m7M|m6|m9|7|9|6|,)/g, (x, l, a) => LETRA[l] + a), m = /^(?:Cinco notas de )?(Dó|Ré|Mi|Fá|Sol|Lá|Si)(♯|♭)? (?:pentatônica |bebop |cigana \(húngara )?(maior|menor)\b/.exec(t); if (!m || /napolitana/.test(t)) continue;
    assert.equal(nomeDoTom(p.tom), `${m[1]}${m[2] ?? ""} ${m[3]}`, `${p.id}: ${p.titulo}`); q++;
  } assert.ok(q > 500, String(q));
});
test("Caso relatado: Ré menor melódica nos baixos vem como Ré menor", () => { const p = montarBaixos("besc", 4, 4); assert.equal(p.titulo.slice(0, 18), "Ré menor melódica,"); const t = tomAtual({ tom: p.tom, transp: 0, modo: "" }); assert.equal(t.menor, true); assert.ok(!t.centro); });
test("Modos próprios não são marcados como maior nem menor", () => { for (const [n, v] of [[7, 2], [12, 2], [10, 1]]) assert.ok(montarExercicio("teclado", "escalas", v, n).tom.centro, montarExercicio("teclado", "escalas", v, n).titulo); });
test("Sequências usam o tom de repouso, não o do primeiro acorde", () => { const t = (v, n) => nomeDoTom(montarBaixos("baco", v, n).tom); assert.equal(t(4, 0), "Fá maior"); assert.equal(t(4, 11), "Dó maior"); assert.equal(t(4, 12), "Dó maior"); assert.equal(t(4, 13), "Dó maior"); });
for (const i of I) test(`Terças de ${i}: a fundamental soa com a terça dela em todos os níveis`, () => {
  for (let v = 0; v < 5; v++) { assert.equal(new Set(listarExercicios(i, "tercas", v).map(x => x.titulo)).size, 15); for (let n = 0; n < 15; n++) {
    const p = montarExercicio(i, "tercas", v, n), mao = p.notas.some(x => x.mao === "D") ? "D" : "E", g = [...Map.groupBy(p.notas.filter(x => x.mao === mao), x => x.t).values()].map(x => x.map(y => y.n).sort((a, b) => a - b)), duplas = g.filter(x => x.length === 2);
    assert.ok(duplas.length >= g.length / 2, p.titulo); duplas.forEach(([a, b]) => assert.ok(b - a === 3 || b - a === 4 || (/cigana/.test(p.titulo) && b - a <= 5 && b - a >= 2), `${p.id} ${p.titulo}: ${b - a}`));
    if (i === "violao") assert.equal(pecaParaMusica(p).midi.notas.length, p.notas.length, `${p.titulo}: nota que não cabe na mão`);
    if (!/separadas|duas juntas/.test(p.titulo)) assert.equal(duplas.length, g.length, `${p.titulo}: há nota sozinha`);
  } }
});
