/**
 * As 15 músicas do módulo Aprender, em três níveis para cada instrumento.
 * Todas em domínio público. Os arranjos são calculados a partir da partitura original ou da melodia com cifra.
 */
import { PARTITURAS } from "./dados/partituras.js";
import { altura, lerCifra, notaMidi, mod, ACORDES } from "./teoria.js";
import { INSTRUMENTOS, botoesDoGrupo, botaoDeAcorde, botaoDeBaixo, colunaDe, somDoBotao, notaEscrita } from "./mecanica.js";

export const NIVEIS_MUSICA = ["Fácil", "Intermediário", "Original adaptado"];

/* Melodia com cifra. Notas: nome, oitava e figura (w h q e s; T = tercina de colcheia; ponto = aumento; ~ = ligadura). */
const TEMAS = {
  canon: { num: 4, bpm: 66, tom: "D", ritmo: "canon", partes: [
    ["F#5h E5h|D5h C#5h|B4h A4h|B4h C#5h", "D A|Bm F#m|G D|G A"],
    ["D5h C#5h|B4h A4h|G4h F#4h|G4h E4h", "D A|Bm F#m|G D|G A"],
    ["D4q F#4q A4q G4q|F#4q D4q F#4q E4q|D4q B3q D4q A4q|G4q B4q A4q G4q", "D A|Bm F#m|G D|G A"],
    ["F#4q D4q E4q C#5q|D5q F#5q A5q A4q|B4q G4q A4q F#4q|D4q D5q D5q. C#5e", "D A|Bm F#m|G D|G A"],
    ["A5e F#5s G5s A5e F#5s G5s A5s A4s B4s C#5s D5s E5s F#5s G5s|F#5e D5s E5s F#5e F#4s G4s A4s B4s A4s G4s A4s F#4s G4s A4s|G4e B4s A4s G4e F#4s E4s F#4s E4s D4s E4s F#4s G4s A4s B4s|G4e B4s A4s B4e C#5s D5s A4s B4s C#5s D5s E5s F#5s G5s A5s", "D A|Bm F#m|G D|G A"],
    ["F#5w", "D"]], facil: [0, 1, 5], medio: [0, 1, 2, 3, 5] },
  danubio: { num: 3, bpm: 160, tom: "C", ritmo: "valsa", partes: [
    ["rh C4q|C4q E4q G4q|G4h G5q|G5q rq E5q|E5q rq C4q|C4q E4q G4q|G4h G5q|G5q rq F5q|F5q rq B3q|B3q D4q A4q|A4h A5q|A5q rq F5q|F5q rq B3q|B3q D4q A4q|A4h A5q|A5q rq E5q|E5q rq C4q", "C|C|C|C|C|C|G7|G7|G7|G7|G7|G7|G7|G7|C|C|C"],
    ["C4q E4q G4q|C5h C6q|C6q rq G5q|G5q rq C4q|C4q E4q G4q|C5h C6q|C6q rq A5q|A5q rq D4q|D4q F4q A4q|A4h.|rq F#4q G4q|E5h.|C5h E4q|E4h D4q|A4h G4q|C4h.", "C|C|C|C|C|C|Dm|Dm|Dm|Dm|G7|C|C|F|G7|C"]] },
  corta: { num: 2, bpm: 84, tom: "D", menor: 1, ritmo: "maxixe", partes: [
    ["rs A4s A4s A4s F4s A4s A4s A4s|E4s A4s A4s A4s G4s A4s A4s A4s|D4s A4s A4s A4s F4s A4s A4s A4s|E4s A4s A4s A4s G4s A4s A4s A4s", "Dm|A7|Dm|A7"],
    ["rs D4e E4s F4s G4s A4s Bb4s|A4s G#4s A4s C#5s E5e F5e|E5s D5e A4s C5s Bb4e E4s|A4e. E4s A4q|rs A4s A4s A4s F4s A4s A4s A4s|E4s A4s A4s A4s G4s A4s A4s A4s|D4s A4s A4s A4s F4s A4s A4s A4s|E4s A4s A4s A4s G4s A4s A4s A4s", "Dm|A7|Dm|A7|Dm|A7|Dm|A7"],
    ["rs D4e Eb4s D4s C#4s D4s A4s|G4s F#4s G4s Bb4s D5e D5e|rs A4e Bb4s A4s G#4s A4s C#5s|E5s D5s A4s F4s D4e D4e|rs D4e Eb4s D4s C#4s D4s A4s|G4s F#4s G4s Bb4s D5e D5e|rs A4e Bb4s A4s G#4s A4s E5s|D5s A4s A4s A4s F4s A4s A4s A4s|E4s A4s A4s A4s G4s A4s A4s A4s|D4s A4s A4s A4s F4s A4s A4s A4s|E4s A4s A4s A4s G4s A4s A4s A4s", "D7|Gm|A7|Dm|D7|Gm|A7|Dm|A7|Dm|A7"],
    ["D5q D5e Db5e", "Dm"],
    ["C5q D6q|rs C6e B5s Bb5e D5e|C5q C6q|rs A5e F5s C5e A4e|Bb4q G5q|C5q G5q|F5e G5e A5e Bb5e|B5s C6e F6s D6s C6s A5s F5s|C5q D6q|rs C6e B5s Bb5e D5e|C5q C6q|rs A5e F5s C5e A4e", "C7|C7|F|F|Gm|C7|F|F|C7|C7|F|F"],
    ["F5q F5q|rs E5e D5s C#5e D5e|A5q. E5e|A5h", "Dm|Bb|A7|A7"],
    ["Bb3q G4q|C4q C5q|F4h|F4q rq", "Gm|C7|F|A7"],
    ["D4s F4s Bb4s A4s D5q", "Dm"]], ordem: [0, 1, 2, 3, 4, 5, 4, 6, 0, 1, 2, 7], facil: [1, 7], medio: [0, 1, 2, 7] },
  brejeiro: { num: 2, bpm: 76, tom: "A", ritmo: "brejeiro", partes: [
    ["rh|rh|rh|rh", "A|E7|A|E7"],
    ["re A4e F#4e F#4e|G#4e. G#4s rs E4e E4s|F#4e F#4e C#4e C#4e|E4e. E4s re E4e|re A4e F#4e F#4e|G#4e. G#4s rs E4e E4s|F#4e F#4e C#4e C#4e|E4e. E4s re E4e", "A|E7|A|E7|A|E7|A|E7"],
    ["re C#5e G#4e G#4e|B4s A4e G#4s F#4s F4e F#4s|re B4e F#4e F#4e|A4s G#4e F#4s E4s D#4e E4s|re A4e rs G#4e F#4s|E4s D4e C#4s B3s A#3e B3s|E4e. E4s rs B3e C#4s|A3s C#4e E4s A4s C#5e E5s", "C#7|F#m|B7|E7|A|Bm|E7|A"],
    ["A5e A5e F#5e F#5e|G#5e. G#5s~ G#5s E5e E5s|F#5e F#5e C#5e C#5e|E5e. E4s E4q|re A5e F#5e F#5e|G#5e. G#5s~ G#5s E5e E5s|F#5e F#5e C#5e C#5e|E5e. E4s E4q", "A|E7|A|E7|A|E7|A|E7"],
    ["A4h", "A"]], facil: [1, 4], medio: [0, 1, 2, 4] },
  prenda: { num: 6, den: 8, bpm: 58, tom: "C", ritmo: "toada6", partes: [
    ["re. C5s C5s C5e. C5e B4s A4s|G4e. G4s F4s E4s D4e. D4s E4s E4s|G4q~ G4s C5s G4q~ G4s F4s|E4e. C5s C5s C5e. C5e B4s A4s|G4e. G4s F4s E4s D4e. D4s E4s E4s|G4q~ G4s C5s G4q~ G4s F4s|E4q. rq E4s F4s", "C|G7|G7|C|G7|G7|C"],
    ["G4q~ G4s A4s A4q~ A4s G4s|F4e. F4s F4s E4s D4e. D4s D4s E4s|F4q~ F4s F4s G4q~ G4s F4s|E4q. rq E4s F4s", "C|G7|G7|C"],
    ["G4q~ G4s A4s A4q~ A4s G4s|F4e. F4s F4s E4s D4e. D4s D4s E4s|F4q~ F4s F4s G4q~ G4s F4s|E4q. rq.", "C|G7|G7|C"],
    // Refrão instrumental: muda para 2/4 e fica mais rápido, como na transcrição de 1928.
    { num: 2, den: 4, bpm: 116, ritmo: "marcha", txt: "E4q G3T C4T E4T|G4q E4q|E4q G3T C4T F4T|E4q D4q|D4q G4e A4e|G4e F4e E4e D4e|E4q G3T C4T E4T|G4q E4q|E4q G3T C4T F4T|E4q D4q|D4q G4e A4e|G4e F4e E4e D4e|C4h", cf: "C|C|C|G7|G7|G7|C|C|C|G7|G7|G7|C" },
    ["C4h.", "C"]], facil: [0, 1, 4], medio: [0, 1, 2, 3] , ordem: [0, 1, 2, 3] },
  oneron: { num: 4, bpm: 88, tom: "F", ritmo: "toada", partes: [
    ["rq D4e. F4s F4e. A4s A4e. C5s|C5e. G4s G4e. Bb4s Bb4e. C5s C5e. D5s|C5e. A4s A4e. F4s F4e. A4s A4e. C5s|C5e. Bb4s Bb4e. A4s A4e. G4s G4e. A4s|F4q F4q A4h", "F|C7|F|C7|F"],
    ["rq D4e. F4s F4e. A4s A4e. C5s|C5e. G4s G4e. Bb4s Bb4e. C5s C5e. D5s|C5e. A4s A4e. F4s F4e. A4s A4e. C5s|C5e. Bb4s Bb4e. A4s A4e. G4s G4e. A4s|F4q F4q F4h", "F|C7|F|C7|F"]] },
  samba: { num: 4, bpm: 152, tom: "C", ritmo: "marcha", partes: [
    ["C4e C4q E4e G4e E4q C4e|D4h F4h|B3e B3q D4e F4e D4q B3e|C4h E4h|C4e C4q E4e G4e E4q C4e|D4h F4h|B3e B3q D4e F4e D4q B3e|C4h E4h", "C|Dm|G7|C|C|Dm|G7|C"],
    ["C4q E4q C4q E4q|D4e F4q F4e F4h|B3e B3q D4e F4e D4q B3e|C4e E4q E4e E4h|C4q E4q C4q E4q|D4e F4q F4e F4h|B3e B3q D4e F4e D4q B3e|C4e E4q E4e C4h", "C|Dm|G7|C|C|Dm|G7|C"]] },
  canoa: { num: 2, bpm: 92, tom: "C", ritmo: "marcha", partes: [
    ["rq G4e G4e|G4q G4e F4e|E4q G4e A4e|C5e C5e C5e B4e|A4q A4e A4e|D5e D5e D5e C5e|B4e B4e B4e A4e|G4q G4e F4e|E4q G4e G4e", "C|G7|C|C|F|Dm|G7|G7|C"],
    ["G4q G4e F4e|E4q G4e A4e|C5e C5e C5e B4e|A4q A4e A4e|D5e D5e D5e C5e|B4e B4e B4e A4e|G4q G4e F4e|C5h", "G7|C|C|F|Dm|G7|G7|C"]] },
};
/** Catálogo: transposição por nível em cada instrumento, trechos (em semínimas) e créditos. */
export const MUSICAS = [
  { id: "ode", titulo: "Ode à Alegria", autor: "Ludwig van Beethoven", grupo: "Clássicos", fonte: "ode", facil: [0, 32], medio: [0, 64], tomFacil: "C", integral: "Tema completo, a quatro vozes", grade: 1 },
  { id: "canon", titulo: "Cânone em Ré", autor: "Johann Pachelbel", grupo: "Clássicos", tema: "canon", tomFacil: "C", integral: "Cinco variações principais" },
  { id: "minueto", titulo: "Minueto em Sol", autor: "Christian Petzold (Álbum de Anna Magdalena Bach)", grupo: "Clássicos", fonte: "minueto", facil: [0, 48], medio: [0, 96], integral: "Obra completa, sem repetições", grade: 0.5 },
  { id: "preludio", titulo: "Prelúdio em Dó maior, BWV 846", autor: "Johann Sebastian Bach", grupo: "Clássicos", fonte: "preludio", facil: [0, 44], medio: [0, 76], integral: "Obra completa", grade: 0.5, bpmFacil: 60 },
  { id: "elise", titulo: "Für Elise", autor: "Ludwig van Beethoven", grupo: "Clássicos", fonte: "elise", facil: [0, 12.5], medio: [0, 36.5], integral: "Obra completa, sem repetições", grade: 0.25, bpmFacil: 44, bpmMedio: 54 },
  { id: "brahms", titulo: "Valsa op. 39 nº 15", autor: "Johannes Brahms", grupo: "Valsas, polcas e tangos", fonte: "brahms", facil: [0, 24], medio: [0, 48], tomFacil: "G", tomMedio: "A", integral: "Obra completa", grade: 0.5, bpmFacil: 84 },
  { id: "chopin", titulo: "Valsa op. 69 nº 2", autor: "Frédéric Chopin", grupo: "Valsas, polcas e tangos", fonte: "chopin", facil: [0, 49], medio: [0, 97], tomFacil: "A", integral: "Obra completa, sem repetições", grade: 0.5, bpmFacil: 96, bpmMedio: 120 },
  { id: "danubio", titulo: "Danúbio Azul", autor: "Johann Strauss II", grupo: "Valsas, polcas e tangos", tema: "danubio", tomMedio: "G", tomOriginal: "D", integral: "Tema principal da primeira valsa" },
  { id: "blitz", titulo: "Trovões e Relâmpagos (polca)", autor: "Johann Strauss II", grupo: "Valsas, polcas e tangos", fonte: "blitz", facil: [6.5, 40], medio: [0, 72], tomFacil: "C", integral: "Obra completa, sem repetições", grade: 0.5, bpmFacil: 84, bpmMedio: 100 },
  { id: "corta", titulo: "Gaúcho (O Corta-Jaca)", autor: "Chiquinha Gonzaga", grupo: "Valsas, polcas e tangos", tema: "corta", tomFacil: "A", integral: "Melodia completa, com as três partes" },
  { id: "brejeiro", titulo: "Brejeiro", autor: "Ernesto Nazareth", grupo: "Valsas, polcas e tangos", tema: "brejeiro", tomFacil: "C", tomMedio: "G", integral: "Primeira parte completa, com o acompanhamento original" },
  { id: "prenda", titulo: "Prenda Minha", autor: "Folclore gaúcho", grupo: "Folclore gaúcho e brasileiro", tema: "prenda", tomMedio: "G", tomOriginal: "G", integral: "Estrofe e refrão instrumental, da transcrição de Mário de Andrade (1928)" },
  { id: "oneron", titulo: "Toada do Oneron", autor: "Folclore gaúcho, Missões", grupo: "Folclore gaúcho e brasileiro", tema: "oneron", tomFacil: "C", integral: "Melodia completa, da transcrição de Mário de Andrade (1928)" },
  { id: "samba", titulo: "Samba Lelê", autor: "Folclore brasileiro", grupo: "Folclore gaúcho e brasileiro", tema: "samba", tomMedio: "G", tomOriginal: "D", integral: "Melodia completa" },
  { id: "canoa", titulo: "A Canoa Virou", autor: "Folclore brasileiro", grupo: "Folclore gaúcho e brasileiro", tema: "canoa", tomMedio: "G", tomOriginal: "F", integral: "Melodia completa" },
];

const FIG = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25, T: 1 / 3 };
/** Lê um trecho de melodia escrito em texto e confere a duração de cada compasso. */
function lerMelodia(txt, comp, t0) {
  const r = []; let t = t0, liga = null;
  txt.split("|").forEach((bar, i) => {
    let s = 0;
    for (const k of bar.trim().split(/\s+/)) {
      const m = /^(r|[A-G][#b]?\d)([whqesT])(\.?)(~?)$/.exec(k); if (!m) throw new Error("Nota inválida: " + k);
      const d = FIG[m[2]] * (m[3] ? 1.5 : 1);
      if (m[1] !== "r") { const n = notaMidi(m[1]); if (liga && liga.n === n) liga.d += d; else r.push((liga = { t: t + s, d, n })); liga = m[4] ? r[r.length - 1] : null; }
      s += d;
    }
    if (Math.abs(s - comp) > 1e-6) throw new Error(`Compasso ${i + 1} com ${s} tempos: ${bar}`);
    t += comp;
  });
  return { notas: r, fim: t };
}

/** Acompanhamentos por estilo: início, duração e função (b = baixo, q = quinta, a = acorde) em cada compasso. */
const RITMOS = {
  valsa: [[0, 1, "b"], [1, 0.8, "a"], [2, 0.8, "a"], [3, 1, "q"], [4, 0.8, "a"], [5, 0.8, "a"]],
  marcha: [[0, 0.5, "b"], [0.5, 0.4, "a"], [1, 0.5, "q"], [1.5, 0.4, "a"]],
  maxixe: [[0, 0.75, "b"], [0.75, 0.25, "a"], [1, 0.5, "a"], [1.5, 0.5, "q"]],
  toada: [[0, 1, "b"], [1, 1, "a"], [2, 1, "q"], [3, 1, "a"]],
  toada6: [[0, 0.5, "b"], [0.5, 0.5, "a"], [1, 0.5, "a"], [1.5, 0.5, "q"], [2, 0.5, "a"], [2.5, 0.5, "a"]],
  canon: [[0, 1, "b"], [1, 1, "a"], [2, 1, "b"], [3, 1, "a"]],
};

const naFaixa = (pc, de) => de + mod(pc - de, 12);
const triade = (c, de) => { const i = ACORDES[c.tipo][0]; return (i.length > 3 ? [i[0], i[1], i[3]] : i).map(x => naFaixa(c.tonica + x, de)).sort((a, b) => a - b); };
const acordeEm = (ac, t) => { let r = ac[0]; for (const a of ac) if (a.t <= t + 1e-6) r = a; return r; };

/** Ajusta a música inteira por oitavas para caber na extensão pedida. */
function caber(notas, min, max, tol = 5) {
  if (!notas.length) return notas;
  const lo = Math.min(...notas.map(n => n.n)), hi = Math.max(...notas.map(n => n.n)); let s = 0;
  while (lo + s < min && hi + s + 12 <= max + tol) s += 12; while (hi + s > max && lo + s - 12 >= min - tol) s -= 12;
  // Uma ou outra nota fora da extensão não justifica mudar a música inteira de oitava.
  if (notas.filter(n => n.n < min || n.n > max).length <= notas.length * 0.01) s = 0;
  return notas.map(n => { let k = n.n + s; while (k < min) k += 12; while (k > max) k -= 12; return { ...n, n: k }; });
}

/** Simplifica a melodia: uma nota por passo da grade, prolongada até a próxima. */
function simplificar(mel, grade) {
  const r = [];
  for (const n of mel) { const q = n.t / grade; if (Math.abs(q - Math.round(q)) > 0.02) continue; if (r.length && Math.abs(r[r.length - 1].t - n.t) < 1e-6) continue; r.push({ ...n }); }
  r.forEach((n, i) => { const lim = r[i + 1] ? r[i + 1].t - n.t : Infinity; n.d = Math.min(lim, Math.max(n.d, Math.min(lim, grade))); });
  return r;
}
/** Só a voz mais aguda (ou mais grave) de uma mão. */
function voz(notas, alto) {
  const m = new Map(); for (const n of notas) { const a = m.get(n.t); if (!a || (alto ? n.n > a.n : n.n < a.n)) m.set(n.t, n); }
  const r = [...m.values()].sort((a, b) => a.t - b.t);
  // Uma voz de baixo que se move enquanto a melodia segura a nota não faz parte da melodia.
  return alto ? r.filter((n, i) => !r.slice(Math.max(0, i - 12), i).some(a => a.n > n.n && a.t + a.d > n.t + 0.05)) : r;
}

/** Acrescenta à melodia uma terça ou sexta abaixo, usando notas do acorde do momento. */
function emTercas(mel, ac, min) {
  return mel.flatMap(n => {
    if (n.d < 0.25 - 1e-6) return [n];
    const c = acordeEm(ac, n.t).c, pcs = ACORDES[c.tipo][0].map(i => mod(c.tonica + i, 12));
    for (const d of [3, 4, 5, 8, 9]) if (pcs.includes(mod(n.n - d, 12)) && n.n - d >= min) return [n, { ...n, n: n.n - d, vel: 62 }];
    return [n];
  });
}

/** Mão esquerda a partir das cifras, no estilo da música. */
function acompanhar(ritmo, ac, t0, fim, comp, ultimo, instr, nivel, op) {
  const r = []; let ref = colunaDe(altura(op.tomNome), 0, op.baixos) ?? 0; const refTom = ref;
  const poe = (t, d, bt) => somDoBotao(bt.f, bt.col).forEach((n, i) => r.push({ t, d, n, mao: "E", bt: { ...bt, g: t }, esc: i ? null : notaEscrita(bt.f, bt.col), vel: i ? 52 : 64 }));
  const nota = (t, d, n, vel) => r.push({ t, d, n, mao: "E", vel });
  const usar = (t, d, fun) => {
    const { c } = acordeEm(ac, t), troca = ac.some(a => Math.abs(a.t - t) < 1e-6), f = troca && fun === "a" ? "b" : fun, quinta = mod(c.tonica + (ACORDES[c.tipo][0][2] ?? 7), 12);
    if (instr === "acordeon") { const col = colunaDe(c.tonica, refTom, op.baixos); poe(t, d * 0.95, f === "a" ? botaoDeAcorde(c, col, op.baixos) : f === "q" ? botaoDeBaixo(quinta, col, op.baixos) : botaoDeBaixo(c.baixo, col, op.baixos)); }
    else if (instr === "violao") { if (f === "a") { if (nivel === 2) triade(c, 50).slice(-2).forEach(n => nota(t, d, n, 48)); } else nota(t, Math.max(d, 1), naFaixa(f === "q" ? quinta : c.baixo, 40), 72); }
    else if (f === "a") triade(c, 52).forEach(n => nota(t, d * 0.9, n, 56)); else nota(t, d, naFaixa(f === "q" ? quinta : c.baixo, 40), 70);
  };
  if (nivel === 0) {
    if (instr !== "violao") for (let t = t0; t < fim - 1e-6;) { const prox = Math.min(t0 + (Math.floor((t - t0) / comp + 1e-6) + 1) * comp, ac.find(a => a.t > t + 1e-6)?.t ?? fim); usar(t, prox - t, "b"); t = prox; }
    return r;
  }
  const fimR = ultimo ? fim - comp : fim;
  if (ritmo === "brejeiro") {
    // Ostinato original: polegar em notas que descem ou sobem e as notas repetidas do acorde.
    for (let t = t0; t < fimR - 1e-6; t += comp) {
      if (instr === "acordeon") { usar(t, 0.5, "b"); usar(t + 0.5, 0.25, "a"); usar(t + 0.75, 0.25, "a"); usar(t + 1, 0.5, "q"); usar(t + 1.5, 0.25, "a"); usar(t + 1.75, 0.25, "a"); continue; }
      const { c } = acordeEm(ac, t), i = ACORDES[c.tipo][0].map(x => mod(c.tonica + x, 12)), piv = c.tipo === "7" ? i[0] : i[2], [x1, x2] = c.tipo === "7" ? [i[2], i[3]] : [i[0], i[1]];
      const b = naFaixa(piv, 47), n1 = naFaixa(x1, b), n2 = naFaixa(x2, n1); [[0, 0.5, n1], [0.5, 0.25, b + 12], [0.75, 0.25, b], [1, 0.5, n2], [1.5, 0.25, b + 12], [1.75, 0.25, b]].forEach(([o, d, n], k) => { if (instr !== "violao" || nivel === 2 || k === 0 || k === 3) nota(t + o, instr === "violao" && nivel < 2 ? 1 : d, instr === "violao" && k === 2 | k === 5 ? n : n, k % 3 ? 54 : 70); });
    }
    if (ultimo) usar(fimR, comp, "b"); return r;
  }
  const R = RITMOS[ritmo], ciclo = ritmo === "valsa" ? 6 : ritmo === "marcha" || ritmo === "maxixe" ? 2 : ritmo === "toada6" ? 3 : 4;
  for (let t = t0; t < fimR - 1e-6; t += ciclo) for (const [o, d, f] of R) if (t + o < fimR - 1e-6) usar(t + o, d, f);
  if (ultimo) usar(fimR, comp, "b"); return r;
}

/** Mão esquerda do acordeon a partir da partitura: baixo no começo de cada harmonia e acorde nos outros tempos. */
function baixariaDaPartitura(esq, dir, f, nivel, op, tom, menor) {
  const comp = (f.num * 4) / f.den, jan = f.num === 3 ? comp : comp / 2, r = [], ref = colunaDe(tom, 0, op.baixos) ?? 0, ini = (comp - f.an) % comp;
  const fim = Math.max(...dir.concat(esq).map(n => n.t + n.d));
  const poe = (t, d, bt) => somDoBotao(bt.f, bt.col).forEach((n, i) => r.push({ t, d, n, mao: "E", bt: { ...bt, g: t }, esc: i ? null : notaEscrita(bt.f, bt.col), vel: i ? 50 : 62 }));
  for (let t = 0; t < fim - 1e-6; t += jan) {
    const e = esq.filter(n => n.t >= t - 1e-6 && n.t < t + jan - 1e-6), soando = esq.filter(n => n.t < t - 1e-6 && n.t + n.d > t + 0.1), base = e.length ? e : soando; if (!base.length) continue;
    const forte = dir.filter(n => n.t >= t - 1e-6 && n.t < t + jan - 1e-6 && n.d >= 0.24 && Math.abs(n.t * 2 - Math.round(n.t * 2)) < 0.01);
    const t1 = e.length ? Math.max(t, Math.min(...e.map(n => n.t))) : t, bx = Math.min(...base.map(n => n.n));
    const col = [bx, ...base.map(n => n.n).filter(n => n > bx + 2), ...forte.map(n => 60 + mod(n.n, 12))], bts = botoesDoGrupo(col, ref, op.baixos, { tonica: tom, menor }), b = bts.find(x => x.f === "B" || x.f === "C") ?? botaoDeBaixo(mod(bx, 12), ref, op.baixos), a = bts.find(x => !"BC".includes(x.f));
    const passo = f.den === 8 ? 0.5 : jan >= 2 ? 1 : 0.5;
    if (nivel === 0 || !a) { poe(t1, t + jan - t1, b); continue; }
    poe(t1, passo * 0.95, b);
    for (let x = Math.floor(t1 / passo + 1e-6) * passo + passo; x < t + jan - 1e-6; x += passo) poe(x, passo * 0.7, a);
  }
  return r;
}

const abrir = s => { let t = 0; return s.split(" ").map(x => { const [a, d, n] = x.split(",").map(Number); t += a; return { t: t / 24, d: d / 24, n }; }); };
/** Junta repetições muito rápidas da mesma nota (rufos) numa nota só, para violão e acordeon. */
function semRufos(notas) {
  const ult = new Map(), r = [];
  for (const n of notas) { const a = ult.get(n.n); if (a && n.d < 0.2 && n.t - (a.t + a.d) < 0.13) { a.d = n.t + n.d - a.t; continue; } const c = { ...n }; r.push(c); ult.set(n.n, c); }
  return r;
}

/** No violão, guarda no máximo quatro notas por ataque: melodia, baixo e duas do meio. */
function noMaximoQuatro(notas) {
  const m = new Map(); for (const n of notas) { const k = Math.round(n.t * 48); (m.get(k) ?? m.set(k, []).get(k)).push(n); }
  return [...m.values()].flatMap(g => { g.sort((a, b) => a.n - b.n); return g.length <= 4 ? g : [g[0], ...g.slice(-3)]; });
}

/** Distância em semitons para levar um tom a outro, pelo caminho mais curto. */
const distancia = (de, para) => { let d = mod(altura(para) - altura(de), 12); if (d > 6) d -= 12; return d; };

const guardadas = new Map();
/** Monta o arranjo de uma música para um instrumento e nível (0 fácil, 1 intermediário, 2 original adaptado). */
export function montarMusica(indice, instr, nivel, baixos = 80) {
  const chave = [indice, instr, nivel, baixos].join(); if (guardadas.has(chave)) return guardadas.get(chave);
  const M = MUSICAS[indice], I = INSTRUMENTOS[instr], maxA = baixos === 120 ? 93 : 89, violao = instr === "violao", acord = instr === "acordeon";
  const F = M.fonte && PARTITURAS[M.fonte], m = M.tema && TEMAS[M.tema], tomO = F ? F.tom : m.tom, menor = !!(F ? F.menor : m.menor);
  // O violão usa os mesmos tons dos outros instrumentos em cada nível, para o treino a dois funcionar.
  const alvo = [M.tomFacil, M.tomMedio, M.tomOriginal][nivel] ?? tomO, tr = distancia(tomO, alvo), num = F ? F.num : m.num, den = (F ? F.den : m.den) ?? 4, comp = (num * 4) / den;
  let notas, fim, cifras; const mudancas = [];
  if (F) {
    const [a, b] = nivel === 2 ? [0, Infinity] : nivel ? M.medio : M.facil, desl = F.an ? comp - F.an : 0, pos = Math.floor((a - F.an + 1e-6) / comp) * comp + (F.an && a >= F.an ? F.an : 0), ini = a < F.an ? 0 : pos;
    const corte = l => abrir(l).filter(n => n.t >= a - 1e-6 && n.t < b - 1e-6).map(n => ({ t: n.t - (a < F.an || !F.an && a === 0 ? 0 : ini) + (a < F.an ? desl : 0), d: Math.min(n.d, b - n.t), n: n.n + tr }));
    let D = corte(F.D), E = corte(F.E);
    if (instr !== "teclado") { D = semRufos(D); E = semRufos(E); }
    const mel = nivel === 2 ? D : nivel === 1 ? voz(D, true) : simplificar(voz(D, true), M.grade);
    const g = nivel === 0 ? comp >= 4 && M.id !== "preludio" ? 2 : comp : 0;
    let esq = nivel === 2 ? E : nivel === 1 ? E : simplificar(voz(E, false), g || 1);
    if (nivel === 1 && !violao && !acord) { const v = new Map(); for (const n of E) { const k = v.get(n.t) ?? []; k.push(n); v.set(n.t, k); } esq = [...v.values()].flatMap(k => { k.sort((x, y) => x.n - y.n); return k.length > 2 ? [k[0], k[k.length - 1]] : k; }); }
    if (acord) notas = [...caber(mel, 53, maxA).map(n => ({ ...n, mao: "D" })), ...baixariaDaPartitura(E, D, F, nivel, { baixos }, altura(alvo), menor)];
    else if (violao) {
      const dir = caber(mel, nivel === 0 ? 40 : 50, nivel === 0 ? 69 : 79, 1);
      const bx = nivel === 0 ? [] : caber(nivel === 1 ? simplificar(voz(E, false), M.fonte === "elise" ? 0.25 : den === 8 ? 0.5 : 1) : E, 40, 64);
      notas = [...dir.map(n => ({ ...n, mao: "D" })), ...bx.map(n => ({ ...n, mao: "E", vel: 66 }))];
    } else notas = [...caber(mel, 48, 96, nivel === 2 ? 9 : 5).map(n => ({ ...n, mao: "D" })), ...caber(esq, 36, 84).map(n => ({ ...n, mao: "E", vel: 64 }))];
    if (violao) notas = noMaximoQuatro(notas);
    fim = Math.ceil(Math.max(...notas.map(n => n.t + n.d)) / comp - 1e-3) * comp;
    notas = notas.map(n => ({ ...n, d: Math.max(0.05, Math.min(n.d, fim - n.t)) }));
  } else {
    const ordem = nivel === 2 ? m.ordem ?? m.partes.map((_, i) => i) : (nivel ? m.medio : m.facil) ?? m.partes.map((_, i) => i);
    const fator = nivel === 2 ? 1 : nivel ? 0.88 : 0.72, ac = [], trechos = []; let t = 0, mel = [];
    for (const k of ordem) {
      const P = m.partes[k], [txt, cf] = Array.isArray(P) ? P : [P.txt, P.cf], c1 = Array.isArray(P) ? comp : (P.num * 4) / P.den, l = lerMelodia(txt, c1, t); mel.push(...l.notas);
      const cb = cf.split("|"); if (Math.abs(l.fim - t - cb.length * c1) > 1e-6) throw new Error(`${M.id}: ${cb.length} cifras para ${(l.fim - t) / c1} compassos`);
      cb.forEach((bar, i) => { const cs = bar.trim().split(" "); cs.forEach((c, j) => { const x = lerCifra(c), u = ac[ac.length - 1]; if (!u || u.nome !== c) ac.push({ t: t + i * c1 + (j * c1) / cs.length, nome: c, c: { ...x, tonica: mod(x.tonica + tr, 12), baixo: mod(x.baixo + tr, 12) } }); }); });
      trechos.push({ t0: t, fim: l.fim, comp: c1, ritmo: P.ritmo ?? m.ritmo });
      if (!Array.isArray(P)) mudancas.push({ t, num: P.num, den: P.den, bpm: Math.round(P.bpm * fator) });
      else if (mudancas.length && !(mudancas[mudancas.length - 1].num === num)) mudancas.push({ t, num, den, bpm: Math.round(m.bpm * fator) });
      t = l.fim;
    }
    fim = t; mel = mel.map(n => ({ ...n, n: n.n + tr }));
    if (nivel === 0) mel = simplificar(mel, m.ritmo === "canon" || m.ritmo === "valsa" ? 1 : m.ritmo === "marcha" ? 0.5 : 0.25);
    const lim = acord ? [53, maxA] : violao ? [nivel === 0 ? 40 : 50, nivel === 0 ? 69 : 79] : [53, 96];
    mel = caber(mel, ...lim, violao ? 1 : 5);
    if (nivel === 2) mel = emTercas(mel, ac, lim[0]);
    notas = [...mel.map(n => ({ ...n, mao: "D" })), ...trechos.flatMap((x, i) => acompanhar(x.ritmo, ac, x.t0, x.fim, x.comp, i === trechos.length - 1, instr, nivel, { baixos, tomNome: alvo }))];
    cifras = ac.map(a => ({ t: a.t, c: a.c }));
  }
  const bpm0 = F ? F.bpm : m.bpm, bpm = nivel === 2 ? bpm0 : nivel ? M.bpmMedio ?? Math.round(bpm0 * 0.88) : M.bpmFacil ?? Math.round(bpm0 * 0.72);
  const p = { id: `${instr}.musicas.${nivel}.${indice}`, titulo: M.titulo, autor: M.autor, instr, cat: "musicas", nivel, n: indice, tom: { tonica: altura(alvo), menor }, notas: notas.sort((a, b) => a.t - b.t || a.n - b.n), bpm, num, den, fim, mudancas, programa: I.programa, cifras,
    dica: nivel === 2 ? `${M.integral}.` : nivel ? "Melodia com acompanhamento. Junte as mãos só depois de tocar cada uma sozinha." : violao ? "Melodia simplificada, nas primeiras casas." : "Melodia simplificada, com uma nota grave por harmonia." };
  guardadas.set(chave, p); return p;
}
