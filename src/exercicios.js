/**
 * Exercícios do módulo Aprender: escalas, terças, sextas, articulação e arpejos.
 * São 15 por nível, em cinco níveis, para cada um dos três instrumentos.
 * Cada linha das tabelas descreve um exercício; as notas são calculadas para a extensão do instrumento.
 */
import { ESCALAS, ACORDES, altura, grau, lerCifra, notaMidi, mod } from "./teoria.js";
import { INSTRUMENTOS, botaoDeBaixo, botaoDeAcorde, colunaDe, somDoBotao, notaEscrita, dedoDaEscala, CORDAS } from "./mecanica.js";

export const NIVEIS = ["Iniciante", "Fácil", "Intermediário", "Difícil", "Especialista"];
export const CATEGORIAS = { escalas: "Escalas", tercas: "Terças", sextas: "Sextas", articulacao: "Articulação", arpejos: "Arpejos" };
const NOME_PT = { C: "Dó", D: "Ré", E: "Mi", F: "Fá", G: "Sol", A: "Lá", B: "Si" };
export const nomeTonica = t => NOME_PT[t[0]] + (t[1] === "#" ? "♯" : t[1] === "b" ? "♭" : "");
const RIT = { h: [2], q: [1], e: [0.5], s: [0.25], t: [1 / 3], p: [0.75, 0.25], P: [0.25, 0.75], g: [0.5, 0.25, 0.25], G: [0.25, 0.25, 0.5], T: [1 / 6] };
const NOME_RIT = { h: "mínimas", p: "ritmo pontuado", P: "ritmo pontuado invertido", g: "galope", G: "galope invertido", t: "tercinas", T: "sextinas" };

/* ---------- Tabelas: tônica, escala, desenho e oitavas, ritmo, bpm ---------- */

const ESC = [
  `C maior sd5 q 60|G maior sd5 q 60|A menor sd5 q 60|C maior sobe1 q 66|C maior desce1 q 66|C maior sd1 q 66|G maior sd1 q 66|F maior sd1 q 66|D maior sd1 q 66|A menor sd1 q 66|E menor sd1 q 66|D menor sd1 q 66|C pentaM sd1 q 66|G pentaM sd1 q 66|A pentam sd1 q 66`,
  `A maior sd1 e 66|E maior sd1 e 66|Bb maior sd1 e 66|Eb maior sd1 e 66|A harm sd1 e 66|E harm sd1 e 66|D harm sd1 e 66|A melod sd1 e 66|E pentam sd2 e 72|D pentam sd2 e 72|A blues sd1 e 72|E blues sd2 e 72|C maior sd2 t 60|G maior g3-1 t 60|C maior g4-1 e 76`,
  `Ab maior sd2 e 92|Db maior sd2 e 92|B maior sd2 e 92|C harm sd2 e 92|G harm sd2 e 92|B melod sd2 e 92|G melod sd2 e 92|D dorico sd2 e 96|E frigio sd2 e 96|F lidio sd2 e 96|G mixo sd2 e 96|B locrio sd2 e 96|C cromatica sd2 e 100|G blues sd2 t 80|D maior g4-1 s 60`,
  `F# maior sd2 s 72|F# harm sd2 s 72|C# melod sd2 s 72|F harm sd2 s 72|C inteiros sd2 s 72|C dimTS sd2 s 72|G dimST sd2 s 72|A cigana sd2 s 72|E espanhola sd2 s 72|F lidioDom sd2 s 72|C maiorHarm sd2 s 72|G bebopDom sd2 s 72|C bebopMaior sd2 s 72|Bb maior sd2 p 88|E harm g3-2 t 92`,
  `G alterada sd2 s 96|E enigmatica sd2 s 96|A napoMenor sd2 s 96|D napoMaior sd2 s 96|E persa sd2 s 96|C bizantina sd2 s 96|D bebopDor sd2 s 100|C cromatica g4-2 s 100|C maior ciclo1 s 92|A harm ciclo1 s 88|F# maior g4-2 s 100|Eb melod g4-2 s 92|G# harm g3-2 t 112|G dimST g4-2 s 96|C inteiros g3-2 t 112`,
].map(l => l.split("|"));

// Terças: em todos os exercícios a fundamental soa junto com a terça dela (jun toca as duas separadas e depois juntas).
const TER = [
  `C maior jun5 q 60|G maior jun5 q 60|F maior jun5 q 60|A menor jun5 q 60|C maior harm5 h 76|G maior harm5 h 76|F maior harm5 h 76|C maior harm5 q 56|G maior harm5 q 56|A menor harm5 q 56|C maior harm1 q 56|G maior harm1 q 56|F maior harm1 q 56|D maior harm1 q 56|A menor harm1 q 56`,
  `C maior rep1 e 66|G maior rep1 e 66|D maior rep1 e 66|A menor rep1 e 66|A maior harm1 q 76|E maior harm1 q 76|Bb maior harm1 q 76|Eb maior harm1 q 76|D menor harm1 q 76|E menor harm1 q 76|A harm harm1 q 69|C maior bord1 e 63|G maior bord1 e 63|F maior frase1 q 80|C maior salto1 q 72`,
  `C maior harm2 e 72|G maior harm2 e 72|D maior harm2 e 72|F maior harm2 e 72|Bb maior harm2 e 72|A harm harm2 e 72|E harm harm2 e 72|D melod harm2 e 72|G maior salto1 e 76|D maior salto1 e 76|F maior harm1 p 72|A maior bord1 e 84|E maior frase1 e 84|C maior hg3-1 t 63|G maior hg4-1 e 84`,
  `E maior harm2 e 100|Ab maior harm2 e 100|Db maior harm2 e 100|C harm harm2 e 96|F# harm harm2 e 96|B menor harm2 e 96|G melod harm2 e 96|A maior harm2 g 72|F maior harm2 P 84|D maior hg3-2 t 76|A maior hg4-1 s 54|E maior salto1 s 52|G maior bord1 s 56|C cromatica crom3-1 e 76|C cromatica crom4-1 e 76`,
  `D maior harm2 s 66|A maior harm2 s 66|Eb maior harm2 s 66|B maior harm2 s 66|F# maior harm2 s 63|C harm harm2 s 63|G# harm harm2 s 60|B melod harm2 s 60|A cigana harm2 s 60|E maior frase1 s 66|C maior hg4-2 s 66|E maior hg3-2 t 96|C cromatica crom3-2 s 60|C cromatica crom4-2 s 60|G maior ciclo1 e 96`,
].map(l => l.split("|"));
// Sextas: a digitação é diferente da das terças, por isso têm tabela própria.
const SEX = [
  `C maior queb3 q 56|G maior queb3 q 56|F maior queb3 q 56|C maior harm3 q 52|G maior harm3 q 52|F maior harm3 q 52|C maior queb1 q 60|G maior queb1 q 60|D maior queb1 q 60|A menor queb1 q 60|C maior harm1 q 56|G maior harm1 q 56|F maior harm1 q 56|D maior harm1 q 56|E menor harm1 q 56`,
  `C maior queb1 e 66|G maior queb1 e 66|D maior queb1 e 66|F maior inv1 e 66|A maior inv1 e 66|E menor inv1 e 66|G maior alt1 e 66|A harm alt1 e 66|C maior rep1 e 66|D maior rep1 e 66|Bb maior harm1 q 72|A maior harm1 q 72|A menor harm1 q 72|C maior bord1 e 60|G maior frase1 e 66`,
  `C maior queb2 e 88|G maior queb2 e 88|D maior alt2 e 88|A harm queb2 e 88|E melod queb2 e 88|C maior harm2 e 66|D maior harm2 e 66|A maior harm2 e 66|E harm harm2 e 66|G maior salto1 e 72|D maior salto1 e 72|C maior harm1 p 66|F maior bord1 e 76|A maior frase1 e 80|D maior hg3-1 t 60`,
  `G maior queb2 s 60|Bb maior queb2 s 60|E maior alt2 s 60|D harm queb2 s 60|A menor inv2 s 60|G maior harm2 e 88|E maior harm2 e 88|Bb maior harm2 e 88|C cromatica crom8-1 e 66|C cromatica crom9-1 e 66|G maior hg3-2 t 72|C maior hg4-1 s 50|D maior harm2 g 66|A harm harm2 e 84|E maior frase1 s 50`,
  `E maior queb2 s 80|Ab maior queb2 s 80|Db maior alt2 s 80|C harm queb2 s 76|C dimTS queb2 s 76|G maior harm2 s 58|E maior harm2 s 58|Bb maior harm2 s 58|C cromatica crom8-2 s 54|C cromatica crom9-2 s 54|G maior hg4-2 s 58|A maior hg3-2 t 84|C maior ciclo1 e 84|A melod harm2 s 54|D maior frase1 s 60`,
].map(l => l.split("|"));

const ARP = [
  `C 1353 q 60|G 1353 q 60|F 1353 q 60|Am 1353 q 60|Dm 1353 q 60|Em 1353 q 60|C sd1 q 66|G sd1 q 66|F sd1 q 66|D sd1 q 66|Am sd1 q 66|Em sd1 q 66|C alb e 60|G alb e 60|C,F,G,C 1353 e 60`,
  `A sd1 e 72|E sd1 e 72|Bb sd1 e 72|Gm sd1 e 72|C sd2 e 72|G sd2 e 72|Am sd2 e 72|Dm sd2 e 72|C inv t 60|F inv t 60|Am inv t 60|Am,Dm,E,Am alb e 76|G,Em,C,D 1353 e 80|C,Am,F,G alb e 80|D,G,A,D 1353 t 66`,
  `C7 sd2 e 88|G7 sd2 e 88|D7 sd2 e 88|A7 sd2 e 88|C7M sd2 e 88|F7M sd2 e 88|Am7 sd2 e 88|Dm7 sd2 e 88|Em7 sd2 e 88|Eb sd2 e 92|Ab sd2 e 92|C inv t 84|C7M,Am7,Dm7,G7 subir e 88|Am,F,C,G zig e 92|C6 sd2 e 88`,
  `Cdim7 sd2 s 66|Bdim7 sd2 s 66|Caum sd2 s 66|Faum sd2 s 66|Bm7b5 sd2 s 66|F#m7b5 sd2 s 66|Cm6 sd2 s 66|G7sus4 sd2 s 66|Db sd2 s 72|F# sd2 s 72|Cm7M sd2 s 66|Dm7b5? sd2 s 66|Bm7b5,E7,Am7,Am6 subir s 60|G7 g4 s 60|Bb inv t 96`,
  `C7M9 sd2 s 88|C9 sd2 s 88|Dm9 sd2 s 88|G7b9 sd2 s 88|E7b9 sd2 s 84|C,F,Bb,Eb,Ab,Db,Gb,B,E,A,D,G zig s 80|Cm,Fm,Bbm,Ebm,G#m,C#m,F#m,Bm,Em,Am,Dm,Gm zig s 80|Dm9,G7b9,C7M9,A7b9 subir s 80|Cdim7 g4 s 80|C7M g4 s 84|Am9 sd2 T 60|C sd2 T 60|Bdim7,Cdim7,C#dim7,Ddim7 subir s 84|Caum,Daum,Eaum,F#aum subir s 80|C7,F7,Bb7,Eb7,Ab7,Db7 subir s 88`,
].map(l => l.replace("Dm7b5? sd2", "Dm7b5 sd2").split("|"));

// Violão: arpejos de mão direita sobre posições de acorde (p polegar, i indicador, m médio, a anular).
const ARP_V = [
  `Em pima e 60|Am pima e 60|E pima e 60|C pima e 60|G pima e 60|D pima e 60|Dm pima e 60|A pima e 60|Em pami e 60|Am pami e 60|C pami e 60|G pami e 60|Em pimami t 50|Am pimami t 50|C pimami t 50`,
  `Em,Am pima e 72|Am,E pima e 72|C,G pima e 72|D,A pima e 72|G,D pami e 72|C,Am pami e 72|Am,Dm pimami t 60|E,A pimami t 60|G,Em pimami t 60|C,G7 pmia e 72|Am,E7 pmia e 72|D,A7 pimi e 76|C,F7M pimi e 76|Em,B7 piai e 72|A,D piai e 72`,
  `C,Am,F,G7 pima e 92|G,Em,C,D pima e 92|Am,Dm,E7,Am pami e 92|Em,Am,B7,Em pami e 92|D,Bm,G,A7 pimami t 72|C,G7,Am,E7 pimami t 72|A,F#m,D,E7 pimami t 72|Am,G,F,E pimami t 76|C,E7,F,G7 pmia e 92|Dm,A7,Dm,D7 pmia e 92|G,D7,Em,B7 pimi s 56|Am,F,C,G pimi s 56|E,A,B7,E piai s 56|C,F,Dm,G7 pimaimai e 92|Em,D,C,B7 pimaimai e 92`,
  `Fm,Bbm,C7,Fm pima s 66|Bm,G,D,A pami s 66|F#m,Bm,C#7,F#m pimami t 92|Cm,Gm,Ab,G7 pima s 66|Bb,Gm,Eb,F pami s 66|Am7,D7,G7M,C7M pimami t 92|Dm7,G7,C7M,A7 pmia s 66|Em7,A7,D7M,B7 pimi s 72|Bdim7,Am,G7,C pimami t 92|C,Cdim7,Dm7,G7 pima s 66|Em,Em7,A,Am6 piai s 72|C#m,F#m,G#7,C#m pimami t 92|Am,F7M,Bm7b5,E7 pimaimai s 60|G,B7,C,Cm pimaimai s 60|D,F#7,Bm,G pimaimai s 60`,
  `Am,G,F,E pami T 60|C,G7,Am,E7 pami T 60|Em,B7,C,D pami T 60|Dm,Gm,A7,Dm pami T 60|E,C#m,F#m,B7 pimaimai s 88|A,E,F#m,D pimaimai s 88|Bm,Em,F#7,Bm pimaimai s 88|Am9,Dm9,G7,C7M9 pima s 96|Cdim7,Bdim7,Bbm,A7 pimami t 126|F#m7b5,B7,Em7,A7 pimami t 126|Dm7b5,G7,Cm,Ab pami s 96|Bbm,Ebm,F7,Bbm pima s 92|C7M9,A7,Dm9,G7 pmia s 96|E7,A7,D7,G7 piai s 96|Am,Bm7b5,C7M,Dm,E7,F,E7,Am pimami t 120`,
].map(l => l.split("|"));

/** Exercícios 1 a 20 de Hanon (O Pianista Virtuoso, 1873): desenho subindo e descendo, em graus, e dedos originais. */
export const HANON = [
  ["02345432", "02345432", "12345432", "54321234", "54321234", "12345432"], ["02543432", "03543432", "12543432", "52123234", "53123234", "13543432"],
  ["02543234", "03543234", "12543234", "52123432", "53123432", "13543234"], ["01025432", "01035432", "12125432", "54521234", "54531234", "12135432"],
  ["05453423", null, "15453423"], ["05453525", "05453525", "15453525", "51213141", "51213141", "15453525"],
  ["02132432", "02132432", "13243543", "53423134", "53423134", "13243543"], ["02453423", "02453423", "12453423", "54213243", "54213243", "12453423"],
  ["02324354", "02324354", "12324354", "54342312", "54342312", "12324354"], ["05432323", "05432323", "15432323"],
  ["02545434", "03545434", "12545434", "52121232", "53121232", "13545434"], ["05345435", null, null], ["0-21-12012".replace(/-/g, "-"), null, "31425345", "35243134", "35241321", "31423532"],
  ["01323243", "01323243", "12434354", "54232313", "54232313", "12434354"], ["02132435", "02132435", "12132435", "53423121", "53423121", "12132435"],
  ["02125434", "03235434", "13235434", null, "53431232", "13235434"], ["02546545", "03546546", null], ["01324312", "01324312", "12435423"],
  ["05345324", "05345324", "15345324"], ["02575453", "02575657", null],
];
const HANON_GRAUS = HANON.map(([a, d], i) => {
  if (i === 12) return [[0, -2, 1, -1, 2, 0, 1, 2], [0, 2, -1, 1, 0, -2, -1, 0]];
  if (i === 11) return [[0, -5, -3, -4, -5, -4, -3, -5], [0, 5, 3, 4, 5, 4, 3, 5]];
  if (i === 4) return [[...a].map(Number), [0, 1, 0, 2, 1, 3, 2, 4]];
  return [[...a].map(Number), [...d].map(x => -x)];
});
const DESCE_DE = i => (i === 4 || i === 12 ? 0 : i === 11 ? -5 : i === 16 ? 5 : i === 19 ? 7 : 4); // distância entre o último grau da subida e o início da descida

// Articulação no teclado e no acordeon: número de Hanon, tônica, células, ritmo, bpm, forma de tocar.
const ART = [
  Array.from({ length: 15 }, (_, i) => `${i + 1} C 4 e 50`),
  Array.from({ length: 15 }, (_, i) => `${i + 1} C 7 e 72`),
  Array.from({ length: 15 }, (_, i) => `${i + 1} C 14 s 60`),
  [..."16 C 14 s 72|17 C 13 s 72|18 C 14 s 72|19 C 14 s 72|20 C 12 s 72|1 C 14 p 80 pontuado|2 C 14 P 80 pontuado|3 C 14 t 92 tercinas|4 C 14 g 76 galope|5 C 14 s 66 staccato|6 C 14 s 66 staccato|7 G 12 s 76|8 F 12 s 76|9 D 12 s 76|10 A 10 s 76".split("|")],
  [..."1 Db 12 s 92|2 Ab 11 s 92|3 Eb 12 s 92|4 Bb 12 s 92|5 F# 11 s 88|6 B 11 s 88|7 E 12 s 96|8 A 11 s 96|11 D 12 s 100|12 G 10 s 96|13 C 13 s 104 staccato|14 Db 12 s 100|15 E 12 s 104|16 Eb 12 s 100|18 B 11 s 100".split("|")],
];

// Articulação no violão: técnica, desenho e posição.
const PERM = ["1234", "1243", "1324", "1342", "1423", "1432", "2134", "2143", "2314", "2341", "2413", "2431", "3124", "3142", "3214", "3241", "3412", "3421", "4123", "4132", "4213", "4231", "4312", "4321"];
const ART_V = [
  ["soltas im q 72", "soltas ma q 72", "soltas ia q 72", "cruza im q 66", "baixos p q 72", "par 12 q 66", "par 23 q 66", "par 34 q 60", "par 13 q 60", "par 24 q 60", "par 14 q 60", "aranha 1234 q 66", "aranha 4321 q 66", "aranha 1243 q 60", "aranha 1324 q 60"],
  [...["1342", "1423", "1432", "2134", "2143", "2314", "2341", "2413", "2431"].map(p => `aranha ${p} e 60`), "liga 12 e 66", "liga 23 e 66", "liga 34 e 60", "liga 13 e 66", "liga 24 e 60", "liga 14 e 60"],
  [...["3124", "3142", "3214", "3241", "3412", "3421", "4123", "4132", "4213", "4231", "4312"].map(p => `aranha ${p} e 92`), "desliga 21 e 76", "desliga 32 e 76", "desliga 43 e 72", "desliga 42 e 72"],
  ["cruzada 1234 e 84", "cruzada 1324 e 84", "cruzada 1423 e 84", "cruzada 2143 e 84", "cruzada 4321 e 84", "salto 1234 s 60", "salto 1324 s 60", "salto 1423 s 60", "salto 2413 s 60", "salto 4231 s 60", "trinado 12 s 72", "trinado 13 s 72", "trinado 14 s 66", "trinado 23 s 72", "trinado 34 s 66"],
  [...["1234", "4321", "1324", "2413", "3142", "4231", "1423", "3214"].map(p => `sobe ${p} s 92`), "ligado3 013 t 96", "ligado3 024 t 96", "ligado3 124 t 92", "ligado3 134 t 92", "sobe 1243 s 96", "cruzada 2413 s 66", "salto 3142 s 84"],
];

/* ---------- Construção das notas ---------- */

/** Desenho melódico: devolve a sequência de graus (ou pares de graus) de um exercício. */
function desenho(tipo, n, len, k) {
  const s = [], sobe = [...Array(n + 1).keys()], desce = [...sobe].reverse();
  const ida = f => sobe.forEach(f), volta = f => desce.forEach(f);
  switch (tipo) {
    case "sobe": return sobe; case "desce": return desce; case "sd": case "ciclo": return [...sobe, ...desce.slice(1)];
    case "g3": case "g4": { const g = +tipo[1]; for (let i = 0; i + g - 1 <= n; i++) for (let j = 0; j < g; j++) s.push(i + j); for (let i = n; i - g + 1 >= 0; i--) for (let j = 0; j < g; j++) s.push(i - j); s.push(0); return s; }
    case "queb": for (let i = 0; i < n; i++) s.push(i, i + k); for (let i = n; i > 0; i--) s.push(i + k, i); s.push(0); return s;
    case "inv": for (let i = 0; i < n; i++) s.push(i + k, i); for (let i = n; i > 0; i--) s.push(i, i + k); s.push(0); return s;
    case "alt": for (let i = 0; i <= n; i++) i % 2 ? s.push(i + k, i) : s.push(i, i + k); for (let i = n; i > 0; i--) i % 2 ? s.push(i, i + k) : s.push(i + k, i); s.push(0); return s;
    case "jun": return [...sobe, ...desce.slice(1)].flatMap(i => [i, i + k, [i, i + k], [i, i + k]]);
    case "harm": return [...sobe, ...desce.slice(1)].map(i => [i, i + k]);
    case "rep": return [...sobe, ...desce.slice(1)].flatMap(i => [[i, i + k], [i, i + k]]);
    case "bord": ida(i => s.push([i, i + k], [i + 1, i + 1 + k], [i, i + k], [i + 1, i + 1 + k])); volta(i => s.push([i, i + k], [i - 1, i - 1 + k])); s.push([0, k]); return s;
    case "salto": for (let i = 0; i < n; i++) s.push([i, i + k], [i + 2, i + 2 + k]); for (let i = n; i > 1; i--) s.push([i, i + k], [i - 2, i - 2 + k]); s.push([0, k]); return s;
    case "hg3": case "hg4": return desenho(tipo.slice(1), n, len, k).map(i => [i, i + k]);
    case "frase": return [0, 1, 2, 4, 3, 2, 1, 2, 0, 2, 4, 5, 4, 3, 2, 1, 2, 3, 4, 5, 6, 5, 4, 2, 3, 2, 1, 0, 1, -1, 0, 0].map(i => [i, i + k]);
  }
  throw new Error("Desenho desconhecido: " + tipo);
}

const NOME_DESENHO = {
  sobe: "subindo", desce: "descendo", sd: "subindo e descendo", g3: "em grupos de três", g4: "em grupos de quatro", ciclo: "nos 12 tons, pelo ciclo das quintas",
  queb: "quebradas", inv: "quebradas, começando pela nota aguda", alt: "quebradas alternadas", harm: "simultâneas", rep: "repetidas", bord: "com bordadura", salto: "em saltos", hg3: "simultâneas em grupos de três", hg4: "simultâneas em grupos de quatro", frase: "em frase melódica", crom: "cromáticas",
};
/** Nome dos desenhos nas terças, sempre com a fundamental e a terça dela. */
const NOME_TERCA = { jun: "fundamental, terça e as duas juntas", harm: "fundamental e terça juntas", rep: "fundamental e terça juntas, repetidas", bord: "fundamental e terça com bordadura", salto: "fundamental e terça em saltos", hg3: "fundamental e terça em grupos de três", hg4: "fundamental e terça em grupos de quatro", frase: "fundamental e terça em frase melódica" };
const DICA = {
  escalas: ["Toque devagar e com o mesmo volume em todas as notas.", "Diga o nome das notas em voz alta enquanto toca.", "Pratique primeiro a 60% da velocidade e suba 5% por vez."],
  tercas: ["A nota de baixo é a fundamental e a de cima é a terça dela. As duas soam juntas.", "Diga o nome da fundamental em voz alta e ouça a terça em cima.", "Mantenha a mão no mesmo formato e mova o braço."],
  sextas: ["Deixe a mão aberta e relaxada; não estique os dedos.", "Ouça a nota de cima: ela é a melodia.", "Se cansar, pare: sexta tocada com tensão atrapalha."],
  arpejos: ["Prepare o próximo dedo antes de soltar a nota.", "Ligue uma nota à outra, sem buracos.", "Acentue a primeira nota de cada grupo."],
};

/** Escolhe a oitava da tônica para o exercício caber na extensão do instrumento. */
function encaixar(pc, baixo, alto, min, max, centro) {
  let m = null;
  for (let b = pc; b < 108; b += 12) if (b + baixo >= min && b + alto <= max && (m === null || Math.abs(b - centro) < Math.abs(m - centro))) m = b;
  return m;
}

/** Coloca uma sequência de alturas no tempo, com o ritmo pedido, e termina numa nota longa no fim do compasso. */
function noTempo(seq, ritmo, compasso, inicio = 0) {
  const r = RIT[ritmo]; let t = inicio; const n = [];
  seq.forEach((x, i) => { const d = r[i % r.length]; n.push({ t, d, v: x }); t = Math.round((t + d) * 480) / 480; });
  const u = n[n.length - 1]; let fim = Math.ceil((u.t + 0.02) / compasso) * compasso;
  if (fim - u.t < 1) fim += compasso;
  // A última nota começa num tempo inteiro para a música fechar com clareza.
  const ti = Math.ceil(u.t - 1e-6); if (ti !== u.t && ti - u.t < 1) { u.d = Math.min(u.d, ti - u.t); n.push({ t: ti, d: fim - ti, v: u.v }); } else u.d = fim - u.t;
  return { n, fim };
}

/** Acompanhamento da mão esquerda do acordeon: só baixos, ou baixo e acorde. */
export function baixaria(cifras, compasso, nivel, op = {}) {
  const r = [], bx = op.baixos ?? 80;
  let ref = op.ref ?? 0;
  const por = (t, d, bt) => { ref = Math.round((ref * 2 + bt.col) / 3); somDoBotao(bt.f, bt.col).forEach((n, i) => r.push({ t, d, n, mao: "E", bt: { ...bt, g: t }, esc: i ? null : notaEscrita(bt.f, bt.col), vel: bt.f === "B" || bt.f === "C" ? 70 : 52 })); };
  for (const { t, d, cifra, soBaixo } of cifras) {
    const c = typeof cifra === "string" ? lerCifra(cifra) : cifra, col = colunaDe(c.tonica, ref, bx), b = { f: "B", col }, a = botaoDeAcorde(c, col, bx);
    if (nivel === 0 || soBaixo) { por(t, d, c.baixo !== c.tonica ? botaoDeBaixo(c.baixo, col, bx) : b); continue; }
    const quinta = { f: "B", col: colunaDe(mod(c.tonica + (ACORDES[c.tipo][0].includes(7) ? 7 : ACORDES[c.tipo][0][2] ?? 7), 12), col, bx) };
    if (compasso === 3) for (let k = 0; k < d; k++) k % 3 === 0 ? por(t + k, 0.9, (k / 3) % 2 && nivel > 1 ? quinta : b) : por(t + k, 0.45, a);
    else { const p = op.passo ?? 1; for (let k = 0; k * p < d - 1e-6; k++) k % 2 === 0 ? por(t + k * p, 0.9 * p, (k / 2) % 2 && nivel > 1 ? quinta : b) : por(t + k * p, 0.45 * p, a); }
  }
  return r;
}

/** Diz se o nome da escala já informa o modo, como "pentatônica menor". Dórico, blues e outras têm modo próprio. */
export const modoNoNome = (nome, menor) => (menor ? /menor/ : /maior/).test(nome);

const seg = o => o.map(x => (Array.isArray(x) ? x : [x]));

/** Monta um exercício de escala, terça ou sexta. */
function montarEscala(cat, linha, instr, nivel, op) {
  const [ton, esc, des, rit, bpm] = linha.split(" ");
  const [nomeEsc, iv, menor] = ESCALAS[esc], len = iv.length, k = cat === "tercas" ? 2 : 5, pc = altura(ton);
  let [, tipo, val] = /^(hg3|hg4|g3|g4|crom\d|[a-z]+?)-?(\d*)$/.exec(des), graus, kk = cat === "escalas" ? 0 : k, ivs = iv;
  let cromo = 0;
  if (tipo.startsWith("crom")) { kk = cromo = +tipo[4]; tipo = "harm"; }
  const parcial = { sd5: 4, jun5: 2, harm5: 2, queb3: 3, harm3: 3 }[des];
  let oit = +val || 1;
  const I = INSTRUMENTOS[instr], max = instr === "acordeon" && op.baixos === 120 ? 93 : I.max, maos = instr === "teclado" ? (nivel === 0 ? (op.n % 3 === 2 ? "E" : "D") : "DE") : "D";
  const min = instr === "teclado" ? (maos === "D" ? 48 : 36) : instr === "violao" && cat === "tercas" ? 43 : I.min, teto = instr === "teclado" ? 96 : max;
  let base = null, tons = [pc];
  if (tipo === "ciclo") tons = [...Array(12).keys()].map(i => mod(pc + (menor ? -1 : 1) * i * 5, 12));
  const n0 = () => parcial ?? len * oit;
  const linhaDe = tonica => {
    for (;;) {
      graus = seg(desenho(tipo === "ciclo" ? (kk ? "harm" : "sd") : tipo, n0(), len, kk));
      const todos = graus.flat().map(g => grau(0, ivs, g)), lo = Math.min(...todos), hi = Math.max(...todos);
      const dupla = maos === "DE" ? 12 : 0;
      const b = encaixar(tonica, lo - dupla, hi, min, teto, instr === "violao" ? (kk && !parcial ? 47 : 45) : instr === "acordeon" ? 60 : maos === "E" ? 48 : 60);
      if (b !== null) return { b, alturas: graus.map(p => p.map(g => grau(b, ivs, g))), graus };
      if (oit > 1) oit--; else return { b: encaixar(tonica, 0, 12, min, 127, 60), alturas: graus.map(p => p.map(g => grau(tonica + 60, ivs, g))), graus };
    }
  };
  const compasso = 4, notas = [], cifras = [];
  let t0 = 0;
  tons.forEach(tn => {
    const l = linhaDe(tn); base = l.b;
    const { n, fim } = noTempo(l.alturas.map((a, i) => ({ a, g: l.graus[i] })), rit, compasso, t0);
    const total = n0(), dedos = cat === "escalas" && tipo !== "g3" && tipo !== "g4";
    for (const x of n) for (const [i, h] of x.v.a.entries()) for (const mao of maos) {
      const g = x.v.g[i]; let dedo;
      if (instr === "teclado" && !kk) dedo = parcial ? (mao === "D" ? g + 1 : 5 - g) : dedos ? dedoDaEscala(esc, tn, mao, g, total) : undefined;
      if (instr === "acordeon" && !kk) dedo = parcial ? g + 1 : dedos ? dedoDaEscala(esc, tn, "D", g, total) : undefined;
      if (instr !== "violao" && cat === "tercas" && parcial) dedo = mao === "D" ? g + 1 : 5 - g;
      notas.push({ t: x.t, d: x.d * 0.96, n: h - (mao === "E" && maos === "DE" ? 12 : 0), mao, dedo, firme: !!parcial && !!dedo });
    }
    const terca = iv.includes(4) && !(iv.includes(3) && esc !== "cromatica") ? "" : iv.includes(3) ? "m" : "", temQuinta = iv.includes(7);
    cifras.push({ t: t0, d: fim - t0, cifra: { tonica: tn, tipo: terca, baixo: tn }, soBaixo: !temQuinta });
    t0 = fim;
  });
  if (instr === "acordeon" && nivel > 0) notas.push(...baixaria(cifras.flatMap(c => dividir(c, compasso)), compasso, nivel - 1, op));
  const ritmo = NOME_RIT[rit] && !/^g3|^hg3/.test(des) ? `, ${NOME_RIT[rit]}` : "";
  const des2 = cromo ? "crom" : tipo, nomeTom = `${nomeTonica(ton)} ${nomeEsc}`;
  const oitavas = parcial ? "" : oit > 1 ? `, ${oit} oitavas` : "";
  const titulo = tipo === "ciclo" ? `${cat === "escalas" ? `Escalas ${menor ? "menores harmônicas" : "maiores"}` : (kk === 2 ? "Fundamental e terça juntas" : "Sextas simultâneas")} nos 12 tons`
    : cat === "escalas" ? (parcial ? `Cinco notas de ${nomeTonica(ton)} ${menor ? "menor" : "maior"}` : `${nomeTom}${tipo === "sd" ? "" : ", " + NOME_DESENHO[tipo]}`)
    : cromo && cat === "tercas" ? `Fundamental e terça ${cromo === 3 ? "menor" : "maior"}, de meio em meio tom`
    : cromo ? `${CATEGORIAS[cat]} ${cromo === 3 || cromo === 8 ? "menores" : "maiores"} cromáticas` : `${nomeTom}, ${(cat === "tercas" ? NOME_TERCA : NOME_DESENHO)[des2]}${parcial ? " (cinco notas)" : ""}`;
  return { titulo: titulo + ritmo + (tipo === "ciclo" ? "" : oitavas) + (nivel === 0 && maos === "E" ? ", mão esquerda" : ""), tom: { tonica: pc, menor: !!menor, esc, ...(tipo === "ciclo" || modoNoNome(nomeEsc, menor) ? {} : { centro: true }) }, notas, bpm: +bpm, num: 4, fim: t0, dica: DICA[cat][op.n % 3] };
}

/** Divide um acorde longo em compassos, para o acompanhamento recomeçar a cada um. */
const dividir = (c, comp) => { const r = []; for (let t = c.t; t < c.t + c.d - 1e-6; t += comp) r.push({ ...c, t, d: Math.min(comp, c.t + c.d - t) }); return r; };

/** Monta um exercício de Hanon para teclado ou acordeon. */
function montarHanon(linha, instr, nivel, op) {
  const [num, ton, cel, rit, bpm, modo] = linha.split(" "), i = +num - 1, [sobe, desce] = HANON_GRAUS[i], H = HANON[i], iv = ESCALAS.maior[1], pc = altura(ton);
  let c = +cel; const maos = instr === "teclado" ? (nivel === 0 ? "D" : "DE") : "D";
  const I = INSTRUMENTOS[instr], max = instr === "teclado" ? 96 : op.baixos === 120 ? 93 : 89, min = instr === "teclado" ? 36 : I.min;
  let g, b;
  for (; c > 2; c--) {
    g = []; for (let k = 0; k < c; k++) g.push(...sobe.map((o, j) => ({ g: k + o, ds: j, s: 1 })));
    const top = c - 1 + DESCE_DE(i) + (i === 4 || i === 12 ? 1 : 1);
    for (let k = 0; k < c; k++) g.push(...desce.map((o, j) => ({ g: top - k + o, ds: j, s: 0 })));
    const fim = 0; g.push({ g: fim });
    const v = g.map(x => grau(0, iv, x.g));
    b = encaixar(pc, Math.min(...v) - (maos === "DE" ? 12 : 0), Math.max(...v), min, max, 60); if (b !== null) break;
  }
  const { n, fim } = noTempo(g, rit, 4), dedos = (x, mao) => { const s = mao === "D" ? (x.s ? H[2] : H[3]) : x.s ? H[4] : H[5]; return x.ds === undefined ? undefined : s ? +s[x.ds] : undefined; };
  const notas = n.flatMap(x => [...maos].map(mao => ({ t: x.t, d: x.d * (modo === "staccato" ? 0.4 : 0.96), n: grau(b, iv, x.v.g) - (mao === "E" ? 12 : 0), mao, dedo: dedos(x.v, mao), firme: x.v.ds !== undefined })));
  if (instr === "acordeon" && nivel > 0) notas.push(...baixaria(dividir({ t: 0, d: fim, cifra: { tonica: pc, tipo: "", baixo: pc } }, 4), 4, nivel - 1, op));
  const NM = { pontuado: "ritmo pontuado", tercinas: "tercinas", galope: "galope", staccato: "staccato" };
  return { titulo: `Hanon nº ${num}${ton === "C" ? "" : ` em ${nomeTonica(ton)}`}${modo ? `, ${NM[modo]}` : ""}`, tom: { tonica: pc, menor: false }, notas, bpm: +bpm, num: 4, fim,
    dica: ["Levante cada dedo e solte com firmeza, sem mexer o braço.", "Todas as notas com o mesmo volume, até o 4º e o 5º dedo.", "Só acelere quando conseguir tocar sem tensão no pulso."][op.n % 3] };
}

/** Monta um exercício de articulação para violão, com corda, casa e dedo definidos. */
function montarArticulacaoViolao(linha, nivel, op) {
  const [tec, des, rit, bpm] = linha.split(" "), notas = [], seq = [], p = nivel === 0 ? 5 : 5;
  const por = (c, f, dedo, md, lig) => seq.push({ c, f, dedo, md, lig });
  const im = k => "im"[k % 2], volta = [5, 4, 3, 2, 1, 0, 1, 2, 3, 4, 5];
  if (tec === "soltas") for (const c of [0, 1, 2, 1, 0]) for (let k = 0; k < 8; k++) por(c, 0, 0, des[k % 2]);
  else if (tec === "cruza") for (let k = 0; k < 32; k++) por([0, 1, 2, 1][(k >> 1) % 4], 0, 0, des[k % 2]);
  else if (tec === "baixos") for (const c of [5, 4, 3, 4, 5]) for (let k = 0; k < 4; k++) por(c, 0, 0, "p");
  else if (tec === "par") for (const c of volta) for (let k = 0; k < 4; k++) por(c, p + +des[k % 2] - 1, +des[k % 2], im(k));
  else if (tec === "aranha") { let k = 0; for (const c of volta) for (const d of des) por(c, p + +d - 1, +d, im(k++)); }
  else if (tec === "liga" || tec === "desliga") for (const c of volta) for (let k = 0; k < 4; k++) por(c, p + +des[k % 2] - 1, +des[k % 2], k % 2 ? undefined : im(k / 2), k % 2 ? (tec === "liga" ? "lig" : "desl") : undefined);
  else if (tec === "cruzada") { let k = 0; for (let v = 0; v < 8; v++) { const b = [5, 4, 3, 2, 1, 2, 3, 4][v]; for (let j = 0; j < 4; j++) por(b - (j % 2), p + +des[j] - 1, +des[j], im(k++)); } }
  else if (tec === "salto") { let k = 0; for (const c of [5, 3, 4, 2, 3, 1, 2, 0, 2, 1, 3, 2, 4, 3, 5]) for (const d of des) por(c, p + +d - 1, +d, im(k++)); }
  else if (tec === "trinado") for (const c of [0, 1, 2, 3, 2, 1, 0]) for (let k = 0; k < 16; k++) por(c, p + +des[k % 2] - 1, +des[k % 2], k ? undefined : "i", k ? (k % 2 ? "lig" : "desl") : undefined);
  else if (tec === "sobe") { let k = 0; [5, 4, 3, 2, 1, 0].forEach((c, i) => { for (const d of des) por(c, 1 + i + +d - 1, +d, im(k++)); }); [0, 1, 2, 3, 4, 5].forEach((c, i) => { for (const d of des) por(c, 7 + i - 1 + +d, +d, im(k++)); }); }
  else if (tec === "ligado3") for (const c of volta) for (const inv of [0, 1]) [...(inv ? [...des].reverse() : des)].forEach((d, j) => por(c, +d ? p + +d - 1 : 0, +d, j ? undefined : im(inv), j ? (inv ? "desl" : "lig") : undefined));
  const { n, fim } = noTempo(seq, rit, 4);
  for (const x of n) notas.push({ t: x.t, d: x.d * 0.95, n: CORDAS[x.v.c] + x.v.f, mao: "D", c: x.v.c, f: x.v.f, dedo: x.v.dedo, md: x.v.md, vel: x.v.lig ? 62 : 84, lig: x.v.lig });
  const T = { soltas: `Cordas soltas, ${des.split("").join("-")}`, cruza: "Troca de cordas, i-m", baixos: "Polegar nos bordões", par: `Dedos ${des[0]} e ${des[1]}`, aranha: `Aranha ${des.split("").join("-")}`, liga: `Ligado ascendente ${des[0]}-${des[1]}`, desliga: `Ligado descendente ${des[0]}-${des[1]}`, cruzada: `Aranha cruzada ${des.split("").join("-")}`, salto: `Salto de cordas ${des.split("").join("-")}`, trinado: `Trinado ${des[0]}-${des[1]}`, sobe: `Aranha ${des.split("").join("-")} mudando de posição`, ligado3: `Ligados triplos ${des.split("").join("-")}` };
  const D = { soltas: "Alterne os dedos sem repetir e sem prender a corda vizinha.", cruza: "Mantenha a mão direita parada; só os dedos trocam de corda.", baixos: "Toque com o lado do polegar e deixe a corda soar.", par: "Um dedo por casa. Aperte perto do traste.", aranha: "Deixe os dedos perto das cordas e solte só quando a próxima nota soar.", liga: "Só a primeira nota é tocada; a segunda sai do martelo da mão esquerda.", desliga: "Puxe a corda levemente para baixo ao soltar o dedo.", cruzada: "Os dedos alternam entre duas cordas vizinhas.", salto: "Olhe para a corda de destino antes de saltar.", trinado: "Só a primeira nota é tocada; o resto é da mão esquerda.", sobe: "Suba uma casa a cada corda, sem parar.", ligado3: "Uma palhetada para três notas." };
  return { titulo: T[tec], tom: { tonica: mod(notas[0].n, 12), menor: false, centro: true, arm: 0 }, notas, bpm: +bpm, num: 4, fim, dica: D[tec], cromatico: true };
}

/** Sequência de graus de um arpejo sobre as notas de um acorde. */
function desenhoArpejo(tipo, len, oit) {
  const n = len * oit, s = [];
  if (tipo === "1353") return [0, 1, 2, 1, 0, 1, 2, 1];
  if (tipo === "alb") return [0, 2, 1, 2, 0, 2, 1, 2];
  if (tipo === "sd") { for (let i = 0; i <= n; i++) s.push(i); for (let i = n - 1; i >= 0; i--) s.push(i); return s; }
  if (tipo === "inv") { for (let i = 0; i < 4; i++) s.push(i, i + 1, i + 2); for (let i = 3; i >= 0; i--) s.push(i + 2, i + 1, i); s.push(0); return s; }
  if (tipo === "subir") { for (let i = 0; i < 8; i++) s.push(oit > 1 ? i % (len * 2) : [0, 1, 2, 3, 2, 1, 2, 3][i] % len); return s; }
  if (tipo === "zig") return [0, 1, 2, 3, 2, 3, 1, 2];
  if (tipo === "g4") { for (let i = 0; i <= n - 3; i++) s.push(i, i + 1, i + 2, i + 3); for (let i = n; i >= 3; i--) s.push(i, i - 1, i - 2, i - 3); s.push(0); return s; }
  throw new Error("Arpejo desconhecido: " + tipo);
}

const nomeCifra = c => { const m = /^([A-G][#b]?)(.*)$/.exec(c); return nomeTonica(m[1]) + " " + ACORDES[m[2]][1]; };
const sigla = c => c.replace("aum", "+").replace("7b9", "7(♭9)").replace("7M9", "7M(9)").replace("m7b5", "m7(♭5)").replace("dim7", "°7").replace(/^([A-G])b/, "$1♭").replace(/^([A-G])#/, "$1♯");

/** Monta um arpejo para teclado ou acordeon. */
/** Tom das sequências que não começam no acorde de repouso. */
const TOM_DA_SEQUENCIA = {
  "Bm7b5,E7,Am7,Am6": "Am", "Dm9,G7b9,C7M9,A7b9": "C", "Am7,D7,G7M,C7M": "G", "Dm7,G7,C7M,A7": "C", "Em7,A7,D7M,B7": "D", "Bdim7,Am,G7,C": "C",
  "Cdim7,Bdim7,Bbm,A7": "Dm", "F#m7b5,B7,Em7,A7": "Em", "Dm7b5,G7,Cm,Ab": "Cm", "E7,A7,D7,G7": "C",
};
/** Tom de uma sequência de acordes: o da tabela ou o do primeiro acorde. Diminutos, aumentados e suspensos não são maiores nem menores. */
function tomDosAcordes(cif) {
  const a = lerCifra(TOM_DA_SEQUENCIA[cif.join()] ?? cif[0]), iv = ACORDES[a.tipo][0]; return { tonica: a.tonica, menor: iv.includes(3), ...(iv.includes(7) && (iv.includes(3) || iv.includes(4)) ? {} : { centro: true }) };
}

function montarArpejo(linha, instr, nivel, op) {
  const [lista, des, rit, bpm] = linha.split(" "), cif = lista.split(","), [, tipo, o] = /^(1353|g4|[a-z]+?)(\d?)$/.exec(des);
  const maos = instr === "teclado" ? (nivel === 0 ? (op.n % 3 === 2 ? "E" : "D") : "DE") : "D", min = instr === "teclado" ? 36 : 53, max = instr === "teclado" ? 96 : op.baixos === 120 ? 93 : 89;
  let t0 = 0; const notas = [], cifras = []; let ant = 60;
  cif.forEach((c, ci) => {
    const a = lerCifra(c), iv = ACORDES[a.tipo][0].filter(i => i < 12 || cif.length === 1 || true), len = iv.length; let oit = +o || (tipo === "subir" ? 2 : 1), g, b, h;
    const alt = x => { const e = iv.map(i => i); return e[mod(x, len)] + (iv[len - 1] > 12 ? 24 : 12) * Math.floor(x / len); };
    for (;; oit--) { g = desenhoArpejo(tipo, len, Math.max(1, oit)); h = g.map(alt); b = encaixar(a.tonica, Math.min(...h) - (maos === "DE" ? 12 : 0), Math.max(...h), min, max, cif.length > 1 ? 60 : 60); if (b !== null || oit <= 1) break; }
    if (b === null) b = encaixar(a.tonica, 0, 0, min + 12, max, 60);
    const ultimo = ci === cif.length - 1, rep = cif.length > 1 || tipo === "1353" || tipo === "alb";
    let seqAlt = h.map((x, i) => ({ h: x, g: g[i] }));
    const passo = RIT[rit].reduce((x, y) => x + y) / RIT[rit].length, q480 = x => Math.round(x * 480) / 480;
    if (rep) { const base = seqAlt; seqAlt = []; const comp = cif.length > 6 ? 2 : 4, vezes = cif.length === 1 ? 16 : comp; for (let i = 0; i < Math.round(vezes / passo); i++) seqAlt.push(base[i % base.length]); if (ultimo) seqAlt.push({ h: 0, g: 0 }); }
    let n, fim;
    if (rep && !ultimo) { let t = t0; n = seqAlt.map((v, i) => { const d = RIT[rit][i % RIT[rit].length], x = { t: q480(t), d, v }; t += d; return x; }); fim = q480(t); } else ({ n, fim } = noTempo(seqAlt, rit, 4, t0));
    const tri = len === 3 && ![1, 3, 6, 8, 10].includes(a.tonica);
    for (const x of n) for (const mao of maos) {
      let dedo; const k = x.v.g, total = Math.max(...g);
      if (tri && (tipo === "sd" || tipo === "1353" || tipo === "alb")) dedo = mao === "D" ? (tipo === "sd" ? (k === total ? 5 : [1, 2, 3][k % 3]) : [1, 3, 5][k]) : tipo === "sd" ? (k === 0 ? 5 : [1, 4, 2][k % 3]) : [5, 3, 1][k];
      notas.push({ t: x.t, d: x.d * 0.96, n: b + x.v.h - (mao === "E" && maos === "DE" ? 12 : 0), mao, dedo, firme: !!dedo && tipo !== "sd" });
    }
    cifras.push({ t: t0, d: fim - t0, cifra: a }); t0 = fim;
  });
  if (instr === "acordeon" && nivel > 0) notas.push(...baixaria(cifras.flatMap(c => dividir(c, 4)), 4, nivel - 1, op));
  const forma = { 1353: "1-3-5-3", alb: "baixo de Alberti", sd: `${o === "2" ? "duas oitavas" : "uma oitava"}`, inv: "inversões", subir: "encadeados", zig: "ziguezague", g4: "grupos de quatro" }[tipo];
  const titulo = cif.length > 6 ? `${/m$/.test(cif[0]) ? "Menores" : "Maiores"} nos 12 tons, ${forma}` : cif.length > 1 ? `${cif.map(sigla).join(" ")}, ${forma}` : `${nomeCifra(cif[0])}, ${forma}`;
  return { titulo: titulo + (NOME_RIT[rit] && tipo !== "inv" ? `, ${NOME_RIT[rit]}` : "") + (nivel === 0 && maos === "E" ? ", mão esquerda" : ""), tom: tomDosAcordes(cif), notas, bpm: +bpm, num: 4, fim: t0, dica: DICA.arpejos[op.n % 3], cifras: cifras.map((c, i) => ({ t: c.t, nome: sigla(cif[i]) })) };
}

/** Posições de acorde do violão: casas da 6ª à 1ª corda (x não toca) e corda do baixo. */
export const POSICOES = {
  C: "x32010", D: "xx0232", E: "022100", F: "133211", G: "320003", A: "x02220", B: "x24442", Am: "x02210", Dm: "xx0231", Em: "022000", Bm: "x24432", Fm: "133111", Cm: "x35543", Gm: "355333", "F#m": "244222", "C#m": "x46654", Bbm: "x13321", Ebm: "xx1342",
  Bb: "x13331", Eb: "x68886", Ab: "466544", C7: "x32310", D7: "xx0212", E7: "020100", F7: "131211", G7: "320001", A7: "x02020", B7: "x21202", "C#7": "x46464", "F#7": "242322", "G#7": "464544",
  Am7: "x02010", Dm7: "xx0211", Em7: "020000", C7M: "x32000", D7M: "xx0222", F7M: "xx3210", G7M: "320002", Am6: "x02212", Bdim7: "x2313x", Cdim7: "x3424x", Bm7b5: "x2323x", "F#m7b5": "2x221x", Dm7b5: "x5656x", Am9: "x02413", Dm9: "x5355x", C7M9: "x3243x",
};

/** Monta um arpejo de mão direita para violão sobre posições de acorde. */
function montarArpejoViolao(linha, nivel, op) {
  const [lista, dedos, rit, bpm] = linha.split(" "), cif = lista.split(","), notas = [], cifras = [], passo = RIT[rit][0];
  const PM = { pimaimai: ["p", "i", "m", "a", "i", "m", "a", "i"] }[dedos] ?? dedos.split("");
  const porAc = cif.length === 1 ? 16 : cif.length === 2 ? 8 : 4; let t = 0;
  const forma = c => { const s = POSICOES[c]; if (!s) throw new Error("Sem posição para " + c); const v = [...s].map((x, i) => ({ c: 5 - i, f: x === "x" ? null : parseInt(x) })).filter(x => x.f !== null); const pres = v.filter(x => x.f), lo = Math.min(...pres.map(x => x.f)); let q = 0;
    const barra = pres.filter(x => x.f === lo).length > 1 && pres.length > 4 || /^(Bbm|Bb|Bm|Cm|C#m)$/.test(c);
    const ord = [...pres].sort((a, b) => a.f - b.f || b.c - a.c); for (const x of ord) x.dedo = barra && x.f === lo ? 1 : Math.min(4, Math.max(++q + (barra ? 1 : 0), barra ? 2 : 1));
    if (!barra && lo >= 1 && ord.length < 4 && ord[0].f > 1 && ord.every(x => x.f === lo)) ord.forEach((x, i) => (x.dedo = i + 1));
    return v; };
  cif.forEach((c, ci) => {
    const v = forma(c), agudas = v.filter(x => x.c <= 2 || (v.length <= 4 && x.c <= 3)).sort((a, b) => b.c - a.c), baixos = v.filter(x => !agudas.includes(x)).concat(v[0]).filter((x, i, l) => l.indexOf(x) === i);
    const tres = agudas.slice(-3), corda = { i: tres[0], m: tres[1], a: tres[2] ?? tres[1] };
    const vezes = Math.round(porAc / (passo * PM.length)), fimAc = t + porAc;
    cifras.push({ t, nome: sigla(c) });
    for (let r = 0, x = t; x < fimAc - 1e-6; r++) for (let k = 0; k < PM.length && x < fimAc - 1e-6; k++, x += passo) {
      const s = PM[k] === "p" ? baixos[r % 2 && baixos.length > 1 && nivel > 0 ? 1 : 0] : corda[PM[k]];
      notas.push({ t: x, d: Math.min(fimAc - x, PM[k] === "p" ? passo * PM.length : Math.max(passo * 2, 0.5)) * 0.97, n: CORDAS[s.c] + s.f, mao: PM[k] === "p" ? "E" : "D", c: s.c, f: s.f, dedo: s.f ? s.dedo : 0, md: PM[k] });
    }
    t = fimAc;
    if (ci === cif.length - 1) { const u = forma(cif[0]); if (cif.length > 1) cifras.push({ t, nome: sigla(cif[0]) }); u.forEach(s => notas.push({ t, d: 3.8, n: CORDAS[s.c] + s.f, mao: s === u[0] ? "E" : "D", c: s.c, f: s.f, dedo: s.f ? s.dedo : 0 })); t += 4; }
  });
  return { titulo: `${cif.map(sigla).join(" ")}, dedilhado ${dedos.split("").join("-")}`, tom: tomDosAcordes(cif), notas, bpm: +bpm, num: 4, fim: t, cifras, dica: ["Monte o acorde inteiro antes de começar e segure até trocar.", "p é polegar, i indicador, m médio e a anular.", "Deixe todas as cordas soarem juntas."][op.n % 3] };
}

/** Lista os títulos de uma categoria e nível, sem montar as notas de todos. */
export function listarExercicios(instr, cat, nivel) { return Array.from({ length: 15 }, (_, n) => ({ id: `${instr}.${cat}.${nivel}.${n}`, n, ...resumo(montarExercicio(instr, cat, nivel, n)) })); }
const resumo = p => ({ titulo: p.titulo, tom: p.tom, bpm: p.bpm, dica: p.dica });

const guardados = new Map();
/** Monta um exercício completo: título, tom, andamento e notas com mão, dedo, corda ou botão. */
export function montarExercicio(instr, cat, nivel, n, baixos = 80) {
  const chave = [instr, cat, nivel, n, baixos].join(); if (guardados.has(chave)) return guardados.get(chave);
  const op = { n, baixos }, v = instr === "violao";
  const p = cat === "articulacao" ? (v ? montarArticulacaoViolao(ART_V[nivel][n], nivel, op) : montarHanon(ART[nivel][n], instr, nivel, op))
    : cat === "arpejos" ? (v ? montarArpejoViolao(ARP_V[nivel][n], nivel, op) : montarArpejo(ARP[nivel][n], instr, nivel, op))
    : montarEscala(cat, { escalas: ESC, tercas: TER, sextas: SEX }[cat][nivel][n], instr, nivel, op);
  Object.assign(p, { id: `${instr}.${cat}.${nivel}.${n}`, instr, cat, nivel, n, den: 4, programa: INSTRUMENTOS[instr].programa, posicaoLivre: v && nivel === 0 && cat !== "articulacao" });
  guardados.set(chave, p); return p;
}
