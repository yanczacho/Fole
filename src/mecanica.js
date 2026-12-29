/**
 * Mecânica dos instrumentos: onde e com que dedo cada nota é tocada.
 * Violão: escolhe corda e casa. Acordeon: escolhe o botão da baixaria. Teclado: digitação de escalas.
 */
import { ACORDES, mod } from "./teoria.js";

/** Os três instrumentos de treino, com timbre padrão e extensão. */
export const INSTRUMENTOS = {
  teclado: { nome: "Teclado", programa: 0, min: 21, max: 108 },
  violao: { nome: "Violão", programa: 24, min: 40, max: 83 },
  acordeon: { nome: "Acordeon", programa: 21, min: 53, max: 89 },
};
/** Cordas soltas do violão, da 1ª (mais aguda) à 6ª. */
export const CORDAS = [64, 59, 55, 50, 45, 40];
export const CASAS = 19;

/* ---------- Violão ---------- */

/** Todas as formas de tocar um conjunto de notas ao mesmo tempo, em cordas diferentes e com a mão possível. */
function formas(notas, op) {
  const r = [], uso = [], n = notas.length, max = op.casaMax ?? CASAS;
  const tentar = i => {
    if (i === n) {
      const pres = uso.filter(u => u.f > 0), fs = pres.map(u => u.f), lo = Math.min(...fs), hi = Math.max(...fs);
      if (!pres.length) { r.push({ v: uso.map(u => ({ ...u })), lo: 0, hi: 0 }); return; }
      if (hi - lo > (lo >= 7 ? 4 : 3)) return;
      const distintos = pres.length - pres.filter(u => u.f === lo).length + 1;
      if (distintos > 4) return;
      r.push({ v: uso.map(u => ({ ...u })), lo, hi });
      return;
    }
    for (let c = 0; c < 6; c++) {
      const f = notas[i] - CORDAS[c];
      if (f < 0 || f > max || uso.some(u => u.c === c)) continue;
      if (f === 0 && op.semSoltas) continue;
      uso.push({ c, f }); tentar(i + 1); uso.pop();
    }
  };
  tentar(0);
  return r;
}

/**
 * Digita uma sequência de acordes ou notas no violão, com o menor movimento de mão possível.
 * Notas que não cabem na mão são retiradas (primeiro as do meio), preservando melodia e baixo.
 * grupos: [{ notas: [midi...], fixas?: [{c,f}] }]. Devolve, para cada grupo, [{ c, f, dedo } | null].
 */
export function digitarViolao(grupos, op = {}) {
  const cache = new Map(), alvo = op.posicao;
  const etapas = grupos.map(g => {
    const chave = g.notas.join();
    if (cache.has(chave)) return cache.get(chave);
    let idx = g.notas.map((_, i) => i).filter(i => g.notas[i] >= 40 && g.notas[i] <= 64 + CASAS);
    idx = idx.filter((i, k) => idx.findIndex(j => g.notas[j] === g.notas[i]) === k);
    let fs = [];
    while (idx.length && !(fs = idx.length <= 6 ? formas(idx.map(i => g.notas[i]), op) : []).length) {
      if (op.semSoltas && idx.length === 1 && !(fs = formas(idx.map(i => g.notas[i]), {})).length) { idx = []; break; }
      if (fs.length) break;
      const ord = [...idx].sort((a, b) => g.notas[a] - g.notas[b]);
      idx = idx.filter(i => i !== (ord.length > 2 ? ord[Math.floor(ord.length / 2)] : ord[0]));
    }
    const est = [];
    for (const f of fs) {
      const so = f.lo === 0, ini = so ? [null] : [f.lo, ...(f.hi - f.lo < 3 && f.lo > 1 ? [f.lo - 1] : []), ...(f.hi - f.lo < 2 && f.lo > 2 ? [f.lo - 2] : []), ...(f.hi === f.lo && f.lo > 3 ? [f.lo - 3] : [])];
      for (const p of ini) {
        let custo = f.v.reduce((s, u) => s + (u.f ? u.f * 0.12 : op.preferirSoltas ? -0.6 : 0.1), 0) + (f.hi - f.lo) * 0.15;
        if (alvo && !so) custo += Math.abs(p - alvo) * 1.5;
        est.push({ f, p, custo });
      }
    }
    est.sort((a, b) => a.custo - b.custo);
    const e = { idx, est: est.slice(0, 60) };
    cache.set(chave, e); return e;
  });
  // Programação dinâmica: a posição da mão é o estado; mudar de posição custa.
  let ant = [{ p: alvo ?? 1, custo: 0, de: null, e: null }]; const camadas = [];
  for (const et of etapas) {
    if (!et.est.length) { camadas.push(null); continue; }
    const cam = et.est.map(x => {
      let m = null;
      for (const a of ant) {
        const mov = x.p === null ? 0 : Math.abs(x.p - a.p), c = a.custo + x.custo + (mov ? 0.8 + mov * 0.55 : 0);
        if (!m || c < m.custo) m = { p: x.p ?? a.p, custo: c, de: a, x };
      }
      return m;
    });
    camadas.push(cam); ant = cam;
  }
  const escolha = new Array(grupos.length).fill(null);
  let fim = ant.reduce((a, b) => (b.custo < a.custo ? b : a), ant[0]);
  for (let i = grupos.length - 1; i >= 0; i--) if (camadas[i]) { escolha[i] = fim; fim = fim.de; }
  return grupos.map((g, i) => {
    const r = g.notas.map(() => null), s = escolha[i]; if (!s) return r;
    const { v, lo } = s.x.f, p = s.p, usados = new Set();
    v.map((u, k) => ({ u, k })).sort((a, b) => a.u.f - b.u.f || b.u.c - a.u.c).forEach(({ u, k }) => {
      let dedo = 0;
      if (u.f) {
        const pestana = u.f === lo && v.filter(q => q.f === lo).length > 1 && v.some(q => q.f > lo + 0) && v.filter(q => q.f > 0).length > 3;
        dedo = pestana ? 1 : Math.min(4, Math.max(1, u.f - p + 1));
        while (!pestana && usados.has(dedo) && dedo < 4) dedo++;
        usados.add(dedo);
      }
      r[etapas[i].idx[k]] = { c: u.c, f: u.f, dedo };
    });
    return r;
  });
}

/* ---------- Acordeon ---------- */

/** Fileiras da baixaria, na ordem do fole para fora. */
export const FILEIRAS = { C: "Contrabaixo", B: "Baixo", M: "Maior", m: "Menor", 7: "Sétima", d: "Diminuto" };
/** Fileiras e colunas de cada tamanho de baixaria. A coluna 0 é o Dó; cada passo é uma quinta. */
export const BAIXARIAS = {
  80: { fileiras: ["C", "B", "M", "m", "7"], de: -7, ate: 8, teclaMin: 53, teclaMax: 89, teclas: 37 },
  120: { fileiras: ["C", "B", "M", "m", "7", "d"], de: -9, ate: 10, teclaMin: 53, teclaMax: 93, teclas: 41 },
};
const LETRAS_QUINTA = { do: ["Fá", "Dó", "Sol", "Ré", "Lá", "Mi", "Si"], c: ["F", "C", "G", "D", "A", "E", "B"] };
/** Nome da fundamental de uma coluna da baixaria. */
export function nomeDaColuna(col, estilo = "do") { const q = col + 1, a = Math.floor(q / 7); return LETRAS_QUINTA[estilo][mod(q, 7)] + { "-2": "♭♭", "-1": "♭", 0: "", 1: "♯" }[a]; }
/** Coluna da fundamental mais próxima de uma coluna de referência. */
export function colunaDe(pc, ref = 0, baixaria = 80) {
  const b = BAIXARIAS[baixaria]; let m = null;
  for (let c = b.de; c <= b.ate; c++) if (mod(c * 7, 12) === pc && (m === null || Math.abs(c - ref) < Math.abs(m - ref))) m = c;
  return m;
}
const TIPO_ACORDE = { M: [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 10], d: [0, 3, 9] };
const naFaixa = (pc, de) => de + mod(pc - de, 12);
/** Notas que soam ao apertar um botão da baixaria. A sétima não tem a quinta, como no instrumento. */
export function somDoBotao(f, col) {
  const pc = mod(col * 7 + (f === "C" ? 4 : 0), 12);
  if (f === "B" || f === "C") { const n = naFaixa(pc, 40); return [n, n + 12]; }
  return TIPO_ACORDE[f].map(i => naFaixa(pc + i, 55)).sort((a, b) => a - b);
}
/** Nota escrita na partitura para um botão: baixos na parte grave da pauta, acordes pela fundamental na parte aguda. */
export const notaEscrita = (f, col) => { const pc = mod(col * 7 + (f === "C" ? 4 : 0), 12); return naFaixa(pc, f === "B" || f === "C" ? 40 : 50); };
/** Texto curto de um botão, como "Dó" (baixo), "Mi" sublinhado (contrabaixo) ou "Dó M". */
export function nomeDoBotao(bt, estilo = "do") {
  if (bt.f === "C") { const n = nomeDaColuna(bt.col + 4, estilo); return { "Mi♯": "Fá", "Si♯": "Dó", "E♯": "F", "B♯": "C" }[n] ?? n; }
  return nomeDaColuna(bt.col, estilo) + (bt.f === "B" ? "" : { M: " M", m: " m", 7: " 7", d: " dim" }[bt.f]);
}
/** Botão de baixo solto para uma nota, usando a fileira de contrabaixos quando a coluna fica mais perto da mão. */
export function botaoDeBaixo(pc, ref = 0, baixaria = 80) {
  const b = colunaDe(pc, ref, baixaria), c = colunaDe(mod(pc - 4, 12), ref, baixaria);
  return c !== null && Math.abs(c - ref) + 0.5 < Math.abs(b - ref) ? { f: "C", col: c } : { f: "B", col: b };
}
/** Botão de acorde para uma cifra. Tipos que não existem na baixaria usam o mais próximo. */
export function botaoDeAcorde(cifra, ref = 0, baixaria = 80) {
  const t = cifra.tipo, temDim = baixaria === 120;
  let f = /^m(?!7b5)/.test(t) ? "m" : /^(7|9|7b9|7sus4)$/.test(t) ? "7" : /dim/.test(t) ? "d" : t === "m7b5" ? "m" : "M";
  let pc = cifra.tonica;
  if (f === "d" && !temDim) { f = "7"; pc = mod(pc - 4 + 0, 12); } // o diminuto soa como a sétima uma terça maior abaixo
  return { f, col: colunaDe(pc, ref, baixaria) };
}
/**
 * Interpreta um grupo de notas da mão esquerda como botões da baixaria:
 * a nota mais grave vira baixo e as demais viram o acorde que mais combina.
 * Com o tom informado, prefere acordes do próprio tom quando falta a terça.
 */
export function botoesDoGrupo(notas, ref = 0, baixaria = 80, tomAtual = null) {
  const doTom = tomAtual && (tomAtual.menor ? [0, 2, 3, 5, 7, 8, 10, 11] : [0, 2, 4, 5, 7, 9, 11]).map(i => mod(tomAtual.tonica + i, 12));
  const pcs = [...new Set(notas.map(n => mod(n, 12)))], graves = Math.min(...notas), r = [];
  const outras = notas.filter(n => n > graves + 4), soAcorde = graves >= 52 && pcs.length >= 2;
  if (!soAcorde) r.push(botaoDeBaixo(mod(graves, 12), ref, baixaria));
  const alvo = pcs.length >= 3 || soAcorde ? pcs : [...new Set(outras.map(n => mod(n, 12)))].filter(p => p !== mod(graves, 12)).length >= 1 && pcs.length >= 2 ? pcs : [];
  if (alvo.length >= 2) {
    let m = null;
    for (let c = BAIXARIAS[baixaria].de; c <= BAIXARIAS[baixaria].ate; c++) for (const f of BAIXARIAS[baixaria].fileiras.slice(2)) {
      const tom = mod(c * 7, 12), ac = TIPO_ACORDE[f].concat(f === "7" ? [7] : []).map(i => mod(tom + i, 12));
      const dentro = alvo.filter(p => ac.includes(p)).length, fora = alvo.length - dentro;
      const nota = dentro * 2 - fora * 3 - (f === "7" && !alvo.includes(mod(tom + 10, 12)) ? 2 : 0) - (f === "d" ? 0.6 : 0) - Math.abs(c - ref) * 0.05 + (tom === mod(graves, 12) ? 0.5 : 0) + (alvo.includes(tom) ? 0.4 : 0) + (doTom && ac.every(p => doTom.includes(p)) ? 0.7 : 0) + (tomAtual?.menor && ac.includes(mod(tomAtual.tonica + 10, 12)) && f === "m" ? -0.3 : 0);
      if (!m || nota > m.nota) m = { nota, bt: { f, col: c } };
    }
    if (m && m.nota > 1) r.push(m.bt);
  }
  return r;
}

/* ---------- Teclado ---------- */

const D_MAIOR = { 0: "1231234", 7: "1231234", 2: "1231234", 9: "1231234", 4: "1231234", 11: "1231234", 5: "1234123", 10: "4123123", 3: "3123412", 8: "3412312", 1: "2312341", 6: "2341231" };
const E_MAIOR = { 0: "5432132", 7: "5432132", 2: "5432132", 9: "5432132", 4: "5432132", 11: "4321432", 5: "5432132", 10: "3214321", 3: "3214321", 8: "3214321", 1: "3214321", 6: "4321321" };
const D_MENOR = { 0: "1231234", 7: "1231234", 2: "1231234", 9: "1231234", 4: "1231234", 11: "1231234", 5: "1234123" };
const E_MENOR = { 0: "5432132", 7: "5432132", 2: "5432132", 9: "5432132", 4: "5432132", 11: "4321432", 5: "5432132" };
/**
 * Dedo tradicional de uma nota da escala no teclado, ou undefined quando não há digitação consagrada.
 * g: grau contado da tônica mais grave; total: último grau tocado.
 */
export function dedoDaEscala(tipo, tonica, mao, g, total) {
  const menor = ["menor", "harm", "melod"].includes(tipo);
  if (tipo !== "maior" && !menor) return undefined;
  const t = (mao === "D" ? (menor ? D_MENOR : D_MAIOR) : menor ? E_MENOR : E_MAIOR)[tonica];
  if (!t || g < 0) return undefined;
  if (mao === "D") return g === total && +t[0] === 1 && total % 7 === 0 ? (t === "1234123" ? 4 : 5) : +t[g % 7];
  if (g === 0) return +t[0];
  // Mão esquerda: depois da primeira oitava, a tônica é tocada pelo polegar ou retoma o ciclo de 4 dedos.
  const r = t[0] === "5" ? "1432132" : t === "4321432" ? "1321432" : t;
  return +r[g % 7];
}
