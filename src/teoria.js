/**
 * Teoria usada pelo módulo Aprender: escalas, acordes, notas de um tom e leitura de cifras.
 */
const mod = (a, n) => ((a % n) + n) % n;

/** Escalas disponíveis: nome, intervalos a partir da tônica e se o tom é menor. */
export const ESCALAS = {
  maior: ["maior", [0, 2, 4, 5, 7, 9, 11]], menor: ["menor natural", [0, 2, 3, 5, 7, 8, 10], 1],
  harm: ["menor harmônica", [0, 2, 3, 5, 7, 8, 11], 1], melod: ["menor melódica", [0, 2, 3, 5, 7, 9, 11], 1],
  pentaM: ["pentatônica maior", [0, 2, 4, 7, 9]], pentam: ["pentatônica menor", [0, 3, 5, 7, 10], 1],
  blues: ["blues", [0, 3, 5, 6, 7, 10], 1], dorico: ["dórico", [0, 2, 3, 5, 7, 9, 10], 1], frigio: ["frígio", [0, 1, 3, 5, 7, 8, 10], 1],
  lidio: ["lídio", [0, 2, 4, 6, 7, 9, 11]], mixo: ["mixolídio", [0, 2, 4, 5, 7, 9, 10]], locrio: ["lócrio", [0, 1, 3, 5, 6, 8, 10], 1],
  cromatica: ["cromática", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]], inteiros: ["de tons inteiros", [0, 2, 4, 6, 8, 10]],
  dimTS: ["diminuta (tom e semitom)", [0, 2, 3, 5, 6, 8, 9, 11], 1], dimST: ["diminuta (semitom e tom)", [0, 1, 3, 4, 6, 7, 9, 10]],
  cigana: ["cigana (húngara menor)", [0, 2, 3, 6, 7, 8, 11], 1], espanhola: ["espanhola (frígio dominante)", [0, 1, 4, 5, 7, 8, 10]],
  lidioDom: ["lídio dominante", [0, 2, 4, 6, 7, 9, 10]], maiorHarm: ["maior harmônica", [0, 2, 4, 5, 7, 8, 11]],
  bebopDom: ["bebop dominante", [0, 2, 4, 5, 7, 9, 10, 11]], bebopMaior: ["bebop maior", [0, 2, 4, 5, 7, 8, 9, 11]], bebopDor: ["bebop dórica", [0, 2, 3, 4, 5, 7, 9, 10], 1],
  alterada: ["alterada", [0, 1, 3, 4, 6, 8, 10]], enigmatica: ["enigmática", [0, 1, 4, 6, 8, 10, 11]],
  napoMenor: ["napolitana menor", [0, 1, 3, 5, 7, 8, 11], 1], napoMaior: ["napolitana maior", [0, 1, 3, 5, 7, 9, 11], 1],
  persa: ["persa", [0, 1, 4, 5, 6, 8, 11]], bizantina: ["bizantina (dupla harmônica)", [0, 1, 4, 5, 7, 8, 11]],
};

/** Acordes: sufixo da cifra, intervalos e nome por extenso. */
export const ACORDES = {
  "": [[0, 4, 7], "maior"], m: [[0, 3, 7], "menor"], 7: [[0, 4, 7, 10], "com sétima"], m7: [[0, 3, 7, 10], "menor com sétima"], "7M": [[0, 4, 7, 11], "com sétima maior"],
  dim: [[0, 3, 6], "diminuto"], dim7: [[0, 3, 6, 9], "diminuto com sétima"], aum: [[0, 4, 8], "aumentado"], m7b5: [[0, 3, 6, 10], "meio-diminuto"],
  sus4: [[0, 5, 7], "com quarta"], 6: [[0, 4, 7, 9], "com sexta"], m6: [[0, 3, 7, 9], "menor com sexta"], 9: [[0, 4, 7, 10, 14], "com nona"], m9: [[0, 3, 7, 10, 14], "menor com nona"],
  "7M9": [[0, 4, 7, 11, 14], "com sétima maior e nona"], "7b9": [[0, 4, 7, 10, 13], "com sétima e nona menor"], m7M: [[0, 3, 7, 11], "menor com sétima maior"], "7sus4": [[0, 5, 7, 10], "com sétima e quarta"],
};

const LETRA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** Altura (0 a 11) de um nome como "C", "F#" ou "Bb". */
export const altura = n => mod(LETRA[n[0]] + (n[1] === "#" ? 1 : n[1] === "b" ? -1 : 0), 12);
/** Número MIDI de um nome com oitava, como "C4" (60) ou "Bb3". */
export function notaMidi(n) { const m = /^([A-G])([#b]?)(-?\d)$/.exec(n); return 12 * (+m[3] + 1) + LETRA[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); }

/** Lê uma cifra ("F#m7", "D/F#") e devolve tônica, tipo, notas e baixo. */
export function lerCifra(c) {
  const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(c);
  if (!m || !(m[2] in ACORDES)) throw new Error("Cifra desconhecida: " + c);
  const tonica = altura(m[1]);
  return { tonica, tipo: m[2], notas: ACORDES[m[2]][0].map(i => mod(tonica + i, 12)), baixo: m[3] ? altura(m[3]) : tonica };
}

/** Nota de um grau da escala; graus além da oitava continuam subindo (ou descendo, se negativos). */
export const grau = (base, intervalos, g) => base + intervalos[mod(g, intervalos.length)] + 12 * Math.floor(g / intervalos.length);
export { mod };
