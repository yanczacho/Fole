import test from "node:test"; import assert from "node:assert/strict";
import { montarBaixos, listarBaixos, digitarLinha, dedosDaBaixaria, BAIXOS } from "../src/baixos.js"; import { BAIXARIAS, somDoBotao } from "../src/mecanica.js"; import { pecaParaMusica } from "../src/peca.js";
import { montarCompassos, aplicarAjustes, tomAtual, tomPorNome, armadura, nomeDoTom } from "../src/musica.js"; import { vistaDoInstrumento, adaptarPeca } from "../src/adaptar.js"; import { prepararNotacao } from "../src/notacao.js"; import { montarExercicio } from "../src/exercicios.js"; import { montarMusica } from "../src/repertorio.js";
const linha = (l, escola) => digitarLinha(l.map(([f, col]) => [{ f, col }]), { escola, ref: 0 }).map(x => x.dedo).join("");
const seq = (l, escola) => dedosDaBaixaria(l.map(([f, col]) => [{ f, col }]), escola).join("");
test("Baixos: escala maior com a digitação publicada, nas duas escolas", () => { const M = [["B", 0], ["B", 2], ["C", 0], ["B", -1], ["B", 1], ["C", -1], ["C", 1], ["B", 0]]; assert.equal(linha(M, 4), "42453534"); assert.equal(linha(M, 3), "32342423"); });
test("Baixos: escala menor harmônica com a digitação publicada", () => assert.equal(linha([["B", 0], ["B", 2], ["B", -3], ["B", -1], ["B", 1], ["B", -4], ["C", 1], ["B", 0]], 3), "32532523"));
test("Baixos: baixo alternado 4-3-2-3 no maior e 4-2-3-2 no menor e na sétima", () => { for (const [a, d] of [["M", "4323"], ["m", "4232"], ["7", "4232"]]) assert.equal(seq([["B", 0], [a, 0], ["B", 1], [a, 0]], 4), d); });
test("Baixos: 225 treinos com botões que existem, compassos completos e títulos diferentes, em 80 e 120 baixos", () => {
  let q = 0; for (const bx of [80, 120]) for (const c of Object.keys(BAIXOS)) for (let v = 0; v < 5; v++) {
    assert.equal(new Set(listarBaixos(c, v, bx).map(x => x.titulo)).size, 15, `${c} ${v}`);
    for (let n = 0; n < 15; n++) { const p = montarBaixos(c, v, n, bx), B = BAIXARIAS[bx]; q++; assert.ok(p.notas.length > 5);
      for (const x of p.notas) { assert.ok(B.fileiras.includes(x.bt.f) && x.bt.col >= B.de && x.bt.col <= B.ate, `${p.titulo} ${x.bt.f}${x.bt.col}`); assert.ok(somDoBotao(x.bt.f, x.bt.col).includes(x.n)); assert.ok(x.t + x.d <= p.fim + 1e-6); }
      const m = pecaParaMusica(p), l = aplicarAjustes(m, { transp: 0, tom: p.tom, partes: m.papeis }); l.forEach(x => (x.papel = x.mao)); const { vista } = vistaDoInstrumento(l, "acordeon", { baixos: bx, transp: 0, tom: p.tom, ppq: 480, propria: true }), comps = montarCompassos(m.midi, m.grade);
      vista.forEach(x => assert.ok(x.dedo >= 2 && x.dedo <= 5, p.titulo)); const prep = prepararNotacao(vista, comps, { instr: "acordeon", tom: p.tom, ppq: 480, escala: 1, exata: true });
      for (const c2 of prep.comps) for (const vs of c2.vozes) for (const z of vs) if (!z.vazio) assert.ok(Math.abs(z.figs.reduce((a, f) => a + f.dur, 0) - c2.n) < 0.01, `${p.titulo} c${c2.i + 1}`);
      for (const i of ["teclado", "violao"]) assert.ok(adaptarPeca(p, i, bx).notas.length); }
  } assert.equal(q, 450);
});
test("Baixos: quem aperta dois botões ao mesmo tempo usa dedos diferentes", () => { for (let v = 0; v < 5; v++) for (let n = 0; n < 15; n++) for (const e of [4, 3]) { const p = montarBaixos("baco", v, n), g = [...Map.groupBy(p.notas.filter(x => x.esc !== null), x => x.t).values()].map(x => x.map(y => y.bt)); dedosDaBaixaria(g, e).forEach((d, i) => assert.equal(new Set(d).size, d.length, `${p.titulo} ${JSON.stringify(g[i])} ${d}`)); } });
test("Tom por letra, acidente e modo", () => {
  assert.equal(nomeDoTom(tomPorNome("C", 1, false)), "Dó♯ maior"); assert.equal(nomeDoTom(tomPorNome("D", -1, false)), "Ré♭ maior"); assert.equal(armadura(tomPorNome("C", 1, false)), 7); assert.equal(nomeDoTom(tomPorNome("D", 1, false)), "Mi♭ maior"); assert.equal(nomeDoTom(tomPorNome("D", 1, true)), "Ré♯ menor"); assert.equal(nomeDoTom(tomPorNome("E", 1, false)), "Fá maior");
  const cfg = { tom: { tonica: 7, menor: false }, transp: 2, modo: "menor", grafia: { letra: "A", ac: 0 } }; assert.equal(nomeDoTom(tomAtual(cfg)), "Lá menor"); assert.equal(nomeDoTom(tomAtual({ ...cfg, modo: "" })), "Lá maior");
});
test("Trocar o modo muda só terça, sexta e sétima", () => {
  const p = montarExercicio("teclado", "escalas", 1, 0), m = pecaParaMusica(p), so = modo => aplicarAjustes(m, { transp: 0, tom: p.tom, modo, partes: m.papeis }).filter(n => n.mao === "D").map(n => (n.nota - p.tom.tonica + 120) % 12), a = so(""), b = so("menor"); assert.equal(so("maior").join(), a.join());
  assert.ok(!p.tom.menor); a.forEach((x, i) => assert.equal(b[i], { 4: 3, 9: 8 }[x] ?? x)); assert.ok(b.includes(3) && b.includes(8));
  const q = montarMusica(4, "teclado", 1), mq = pecaParaMusica(q), t = aplicarAjustes(mq, { transp: 0, tom: q.tom, modo: "maior", partes: mq.papeis }); assert.ok(!t.some(n => (n.nota - q.tom.tonica + 120) % 12 === 8));
});
