// Converte o GeneralUser GS (SF2) em SF3: amostras longas em Vorbis de alta qualidade, curtas intactas.
// Uso: node tools/comprimir-sons.mjs entrada.sf2 saida.sf3 [qualidade 0-10]
import { SoundBankLoader } from "spessasynth_core";
import { spawn } from "node:child_process";
import fs from "node:fs";
const [, , inp, out, q = "7"] = process.argv;
const b = fs.readFileSync(inp);
const bank = SoundBankLoader.fromArrayBuffer(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const enc = (pcm, rate) => new Promise((ok, no) => {
  const p = spawn("ffmpeg", ["-v", "error", "-f", "f32le", "-ar", rate, "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", q, "-map_metadata", "-1", "-f", "ogg", "-"]);
  const o = []; p.stdout.on("data", d => o.push(d)); p.stderr.on("data", d => process.stderr.write(d));
  p.on("close", c => c ? no(new Error("ffmpeg " + c)) : ok(new Uint8Array(Buffer.concat(o))));
  p.stdin.end(Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength));
});
const jobs = [...bank.samples]; let kept = 0, comp = 0;
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let s; (s = jobs.pop());) {
    const pcm = s.getAudioData();
    if (pcm.length < 6000) { kept++; continue; }       // ciclos curtos: compressão estraga o loop
    const len = pcm.length, ogg = await enc(pcm, s.sampleRate);
    s.setRawData(ogg, len); comp++;
  }
}));
fs.writeFileSync(out, Buffer.from(await bank.writeSF3()));
console.log({ comp, kept, MB: (fs.statSync(out).size / 1e6).toFixed(1) });
