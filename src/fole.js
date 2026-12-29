/**
 * O fole do acordeon: respira no início, acompanha os compassos no treino e abre a tela na troca de módulo.
 */
import { ajustarTela, CORES } from "./tela.js";

/** O mesmo número de pregas no início e na troca de tela, para uma virar a outra sem salto. */
const PREGAS = 12;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const memo = new Map();
/** Mistura duas cores #rrggbb. p é a parte da primeira. */
function mistura(a, b, p) { const k = a + b + p; if (!memo.has(k)) { const x = hex(a), y = hex(b); memo.set(k, `rgb(${x.map((v, i) => Math.round(v * p + y[i] * (1 - p))).join()})`); } return memo.get(k); }

/**
 * Desenha as pregas entre x0 e x1. Fechado, elas ficam finas e juntas; aberto, cada uma mostra a face clara e a escura.
 * op: { pregas, onda } — onda desloca as pregas do meio.
 */
export function desenharFole(g, x0, x1, y0, y1, { pregas = PREGAS, onda = 0 } = {}) {
  const w = x1 - x0; if (w < 1) return;
  const passo = w / pregas, prof = Math.min(16, passo * 0.45, 3 + passo * 0.16), T = CORES.tecido;
  const luz = mistura(T, "#ffffff", 0.76), meio = mistura(T, "#000000", 0.88), sombra = mistura(T, "#000000", 0.5), vinco = mistura(T, "#000000", 0.3), largo = passo > 14;
  const xs = i => { const u = i / pregas; return x0 + w * (u + onda * Math.sin(u * Math.PI * 2) * 0.03); };
  g.lineJoin = "round"; g.lineWidth = Math.min(4, 1.4 + passo * 0.05);
  for (let i = 0; i < pregas; i++) {
    const a = xs(i), c = xs(i + 1), m = a + (c - a) * 0.52; // a e c: fundo dos vincos; m: ponta da prega
    const face = (xa, ya, xb, yb, ca, cb) => {
      if (largo) { const l = g.createLinearGradient(xa, 0, xb, 0); l.addColorStop(0, ca); l.addColorStop(1, cb); g.fillStyle = l; } else g.fillStyle = ca === vinco ? cb : ca;
      g.beginPath(); g.moveTo(xa, y0 + ya); g.lineTo(xb + 0.3, y0 + yb); g.lineTo(xb + 0.3, y1 - yb); g.lineTo(xa, y1 - ya); g.fill();
    };
    if (largo) { face(a, prof, m, 0, meio, luz); face(m, 0, c, prof, meio, sombra); } else { face(a, prof, m, 0, vinco, luz); face(m, 0, c, prof, sombra, vinco); }
    g.fillStyle = vinco; g.fillRect(a - 0.3, y0 + prof, Math.min(2, passo * 0.16), y1 - y0 - prof * 2);
    g.strokeStyle = CORES.feltro; // debrum de feltro nas pontas
    for (const [y, s] of [[y0, 1], [y1, -1]]) { g.beginPath(); g.moveTo(a, y + s * (prof + 1)); g.lineTo(m, y + s); g.lineTo(c, y + s * (prof + 1)); g.stroke(); }
  }
}

/** Respiração do fole parado, entre -1 e 1. Duas ondas de períodos diferentes evitam que pareça mecânica. */
export const respiro = seg => 0.62 * Math.sin((seg * 2 * Math.PI) / 5.6) + 0.38 * Math.sin((seg * 2 * Math.PI) / 3.7 + 1.1);

const suave = t => t * t * (3 - 2 * t);
/** Começa recuando um pouco, como quem toma impulso. */
const impulso = t => t * t * (2.4 * t - 1.4);

/** Fole do início: liga as duas portas e as afasta e aproxima. */
export function criarFoleInicio(canvas, portas) {
  const BASE = 60; let nasceu = null, vao = BASE, assentou = -1e9;
  return {
    /** Posição atual do fole na janela, de onde sai a troca de tela. */
    retangulo() { const r = canvas.getBoundingClientRect(), c = r.left + r.width / 2; return { x0: c - vao / 2, x1: c + vao / 2, y0: r.top + 10, y1: r.bottom - 10 }; },
    /** Recomeça com o fole fechado, para ele abrir ao entrar no início. */
    fechar() { nasceu = null; },
    /** Fica logo na posição de repouso, para receber o fole da troca de tela. */
    assentar() { nasceu = -1e9; assentou = null; vao = BASE; },
    /** Empurra as portas para que encostem nas pontas dadas. */
    empurrar(x0, x1) { canvas.style.visibility = "hidden"; const r = canvas.getBoundingClientRect(), c = r.left + r.width / 2; portas[0].style.transform = `translateX(${Math.min(0, x0 - (c - BASE / 2))}px)`; portas[1].style.transform = `translateX(${Math.max(0, x1 - (c + BASE / 2))}px)`; },
    desenhar(agora, vivo) {
      if (!canvas.offsetParent) { for (const p of portas) if (p.style.transform) p.style.transform = ""; return; }
      canvas.style.visibility = ""; nasceu ??= agora; assentou ??= agora; const seg = agora / 1000, ent = vivo ? suave(Math.min(1, (agora - nasceu) / 750)) : 1;
      vao = vivo ? 16 + (BASE + respiro(seg) * 9 * suave(Math.min(1, (agora - assentou) / 1500)) - 16) * ent : BASE; const d = (vao - BASE) / 2;
      portas[0].style.transform = d ? `translateX(${-d}px)` : ""; portas[1].style.transform = d ? `translateX(${d}px)` : "";
      const { g, w, h } = ajustarTela(canvas); g.clearRect(0, 0, w, h); desenharFole(g, (w - vao) / 2, (w + vao) / 2, 10, h - 10, { onda: vivo ? respiro(seg + 1.4) : 0 });
    },
  };
}

/** Fole entre o menu e o palco: respira parado e, tocando, abre num compasso e fecha no outro, como na mão do acordeonista. */
export function criarFoleMenu(canvas) {
  let larg = 14;
  return {
    /** compasso: número do compasso e fração já tocada, ou null com a música parada. */
    desenhar(agora, vivo, fechado, compasso) {
      if (!canvas.offsetParent) return; const base = fechado ? 9 : 15, amp = fechado ? 2 : 6;
      const alvo = !vivo ? base : compasso ? base + amp * (2 * suave(compasso.n % 2 ? 1 - compasso.f : compasso.f) - 1) : base + respiro(agora / 1000) * amp * 0.4;
      larg += (alvo - larg) * (vivo ? 0.12 : 1);
      const { g, w, h } = ajustarTela(canvas); g.clearRect(0, 0, w, h); desenharFole(g, 0, larg, 0, h, { pregas: fechado ? 2 : 3 });
    },
  };
}

/**
 * Troca de tela: o fole abre do lugar onde está até cobrir a janela, a tela muda por baixo e ele se fecha.
 * de: retângulo de partida; ida e volta: duração em ms; trocar: muda a tela; aoAcabar: roda no fim.
 * lado: "e" ou "d", o canto em que termina. ate: função que dá o retângulo final, quando ele termina no meio do início. ficar: não fecha.
 * aoMover recebe as pontas a cada quadro, na ida e na volta.
 */
export function abrirFole(canvas, { de, ida, volta, lado, ate, ficar, trocar, aoMover, aoAcabar }) {
  canvas.hidden = false; const W = innerWidth, topo = canvas.getBoundingClientRect().top; let ini = null, trocou = false, fim = false, alvo = null;
  const mudar = () => { if (!trocou) { trocou = true; trocar?.(); alvo = ate?.() ?? null; } };
  const acabar = () => { if (fim) return; fim = true; mudar(); if (!ficar) canvas.hidden = true; aoAcabar?.(); };
  const passo = agora => {
    if (fim) return; ini ??= agora; const t = agora - ini, { g, w, h } = ajustarTela(canvas); g.clearRect(0, 0, w, h);
    let x0 = 0, x1 = W, y0 = 0, y1 = h;
    if (t < ida) { const k = impulso(t / ida), q = Math.max(0, k), aperto = k < 0 ? Math.min(-k * 160, (de.x1 - de.x0) * 0.32) : 0; x0 = de.x0 * (1 - q) + aperto; x1 = de.x1 + (W - de.x1) * q - aperto; y0 = (de.y0 - topo) * (1 - q); y1 = (de.y1 - topo) + (h - (de.y1 - topo)) * q; aoMover?.(x0, x1); }
    else {
      mudar(); const k = ficar ? 0 : suave(Math.min(1, (t - ida) / volta));
      if (alvo) { x0 = alvo.x0 * k; x1 = W - (W - alvo.x1) * k; y0 = (alvo.y0 - topo) * k; y1 = h - (h - (alvo.y1 - topo)) * k; aoMover?.(x0, x1); } else if (lado === "d") x0 = W * k; else x1 = W * (1 - k);
      if (k >= 1 || ficar) { if (ficar) desenharFole(g, x0, x1, y0, y1); return acabar(); }
    }
    desenharFole(g, x0, x1, y0, y1); requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo); setTimeout(acabar, ida + volta + 400); // garantia se a aba ficar em segundo plano
  return acabar;
}
