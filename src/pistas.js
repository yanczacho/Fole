/**
 * Pistas de cada instrumento: teclado, violão (cordas e casas) e acordeon (teclas e botões da baixaria).
 */
import { ajustarTela, desenharTeclas, desenharTempo, desenharBloco, notasVisiveis, CORES, FONTE } from "./tela.js";
import { nomeDaNota } from "./musica.js";
import { BAIXARIAS, FILEIRAS, nomeDoBotao, CASAS } from "./mecanica.js";

/** Desenha um quadro da pista do instrumento escolhido. */
export function desenharPista(canvas, e) {
  const { g, w, h } = ajustarTela(canvas); if (w < 2 || h < 2) return;
  if (e.instr === "violao") return violao(g, w, h, e);
  if (e.instr === "acordeon") return acordeon(g, w, h, e);
  desenharTeclas(g, w, h, e);
}

function violao(g, w, h, e) {
  const casas = Math.min(CASAS, Math.max(5, e.maiorCasa + 1)), alt = Math.min(h * (casas > 8 ? 0.52 : h < 260 ? 0.56 : 0.42), casas * 46 + 26), base = Math.round(h - alt), raia = Math.min(120, (w - 70) / 6), larg = raia * 6, x0 = Math.round((w - larg) / 2);
  const cx = c => x0 + raia * (5 - c) + raia / 2, pps = e.espaco, y = s => base - (s - e.pos) * pps, est = e.nomes === "c" ? "c" : "do";
  g.fillStyle = CORES.palco; g.fillRect(0, 0, w, h);
  g.fillStyle = CORES.raiaPreta; for (const c of [0, 2, 4]) g.fillRect(cx(c) - raia / 2, 0, raia, base);
  desenharTempo(g, w, base, e);
  for (let c = 0; c < 6; c++) { g.fillStyle = CORES.linhaDo; g.fillRect(cx(c) - 0.5, 0, 1, base); }
  // Braço: a pestana fica em cima e as casas descem, como num diagrama de acorde.
  const topo = base + 22, fim = h - 4, k = 1 - 2 ** (-casas / 12), fy = f => topo + ((1 - 2 ** (-f / 12)) / k) * (fim - topo) * 0.55 + (f / casas) * (fim - topo) * 0.45, bx = x0 + raia * 0.18, bl = larg - raia * 0.36;
  g.fillStyle = CORES.moldura; g.fillRect(0, base, w, h - base); g.fillStyle = CORES.braco; g.fillRect(bx, topo, bl, fim - topo);
  g.fillStyle = CORES.traste; g.fillRect(bx, topo - 4, bl, 5); for (let f = 1; f <= casas; f++) { g.globalAlpha = 0.7; g.fillRect(bx, fy(f) - 1, bl, 2); } g.globalAlpha = 1;
  g.font = `600 13px ${FONTE}`; g.textBaseline = "middle"; g.textAlign = "right"; g.fillStyle = CORES.texto;
  for (let f = 1; f <= casas; f++) if (fy(f) - fy(f - 1) > 13) g.fillText(f, bx - 8, (fy(f) + fy(f - 1)) / 2 + 1);
  g.fillStyle = CORES.traste; g.globalAlpha = 0.35; for (const f of [3, 5, 7, 9, 12, 15, 17, 19]) if (f <= casas) { const ym = (fy(f) + fy(f - 1)) / 2, r = Math.min(5, raia * 0.1); for (const xx of f === 12 ? [cx(1) - raia / 2, cx(4) + raia / 2 * -1 + raia] : [x0 + larg / 2]) { g.beginPath(); g.arc(xx, ym, r, 0, 7); g.fill(); } } g.globalAlpha = 1;
  const vis = notasVisiveis(e, base, n => n.papel !== "F" && n.f !== undefined), toca = vis.filter(n => n.ini <= e.pos && n.fim > e.pos), prox = vis.filter(n => n.ini > e.pos).reduce((m, n) => Math.min(m, n.ini), Infinity);
  for (let c = 0; c < 6; c++) { const viva = toca.find(n => n.c === c); g.fillStyle = viva ? CORES[viva.papel] : CORES.corda; const l = 1 + c * 0.45 + (viva ? 1.4 : 0); g.fillRect(cx(c) - l / 2, topo, l, fim - topo); g.fillStyle = CORES.texto; g.font = `600 13px ${FONTE}`; g.textAlign = "center"; g.fillText(nomeDaNota([64, 59, 55, 50, 45, 40][c], { tonica: 0 }, est), cx(c), base + 11); }
  g.save(); g.beginPath(); g.rect(0, 0, w, base); g.clip();
  const lw = Math.min(raia * 0.62, 58);
  for (const n of vis) {
    const y1 = y(n.ini), a = Math.max(18, (n.fim - n.ini) * pps - 2); if (y1 - a > base) continue;
    desenharBloco(g, cx(n.c) - lw / 2, lw, y1, a, base, n, CORES[n.papel + (n.f ? "" : "preta")], "", n.ini <= e.pos);
    const yb = Math.min(y1, base); if (yb - (y1 - a) > 12) {
      g.globalAlpha = n.fantasma ? 0.55 : 1; g.fillStyle = CORES.tinta; g.textAlign = "center"; g.textBaseline = "bottom"; g.font = `800 17px ${FONTE}`; g.fillText(n.f, cx(n.c), yb - 1);
      if (yb - (y1 - a) > 38) { g.font = `600 12.5px ${FONTE}`; const t = [e.nomes !== "nao" && nomeDaNota(n.nota, e.tom, est), n.md].filter(Boolean).join(" "); if (t) g.fillText(t, cx(n.c), yb - 19); }
      g.globalAlpha = 1;
    }
  }
  g.restore();
  const ponto = (n, cheio) => { const r = Math.min(13, raia * 0.3, Math.max(7, (fy(n.f || 1) - fy((n.f || 1) - 1)) * 0.46)), yy = n.f ? (fy(n.f) + fy(n.f - 1)) / 2 : base + 11; if (!n.f && !cheio) return;
    g.globalAlpha = cheio ? (n.fantasma ? 0.6 : 1) : 0.55; g.beginPath(); g.arc(cx(n.c), yy, n.f ? r : 10, 0, 7); if (cheio) { g.fillStyle = CORES[n.papel]; g.fill(); g.fillStyle = CORES.tinta; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${r * 1.35}px ${FONTE}`; g.fillText(n.f ? (e.dedos && n.dedo ? n.dedo : n.f) : 0, cx(n.c), yy + 1); } else { g.strokeStyle = CORES[n.papel]; g.lineWidth = 2; g.stroke(); } g.globalAlpha = 1; };
  vis.filter(n => n.ini === prox && !toca.some(t => t.c === n.c && t.f === n.f)).forEach(n => ponto(n, false)); toca.forEach(n => ponto(n, true));
  g.fillStyle = CORES.compasso; g.fillRect(0, base, w, 2);
}

function acordeon(g, w, h, e) {
  const temE = e.temE, le = temE ? Math.round(w * (w < 620 ? 0.42 : 0.36)) : 0;
  g.save(); g.translate(le, 0); g.beginPath(); g.rect(0, 0, w - le, h); g.clip();
  desenharTeclas(g, w - le, h, { ...e, primeira: 53, teclas: BAIXARIAS[e.baixos].teclas }, n => !(n.bt || n.papel === "E")); g.restore();
  if (!temE) return;
  g.save(); g.beginPath(); g.rect(0, 0, le - 3, h); g.clip(); baixaria(g, le - 3, h, e); g.restore();
  g.fillStyle = CORES.moldura; g.fillRect(le - 3, 0, 3, h);
}

function baixaria(g, w, h, e) {
  const B = BAIXARIAS[e.baixos], fs = B.fileiras, est = e.nomes === "c" ? "c" : "do"; let [de, ate] = e.colunas; while (ate - de < 6) { if (de > B.de) de--; if (ate < B.ate) ate++; if (de === B.de && ate === B.ate) break; }
  const n = ate - de + 1, cel = Math.min((w - 14) / (n + 1.2), 58), larg = cel * (n + 1.2), x0 = (w - larg) / 2 + cel * 0.1, passo = Math.min(cel * 0.95, (h * 0.42) / fs.length), alt = passo * fs.length + 14, base = Math.round(h - alt);
  // Os botões ficam em diagonal, como na baixaria de verdade.
  const cx = (col, i) => x0 + (col - de + 0.5) * cel + (fs.length - 1 - i) * (cel * 0.2), cy = i => base + 9 + passo * (i + 0.5), pps = e.espaco, y = s => base - (s - e.pos) * pps, r = Math.min(cel, passo) * 0.44;
  g.fillStyle = CORES.palco; g.fillRect(0, 0, w, h);
  g.fillStyle = CORES.raiaPreta; for (let c = de; c <= ate; c++) if ((c - de) % 2) g.fillRect(x0 + (c - de) * cel + cel * 0.4, 0, cel, base);
  desenharTempo(g, w, base, e, false);
  const vis = notasVisiveis(e, base, q => q.bt), toca = new Map(); for (const q of vis) if (q.ini <= e.pos && q.fim > e.pos) toca.set(q.bt.f + q.bt.col, q);
  g.save(); g.beginPath(); g.rect(0, 0, w, base); g.clip();
  for (const q of vis) {
    const i = fs.indexOf(q.bt.f), ac = i > 1, meio = x0 + (q.bt.col - de + 0.5) * cel + cel * 0.4, lw = ac ? cel * 0.9 : cel * 0.62, a = Math.max(17, (q.fim - q.ini) * pps - 2), y1 = y(q.ini); if (y1 - a > base || i < 0) continue;
    desenharBloco(g, meio - lw / 2, lw, y1, a, base, q, CORES[ac ? "E" : "Epreta"], "", q.ini <= e.pos);
    const t = nomeDoBotao(q.bt, est), tam = Math.min(14, (lw / Math.max(2.2, t.length)) * 1.9), yb = Math.min(y1, base); if (yb - (y1 - a) > 10) { g.globalAlpha = q.fantasma ? 0.55 : 1; g.fillStyle = CORES.tinta; g.font = `700 ${tam}px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "bottom"; g.fillText(t, meio, yb - 1); if (q.bt.f === "C") g.fillRect(meio - tam * 0.6, yb - 2.5, tam * 1.2, 1.5); g.globalAlpha = 1; }
  }
  g.restore();
  g.fillStyle = CORES.moldura; g.fillRect(0, base, w, alt);
  for (let i = 0; i < fs.length; i++) for (let c = de; c <= ate; c++) {
    const q = toca.get(fs[i] + c), x = cx(c, i), yy = cy(i); g.fillStyle = q ? CORES.E : CORES.botao; g.globalAlpha = q ? 1 : i < 2 ? 0.95 : 0.78; g.beginPath(); g.arc(x, yy, q ? r * 1.12 : r, 0, 7); g.fill(); g.globalAlpha = 1;
    const t = i < 2 ? nomeDoBotao({ f: fs[i], col: c }, est) : { M: "M", m: "m", 7: "7", d: "d" }[fs[i]], tam = Math.min(13, r * (t.length > 3 ? 0.72 : t.length > 2 ? 0.85 : 1.05)); if (tam > 5.5) { g.fillStyle = q ? CORES.tinta : CORES.botaoTinta; g.font = `${q || i === 1 ? 700 : 500} ${tam}px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x, yy + 1); }
  }
  g.fillStyle = CORES.compasso; g.fillRect(0, base, w, 2);
}
export { FILEIRAS };
