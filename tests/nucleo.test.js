import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { lerMidi } from "../src/midi.js"; import * as M from "../src/musica.js";
const dir = process.env.MIDIS || "/mnt/user-data/uploads";
const achar = s => { const f = fs.existsSync(dir) && fs.readdirSync(dir).find(x => x.includes(s)); return f && `${dir}/${f}`; };
const abrir = s => M.prepararMusica(lerMidi(fs.readFileSync(achar(s))));
const cfg = m => ({ transp: 0, partes: M.sugerirPapeis(m.partes) });
const caso = (nome, arq, f) => test(nome, { skip: !achar(arq) }, () => f(abrir(arq)));
const papeis = m => Object.entries(cfg(m).partes).filter(([, v]) => v.papel !== "F").map(([k, v]) => k + v.papel + v.oitava).join(" ");

caso("Tio Mederico: Sol maior, duas mãos de acordeon", "Mederico", m => {
  assert.equal(M.nomeDoTom(m.estimado), "Sol maior"); assert.equal(papeis(m), "0:0D0 1:0E0"); assert.equal(m.midi.notas.length, 884);
  assert.equal(Math.round(m.duracao), 113); assert.equal(m.grade.corrigida, false); assert.equal(m.partes[1].programa, 21);
  const c = cfg(m), f = t => { const r = M.foraDoTeclado(m, c, t, 36, 61); return r.D + r.E; };
  assert.equal(f(-2), 0); assert.ok(f(-3) > 0); assert.equal(f(10), 0); assert.ok(f(11) > 0);
});
caso("Godfather: Dó menor, Piano 1", "godfathr", m => {
  assert.equal(M.nomeDoTom(m.estimado), "Dó menor"); assert.equal(papeis(m), "1:0D0 2:1E0"); assert.equal(m.partes.length, 12);
  assert.ok(Math.abs(m.duracao - 186) < 2, m.duracao);
});
caso("Polquinha: corrige Dó para Sol", "Polquinha", m => {
  assert.equal(M.nomeDoTom(m.declarado), "Dó maior"); assert.equal(M.nomeDoTom(m.estimado), "Sol maior"); assert.equal(papeis(m), "1:0D0 2:1E0");
});
caso("Cana Verde: tom, grade real e baixo uma oitava acima", "Cana_Verde", m => {
  assert.equal(M.nomeDoTom(m.estimado), "Sol maior"); assert.equal(papeis(m), "0:1E1 0:3D0"); assert.equal(m.grade.corrigida, true); assert.ok(Math.abs(m.duracao - 154) < 1, `duração ${m.duracao}`);
  assert.ok(Math.abs(122 / m.grade.escala - 121.88) < 0.05, m.grade.escala);
});
test("Nomes das notas seguem o tom", () => {
  const n = (t, s, me = false) => M.nomeDaNota(t, { tonica: s, menor: me });
  assert.equal(n(66, 7), "Fá♯"); assert.equal(n(66, 1), "Sol♭"); assert.equal(n(61, 2, true), "Dó♯"); assert.equal(n(70, 5), "Si♭"); assert.equal(n(71, 0, true), "Si");
  assert.equal(M.nomeDoTom({ tonica: 6, menor: false }), "Fá♯ maior"); assert.equal(M.nomeDoTom({ tonica: 3, menor: true }), "Mi♭ menor");
  for (let t = 0; t < 12; t++) for (const menor of [false, true]) assert.equal(new Set([...Array(12)].map((_, i) => M.nomeDaNota(i, { tonica: t, menor }))).size, 12);
});
caso("Transposição move melodia e não move bateria", "Cana_Verde", m => {
  const c = cfg(m), a = M.aplicarAjustes(m, c), b = M.aplicarAjustes(m, { ...c, transp: 3 });
  const bat = m.partes.findIndex(p => p.bateria), soma = (l, f) => l.filter(f).reduce((s, n) => s + n.nota, 0);
  assert.equal(soma(a, n => n.parte === bat), soma(b, n => n.parte === bat));
  const q = a.filter(n => n.parte !== bat).length; assert.equal(soma(b, n => n.parte !== bat) - soma(a, n => n.parte !== bat), 3 * q);
});
test("Arquivo inválido avisa em português", () => assert.throws(() => lerMidi(new Uint8Array(50)), /não é um MIDI/));
