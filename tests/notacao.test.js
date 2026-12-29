import test from "node:test"; import assert from "node:assert/strict";
import { prepararNotacao, soletrar } from "../src/notacao.js"; import { montarExercicio, CATEGORIAS } from "../src/exercicios.js"; import { montarMusica } from "../src/repertorio.js";
import { pecaParaMusica } from "../src/peca.js"; import { montarCompassos, aplicarAjustes, nomeDaNota } from "../src/musica.js"; import { vistaDoInstrumento, adaptarPeca, versaoAcompanhamento } from "../src/adaptar.js"; import { INSTRUMENTOS, CORDAS } from "../src/mecanica.js";
export function vista(p, instr = p.instr, transp = 0) {
  const m = pecaParaMusica(p), n = aplicarAjustes(m, { transp, tom: p.tom, partes: m.papeis }); n.forEach(x => (x.papel = x.mao)); const comps = montarCompassos(m.midi, m.grade);
  return { m, comps, ...vistaDoInstrumento(n, instr, { baixos: 80, transp, tom: p.tom, ppq: 480, propria: p.instr === instr }) };
}
function conferir(p, instr, transp) {
  const { comps, vista: v } = vista(p, instr, transp), prep = prepararNotacao(v, comps, { instr: instr ?? p.instr, tom: p.tom, ppq: 480, escala: 1, exata: true });
  const fora = prep.lista.filter(x => Math.abs(x.q - x.u) > 0.6 && !x.graca); assert.ok(fora.length <= 1 && fora.every(x => Math.abs(x.q - x.u) <= 2.1), `${p.id}: ${fora.length} notas deslocadas`);
  for (const c of prep.comps) for (const vs of c.vozes) for (const z of vs) if (!z.vazio) {
    let u = 0; for (const f of z.figs) { assert.ok(Math.abs(f.pos - u) < 0.01, `${p.id} c${c.i + 1}: figura em ${f.pos}, esperado ${u}`); u += f.dur; } assert.ok(Math.abs(u - c.n) < 0.01, `${p.id} c${c.i + 1}: ${u} de ${c.n}`);
  }
  // Toda nota precisa aparecer uma vez no começo de uma figura.
  const ini = new Set(); for (const c of prep.comps) for (const vs of c.vozes) for (const z of vs) for (const f of z.figs) if (f.xs && !f.ligAntes) f.xs.forEach(x => ini.add(x)); assert.equal(ini.size, prep.lista.filter(x => !x.graca).length, `${p.id}: notas sem figura`);
}
const I = Object.keys(INSTRUMENTOS);
for (const i of I) test(`Partitura dos exercícios de ${i}: compassos completos e nenhuma nota perdida`, () => { for (const c of Object.keys(CATEGORIAS)) for (let v = 0; v < 5; v++) for (let n = 0; n < 15; n++) conferir(montarExercicio(i, c, v, n)); });
for (const i of I) test(`Partitura das músicas de ${i}`, () => { for (let k = 0; k < 15; k++) for (let v = 0; v < 3; v++) conferir(montarMusica(k, i, v)); });
test("Exercícios adaptados a outro instrumento continuam tocáveis e com a mesma duração", () => {
  for (const a of I) for (const b of I) if (a !== b) for (const c of Object.keys(CATEGORIAS)) for (let v = 0; v < 5; v++) for (let n = 0; n < 15; n++) { const p = montarExercicio(a, c, v, n), q = adaptarPeca(p, b); assert.equal(q.fim, p.fim); assert.ok(q.notas.length, `${q.id} vazio`); const { vista: l } = vista(q); if (b === "violao") l.forEach(x => assert.equal(CORDAS[x.c] + x.f, x.nota)); else if (b === "acordeon") l.filter(x => x.mao === "E").forEach(x => assert.ok(x.bt, q.id)); conferir(q); }
});
test("Transposição refaz corda, casa e botão", () => {
  for (const t of [-5, -2, 1, 3, 6]) { vista(montarExercicio("violao", "escalas", 1, 3), "violao", t).vista.forEach(x => x.f !== undefined && assert.equal(CORDAS[x.c] + x.f, x.nota)); for (const x of vista(montarMusica(9, "acordeon", 1), "acordeon", t).vista) if (x.bt) assert.ok(x.bt.col >= -7 && x.bt.col <= 8); }
});
test("Acompanhamento do violão tem acordes e cabe na mão", () => { for (let k = 0; k < 15; k++) for (let v = 0; v < 3; v++) { const p = versaoAcompanhamento(montarMusica(k, "violao", v), true); assert.ok(p.notas.some(n => n.mao === "E"), p.id); conferir(p); } });
test("Grafia: Ré♯ em Lá menor, Mi♭ em Dó menor", () => { assert.equal(nomeDaNota(63, { tonica: 9, menor: true }), "Ré♯"); assert.equal(soletrar(63, { tonica: 9, menor: true })[0], "d#"); assert.equal(nomeDaNota(63, { tonica: 0, menor: true }), "Mi♭"); assert.deepEqual(soletrar(71, { tonica: 0, menor: false }), ["b", 4]); assert.deepEqual(soletrar(60, { tonica: 0, menor: false }), ["c", 4]); });
