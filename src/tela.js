/**
 * Desenho das notas caindo, do teclado e da linha do tempo.
 */
import { nomeDaNota } from "./musica.js";

const PRETA = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
export const ehPreta = n => !!PRETA[((n % 12) + 12) % 12];
export const CORES = {
  palco: "#123a35", raiaPreta: "#0f312d", linha: "#1f4d47", linhaDo: "#2f645c", compasso: "#4c8378", texto: "#b9d3cb",
  D: "#f5bd45", Dpreta: "#d6962a", E: "#86cdf0", Epreta: "#559fc9", F: "rgba(214,232,225,.17)", tinta: "#10231f", alerta: "#ff6b4a",
};
const FONTE = '"Sofia Sans Semi Condensed", "Segoe UI", sans-serif';

function ajustarTela(c) {
  const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1, w = Math.round(r.width * d), h = Math.round(r.height * d);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0);
  return { g, w: r.width, h: r.height };
}

/** Calcula a posição e a largura de cada tecla para o teclado escolhido. */
export function geometria(largura, primeira, teclas) {
  const t = [], ultima = primeira + teclas - 1;
  let brancas = 0;
  for (let n = primeira; n <= ultima; n++) if (!ehPreta(n)) brancas++;
  const lb = largura / brancas, lp = lb * 0.6;
  for (let n = primeira, i = 0; n <= ultima; n++) {
    if (ehPreta(n)) { const desvio = { 1: -0.1, 3: 0.1, 6: -0.14, 8: 0, 10: 0.14 }[n % 12] * lb; t[n] = { x: i * lb - lp / 2 + desvio, w: lp, preta: true }; }
    else t[n] = { x: i++ * lb, w: lb, preta: false };
  }
  return { t, lb, primeira, ultima };
}

/** Desenha um quadro completo: raias, compassos, notas e teclado. */
export function desenharPalco(canvas, e) {
  const { g, w, h } = ajustarTela(canvas);
  const geo = geometria(w, e.primeira, e.teclas), altTeclado = Math.max(64, Math.min(h * 0.28, geo.lb * 5.2)), base = h - altTeclado;
  const pps = e.espaco, y = seg => base - (seg - e.pos) * pps, topo = e.pos + base / pps;
  g.fillStyle = CORES.palco; g.fillRect(0, 0, w, h);
  for (let n = geo.primeira; n <= geo.ultima; n++) {
    const k = geo.t[n];
    if (k.preta) { g.fillStyle = CORES.raiaPreta; g.fillRect(k.x, 0, k.w, base); }
    else if (n % 12 === 0 || n % 12 === 5) { g.fillStyle = n % 12 === 0 ? CORES.linhaDo : CORES.linha; g.fillRect(k.x, 0, 1, base); }
  }
  g.font = `500 13px ${FONTE}`; g.textBaseline = "bottom"; g.textAlign = "left";
  for (let i = 0; i < e.compassos.length; i++) {
    const c = e.compassos[i]; if (c.seg > topo) break; if (y(c.seg) > base + 2) continue;
    g.fillStyle = CORES.compasso; g.fillRect(0, Math.round(y(c.seg)), w, 1);
    g.fillStyle = CORES.texto; g.fillText(i + 1, 6, y(c.seg) - 3);
  }
  if (e.laco) {
    g.fillStyle = "rgba(6,22,19,.5)";
    const ya = y(e.laco.a), yb = y(e.laco.b);
    if (yb > 0) g.fillRect(0, 0, w, yb);
    if (ya < base) g.fillRect(0, ya, w, base - ya);
  }

  const tocando = new Map(), vis = [];
  for (let i = e.indice(e.pos - e.maiorNota); i < e.notas.length; i++) {
    const n = e.notas[i]; if (n.ini > topo) break; if (n.fim < e.pos - 0.02 || n.som === undefined) continue;
    const papel = n.papel; if (!papel) continue;
    vis.push(n);
    if (n.ini <= e.pos && n.fim > e.pos) { const a = tocando.get(n.nota); if (!a || a === "F") tocando.set(n.nota, papel); }
  }
  const ordem = { F: 0, E: 1, D: 2 };
  vis.sort((a, b) => ordem[a.papel] - ordem[b.papel] || ehPreta(a.nota) - ehPreta(b.nota));
  g.save(); g.beginPath(); g.rect(0, 0, w, base); g.clip();
  g.textAlign = "center";
  for (const n of vis) {
    const k = geo.t[n.nota], y1 = y(n.ini), alt = Math.max(5, (n.fim - n.ini) * pps - 2), y0 = y1 - alt;
    if (!k) { if (n.papel !== "F") { g.fillStyle = CORES.alerta; const esq = n.nota < geo.primeira; g.fillRect(esq ? 0 : w - 7, y0, 7, alt); } continue; }
    const x = k.x + (k.preta ? 0 : k.w * 0.09), lw = k.preta ? k.w : k.w * 0.82;
    g.globalAlpha = n.fantasma ? 0.5 : 1;
    g.fillStyle = n.papel === "F" ? CORES.F : CORES[n.papel + (k.preta ? "preta" : "")];
    g.beginPath(); g.roundRect(x, y0, lw, alt, Math.min(4, lw / 3)); g.fill();
    if (n.ini <= e.pos && n.papel !== "F") { g.fillStyle = "rgba(255,255,255,.35)"; g.fill(); }
    if (e.nomes !== "nao" && n.papel !== "F" && Math.min(y1, base) - y0 > 16 && lw > 12) {
      const nome = nomeDaNota(n.nota, e.tom, e.nomes), tam = Math.min(15, lw * (nome.length > 3 ? 0.5 : 0.62));
      if (tam >= 8) { g.fillStyle = CORES.tinta; g.font = `700 ${tam}px ${FONTE}`; g.fillText(nome, x + lw / 2, Math.min(y1, base) - 3); }
    }
  }
  g.globalAlpha = 1; g.restore();
  desenharTeclado(g, geo, base, altTeclado, w, tocando, e);
}

function desenharTeclado(g, geo, y, h, w, tocando, e) {
  g.fillStyle = "#0a1f1c"; g.fillRect(0, y, w, h);
  const cor = (n, normal) => { const p = tocando.get(n); return p && p !== "F" ? CORES[p] : normal; };
  for (const [n, p] of tocando) if (p === "F") tocando.delete(n); // o fundo não acende teclas
  for (let n = geo.primeira; n <= geo.ultima; n++) {
    const k = geo.t[n]; if (k.preta) continue;
    g.fillStyle = cor(n, "#f3f6f3"); g.beginPath(); g.roundRect(k.x + 0.75, y + 3, k.w - 1.5, h - 5, [0, 0, 4, 4]); g.fill();
    const rotulo = e.nomes !== "nao" && (tocando.has(n) && tocando.get(n) !== "F" || n % 12 === 0 || geo.lb > 30);
    if (rotulo) {
      g.fillStyle = n % 12 === 0 || tocando.has(n) ? CORES.tinta : "#5c7069"; g.textAlign = "center"; g.textBaseline = "bottom";
      g.font = `${n % 12 === 0 ? 700 : 500} ${Math.min(14, geo.lb * 0.5)}px ${FONTE}`;
      g.fillText(nomeDaNota(n, tocando.has(n) && tocando.get(n) !== "F" ? e.tom : { tonica: 0, menor: false }, e.nomes), k.x + k.w / 2, y + h - 7);
    }
  }
  for (let n = geo.primeira; n <= geo.ultima; n++) {
    const k = geo.t[n]; if (!k.preta) continue;
    const p = tocando.get(n);
    g.fillStyle = "#0a1f1c"; g.beginPath(); g.roundRect(k.x - 1, y, k.w + 2, h * 0.62 + 1, [0, 0, 4, 4]); g.fill();
    g.fillStyle = p && p !== "F" ? CORES[p + "preta"] : "#1c2b28"; g.beginPath(); g.roundRect(k.x + 0.5, y + 3, k.w - 1, h * 0.62 - 4, [0, 0, 3, 3]); g.fill();
  }
  g.fillStyle = CORES.compasso; g.fillRect(0, y, w, 2);
}

const fundoLinha = document.createElement("canvas");
/** Desenha a música inteira em miniatura, com o trecho repetido e o ponto atual. O fundo só é refeito quando muda. */
export function desenharLinha(canvas, e, refazer) {
  const { g, w, h } = ajustarTela(canvas), x = s => (s / e.duracao) * w;
  if (refazer || fundoLinha.width !== canvas.width || fundoLinha.height !== canvas.height) {
    fundoLinha.width = canvas.width; fundoLinha.height = canvas.height;
    const f = fundoLinha.getContext("2d"); f.scale(canvas.width / w, canvas.height / h); miniatura(f, w, h, x, e);
  }
  g.clearRect(0, 0, w, h); g.drawImage(fundoLinha, 0, 0, w, h);
  g.fillStyle = "#fff"; g.fillRect(Math.max(0, Math.min(w - 2, x(e.pos) - 1)), 0, 2, h);
}

function miniatura(g, w, h, x, e) {
  g.clearRect(0, 0, w, h); g.fillStyle = "#1b4a44"; g.beginPath(); g.roundRect(0, 0, w, h, 6); g.fill();
  if (e.laco) { g.fillStyle = "#2f6f65"; g.fillRect(x(e.laco.a), 0, x(e.laco.b) - x(e.laco.a), h); }
  let min = 127, max = 0;
  for (const n of e.notas) if (n.papel && n.papel !== "F") { if (n.nota < min) min = n.nota; if (n.nota > max) max = n.nota; }
  const alt = h - 12, esc = alt / Math.max(12, max - min + 1);
  for (const p of ["E", "D"]) {
    g.fillStyle = CORES[p];
    for (const n of e.notas) if (n.papel === p) g.fillRect(x(n.ini), h - 6 - (n.nota - min + 1) * esc, Math.max(1.2, x(n.fim) - x(n.ini)), Math.max(1.5, esc));
  }
  if (e.laco) { g.fillStyle = "#d9efe8"; g.fillRect(x(e.laco.a) - 1, 0, 3, h); g.fillRect(x(e.laco.b) - 2, 0, 3, h); }
}
