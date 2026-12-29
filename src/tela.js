/**
 * Desenho das notas caindo, do teclado e da linha do tempo.
 */
import { nomeDaNota } from "./musica.js";
import { TEMAS } from "./temas.js";

const PRETA = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
export const ehPreta = n => !!PRETA[((n % 12) + 12) % 12];
/** Cores do desenho, trocadas pelo tema. */
export const CORES = { ...TEMAS.garrafa.tela };
/** Aplica um tema à interface e às pistas. */
export function aplicarTema(id) {
  const t = TEMAS[id] ?? TEMAS.garrafa; Object.assign(CORES, t.tela);
  for (const k in t.ui) document.documentElement.style.setProperty(`--${k}`, t.ui[k]);
}
export const FONTE = '"Sofia Sans Semi Condensed", "Segoe UI", sans-serif';

export function ajustarTela(c) {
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

/** Fundo comum das pistas: linhas de compasso, números e o que está fora do trecho repetido. */
export function desenharTempo(g, w, base, e, numeros = true) {
  const pps = e.espaco, y = seg => base - (seg - e.pos) * pps, topo = e.pos + base / pps;
  g.font = `500 13px ${FONTE}`; g.textBaseline = "bottom"; g.textAlign = "left";
  for (let i = 0; i < e.compassos.length; i++) {
    const c = e.compassos[i]; if (c.seg > topo) break; if (y(c.seg) > base + 2) continue;
    g.fillStyle = CORES.compasso; g.fillRect(0, Math.round(y(c.seg)), w, 1);
    if (numeros) { g.fillStyle = CORES.texto; g.fillText(i + 1, 6, y(c.seg) - 3); }
  }
  if (e.laco) {
    g.fillStyle = CORES.sombra; const ya = y(e.laco.a), yb = y(e.laco.b);
    if (yb > 0) g.fillRect(0, 0, w, yb);
    if (ya < base) g.fillRect(0, ya, w, base - ya);
  }
}

/** Notas visíveis no momento, das de fundo para as da mão direita. */
export function notasVisiveis(e, base, filtro = () => true) {
  const vis = [], topo = e.pos + base / e.espaco, ordem = { F: 0, E: 1, D: 2 };
  for (let i = e.indice(e.pos - e.maiorNota); i < e.notas.length; i++) { const n = e.notas[i]; if (n.ini > topo) break; if (n.fim >= e.pos - 0.02 && n.papel && filtro(n)) vis.push(n); }
  return vis.sort((a, b) => ordem[a.papel] - ordem[b.papel] || ehPreta(a.nota) - ehPreta(b.nota));
}

/** Desenha um bloco de nota com o texto na base. */
export function desenharBloco(g, x, lw, y1, alt, base, n, cor, texto, tocando) {
  const y0 = y1 - alt; g.globalAlpha = n.fantasma ? 0.5 : 1; g.fillStyle = cor;
  g.beginPath(); g.roundRect(x, y0, lw, alt, Math.min(4, lw / 3)); g.fill();
  if (tocando && n.papel !== "F") { g.fillStyle = "rgba(255,255,255,.35)"; g.fill(); }
  if (texto && n.papel !== "F" && Math.min(y1, base) - y0 > 16 && lw > 12) {
    const tam = Math.min(15, lw * (texto.length > 3 ? 0.5 : 0.62));
    if (tam >= 8) { g.fillStyle = CORES.tinta; g.textAlign = "center"; g.textBaseline = "bottom"; g.font = `700 ${tam}px ${FONTE}`; g.fillText(texto, x + lw / 2, Math.min(y1, base) - 3); }
  }
  g.globalAlpha = 1;
}

/** Pista do teclado: raias, compassos, notas e teclas. e.primeira e e.teclas dizem o tamanho do teclado. */
export function desenharTeclas(g, w, h, e, filtro) {
  const geo = geometria(w, e.primeira, e.teclas), altTeclado = Math.max(56, Math.min(h * 0.28, geo.lb * 5.2)), base = h - altTeclado;
  const pps = e.espaco, y = seg => base - (seg - e.pos) * pps;
  g.fillStyle = CORES.palco; g.fillRect(0, 0, w, h);
  for (let n = geo.primeira; n <= geo.ultima; n++) {
    const k = geo.t[n];
    if (k.preta) { g.fillStyle = CORES.raiaPreta; g.fillRect(k.x, 0, k.w, base); }
    else if (n % 12 === 0 || n % 12 === 5) { g.fillStyle = n % 12 === 0 ? CORES.linhaDo : CORES.linha; g.fillRect(k.x, 0, 1, base); }
  }
  desenharTempo(g, w, base, e);
  const tocando = new Map(), vis = notasVisiveis(e, base, filtro);
  for (const n of vis) if (n.ini <= e.pos && n.fim > e.pos) { const a = tocando.get(n.nota); if (!a || a.p === "F") tocando.set(n.nota, { p: n.papel, dedo: n.dedo }); }
  g.save(); g.beginPath(); g.rect(0, 0, w, base); g.clip();
  for (const n of vis) {
    const k = geo.t[n.nota], y1 = y(n.ini), alt = Math.max(5, (n.fim - n.ini) * pps - 2);
    if (!k) { if (n.papel !== "F") { g.fillStyle = CORES.alerta; g.fillRect(n.nota < geo.primeira ? 0 : w - 7, y1 - alt, 7, alt); } continue; }
    const x = k.x + (k.preta ? 0 : k.w * 0.09), lw = k.preta ? k.w : k.w * 0.82, toca = n.ini <= e.pos;
    const txt = e.nomes !== "nao" ? nomeDaNota(n.nota, e.tom, e.nomes) : e.dedos && n.dedo ? String(n.dedo) : "";
    desenharBloco(g, x, lw, y1, alt, base, n, n.papel === "F" ? CORES.F : CORES[n.papel + (k.preta ? "preta" : "")], txt, toca);
    if (e.dedos && n.dedo && e.nomes !== "nao" && alt > 34 && lw > 11 && y1 < base + alt - 34) { g.fillStyle = CORES.tinta; g.globalAlpha = n.fantasma ? 0.5 : 0.8; g.textAlign = "center"; g.textBaseline = "top"; g.font = `600 ${Math.min(13, lw * 0.7)}px ${FONTE}`; g.fillText(n.dedo, x + lw / 2, Math.max(0, y1 - alt) + 3); g.globalAlpha = 1; }
  }
  g.restore();
  desenharTeclado(g, geo, base, altTeclado, w, new Map([...tocando].map(([n, x]) => [n, x.p])), e);
  if (e.dedos) for (const [n, x] of tocando) if (x.dedo && x.p !== "F" && geo.t[n]) { const k = geo.t[n], r = Math.min(11, k.w * 0.42), cx = k.x + k.w / 2, cy = base + (k.preta ? altTeclado * 0.42 : Math.min(altTeclado * 0.6, altTeclado - 25 - r)); g.fillStyle = CORES.tinta; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.fillStyle = CORES[x.p]; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${r * 1.4}px ${FONTE}`; g.fillText(x.dedo, cx, cy + 1); }
}

function desenharTeclado(g, geo, y, h, w, tocando, e) {
  g.fillStyle = CORES.moldura; g.fillRect(0, y, w, h);
  const cor = (n, normal) => { const p = tocando.get(n); return p && p !== "F" ? CORES[p] : normal; };
  for (const [n, p] of tocando) if (p === "F") tocando.delete(n); // o fundo não acende teclas
  for (let n = geo.primeira; n <= geo.ultima; n++) {
    const k = geo.t[n]; if (k.preta) continue;
    g.fillStyle = cor(n, CORES.branca); g.beginPath(); g.roundRect(k.x + 0.75, y + 3, k.w - 1.5, h - 5, [0, 0, 4, 4]); g.fill();
    const rotulo = e.nomes !== "nao" && (tocando.has(n) && tocando.get(n) !== "F" || n % 12 === 0 || geo.lb > 30);
    if (rotulo) {
      g.fillStyle = n % 12 === 0 || tocando.has(n) ? (tocando.has(n) ? CORES.tinta : "#10231f") : CORES.rotulo; g.textAlign = "center"; g.textBaseline = "bottom";
      g.font = `${n % 12 === 0 ? 700 : 500} ${Math.min(14, geo.lb * 0.5)}px ${FONTE}`;
      g.fillText(nomeDaNota(n, tocando.has(n) && tocando.get(n) !== "F" ? e.tom : { tonica: 0, menor: false }, e.nomes), k.x + k.w / 2, y + h - 7);
    }
  }
  for (let n = geo.primeira; n <= geo.ultima; n++) {
    const k = geo.t[n]; if (!k.preta) continue;
    const p = tocando.get(n);
    g.fillStyle = CORES.moldura; g.beginPath(); g.roundRect(k.x - 1, y, k.w + 2, h * 0.62 + 1, [0, 0, 4, 4]); g.fill();
    g.fillStyle = p && p !== "F" ? CORES[p + "preta"] : CORES.preta; g.beginPath(); g.roundRect(k.x + 0.5, y + 3, k.w - 1, h * 0.62 - 4, [0, 0, 3, 3]); g.fill();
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
  g.fillStyle = CORES.cursor; g.fillRect(Math.max(0, Math.min(w - 2, x(e.pos) - 1)), 0, 2, h);
}

function miniatura(g, w, h, x, e) {
  g.clearRect(0, 0, w, h); g.fillStyle = CORES.mini; g.beginPath(); g.roundRect(0, 0, w, h, 6); g.fill();
  if (e.laco) { g.fillStyle = CORES.trecho; g.fillRect(x(e.laco.a), 0, x(e.laco.b) - x(e.laco.a), h); }
  let min = 127, max = 0;
  for (const n of e.notas) if (n.papel && n.papel !== "F") { if (n.nota < min) min = n.nota; if (n.nota > max) max = n.nota; }
  const alt = h - 12, esc = alt / Math.max(12, max - min + 1);
  for (const p of ["E", "D"]) {
    g.fillStyle = CORES[p];
    for (const n of e.notas) if (n.papel === p) g.fillRect(x(n.ini), h - 6 - (n.nota - min + 1) * esc, Math.max(1.2, x(n.fim) - x(n.ini)), Math.max(1.5, esc));
  }
  if (e.laco) { g.fillStyle = CORES.cursor; g.fillRect(x(e.laco.a) - 1, 0, 3, h); g.fillRect(x(e.laco.b) - 2, 0, 3, h); }
}
