import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { FRASES, TEMPO, ultimaNota } from "../src/vinheta.js";
const nome = n => ["Dó", "Dó#", "Ré", "Ré#", "Mi", "Fá", "Fá#", "Sol", "Sol#", "Lá", "Lá#", "Si"][n % 12];

test("As frases do fole têm as notas e os tempos pedidos", () => {
  assert.deepEqual(FRASES.abertura.notas.map(n => [nome(n.n), n.t]), [["Mi", 0.5], ["Mi", 0.5], ["Lá", 1]]);
  assert.deepEqual(FRASES.final.notas.map(n => [nome(n.n), n.t]), [["Si", 0.5], ["Si", 1], ["Mi", 1]]);
});
test("A abertura cresce e as gravações existem", () => {
  const v = FRASES.abertura.notas.map(n => n.v); assert.ok(v[0] < v[1] && v[1] < v[2] && FRASES.abertura.forca[0] < FRASES.abertura.forca[1]);
  for (const f of Object.keys(FRASES)) { const b = fs.readFileSync(new URL(`../src/dados/${f}.ogg`, import.meta.url)); assert.equal(b.toString("latin1", 0, 4), "OggS"); assert.ok(b.length < 40000); }
  assert.equal(Math.round(ultimaNota("abertura")), Math.round(TEMPO * 1000)); assert.equal(Math.round(ultimaNota("final")), Math.round(TEMPO * 1500));
});
