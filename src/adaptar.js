/**
 * Mostra qualquer música no instrumento escolhido: corda e casa no violão, botões da baixaria no acordeon,
 * e adapta exercícios de um instrumento para outro no treino a dois.
 */
import { INSTRUMENTOS, CASAS, BAIXARIAS, colunaDe, botoesDoGrupo, botaoDeBaixo, somDoBotao, notaEscrita } from "./mecanica.js";
import { digitarNotas } from "./peca.js";
import { montarMusica } from "./repertorio.js";
import { mod } from "./teoria.js";
import { dedosDaBaixaria } from "./baixos.js";
import { completarDedos, completarMaoDireita } from "./digitacao.js";

/** Primeira tecla e quantidade de teclas que o instrumento alcança. */
export function faixaDoInstrumento(instr, prefs) {
  if (instr === "violao") return { primeira: 40, teclas: 24 + CASAS + 1 };
  if (instr === "acordeon") return { primeira: 53, teclas: BAIXARIAS[prefs.baixos].teclas };
  return { primeira: prefs.primeira, teclas: prefs.teclas };
}

/** Junta notas que começam quase ao mesmo tempo, como num acorde gravado à mão. */
function porAcorde(notas, folga) {
  const r = []; let g = null;
  for (const n of [...notas].sort((a, b) => a.tick - b.tick || a.nota - b.nota)) { if (g && n.tick - g[0].tick <= folga) g.push(n); else r.push((g = [n])); }
  return r;
}

/**
 * Calcula como as notas aparecem no instrumento. Devolve a lista para desenhar e quantas notas não cabem na mão.
 * op: { baixos, transp, tom, ppq, propria, modo, escola } — propria indica uma peça escrita para este instrumento; modo, que ele foi trocado; escola, o dedo da fundamental no acordeon.
 */
export function vistaDoInstrumento(notas, instr, op) {
  const vis = notas.filter(n => n.papel), igual = op.propria && op.transp === 0 && !op.modo, mesmos = op.propria && op.transp % 12 === 0 && !op.modo, folga = op.propria ? 1 : op.ppq / 14; let semMao = 0;
  // A digitação original vale enquanto a mão for a mesma e as teclas brancas e pretas não mudarem; a de posição fixa vale em qualquer tom.
  const original = n => (op.propria && (mesmos || n.firme) && n.papel === (n.trilha ? "E" : "D") ? n.dedo : undefined);
  if (instr === "teclado") {
    const l = vis.map(n => ({ ...n, bt: undefined, c: undefined, f: undefined, dedo: original(n) }));
    for (const mao of ["D", "E"]) completarDedos(l.filter(n => n.papel === mao), mao, folga);
    return { vista: l, semMao };
  }
  if (instr === "violao") {
    const l = vis.map(n => (igual ? { ...n } : { ...n, bt: undefined, c: undefined, f: undefined, dedo: undefined, md: op.propria ? n.md : undefined })), minhas = l.filter(n => n.papel !== "F");
    if (!igual) {
      const g = porAcorde(minhas, folga); g.forEach(x => { x.forEach(n => (n.t0 = n.tick)); x.forEach(n => (n.tick = x[0].t0)); });
      digitarNotas(minhas, { preferirSoltas: true }); minhas.forEach(n => { n.tick = n.t0; });
      semMao = minhas.filter(n => n.f === undefined && n.nota >= 40 && n.nota <= 64 + CASAS).length;
    }
    completarMaoDireita(minhas, folga); return { vista: l, semMao };
  }
  const saida = [], esq = []; let ref = colunaDe(op.tom.tonica, 0, op.baixos);
  for (const n of vis) {
    if (n.papel !== "E") { saida.push({ ...n, bt: undefined, c: undefined, f: undefined, dedo: original(n) }); continue; }
    if (n.bt && !op.modo) { if (!n.esc) continue; const col = colunaDe(mod(n.bt.col * 7 + op.transp, 12), ref, op.baixos); saida.push({ ...n, bt: { ...n.bt, col }, nota: notaEscrita(n.bt.f, col), esc: notaEscrita(n.bt.f, col), dedo: igual ? n.dedo : undefined }); }
    else esq.push(n);
  }
  for (const g of porAcorde(esq, folga)) for (const bt of botoesDoGrupo(g.map(n => n.nota), ref, op.baixos, op.tom)) {
    const maior = g.reduce((a, n) => (n.fim > a.fim ? n : a)), esc = notaEscrita(bt.f, bt.col); saida.push({ ...maior, tick: g[0].tick, ini: g[0].ini, nota: esc, esc, bt, c: undefined, f: undefined, dedo: undefined });
  }
  completarDedos(saida.filter(n => n.papel === "D"), "D", folga);
  // Dedos da mão esquerda, na ordem em que os botões são apertados.
  const g = porAcorde(saida.filter(n => n.bt), folga); dedosDaBaixaria(g.map(x => x.map(n => n.bt)), op.escola ?? 4).forEach((d, i) => d.forEach((v, k) => (g[i][k].dedo = v)));
  return { vista: saida.sort((a, b) => a.ini - b.ini || a.nota - b.nota), semMao };
}

/** Desloca uma melodia em oitavas inteiras para caber no instrumento e dobra o que ainda sobrar. */
function caber(notas, min, max) {
  if (!notas.length) return notas; const ns = notas.map(n => n.n); let s = 0, m = null;
  for (const k of [0, -12, 12, -24, 24]) { const f = ns.filter(n => n + k < min || n + k > max).length + Math.abs(k) * 0.001; if (m === null || f < m) { m = f; s = k; } }
  return notas.map(n => { let k = n.n + s; while (k < min) k += 12; while (k > max) k -= 12; return { ...n, n: k, dedo: undefined, c: undefined, f: undefined, bt: undefined, esc: undefined, md: undefined, lig: undefined }; });
}

/**
 * Adapta uma peça do módulo Aprender para outro instrumento, com as mesmas notas, tom, andamento e compassos.
 * As músicas usam o arranjo próprio do outro instrumento no mesmo nível.
 */
export function adaptarPeca(p, instr, baixos = 80) {
  if (p.instr === instr) return p;
  if (p.cat === "musicas") return montarMusica(p.n, instr, p.nivel, baixos);
  const D = p.notas.filter(n => n.mao === "D"), E = p.notas.filter(n => n.mao === "E"), so = !D.length, base = { ...p, id: `${instr}<${p.id}`, instr, programa: INSTRUMENTOS[instr].programa, adaptada: true };
  if (instr === "violao") return { ...base, notas: caber(so ? E.filter(n => !n.bt || n.esc) : D, 40, 64 + CASAS).map(n => ({ ...n, mao: "D" })) };
  if (instr === "teclado") return { ...base, notas: [...caber(D, 48, 96).map(n => ({ ...n, mao: "D" })), ...caber(E, 36, 72).map(n => ({ ...n, mao: "E", vel: 64 }))] };
  const b = BAIXARIAS[baixos], ref = colunaDe(p.tom.tonica, 0, baixos), esq = [];
  const g = new Map(); for (const n of E) { const k = n.t.toFixed(3); (g.get(k) ?? g.set(k, []).get(k)).push(n); }
  for (const x of g.values()) for (const bt of x.length === 1 ? [botaoDeBaixo(mod(x[0].n, 12), ref, baixos)] : botoesDoGrupo(x.map(n => n.n), ref, baixos, p.tom)) somDoBotao(bt.f, bt.col).forEach((n, i) => esq.push({ t: x[0].t, d: x[0].d, n, mao: "E", vel: 62, bt, esc: i ? undefined : notaEscrita(bt.f, bt.col) }));
  return { ...base, notas: [...caber(D, b.teclaMin, b.teclaMax).map(n => ({ ...n, mao: "D" })), ...esq] };
}
/**
 * No violão, quem faz só o acompanhamento toca baixo e acordes, em vez da linha de baixo do arranjo solo.
 * Usa o acompanhamento do teclado na região grave do violão.
 */
export function versaoAcompanhamento(p, sim) {
  if (p.instr !== "violao" || p.cat !== "musicas") return p;
  const base = montarMusica(p.n, "violao", p.nivel); if (!sim) return base;
  const t = montarMusica(p.n, "teclado", p.nivel), E = t.notas.filter(n => n.mao === "E"), g = new Map(); for (const n of E) { const k = n.t.toFixed(3); (g.get(k) ?? g.set(k, []).get(k)).push(n); }
  const esq = [...g.values()].flatMap(x => { const v = new Map(); for (const n of x) { let k = n.n; while (k < 40) k += 12; while (k > 64) k -= 12; v.set(k, { ...n, n: k, vel: 70, dedo: undefined }); } const l = [...v.values()].sort((a, b) => a.n - b.n); return l.length <= 4 ? l : [l[0], ...l.slice(-3)]; });
  return { ...base, aco: true, notas: [...base.notas.filter(n => n.mao === "D"), ...esq] };
}
