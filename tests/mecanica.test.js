import test from "node:test"; import assert from "node:assert/strict";
import * as X from "../src/mecanica.js"; import * as T from "../src/teoria.js";
const NOME = X.nomeDaColuna;
test("Violão: escala de Dó na primeira posição usa cordas soltas", () => {
  const r = X.digitarViolao([48, 50, 52, 53, 55, 57, 59, 60].map(n => ({ notas: [n] })), { preferirSoltas: true });
  assert.deepEqual(r.map(x => `${x[0].c + 1}:${x[0].f}`), ["5:3", "4:0", "4:2", "4:3", "3:0", "3:2", "2:0", "2:1"]);
});
test("Violão: acorde de Mi maior completo", () => {
  const [a] = X.digitarViolao([{ notas: [40, 47, 52, 56, 59, 64] }]);
  assert.deepEqual(a.map(x => x.f), [0, 2, 2, 1, 0, 0]);
});
test("Violão: toda nota digitada soa certa e cabe na mão", () => {
  const g = []; for (let i = 0; i < 400; i++) { const n = 1 + (i % 5), b = 40 + ((i * 7) % 30); g.push({ notas: Array.from({ length: n }, (_, k) => b + k * (3 + (i % 4))) }); }
  X.digitarViolao(g).forEach((r, i) => { const v = r.filter(Boolean); r.forEach((x, k) => x && assert.equal(X.CORDAS[x.c] + x.f, g[i].notas[k]));
    assert.equal(new Set(v.map(x => x.c)).size, v.length); const f = v.map(x => x.f).filter(Boolean); if (f.length) assert.ok(Math.max(...f) - Math.min(...f) <= 4); assert.ok(v.length >= 1); });
});
test("Baixaria de 80: colunas de Dó♭ a Sol♯; Dó é a coluna 0", () => {
  const b = X.BAIXARIAS[80]; assert.equal(b.ate - b.de + 1, 16); assert.equal(NOME(b.de), "Dó♭"); assert.equal(NOME(b.ate), "Sol♯"); assert.equal(NOME(0), "Dó"); assert.equal((b.ate - b.de + 1) * b.fileiras.length, 80);
  const c = X.BAIXARIAS[120]; assert.equal((c.ate - c.de + 1) * c.fileiras.length, 120); assert.equal(NOME(c.de), "Si♭♭"); assert.equal(NOME(c.ate), "Lá♯");
});
test("Baixaria: sons dos botões", () => {
  const pc = l => l.map(n => n % 12).sort((a, b) => a - b).join();
  assert.equal(pc(X.somDoBotao("M", 0)), "0,4,7"); assert.equal(pc(X.somDoBotao("m", 3)), "0,4,9"); assert.equal(pc(X.somDoBotao("7", 1)), "5,7,11"); assert.equal(X.somDoBotao("C", 0)[0] % 12, 4);
  assert.equal(X.nomeDoBotao({ f: "C", col: 0 }), "Mi"); assert.equal(X.nomeDoBotao({ f: "7", col: 1 }), "Sol 7");
});
test("Baixaria: reconhece acordes de um MIDI", () => {
  const f = n => X.botoesDoGrupo(n).map(b => X.nomeDoBotao(b)).join("+");
  assert.equal(f([48]), "Dó"); assert.equal(f([43, 55, 59, 62]), "Sol+Sol M"); assert.equal(f([55, 59, 62]), "Sol M"); assert.equal(f([57, 60, 64]), "Lá m"); assert.equal(f([43, 53, 59]), "Sol+Sol 7");
});
test("Escalas: tamanhos e cifras", () => {
  for (const [k, [, i]] of Object.entries(T.ESCALAS)) { assert.equal(i[0], 0, k); for (let j = 1; j < i.length; j++) assert.ok(i[j] > i[j - 1] && i[j] < 12, k); }
  assert.deepEqual(T.lerCifra("F#m7").notas, [6, 9, 1, 4]); assert.equal(T.lerCifra("D/F#").baixo, 6); assert.equal(T.notaMidi("C4"), 60); assert.equal(T.notaMidi("Bb3"), 58);
});
test("Teclado: polegar nunca cai em tecla preta nas escalas maiores", () => {
  for (let t = 0; t < 12; t++) for (const m of ["D", "E"]) for (let g = 0; g <= 14; g++) { const d = X.dedoDaEscala("maior", t, m, g, 14); if (d === 1) assert.ok(![1, 3, 6, 8, 10].includes(T.grau(t, T.ESCALAS.maior[1], g) % 12), `${t} ${m} ${g}`); }
});
