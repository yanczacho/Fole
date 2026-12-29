/**
 * Transforma um exercício ou arranjo do módulo Aprender na mesma estrutura de uma música aberta de um MIDI,
 * para que tela, som, partitura e tablatura funcionem igual nos dois módulos.
 */
import { criarMapaDeTempo } from "./midi.js";
import { prepararMusica } from "./musica.js";
import { digitarViolao } from "./mecanica.js";

const PPQ = 480;

/** Agrupa notas que começam juntas. */
export function porAtaque(notas, chave = n => n.tick) {
  const m = new Map(); for (const n of notas) { const k = chave(n), g = m.get(k); g ? g.push(n) : m.set(k, [n]); }
  return [...m.values()];
}

/** Calcula corda, casa e dedo de cada nota no violão. Notas que não cabem na mão ficam sem corda. */
export function digitarNotas(notas, op = {}) {
  const soltas = notas.filter(n => n.f === undefined || op.refazer), g = porAtaque(soltas).map(x => x.sort((a, b) => a.nota - b.nota));
  digitarViolao(g.map(x => ({ notas: x.map(n => n.nota) })), op).forEach((r, i) => r.forEach((d, k) => { const n = g[i][k]; if (d) { n.c = d.c; n.f = d.f; n.dedo = d.dedo; } else { n.c = n.f = undefined; } }));
  return notas;
}

/** Converte uma peça do módulo Aprender em música. */
export function pecaParaMusica(p) {
  let notas = p.notas.map(n => ({ tick: Math.round(n.t * PPQ), dur: Math.max(20, Math.round(n.d * PPQ)), nota: n.n, vel: n.vel ?? (n.mao === "D" ? 88 : 68), mao: n.mao, trilha: n.mao === "D" ? 0 : 1, canal: n.mao === "D" ? 0 : 1, dedo: n.dedo, firme: n.firme, bt: n.bt, esc: n.esc, c: n.c, f: n.f, md: n.md, lig: n.lig }));
  if (p.instr === "violao") {
    digitarNotas(notas, { preferirSoltas: p.nivel < 2 || p.cat === "musicas", casaMax: p.aco ? 8 : !p.adaptada && p.nivel === 0 && p.cat !== "articulacao" ? 7 : undefined, semSoltas: !p.adaptada && ((p.nivel >= 3 && p.cat === "escalas") || (p.nivel >= 2 && p.cat === "tercas")) });
    notas = notas.filter(n => n.f !== undefined);
  }
  notas.sort((a, b) => a.tick - b.tick || a.nota - b.nota);
  const mud = p.mudancas ?? [], midi = {
    formato: 1, ppq: PPQ, nomes: ["Mão direita", "Mão esquerda"], notas, trilhas: 2, fimTick: Math.round(p.fim * PPQ), truncado: false, canaisBateria: new Set(),
    andamentos: [{ tick: 0, us: 6e7 / p.bpm }, ...mud.map(m => ({ tick: Math.round(m.t * PPQ), us: 6e7 / m.bpm }))],
    compassos: [{ tick: 0, num: p.num, den: p.den ?? 4 }, ...mud.map(m => ({ tick: Math.round(m.t * PPQ), num: m.num, den: m.den }))],
    controles: [0, 1].map(canal => ({ tick: 0, canal, tipo: 0xc0, d1: p.programa, d2: 0 })), tons: [],
  };
  midi.tempo = criarMapaDeTempo(midi.andamentos, PPQ);
  const m = prepararMusica(midi);
  m.grade = { origem: 0, escala: 1, corrigida: false }; m.estimado = { ...p.tom }; m.declarado = null; m.exata = true; m.peca = p;
  m.papeis = Object.fromEntries(m.partes.map(x => [x.id, { papel: x.notas[0].mao, corte: 60, oitava: 0 }]));
  for (const x of m.partes) x.nomeTrilha = p.instr === "violao" ? (x.trilha ? "Baixo" : "Melodia") : x.trilha ? "Mão esquerda" : "Mão direita";
  if (m.partes.length === 1 && p.instr === "violao") m.partes[0].nomeTrilha = "Violão";
  return m;
}
