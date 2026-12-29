/**
 * Treinos só para os baixos do acordeon: digitação, escalas e acordes na baixaria.
 * Também calcula o dedo de cada botão, para estes treinos e para qualquer acompanhamento.
 *
 * Digitação de referência: escala maior 4-2-4-5-3-5-3-4 e baixo alternado 4-3-2-3 (maior) ou 4-2-3-2 (menor e sétima),
 * e a escola alternativa com o dedo 3 na fundamental, 3-2-3-4-2-4-2-3.
 */
import { BAIXARIAS, somDoBotao, notaEscrita, nomeDaColuna, INSTRUMENTOS } from "./mecanica.js";
import { ESCALAS, grau, altura, mod } from "./teoria.js";
import { modoNoNome } from "./exercicios.js";

export const BAIXOS = { bdig: "Baixos: digitação", besc: "Baixos: escalas", baco: "Baixos: acordes" };
const pcDe = b => mod(b.col * 7 + (b.f === "C" ? 4 : 0), 12);

/* ---------- Digitação ---------- */

/** Custo de ir de um botão a outro com dois dedos. Colunas mais altas pedem dedos mais perto do indicador. */
function passo(a, fa, b, fb) {
  if (a.f === b.f && a.col === b.col) return fa === fb ? 0 : 2;
  const d = b.col - a.col, df = fa - fb;
  if (!d) return df === 0 ? 0.8 : df === -1 ? 0.25 : df === 1 ? 0.35 : 1.5;
  if (!df) return 1.6 + 0.35 * Math.abs(d);
  if (Math.sign(d) !== Math.sign(df)) return 5 + Math.abs(d);
  const s = Math.abs(d) - Math.abs(df); return s > 0 ? s + Math.max(0, s - 2) : -s * 1.2;
}

/**
 * Escolhe botão e dedo para uma linha de baixos com o menor movimento de mão.
 * passos: [[botões possíveis]]; op: { escola: 4 ou 3 (dedo da fundamental), ref: coluna da tônica }.
 */
export function digitarLinha(passos, op = {}) {
  const casa = op.escola ?? 4, ref = op.ref ?? 0, ultimo = passos.length - 1; let ant = null; const cam = [];
  passos.forEach((cands, i) => {
    const l = [];
    for (const bt of cands) for (let dedo = 2; dedo <= 5; dedo++) {
      const longe = Math.abs(bt.col - ref); let c = longe * 0.15 + (bt.f === "C" ? 0.5 + Math.max(0, longe - 2) : 0) + (dedo === 5 ? (casa === 3 ? 0.9 : 0.35) : 0);
      // Nas pontas, a tônica fica no baixo fundamental, com o dedo da escola.
      if (i === 0 || i === ultimo) c += bt.f === "B" && bt.col === ref ? (dedo === casa ? -1.2 : 0) : cands.some(x => x.f === "B" && x.col === ref) ? 1.5 : 0;
      let de = null; if (ant) { let m = Infinity; for (const a of ant) { const k = a.c + passo(a.bt, a.dedo, bt, dedo); if (k < m) { m = k; de = a; } } c += m; }
      l.push({ bt, dedo, c, de });
    }
    cam.push(l); ant = l;
  });
  const r = []; let x = ant.reduce((a, b) => (b.c < a.c ? b : a)); while (x) { r.unshift({ bt: x.bt, dedo: x.dedo }); x = x.de; } return r;
}

/**
 * Dedos de uma sequência de ataques da mão esquerda. ataques: [[{f, col}...]] em ordem de tempo; devolve [[dedo...]].
 * Baixo com acorde segue o padrão da escola; linhas de três ou mais baixos seguidos são digitadas como escala.
 */
export function dedosDaBaixaria(ataques, escola = 4) {
  const ac = b => b.f !== "B" && b.f !== "C", acordeDe = a => a.find(ac), so = ataques.map(a => a.length === 1 && !ac(a[0])), r = ataques.map(a => a.map(() => 4));
  let i = 0;
  while (i < ataques.length) {
    let j = i; while (j < ataques.length && so[j]) j++;
    if (j - i >= 3) {
      const prox = j < ataques.length ? acordeDe(ataques[j]) : null, linha = ataques.slice(i, j).map(a => a[0]), fim = linha[linha.length - 1], ref = prox && fim.f === "B" && fim.col === prox.col ? fim.col : linha[0].f === "B" ? linha[0].col : fim.col;
      digitarLinha(linha.map(b => [b]), { escola, ref }).forEach((x, k) => (r[i + k] = [x.dedo])); i = j; continue;
    }
    i = Math.max(j, i + 1);
  }
  let tocado = null;
  ataques.forEach((a, k) => {
    let c = acordeDe(a); for (let q = k + 1; !c && q < ataques.length && q <= k + 2; q++) c = acordeDe(ataques[q]); for (let q = k - 1; !c && q >= 0 && q >= k - 3; q--) c = acordeDe(ataques[q]);
    const emLinha = so[k] && ((so[k - 1] && so[k - 2]) || (so[k - 1] && so[k + 1]) || (so[k + 1] && so[k + 2]));
    a.forEach((b, n) => {
      if (ac(b)) { const bx = a.find(x => !ac(x)) ?? tocado, alto = bx && bx.f === "B" && bx.col - b.col >= 3 && bx.col - b.col <= 4; r[k][n] = alto ? 4 : b.f === "M" && escola === 4 ? 3 : 2; return; }
      tocado = b; if (emLinha) return; if (!c) { r[k][n] = escola; return; }
      const d = b.col - c.col, M = c.f === "M";
      if (escola === 4) r[k][n] = b.f === "C" ? (d >= 1 ? 3 : 5) : d === 0 ? 4 : d === 1 ? (M ? 2 : 3) : d >= 2 ? 2 : 5;
      else r[k][n] = b.f === "C" ? (d >= 1 ? 3 : 4) : d === 0 || d === 1 ? 3 : d >= 2 ? 2 : d === -1 ? 4 : 5;
    });
  });
  return r;
}

/* ---------- Material dos exercícios ---------- */

/** Botão de cada sinal, contado da coluna da fundamental. A é o acorde do momento. */
const SINAL = { b: ["B", 0], 5: ["B", 1], 4: ["B", -1], 2: ["B", 2], 3: ["C", 0], 6: ["C", -1], 7: ["C", 1], k: ["C", 2], t: ["B", -3], x: ["B", -4], z: ["B", -2], s: ["C", 3] };
/** Padrões: nome, sinais (sinal ou sinal:duração; + junta dois botões) e compasso. Sem duração, vale o passo da linha. */
const PADROES = {
  rep: ["Fundamental repetido", "b b b b"], b5: ["Fundamental e quinta", "b 5 b 5"], b4: ["Fundamental e quarta", "b 4 b 4"], b3: ["Fundamental e contrabaixo", "b 3 b 3"], b2: ["Salto de duas colunas", "b 2 b 2"], bt: ["Salto de três colunas", "b t b t"], b6: ["Fundamental e sexta", "b 6 b 6"],
  v3: ["Três botões vizinhos", "4 b 5 b"], v4: ["Quatro botões vizinhos", "4 b 5 2 2 5 b 4"], dup: ["Cada botão duas vezes", "4 4 b b 5 5 b b"], tri: ["Fundamental, terça e quinta", "b 3 5 3"], tri2: ["Fundamental, quinta e terça", "b 5 3 5"],
  zig: ["Zigue-zague entre as duas fileiras", "b 3 5 7 2 7 5 3"], cin: ["Cinco notas", "b 2 3 4 5 4 3 2"], gru: ["Volta em torno da fundamental", "b 2 b 7 b 2 b 7"], cro: ["Cromatismo curto", "b s 2 s b s 2 s"], sub: ["Subida cromática até a quinta", "3 4 k 5 k 4 3 b"], sal: ["Saltos alternados", "b 2 4 5 b 2 4 5"], arp: ["Arpejo com sétima maior", "b 3 5 7 5 3 b 5"], arm: ["Arpejo menor", "b t 5 t b t 5 t"], arz: ["Arpejo com sétima", "b 3 5 z 5 3 b 5"], cam: ["Baixo caminhante", "b 3 5 6 z 6 5 3"], boo: ["Baixo de boogie", "b b 3 5 6 5 3 2"], ter: ["Tercinas na tríade", "b 3 5 5 3 b b 3 5 5 3 b"], six: ["Quatro dedos em sequência", "2 5 b 4 2 5 b 4"], cru: ["Cruzamento de fileiras", "b 7 5 3 4 6 5 7"],
  ma: ["Baixo e acorde", "b A b A"], ma5: ["Baixo alternado com a quinta", "b A 5 A"], ma3: ["Baixo alternado com a terça", "b A 3 A"], so: ["Só o acorde", "A A A A"], ju: ["Baixo e acorde juntos", "b+A A b+A A"], lg: ["Baixo longo e acorde", "b:2 A:2"],
  va: ["Valsa", "b A A", 3], va5: ["Valsa com baixo alternado", "b A A 5 A A", 3], va3: ["Valsa com contrabaixo", "b A A 3 A A", 3], vaj: ["Valsa com baixo e acorde juntos no primeiro tempo", "b+A A A 5+A A A", 3],
  ha: ["Ritmo de habanera", "b:.75 A:.25 A:.5 5:.5 b:.75 A:.25 A:.5 5:.5"], tr: ["Ritmo 3-3-2", "b:.75 A:.75 5:.5 b:.75 A:.75 5:.5"], po: ["Polca", "b:.5 A:.5 5:.5 A:.5 b:.5 A:.5 5:.5 A:.5"], cx: ["Acordes no contratempo", "b:.5 A:.5 -:.5 A:.5 5:.5 A:.5 -:.5 A:.5"], ca: ["Baixo que caminha para o próximo acorde", "b A 5 3"], tx: ["Tercinas de acorde", "b:.3333 A:.3333 A:.3334 5:.3333 A:.3333 A:.3334 b:.3333 A:.3333 A:.3334 5:.3333 A:.3333 A:.3334"], se: ["Baixo em colcheias e acorde", "b:.5 3:.5 A:1 5:.5 3:.5 A:1"], ro: ["Baixo sustentado e acordes curtos", "b:1 A:.5 A:.5 5:1 A:.5 A:.5"],
};
/** Sequências: nome e colunas a partir do Dó. A letra é o tipo do acorde; antes da barra vai o baixo, quando é outro. */
const SEQ = {
  C: ["em Dó", "0M 0M"], G: ["em Sol", "1M 1M"], F: ["em Fá", "-1M -1M"], D: ["em Ré", "2M 2M"], A: ["em Lá", "3M 3M"], Bb: ["em Si♭", "-2M -2M"], Eb: ["em Mi♭", "-3M -3M"], E: ["em Mi", "4M 4M"],
  Am: ["em Lá menor", "3m 3m"], Dm: ["em Ré menor", "2m 2m"], Em: ["em Mi menor", "4m 4m"], G7: ["em Sol com sétima", "17 17"], C7: ["em Dó com sétima", "07 07"], Gm: ["em Sol menor", "1m 1m"],
  CG: ["de Dó a Sol", "0M 1M 0M"], CF: ["de Dó a Fá", "0M -1M 0M"], FCG: ["em Fá, Dó e Sol", "-1M 0M 1M 0M"], CG7: ["Dó e Sol com sétima", "0M 17 17 0M"], GD7: ["Sol e Ré com sétima", "1M 27 27 1M"], AmE7: ["Lá menor e Mi com sétima", "3m 47 47 3m"], DmA7: ["Ré menor e Lá com sétima", "2m 37 37 2m"], FC7: ["Fá e Dó com sétima", "-1M 07 07 -1M"],
  I45: ["Dó, Fá, Sol com sétima e Dó", "0M -1M 17 0M"], I45G: ["Sol, Dó, Ré com sétima e Sol", "1M 0M 27 1M"], I45D: ["Ré, Sol, Lá com sétima e Ré", "2M 1M 37 2M"], I45F: ["Fá, Si♭, Dó com sétima e Fá", "-1M -2M 07 -1M"], I45A: ["Lá, Ré, Mi com sétima e Lá", "3M 2M 47 3M"], i45: ["Lá menor, Ré menor, Mi com sétima", "3m 2m 47 3m"], i45d: ["Ré menor, Sol menor, Lá com sétima", "2m 1m 37 2m"], i45e: ["Mi menor, Lá menor, Si com sétima", "4m 3m 57 4m"],
  rel: ["Dó, Lá menor, Fá e Sol com sétima", "0M 3m -1M 17 0M"], relG: ["Sol, Mi menor, Dó e Ré com sétima", "1M 4m 0M 27 1M"], relD: ["Ré, Si menor, Sol e Lá com sétima", "2M 5m 1M 37 2M"], tur: ["Dó, Lá com sétima, Ré menor, Sol com sétima", "0M 37 2m 17 0M"], turG: ["Sol, Mi com sétima, Lá menor, Ré com sétima", "1M 47 3m 27 1M"], and: ["Lá menor, Sol, Fá, Mi com sétima", "3m 1M -1M 47 3m"], andD: ["Ré menor, Dó, Si♭, Lá com sétima", "2m 0M -2M 37 2m"],
  q3: ["subindo três quintas", "0M 1M 2M 3M 2M 1M 0M"], q4: ["descendo três quintas", "0M -1M -2M -3M -2M -1M 0M"], q5: ["pelo ciclo, de Mi a Fá com sétimas", "47 37 27 17 07 -1M", "-1M"], qq: ["pelo ciclo, de Mi♭ a Mi", "-3M -2M -1M 0M 1M 2M 3M 4M"], qd: ["pelo ciclo, de Lá a Lá♭", "3M 2M 1M 0M -1M -2M -3M -4M"], qm: ["por seis tons menores", "4m 3m 2m 1m 0m -1m"], sl: ["com saltos de três colunas", "0M 3M 0M -3M 0M"], sl4: ["com saltos de quatro colunas", "0M 4M 0M -4M 0M"], mm: ["com maior e menor na mesma coluna", "0M 0m 1M 1m 2M 2m 0M"], m7: ["com maior e sétima na mesma coluna", "0M 07 -1M -17 -2M -27 0M"], m3: ["com maior, menor e sétima", "0M 0m 07 1M 1m 17 0M"],
  dim: ["com acordes diminutos", "0M 0d 2m 17 0M"], dimA: ["Lá menor com diminutos", "3m 3d 47 4d 3m"], c7M: ["Acordes compostos, Dó com sétima maior e Lá menor com sétima", "0/4m 3/0M 0/4m 3/0M", "0M"], c9: ["Acordes compostos, Dó, Fá e Sol com nona", "0/1m -1/0m 1/2m 0M", "0M"], c6: ["Acordes compostos, Lá menor, Ré menor e Mi menor com sétima", "3/0M 2/-1M 4/1M 3/0M", "3m"], cII: ["Acordes compostos, Ré menor com sétima, Sol com sétima e Dó com sétima maior", "2/-1M 17 0/4m 0/4m", "0M"],
};
/** Exercícios por nível: padrão, sequência, passo (4 = semínima, 8 = colcheia, 3 = tercina, 16 = semicolcheia) e andamento. */
const DIG = [
  "rep C 4 60|rep G 4 60|b5 C 4 60|b5 G 4 60|b4 C 4 60|v3 C 4 58|v3 G 4 58|dup C 4 63|dup G 4 63|b3 C 4 56|b3 G 4 56|v4 C 4 58|rep FCG 4 63|b5 CG 4 60|tri C 4 56",
  "b5 FCG 4 72|b4 FCG 4 72|v4 G 4 72|v4 FCG 4 72|tri G 4 69|tri FCG 4 66|tri2 C 4 66|tri2 CG 4 66|b3 FCG 4 69|b2 C 4 69|b2 FCG 4 69|b6 C 4 66|dup FCG 8 60|cin C 4 66|cin G 4 66",
  "v4 FCG 8 66|tri q3 8 63|tri2 q4 8 63|cin FCG 8 63|zig C 8 60|zig FCG 8 60|bt C 4 72|bt FCG 4 72|b6 FCG 8 63|gru C 8 60|gru FCG 8 60|arp FCG 8 63|six FCG 8 66|sal C 8 60|b2 q3 8 66",
  "zig q3 8 76|zig q4 8 76|cro FCG 8 66|sub FCG 8 66|sal FCG 8 72|arm FCG 8 69|arz FCG 8 72|cam FCG 8 76|boo FCG 8 80|cru FCG 8 69|ter FCG 3 72|cin q3 8 80|six q4 8 80|gru q3 8 76|tri sl 8 72",
  "cin qq 16 56|zig qq 16 56|tri qd 16 60|v4 qq 16 60|cro qq 16 50|sub qq 16 50|cam qd 16 56|boo qq 16 58|cru qd 16 52|ter qq 3 92|arz qd 16 56|sal sl4 16 52|gru qd 16 54|tri2 sl4 16 56|arm qm 16 54",
];
const ACO = [
  "lg C 4 60|lg G 4 60|ma C 4 63|ma G 4 63|ma F 4 63|ma D 4 63|va C 4 72|va G 4 72|va F 4 72|so CG 4 60|ma CG 4 63|ma CF 4 63|va CG 4 72|va CF 4 72|ma FCG 4 63",
  "ma5 C 4 72|ma5 G 4 72|ma5 F 4 72|ma5 FCG 4 72|va5 C 4 90|va5 FCG 4 90|ma Am 4 69|va Am 4 84|ma5 Dm 4 69|ma G7 4 69|ma CG7 4 72|ma5 CG7 4 72|va CG7 4 90|va5 GD7 4 90|ma5 I45 4 72",
  "ma5 I45G 4 84|ma5 I45D 4 84|va5 I45F 4 108|va5 I45A 4 108|ma5 AmE7 4 80|va5 AmE7 4 104|ma5 i45 4 80|va5 i45d 4 104|ma3 FCG 4 76|va3 I45 4 100|ju I45 4 72|ha I45 4 63|tr I45 4 66|po I45 4 60|ma5 rel 4 84",
  "ma5 relG 4 96|va5 relD 4 126|po relG 4 72|ha i45 4 72|tr i45d 4 76|cx I45G 4 72|ma5 tur 4 92|va5 turG 4 120|ma5 and 4 88|ha andD 4 72|ca I45 4 88|se FCG 4 84|ma5 q3 4 96|ma3 q4 4 88|vaj I45D 4 108",
  "ma5 q5 4 108|po qq 4 80|va5 qd 4 144|ha qm 4 80|tr turG 4 88|cx relD 4 88|ma5 mm 4 100|po m7 4 76|ma5 m3 4 100|ma5 dim 4 88|va5 dimA 4 120|ma5 c7M 4 84|va5 c9 4 112|ma5 cII 4 84|tx i45e 4 76",
];
/** Escalas: tônica, tipo, desenho (sd, g3, g4, q = terças quebradas, 2 = duas vezes, d = cada nota duas vezes), passo e andamento. */
const ESC_B = [
  "C maior p5 4 56|G maior p5 4 56|F maior p5 4 56|D maior p5 4 56|C maior s 4 56|C maior e 4 56|G maior s 4 56|F maior s 4 56|C maior sd 4 58|G maior sd 4 58|F maior sd 4 58|D maior sd 4 58|C pentaM sd 4 58|G pentaM sd 4 58|C maior d 4 63",
  "C maior sd 8 56|G maior sd 8 56|D maior sd 8 56|A maior sd 8 56|F maior sd 8 56|Bb maior sd 8 56|A menor sd 4 66|D menor sd 4 66|E menor sd 4 66|A harm sd 4 63|D harm sd 4 63|A pentam sd 4 66|F pentaM sd 4 66|C maior g3 4 69|G maior d 8 60",
  "E maior sd 8 69|Eb maior sd 8 69|Ab maior sd 8 66|A harm sd 8 63|D harm sd 8 63|E harm sd 8 63|G harm sd 8 63|A melod sd 8 63|D melod sd 8 63|C maior g3 8 66|G maior g4 8 66|C maior q 8 60|G pentam sd 8 69|A blues sd 8 66|D dorico sd 8 66",
  "C maior g4 8 84|D maior g4 8 84|F maior q 8 76|G maior q 8 76|A harm g3 8 76|E melod sd 8 80|G mixo sd 8 84|F lidio sd 8 80|E frigio sd 8 80|C cromatica sd 8 66|G cromatica sd 8 66|C blues g3 8 76|B maior sd 8 80|Db maior sd 8 76|A menor q 8 72",
  "C maior sd 16 60|G maior g4 16 56|Eb maior g4 16 54|A harm g4 16 54|D melod g4 16 54|C cromatica g4 16 48|F cromatica sd 16 54|E espanhola sd 16 54|A cigana sd 16 52|C inteiros sd 16 56|C dimTS sd 16 52|G lidioDom sd 16 56|C maior ciclo 8 92|A harm ciclo 8 84|F bebopDom sd 16 54",
];
const NOME_DES = { p5: "cinco notas", s: "subindo", e: "descendo", sd: "subindo e descendo", g3: "em grupos de três", g4: "em grupos de quatro", q: "em terças quebradas", d: "cada nota duas vezes", ciclo: "nos tons do ciclo das quintas" };
const NOME_PASSO = { 4: "", 8: ", colcheias", 16: ", semicolcheias", 3: ", tercinas" }, PT = { C: "Dó", D: "Ré", E: "Mi", F: "Fá", G: "Sol", A: "Lá", B: "Si" };
const nomeT = t => PT[t[0]] + (t[1] === "b" ? "♭" : t[1] === "#" ? "♯" : ""), arred = t => Math.round(t * 480) / 480;

const DICAS = {
  bdig: ["Ache o Dó pela marca do botão antes de começar. Os outros se contam a partir dele.", "Olhe para a tela, não para os botões: a mão precisa achar o caminho pelo tato.", "Aperte e solte rápido. Botão preso atrasa o próximo dedo."],
  besc: ["Os baixos têm só uma oitava: no meio da escala o som volta para o grave, e isso é normal.", "Baixo é a fileira de fora das duas primeiras; contrabaixo é a mais perto do fole.", "Toque ligado e com o fole firme. Suba 5 bpm só quando sair limpo."],
  baco: ["Baixo cheio, acorde curto e mais leve.", "Mude o fole no começo do compasso, nunca no meio do acorde.", "Prepare o dedo do próximo baixo enquanto o acorde ainda soa."],
};

/** Põe um botão na peça: as notas que soam e a que se escreve. */
function por(notas, t, d, bt, dedo) { const grave = bt.f === "B" || bt.f === "C"; somDoBotao(bt.f, bt.col).forEach((n, i) => notas.push({ t, d, n, mao: "E", bt, dedo, esc: i ? null : notaEscrita(bt.f, bt.col), vel: grave ? 84 : 60 })); }

/** Monta um exercício de padrão: digitação ou acordes. */
function montarPadrao(cat, linha, op) {
  const [pad, sq, ps, bpm] = linha.split(" "), [nome, sinais, num = 4] = PADROES[pad], [nomeSeq, colunas, casa] = SEQ[sq], B = BAIXARIAS[op.baixos], passo = +ps === 3 ? 1 / 3 : 4 / +ps, notas = [], ats = [];
  const cols = colunas.split(" ").map(c => { const m = /^(?:(-?\d+)\/)?(-?\d+)([Mm7d])$/.exec(c); return { a: +m[2], tipo: m[3], b: m[1] === undefined ? +m[2] : +m[1] }; });
  let t = 0;
  cols.forEach((c, i) => {
    const l = sinais.split(" "), t0 = t;
    do for (const s of l) {
      const [q, dur] = s.split(":"), d = dur ? +dur : passo;
      if (q !== "-") ats.push({ t: arred(t), d: arred(d), bts: q.split("+").map(z => (z === "A" ? acorde(c, B) : { f: SINAL[z][0], col: c.b + SINAL[z][1] + (z === "3" && c.tipo === "m" ? -3 : 0), ...(z === "3" && c.tipo === "m" ? { f: "B" } : {}) })) });
      t += d;
    } while (t - t0 < num * (num === 3 ? 2 : 1) - 0.01 && (t = arred(t), true));
    t = arred(Math.ceil((t - 0.01) / num) * num);
    if (i === cols.length - 1) { const f = cols[0]; ats.push({ t, d: num, bts: cat === "baco" ? [{ f: "B", col: f.b }, acorde(f, B)] : [{ f: "B", col: f.b }] }); t += num; }
  });
  for (const a of ats) for (const b of a.bts) por(notas, a.t, b.f === "B" || b.f === "C" ? a.d * (cat === "baco" ? 0.85 : 0.94) : Math.min(a.d * 0.7, a.d > 2 ? a.d : 0.6), b);
  const f = casa ? { a: parseInt(casa), tipo: casa.slice(-1) } : cols[0], menor = f.tipo === "m"; // tom: o informado na sequência ou o do primeiro acorde
  return { titulo: `${nome}${/^[A-Z]/.test(nomeSeq) ? ": " : " "}${nomeSeq}${cat === "bdig" ? NOME_PASSO[ps] : ""}`, tom: { tonica: mod(f.a * 7, 12), menor }, notas, bpm: +bpm, num, fim: t };
}
/** Botão do acorde. Sem fileira de diminuto, usa a sétima que tem as mesmas notas. */
const acorde = (c, B) => (c.tipo === "d" && !B.fileiras.includes("d") ? { f: "7", col: c.a - 4 < B.de ? c.a + 8 : c.a - 4 } : { f: c.tipo, col: c.a });

/** Botão usual de cada distância da tônica, em semitons: a escala maior fica numa posição só da mão. */
const BOTAO_DO_GRAU = { 0: ["B", 0], 1: ["C", 3], 2: ["B", 2], 3: ["B", -3], 4: ["C", 0], 5: ["B", -1], 6: ["C", 2], 7: ["B", 1], 8: ["B", -4], 9: ["C", -1], 10: ["B", -2], 11: ["C", 1] };

/** Monta uma escala nos baixos, com botão e dedo escolhidos pelo menor movimento. */
function montarEscalaB(linha, op) {
  const [ton, esc, des, ps, bpm] = linha.split(" "), [nomeEsc, iv, menor] = ESCALAS[esc], B = BAIXARIAS[op.baixos], n = iv.length, passo = 4 / +ps, sobe = [...Array(n + 1).keys()], desce = [...sobe].reverse(), G = { p5: [0, 1, 2, 3, 4, 3, 2, 1, 0], s: sobe, e: desce, sd: [...sobe, ...desce.slice(1)], ciclo: [...sobe, ...desce.slice(1)], d: sobe.flatMap(g => [g, g]) };
  for (const k of [3, 4]) { const l = []; for (let i = 0; i + k - 1 <= n; i++) for (let j = 0; j < k; j++) l.push(i + j); for (let i = n; i - k + 1 >= 0; i--) for (let j = 0; j < k; j++) l.push(i - j); G["g" + k] = [...l, 0]; }
  { const l = []; for (let i = 0; i < n; i++) l.push(i, i + 2); for (let i = n; i > 0; i--) l.push(i + 2, i); G.q = [...l, 0]; }
  const pc0 = altura(ton), notas = []; let t = 0;
  const coluna = pc => { let m = null; for (let c = B.de; c <= B.ate; c++) if (mod(c * 7, 12) === pc && (m === null || Math.abs(c - 0.5) < Math.abs(m - 0.5))) m = c; return m; };
  const tons = des === "ciclo" ? [-3, -2, -1, 0, 1, 2, 3, 4].map(k => mod(pc0 + k * 7, 12)) : [pc0];
  for (const pc of tons) {
    const ref = coluna(pc);
    const cands = G[des].map(g => { const [f, d] = BOTAO_DO_GRAU[mod(grau(0, iv, g), 12)], a = mod(grau(pc, iv, g), 12), c = ref + d; if (c >= B.de && c <= B.ate) return [{ f, col: c }]; const l = []; for (let k = B.de; k <= B.ate; k++) for (const q of ["B", "C"]) if (pcDe({ f: q, col: k }) === a) l.push({ f: q, col: k }); return l; });
    const linhaB = digitarLinha(cands, { escola: 4, ref }); let ini = t;
    linhaB.forEach((x, i) => { const u = i === linhaB.length - 1; if (u) t = Math.ceil(t - 0.001); const fim = u ? Math.ceil((t + 1) / 4 - 1e-6) * 4 : t + passo; por(notas, arred(t), arred(fim - t) * 0.95, x.bt); t = arred(fim); }); if (t <= ini) throw new Error("escala vazia");
  }
  const titulo = des === "ciclo" ? `Escalas ${menor ? "menores harmônicas" : "maiores"} ${NOME_DES.ciclo}` : `${nomeT(ton)} ${nomeEsc}, ${NOME_DES[des]}${NOME_PASSO[ps]}`;
  return { titulo, tom: { tonica: tons[0], menor: !!menor, esc, ...(modoNoNome(nomeEsc, menor) ? {} : { centro: true }) }, notas, bpm: +bpm, num: 4, fim: t };
}

const guardados = new Map();
/** Monta um treino de baixos completo, na mesma estrutura dos outros exercícios. */
export function montarBaixos(cat, nivel, n, baixos = 80) {
  const chave = [cat, nivel, n, baixos].join(); if (guardados.has(chave)) return guardados.get(chave);
  const linha = { bdig: DIG, besc: ESC_B, baco: ACO }[cat][nivel].split("|")[n], op = { baixos }, p = cat === "besc" ? montarEscalaB(linha, op) : montarPadrao(cat, linha, op);
  Object.assign(p, { id: `acordeon.${cat}.${nivel}.${n}`, instr: "acordeon", cat, nivel, n, den: 4, programa: INSTRUMENTOS.acordeon.programa, soBaixos: true, dica: DICAS[cat][n % 3] });
  guardados.set(chave, p); return p;
}
/** Lista os 15 treinos de baixos de um nível. */
export const listarBaixos = (cat, nivel, baixos = 80) => Array.from({ length: 15 }, (_, n) => { const p = montarBaixos(cat, nivel, n, baixos); return { n, titulo: p.titulo, tom: p.tom, bpm: p.bpm, dica: p.dica }; });
export { nomeDaColuna };
