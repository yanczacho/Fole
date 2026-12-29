// Grava as duas frases do fole com o acordeon do banco de sons, em src/dados/abertura.ogg e src/dados/final.ogg.
// Uso: node tools/gerar-vinhetas.mjs (precisa do ffmpeg). Só é necessário ao mudar as frases.
import { SpessaSynthProcessor, SoundBankLoader, BasicSoundBank } from "spessasynth_core";
import fs from "node:fs"; import { execFileSync } from "node:child_process";
import { FRASES, TEMPO } from "../src/vinheta.js";

const TAXA = 48000, BLOCO = 128, ACORDEON = 21;
await BasicSoundBank.ready;
const banco = fs.readFileSync("vendor/GeneralUser-GS.sf3");

for (const [nome, { notas }] of Object.entries(FRASES)) {
  const s = new SpessaSynthProcessor(TAXA); s.soundBankManager.addSoundBank(SoundBankLoader.fromArrayBuffer(banco.buffer.slice(banco.byteOffset, banco.byteOffset + banco.byteLength)), "b"); await s.processorInitialized;
  s.programChange(0, ACORDEON); s.controllerChange(0, 91, 34); s.controllerChange(0, 7, 110);
  // Cada nota soa com a oitava de cima, como num registro de acordeon. A força do fole cresce dentro da frase.
  const ev = []; let t = 0, fim = 0; const total = notas.reduce((a, n) => a + n.t, 0) * TEMPO;
  notas.forEach((n, i) => { const ult = i === notas.length - 1, dur = n.t * TEMPO * (ult ? 1 : n.t < 0.75 ? 0.74 : 0.86); for (const [h, v] of [[n.n, n.v], [n.n + 12, n.v * 0.66]]) { ev.push([t, () => s.noteOn(0, h, Math.round(v))], [t + dur, () => s.noteOff(0, h)]); } t += n.t * TEMPO; });
  const forca = FRASES[nome].forca, nx = Math.ceil(((total + 0.45) * TAXA) / BLOCO), L = new Float32Array(nx * BLOCO), R = new Float32Array(nx * BLOCO); ev.sort((a, b) => a[0] - b[0]); let k = 0;
  for (let i = 0; i < nx; i++) {
    const seg = (i * BLOCO) / TAXA; while (k < ev.length && ev[k][0] <= seg + 1e-9) ev[k++][1]();
    const u = Math.min(1, seg / total); s.controllerChange(0, 11, Math.round(forca[0] + (forca[1] - forca[0]) * u)); s.process(L, R, i * BLOCO, BLOCO);
  }
  let pico = 0; for (let i = 0; i < L.length; i++) pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i])); const g = 0.7 / pico, b = Buffer.alloc(L.length * 8);
  for (let i = 0; i < L.length; i++) { const f = Math.min(1, (L.length - i) / (0.12 * TAXA)); b.writeFloatLE(L[i] * g * f, i * 8); b.writeFloatLE(R[i] * g * f, i * 8 + 4); }
  fs.writeFileSync(`/tmp/${nome}.f32`, b);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", TAXA, "-ac", 2, "-i", `/tmp/${nome}.f32`, "-c:a", "libopus", "-b:a", "80k", "-map_metadata", "-1", `src/dados/${nome}.ogg`]);
  console.log(nome, (fs.statSync(`src/dados/${nome}.ogg`).size / 1000).toFixed(1) + " kB", (L.length / TAXA).toFixed(2) + " s");
}
process.exit(0);
