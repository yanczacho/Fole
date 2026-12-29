/**
 * Frases curtas de acordeon que acompanham o fole: Mi, Mi, Lá ao abrir e Si, Si, Mi ao terminar.
 */

/** Duração de um tempo, em segundos (126 bpm). */
export const TEMPO = 60 / 126;
/** n: nota MIDI; t: duração em tempos; v: força. forca: expressão do fole no começo e no fim da frase. */
export const FRASES = {
  abertura: { notas: [{ n: 64, t: 0.5, v: 84 }, { n: 64, t: 0.5, v: 96 }, { n: 69, t: 1, v: 114 }], forca: [88, 127] },
  final: { notas: [{ n: 71, t: 0.5, v: 100 }, { n: 71, t: 1, v: 104 }, { n: 64, t: 1, v: 114 }], forca: [116, 110] },
};
/** Momento, em milissegundos, em que começa a última nota de uma frase: é quando o fole muda de sentido ou se fecha. */
export const ultimaNota = nome => FRASES[nome].notas.slice(0, -1).reduce((a, n) => a + n.t, 0) * TEMPO * 1000;
