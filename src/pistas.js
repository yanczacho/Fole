/**
 * Pistas de cada instrumento: teclado, violão (cordas e casas) e acordeon (teclas e botões da baixaria).
 */
import { ajustarTela, desenharTeclas, desenharTempo, desenharBloco, desenharDedo, notasVisiveis, CORES, FONTE } from "./tela.js";
import { nomeDaNota } from "./musica.js";
import { BAIXARIAS, FILEIRAS, nomeDoBotao, CASAS } from "./mecanica.js";

/** Desenha um quadro da pista do instrumento escolhido. */
export function desenharPista(canvas, e) {
  const { g, w, h } = ajustarTela(canvas); if (w < 2 || h < 2) return;
  if (e.instr === "violao") return violao(g, w, h, e);
  if (e.instr === "acordeon") return acordeon(g, w, h, e);
  desenharTeclas(g, w, h, e);
}

/**
 * Violão na horizontal, na mesma ordem da tablatura: Mi agudo em cima, casas da esquerda para a direita.
 * Em cima, as notas vêm da direita e tocam na linha da esquerda; embaixo, o braço acende a casa certa.
 */
function violao(g, w, h, e) {
  const est = e.nomes === "c" ? "c" : "do", NOMES = [64, 59, 55, 50, 45, 40].map(n => nomeDaNota(n, { tonica: 0 }, est)), margem = 54;
  const casas = Math.min(CASAS, Math.max(w < 640 ? 7 : 12, e.maiorCasa + 1)), baixa = h < 230, altB = baixa ? h : Math.round(Math.min(h * 0.56, 250)), base = h - altB; // tela baixa: só o braço, que fica legível
  g.fillStyle = CORES.palco; g.fillRect(0, 0, w, h);

  // Notas em movimento: mesma leitura da tablatura.
  const vis0 = e.notas, xh = margem + 26, pps = e.espaco, X = s => xh + (s - e.pos) * pps, fim = e.pos + (w - xh) / pps, topoL = 20, passoL = (base - topoL - 10) / 6, cy = c => topoL + passoL * (c + 0.5), alt = Math.max(1, Math.min(30, passoL - 3));
  g.save(); g.beginPath(); g.rect(0, 0, w, base); g.clip();
  g.fillStyle = CORES.raiaPreta; for (const c of [0, 2, 4]) g.fillRect(xh, cy(c) - passoL / 2, w - xh, passoL);
  if (e.laco) { g.fillStyle = CORES.sombra; const a = X(e.laco.a), b = X(e.laco.b); if (a > xh) g.fillRect(xh, 0, a - xh, base); if (b < w) g.fillRect(Math.max(xh, b), 0, w, base); }
  g.font = `500 13px ${FONTE}`; g.textBaseline = "top"; g.textAlign = "left";
  e.compassos.forEach((c, i) => { const x = X(c.seg); if (x < xh - 1 || x > w) return; g.fillStyle = CORES.compasso; g.fillRect(Math.round(x), topoL - 2, 1, base); g.fillStyle = CORES.texto; g.fillText(i + 1, x + 4, 3); });
  for (let c = 0; c < 6; c++) { g.fillStyle = CORES.linhaDo; g.fillRect(xh, cy(c) - 0.5, w - xh, 1); }
  const vis = []; for (let i = e.indice(e.pos - e.maiorNota); i < vis0.length; i++) { const n = vis0[i]; if (n.ini > fim) break; if (n.fim >= e.pos - 0.02 && n.papel && n.papel !== "F" && n.f !== undefined) vis.push(n); }
  g.beginPath(); g.rect(xh, 0, w, base); g.clip();
  for (const n of vis) {
    const x0 = X(n.ini), larg = Math.max(16, (n.fim - n.ini) * pps - 2), y = cy(n.c) - alt / 2, xt = Math.max(x0, xh); g.globalAlpha = n.fantasma ? 0.5 : 1;
    g.fillStyle = CORES[n.papel + (n.f ? "" : "preta")]; g.beginPath(); g.roundRect(x0, y, larg, alt, 4); g.fill(); if (n.ini <= e.pos) { g.fillStyle = "rgba(255,255,255,.35)"; g.fill(); } if (larg > 9) { g.fillStyle = "rgba(0,0,0,.24)"; g.beginPath(); g.roundRect(x0, y, 3, alt, [4, 0, 0, 4]); g.fill(); }
    const tam = Math.min(18, alt * 0.95), nome = e.nomes !== "nao" ? nomeDaNota(n.nota, e.tom, est) : ""; if (x0 + larg - xt > 10 && tam > 7) {
      g.fillStyle = CORES.tinta; g.textAlign = "left"; g.textBaseline = "middle"; g.font = `800 ${tam}px ${FONTE}`; g.fillText(n.f, xt + 4, cy(n.c) + 1);
      const cabe = x0 + larg - xt, xn = xt + 8 + tam * (n.f > 9 ? 1.05 : 0.6), md = e.dedos && n.md, rm = Math.min(8, alt / 2 - 1.5), temMd = md && rm > 3.5 && cabe > xn - xt + rm * 2 + 2;
      if (nome && alt > 13 && cabe > xn - xt + nome.length * 6.5 + (temMd ? rm * 2 + 6 : 2)) { g.font = `600 12.5px ${FONTE}`; g.fillText(nome, xn, cy(n.c) + 1); }
      if (temMd && rm >= 7) desenharDedo(g, md, x0 + larg - rm - 3, cy(n.c), rm, CORES[n.papel]);
      else if (temMd) { g.textAlign = "right"; g.font = `800 13px ${FONTE}`; g.fillText(md, x0 + larg - 5, cy(n.c) + 1); } // dedo da mão direita
    }
    g.globalAlpha = 1;
  }
  g.restore();
  g.fillStyle = CORES.texto; g.font = `600 13px ${FONTE}`; g.textAlign = "right"; g.textBaseline = "middle"; if (!baixa) for (let c = 0; c < 6; c++) g.fillText(NOMES[c], xh - 10, cy(c) + 1);
  g.fillStyle = CORES.cursor; if (!baixa) g.fillRect(xh - 1, topoL - 2, 2, base - topoL);

  // Braço do violão, com a casa de agora acesa e a próxima em círculo vazio.
  const corpo = w > 760 ? w * 0.13 : 0, bx = margem + 26, bf = w - corpo - (corpo ? 0 : 8), y0 = base + 14, y1 = h - 26, k = 1 - 2 ** (-casas / 12), fx = f => bx + ((1 - 2 ** (-f / 12)) / k) * (bf - bx) * 0.5 + (f / casas) * (bf - bx) * 0.5, sy = c => y0 + ((y1 - y0) * (c + 0.5)) / 6, meio = f => (fx(f) + fx(f - 1)) / 2;
  g.fillStyle = CORES.moldura; g.fillRect(0, base, w, altB);
  if (corpo) { // boca do violão, para o desenho ser reconhecido
    g.save(); g.beginPath(); g.rect(bf, base, corpo, altB); g.clip(); g.fillStyle = CORES.madeira; g.fillRect(bf, base, corpo, altB); const cx = bf + corpo * 0.62, cyb = (y0 + y1) / 2, r = Math.min(corpo * 0.55, altB * 0.46);
    g.fillStyle = CORES.moldura; g.beginPath(); g.arc(cx, cyb, r, 0, 7); g.fill(); g.strokeStyle = CORES.traste; g.lineWidth = 2; for (const q of [4, 9]) { g.beginPath(); g.arc(cx, cyb, r + q, 0, 7); g.stroke(); } g.restore();
  }
  g.fillStyle = CORES.braco; g.fillRect(bx, y0, bf - bx, y1 - y0);
  g.fillStyle = CORES.botao; g.globalAlpha = 0.5; for (const f of [3, 5, 7, 9, 12, 15, 17, 19]) if (f <= casas) for (const yy of f === 12 ? [sy(1) + (sy(1) - sy(0)) / 2, sy(3) + (sy(1) - sy(0)) / 2] : [(y0 + y1) / 2]) { g.beginPath(); g.arc(meio(f), yy, Math.min(6, (y1 - y0) * 0.05), 0, 7); g.fill(); } g.globalAlpha = 1;
  const toca = vis.filter(n => n.ini <= e.pos && n.fim > e.pos), prox = vis.filter(n => n.ini > e.pos).reduce((m, n) => Math.min(m, n.ini), Infinity), ac = (y1 - y0) / 6;
  for (const n of toca) if (n.f) { g.globalAlpha = n.fantasma ? 0.25 : 0.42; g.fillStyle = CORES[n.papel]; g.fillRect(fx(n.f - 1) + 1, sy(n.c) - ac / 2, fx(n.f) - fx(n.f - 1) - 2, ac); g.globalAlpha = 1; }
  g.fillStyle = CORES.traste; for (let f = 1; f <= casas; f++) { g.globalAlpha = 0.8; g.fillRect(fx(f) - 1, y0, 2, y1 - y0); g.globalAlpha = 0.35; g.fillStyle = "#000"; g.fillRect(fx(f) + 1, y0, 1.5, y1 - y0); g.fillStyle = CORES.traste; } g.globalAlpha = 1; g.fillRect(bx - 5, y0 - 2, 6, y1 - y0 + 4);
  g.textBaseline = "middle"; g.textAlign = "center"; g.font = `600 13px ${FONTE}`;
  for (let f = 1; f <= casas; f++) { const viva = toca.some(n => n.f === f); g.fillStyle = viva ? CORES.D : CORES.texto; g.font = `${viva ? 800 : 600} 13px ${FONTE}`; if (fx(f) - fx(f - 1) > 14) g.fillText(f, meio(f), y1 + 14); }
  for (let c = 0; c < 6; c++) { const viva = toca.find(n => n.c === c), l = 1 + c * 0.45 + (viva ? 1.2 : 0); g.fillStyle = viva ? CORES[viva.papel] : CORES.corda; g.fillRect(bx - 5, sy(c) - l / 2, (corpo ? w : bf) - bx + 5, l); g.fillStyle = CORES.texto; g.textAlign = "right"; g.font = `600 13px ${FONTE}`; g.fillText(NOMES[c], bx - 34, sy(c) + 1); }
  const ponto = (n, cheio) => {
    const r = Math.min(ac * 0.48, n.f ? (fx(n.f) - fx(n.f - 1)) * 0.46 : 12, 17), x = n.f ? meio(n.f) : bx - 18, y = sy(n.c); g.beginPath(); g.arc(x, y, r, 0, 7);
    if (!cheio) { g.globalAlpha = 0.75; g.strokeStyle = CORES[n.papel]; g.lineWidth = 2; g.stroke(); if (e.dedos && n.f && n.dedo && r > 8) { g.fillStyle = CORES[n.papel]; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `750 ${r * 1.1}px ${FONTE}`; g.fillText(n.dedo, x, y + 1); } g.globalAlpha = 1; return; }
    g.globalAlpha = n.fantasma ? 0.6 : 1; g.fillStyle = CORES[n.papel]; g.fill(); const t = !n.f ? "0" : e.dedos && n.dedo ? String(n.dedo) : e.nomes !== "nao" ? nomeDaNota(n.nota, e.tom, est) : String(n.f);
    g.fillStyle = CORES.tinta; g.textAlign = "center"; g.font = `800 ${Math.max(9, r * (t.length > 2 ? 0.85 : 1.3))}px ${FONTE}`; g.fillText(t, x, y + 1); g.globalAlpha = 1;
  };
  vis.filter(n => n.ini === prox && !toca.some(t => t.c === n.c && t.f === n.f)).forEach(n => ponto(n, false)); toca.forEach(n => ponto(n, true));
  g.fillStyle = CORES.feltro; g.fillRect(0, base - 1, w, 3);
}

function acordeon(g, w, h, e) {
  const { temE, temD } = e, le = !temE ? 0 : !temD ? w : Math.round(w * (e.ampliar ? 0.72 : w < 620 ? 0.42 : 0.36));
  if (le < w) {
    g.save(); g.translate(le, 0); g.beginPath(); g.rect(0, 0, w - le, h); g.clip();
    desenharTeclas(g, w - le, h, { ...e, primeira: 53, teclas: BAIXARIAS[e.baixos].teclas }, n => !(n.bt || n.papel === "E")); g.restore();
  }
  if (!temE) return;
  const lb = le < w ? le - 3 : w; g.save(); g.beginPath(); g.rect(0, 0, lb, h); g.clip(); baixaria(g, lb, h, e); g.restore();
  if (le < w) { g.fillStyle = CORES.moldura; g.fillRect(le - 3, 0, 3, h); }
}

/** Baixaria: colunas de notas caindo e, embaixo, os botões que acendem. Ampliada, ganha nomes das fileiras e botões maiores. */
function baixaria(g, w, h, e) {
  const B = BAIXARIAS[e.baixos], est = e.nomes === "c" ? "c" : "do", G = e.ampliar, fs = B.fileiras, rot = w > 560 ? (G ? 104 : 86) : 0; let [de, ate] = e.colunas; while (ate - de < 6) { const a = de, b = ate; if (de > B.de) de--; if (ate < B.ate) ate++; if (a === de && b === ate) break; }
  const n = ate - de + 1, cel = Math.min((w - rot - 14) / (n + 1.2), G ? 104 : 62), larg = cel * (n + 1.2), x0 = rot + (w - rot - larg) / 2 + cel * 0.1, passo = Math.min(cel * 0.95, (h * (G ? 0.68 : 0.46)) / fs.length), alt = passo * fs.length + 14, base = Math.round(h - alt);
  // Os botões ficam em diagonal, como na baixaria de verdade.
  const cx = (col, i) => x0 + (col - de + 0.5) * cel + (fs.length - 1 - i) * (cel * 0.2), cy = i => base + 9 + passo * (i + 0.5), pps = e.espaco * (G ? 0.8 : 1), y = s => base - (s - e.pos) * pps, r = Math.min(cel, passo) * 0.45, ee = { ...e, espaco: pps };
  g.fillStyle = CORES.palco; g.fillRect(0, 0, w, h);
  g.fillStyle = CORES.raiaPreta; for (let c = de; c <= ate; c++) if ((c - de) % 2) g.fillRect(x0 + (c - de) * cel + cel * 0.4, 0, cel, base);
  desenharTempo(g, w, base, ee, !e.temD);
  const vis = notasVisiveis(ee, base, q => q.bt), toca = new Map(), seguinte = new Map(); for (const q of vis) if (q.ini <= e.pos && q.fim > e.pos) toca.set(q.bt.f + q.bt.col, q);
  const prox = vis.reduce((m, q) => (q.ini > e.pos + 1e-4 ? Math.min(m, q.ini) : m), Infinity); for (const q of vis) if (Math.abs(q.ini - prox) < 0.02) seguinte.set(q.bt.f + q.bt.col, q);
  g.save(); g.beginPath(); g.rect(0, 0, w, base); g.clip();
  for (const q of vis) {
    const i = fs.indexOf(q.bt.f), ac = i > 1, meio = x0 + (q.bt.col - de + 0.5) * cel + cel * 0.4, lw = ac ? cel * 0.9 : cel * 0.62, a = Math.max(17, (q.fim - q.ini) * pps - 2), y1 = y(q.ini); if (y1 - a > base || i < 0) continue;
    const t = nomeDoBotao(q.bt, est); desenharBloco(g, meio - lw / 2, lw, y1, a, base, q, CORES[ac ? "E" : "Epreta"], t, q.ini <= e.pos, e.dedos ? q.dedo : 0);
    if (q.bt.f === "C" && y1 <= base) { const tam = Math.min(15, lw * (t.length > 3 ? 0.5 : 0.62)); if (a > tam + 24 || !e.dedos) { g.fillStyle = CORES.tinta; g.fillRect(meio - tam * 0.6, y1 - 5, tam * 1.2, 1.5); } } // contrabaixo: nome sublinhado
  }
  g.restore();
  g.fillStyle = CORES.moldura; g.fillRect(0, base, w, alt);
  if (rot && passo > 13) { g.textAlign = "left"; g.textBaseline = "middle"; g.font = `600 ${Math.min(15, passo * 0.6)}px ${FONTE}`; g.fillStyle = CORES.texto; fs.forEach((f, i) => g.fillText(FILEIRAS[f], 10, cy(i) + 1)); }
  for (let i = 0; i < fs.length; i++) for (let c = de; c <= ate; c++) {
    const id = fs[i] + c, q = toca.get(id), p = !q && seguinte.get(id), x = cx(c, i), yy = cy(i), dedo = e.dedos && (q || p)?.dedo, R = q ? r * 1.1 : r; if (!q && r > 6) { g.fillStyle = "rgba(0,0,0,.45)"; g.beginPath(); g.arc(x, yy + Math.max(1.5, r * 0.12), R, 0, 7); g.fill(); } g.fillStyle = q ? CORES.E : CORES.botao; g.globalAlpha = q ? 1 : i < 2 ? 0.95 : 0.78; g.beginPath(); g.arc(x, yy, R, 0, 7); g.fill(); g.globalAlpha = 1;
    if (p) { g.strokeStyle = CORES.E; g.lineWidth = Math.max(2.5, r * 0.16); g.beginPath(); g.arc(x, yy, r - g.lineWidth / 2, 0, 7); g.stroke(); }
    const t = i < 2 || r > 21 ? nomeDoBotao({ f: fs[i], col: c }, est) : { M: "M", m: "m", 7: "7", d: "d" }[fs[i]], grande = r > 15 && dedo, tam = Math.max(r > 7 ? 5.8 : 0, Math.min(G ? 24 : 13, r * (t.length > 4 ? 0.62 : t.length > 3 ? 0.7 : t.length > 2 ? 0.85 : 1.05)) * (grande ? 0.86 : 1)), ty = grande ? yy - r * 0.36 : yy + 1;
    if (tam > 5.5) { g.fillStyle = q ? CORES.tinta : CORES.botaoTinta; g.font = `${q || i === 1 ? 700 : 500} ${tam}px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x, ty); }
    if (grande) { g.fillStyle = q ? CORES.tinta : CORES.botaoTinta; g.font = `850 ${r * 0.95}px ${FONTE}`; g.fillText(dedo, x, yy + r * 0.42); }
    else if (dedo && q && r > 6) { const rr = Math.max(8, r * 0.62), dx = x + r * 0.95, dy = yy - r * 0.8; desenharDedo(g, dedo, dx, dy, rr, CORES.E); g.strokeStyle = CORES.E; g.lineWidth = 1.5; g.beginPath(); g.arc(dx, dy, rr, 0, 7); g.stroke(); }
  }
  g.fillStyle = CORES.feltro; g.fillRect(0, base - 1, w, 3);
}
export { FILEIRAS };
