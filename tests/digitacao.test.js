import test from "node:test"; import assert from "node:assert/strict";
import { digitarTeclas } from "../src/digitacao.js"; import { dedoDaEscala } from "../src/mecanica.js";
import { montarExercicio, CATEGORIAS } from "../src/exercicios.js"; import { montarBaixos, BAIXOS } from "../src/baixos.js"; import { montarMusica } from "../src/repertorio.js";
import { pecaParaMusica } from "../src/peca.js"; import { aplicarAjustes } from "../src/musica.js"; import { vistaDoInstrumento } from "../src/adaptar.js";

const dedos = (l, mao = "D") => digitarTeclas(l.map((n, i) => ({ notas: [n].flat(), t: i, fim: i + 0.96 })), mao).map(d => d.join("")).join(" ");
const idaVolta = l => [...l, ...[...l].reverse().slice(1)];

function* todas() {
  for (const i of ["teclado", "violao", "acordeon"]) for (const c of [...Object.keys(CATEGORIAS), "musicas", ...(i === "acordeon" ? Object.keys(BAIXOS) : [])]) for (let v = 0; v < (c === "musicas" ? 3 : 5); v++) for (let n = 0; n < 15; n++)
    yield [`${i} ${c} ${v + 1}.${n + 1}`, c === "musicas" ? montarMusica(n, i, v) : BAIXOS[c] ? montarBaixos(c, v, n) : montarExercicio(i, c, v, n)];
}
function vista(p, transp = 0, modo) {
  const m = pecaParaMusica(p), cfg = { transp, tom: p.tom, partes: m.papeis }, n = aplicarAjustes(m, cfg); n.forEach(x => (x.papel = x.mao));
  return vistaDoInstrumento(n, p.instr, { baixos: 80, transp, tom: { ...p.tom, tonica: (p.tom.tonica + transp + 12) % 12 }, ppq: 480, propria: true, modo }).vista;
}
const falta = (n, instr) => (instr === "violao" ? (n.f && !n.dedo) || !(n.md || n.lig) : !n.dedo);

test("Toda nota de toda peça tem dedo, no tom original e depois de transpor", () => {
  let q = 0;
  for (const [id, p] of todas()) { q++; for (const t of q % 5 ? [0] : [0, 1, -3]) { const v = vista(p, t).filter(n => p.instr !== "violao" || n.f !== undefined); assert.ok(v.length, id); assert.equal(v.filter(n => falta(n, p.instr)).length, 0, `${id}, ${t} semitons`); } }
  assert.equal(q, 1485);
});

test("Nas teclas, cada nota de um acorde usa um dedo diferente e na ordem da mão", () => {
  for (const [id, p] of todas()) if (p.instr !== "violao") {
    const g = new Map(); for (const n of vista(p)) if (!n.bt) { const k = n.papel + n.tick; (g.get(k) ?? g.set(k, []).get(k)).push(n); }
    for (const x of g.values()) { const l = [...new Map(x.map(n => [n.nota, n.dedo])).entries()].sort((a, b) => a[0] - b[0]).map(e => e[1]); if (l.length > 5) continue; for (let i = 1; i < l.length; i++) assert.ok(x[0].papel === "D" ? l[i] > l[i - 1] : l[i] < l[i - 1], `${id}: ${l}`); }
  }
});

test("Uma mão não cruza dedos sem usar o polegar nem repete o dedo, fora de saltos e trocas de posição", () => {
  let pares = 0, ruins = 0;
  for (const [, p] of todas()) if (p.instr === "teclado" && p.cat !== "musicas") for (const mao of "DE") {
    const l = vista(p).filter(n => n.papel === mao).sort((a, b) => a.tick - b.tick); if (l.some((n, i) => i && n.tick === l[i - 1].tick)) continue;
    for (let i = 1; i < l.length; i++) { const d = l[i].nota - l[i - 1].nota, a = l[i - 1].dedo, b = l[i].dedo; if (!d || Math.abs(d) > 8) continue; pares++; if (a === b || ((mao === "D" ? d > 0 : d < 0) !== b > a && a !== 1 && b !== 1)) ruins++; }
  }
  assert.ok(pares > 20000); assert.ok(ruins / pares < 0.004, `${ruins} de ${pares}`);
});

test("O cálculo chega às digitações conhecidas", () => {
  assert.equal(dedos([60, 62, 64, 65, 67, 65, 64, 62, 60]), "1 2 3 4 5 4 3 2 1"); assert.equal(dedos([48, 50, 52, 53, 55], "E"), "5 4 3 2 1");
  assert.equal(dedos([60, 64, 67, 72, 76, 79, 84]), "1 2 3 1 2 3 5"); assert.match(dedos([48, 52, 55, 60, 64, 67, 72], "E"), /^5 [34] 2 1 [34] 2 1$/); // o 3 e o 4 são usados
  assert.equal(dedos([[60, 64, 67]]), "135"); assert.equal(dedos([[48, 52, 55]], "E"), "531"); assert.equal(dedos([[60, 72]]), "15");
  assert.equal(dedos([60, 64, 62, 65, 64, 67, 65, 69, 67, 71]), "1 3 2 4 1 3 2 4 3 5");
  let iguais = 0, total = 0; for (const mao of "DE") for (let pc = 0; pc < 12; pc++) { const g = [...Array(15).keys()], r = dedos(idaVolta(g.map(i => 48 + pc + [0, 2, 4, 5, 7, 9, 11][i % 7] + 12 * Math.floor(i / 7))), mao).split(" "), t = idaVolta(g.map(i => dedoDaEscala("maior", pc, mao, i, 14))); r.forEach((d, i) => { total++; if (+d === t[i]) iguais++; }); }
  assert.ok(iguais / total > 0.8, `${iguais} de ${total}`);
});

test("Hanon e cinco notas mantêm a digitação original em qualquer tom", () => {
  for (const [c, v, n] of [["articulacao", 1, 0], ["escalas", 0, 0], ["escalas", 0, 2]]) { const p = montarExercicio("teclado", c, v, n), a = vista(p, 0).filter(x => x.firme).map(x => x.dedo), b = vista(p, 1).filter(x => x.firme).map(x => x.dedo); assert.ok(a.length > 5); assert.deepEqual(a, b); }
});

test("Um MIDI grande recebe os dedos sem travar a tela", () => {
  const l = [...Array(6000).keys()].map(i => ({ notas: i % 3 ? [60 + ((i * 7) % 24)] : [55, 60 + (i % 5), 67 + (i % 4)], t: i / 8, fim: i / 8 + 0.1 })), t = performance.now(); assert.equal(digitarTeclas(l).length, 6000); assert.ok(performance.now() - t < 3000, `${performance.now() - t} ms`);
});
