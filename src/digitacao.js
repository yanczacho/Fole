/**
 * Digitação de teclas (teclado e mão direita do acordeon) e da mão direita do violão.
 *
 * Os dedos das teclas saem do menor esforço: cada par de dedos tem distâncias confortáveis, e abrir demais, cruzar,
 * repetir o dedo em outra tecla ou pôr o polegar em tecla preta tem custo. O modelo segue as ideias de Parncutt e outros (1997).
 */
const preta = n => [1, 3, 6, 8, 10].includes(((n % 12) + 12) % 12);
/** Distâncias em semitons entre dois dedos: [mínimo possível, mínimo cômodo, cômodo de, cômodo até, máximo cômodo, máximo possível]. */
const VAO = { 12: [-5, -3, 1, 5, 8, 10], 13: [-4, -2, 3, 7, 10, 12], 14: [-3, -1, 5, 9, 12, 14], 15: [-1, 1, 7, 12, 13, 15], 23: [1, 1, 1, 2, 3, 5], 24: [1, 1, 3, 4, 5, 7], 25: [2, 2, 5, 6, 8, 10], 34: [1, 1, 1, 2, 2, 4], 35: [1, 1, 3, 4, 5, 7], 45: [1, 1, 1, 2, 3, 5] };

/** Custo de ter dois dedos a uma distância. d é positivo quando o dedo b fica mais agudo (mão direita). */
function vao(a, b, d) {
  if (a > b) [a, b, d] = [b, a, -d];
  const [p, c, r, R, C, P] = VAO[a * 10 + b]; let k = 0;
  if (d < r) k += (r - d) * (a === 1 ? 0.5 : 1); if (d > R) k += (d - R) * (a === 1 ? 0.6 : 1.2);
  if (d < c) k += (c - d) * 2; if (d > C) k += (d - C) * 2;
  if (d < p) k += 8 + (p - d) * 3; if (d > P) k += 8 + (d - P) * 3; return k;
}

/** Custo de um acorde ou nota com um conjunto de dedos. */
function parado(ns, ds) {
  let k = 0;
  for (let i = 0; i < ns.length; i++) {
    const f = ds[i]; if (ns.length === 1) { if (f === 4) k += PESOS.quarto; if (f === 5) k += PESOS.quinto; } if (preta(ns[i])) { const c = ns.length > 1 ? 0.12 : 1; if (f === 1) k += PESOS.polegarPreta * c; if (f === 5) k += PESOS.minimoPreta * c; }
    for (let j = i + 1; j < ns.length; j++) k += vao(f, ds[j], ns[j] - ns[i]) * (j === i + 1 ? 1 : 0.4);
  }
  if (ns.length > 2) { if (ds[0] !== 1) k += PESOS.semPolegar; if (ds[ds.length - 1] !== 5) k += 1; } return k; // acordes: polegar numa ponta e mínimo na outra
}

/** Pesos do custo, acertados para reproduzir as digitações tradicionais das escalas e dos arpejos. */
export const PESOS = { mesmo: 20, bloco: 3, salto: 0.9, troca: 9, cruza: 40, polegar: 13.8, no2: 2.8, no4: 0.1, no5: 24, longe: 1.4, sobePreta: 0.8, descePreta: 1.8, quarto: 1.1, quinto: 0.6, polegarPreta: 16, minimoPreta: 6, volta: 4, outroDedo: 10, vao2: 0.16, semPolegar: 3 };

/** Custo de passar de um acorde ou nota para o seguinte. */
function mudanca(na, da, nb, db) {
  const P = PESOS; let k = 0, fixo = 0, q = 0; const bloco = na.length > 1 && nb.length > 1;
  for (let i = 0; i < na.length; i++) for (let j = 0; j < nb.length; j++) {
    const a = da[i], b = db[j], d = nb[j] - na[i], m = Math.abs(d);
    if (a === b) { if (d) fixo += bloco ? P.bloco : P.mesmo + Math.min(4, m * P.salto); continue; }
    q++; if (!d) { k += P.troca; continue; }
    const sobe = d > 0, passa = (sobe && a > b) || (!sobe && a < b); // cruzamento
    if (!passa) { k += vao(a, b, d); continue; }
    if (bloco) { k += 1 + m * 0.15; continue; } // entre acordes a mão se desloca inteira
    if (a !== 1 && b !== 1) { k += P.cruza + m; continue; }
    // Passagem do polegar por baixo, ou de um dedo por cima dele.
    const outro = a === 1 ? b : a, np = a === 1 ? na[i] : nb[j], no = a === 1 ? nb[j] : na[i];
    k += P.polegar + (outro === 5 ? P.no5 : outro === 4 ? P.no4 : outro === 2 ? P.no2 : 0) + Math.max(0, m - (outro === 2 ? 3 : 5)) * P.longe + (preta(np) ? (preta(no) ? 1 : P.sobePreta) : preta(no) ? -P.descePreta : 0);
  }
  return fixo + (q ? k / Math.max(1, Math.min(q, Math.max(na.length, nb.length) * 1.4)) : 0);
}

/** Custo entre um ataque e o seguinte ao próximo: evita pular com o mesmo dedo e trocar o dedo de uma nota que volta. */
function memoria(na, da, nb, db) {
  if (na.length > 1 || nb.length > 1) return 0;
  const a = da[0], b = db[0], d = nb[0] - na[0]; if (!d) return a === b ? 0 : PESOS.outroDedo; if (a === b) return PESOS.volta;
  return (d > 0) === (b > a) ? vao(a, b, d) * PESOS.vao2 : 0;
}

const COMBOS = [[], [], [], [], [], []]; for (let m = 1; m < 32; m++) { const c = [1, 2, 3, 4, 5].filter(f => m & (1 << (f - 1))); COMBOS[c.length].push(c); }

/**
 * Dedos de uma sequência de ataques de uma mão. ataques: [{ notas: [grave → aguda], t, fim, dedos? }], com t e fim em segundos ou batidas.
 * dedos fixa a digitação já conhecida. Devolve uma lista de dedos por ataque.
 */
export function digitarTeclas(ataques, mao = "D") {
  const inv = mao === "E", l = ataques.map(a => { const ns = [...a.notas], fx = a.dedos ? [...a.dedos] : null; if (inv) { ns.reverse(); fx?.reverse(); return { ns: ns.map(espelho), fx, a }; } return { ns, fx, a }; });
  if (!l.length) return [];
  // Cada estado guarda os dedos do ataque anterior e do atual.
  let ant = null;
  l.forEach(({ ns, fx, a }, i) => {
    const curto = ns.length > 5 ? [...ns.slice(0, 4), ns[ns.length - 1]] : ns; let ops = COMBOS[curto.length];
    if (fx && ns.length <= 5) { const f = ops.filter(c => c.every((d, k) => !fx[k] || fx[k] === d)); if (f.length) ops = f; }
    const pausa = i ? a.t - l[i - 1].a.fim : 0, dur = i ? Math.max(1e-6, a.t - l[i - 1].a.t) : 1, solto = pausa > dur * 0.3 ? 0.45 : 1, est = [];
    for (const ds of ops) {
      const c0 = parado(curto, ds); if (!ant) { est.push({ ds, ns: curto, c: c0, de: null }); continue; }
      const porDedo = new Map(); // o melhor caminho para cada digitação do ataque anterior
      for (const p of ant) {
        let u = porDedo.get(p.ds); if (!u) porDedo.set(p.ds, (u = { m: solto * mudanca(p.ns, p.ds, curto, ds), c: Infinity, de: null }));
        const c = p.c + u.m + (p.de ? solto * memoria(p.de.ns, p.de.ds, curto, ds) : 0) + c0; if (c < u.c) { u.c = c; u.de = p; }
      }
      for (const u of porDedo.values()) est.push({ ds, ns: curto, c: u.c, de: u.de });
    }
    ant = est;
  });
  const r = []; let x = ant.reduce((p, q) => (q.c < p.c ? q : p)); while (x) { r.push(x.ds); x = x.de; } r.reverse();
  return r.map((ds, i) => { const n = l[i].ns.length, f = n > 5 ? [...ds.slice(0, 4), ...Array(n - 5).fill(4), ds[4]] : [...ds]; return inv ? f.reverse() : f; });
}
/** Espelha a mão esquerda na direita: troca grave por agudo mantendo teclas brancas e pretas (o Ré é o centro da simetria do teclado). */
const espelho = n => 124 - n;

/**
 * Preenche os dedos que faltam numa lista de notas de teclas. Notas que começam juntas formam um ataque.
 * notas: [{ tick, ini, fim, nota, dedo? }] de uma mão só.
 */
export function completarDedos(notas, mao, folga) {
  if (notas.every(n => n.dedo)) return;
  const g = []; for (const n of [...notas].sort((a, b) => a.tick - b.tick || a.nota - b.nota)) { const u = g[g.length - 1]; if (u && n.tick - u[0].tick <= folga) u.push(n); else g.push([n]); }
  g.forEach(x => x.sort((a, b) => a.nota - b.nota));
  digitarTeclas(g.map(x => { const u = x.filter((n, i) => !i || n.nota !== x[i - 1].nota); return { notas: u.map(n => n.nota), t: x[0].ini, fim: Math.max(...x.map(n => n.fim)), dedos: u.map(n => n.dedo) }; }), mao)
    .forEach((ds, i) => { const x = g[i]; let k = -1; x.forEach((n, j) => { if (!j || n.nota !== x[j - 1].nota) k++; n.dedo ??= ds[k]; }); });
}

/**
 * Dedos da mão direita do violão: p no baixo, i e m alternados na melodia, p-i-m-a nos acordes. Só preenche o que falta.
 * notas: [{ tick, c, f, mao, md?, lig? }], com c = 0 na corda mais aguda.
 */
export function completarMaoDireita(notas, folga) {
  const g = []; for (const n of notas.filter(n => n.f !== undefined).sort((a, b) => a.tick - b.tick || b.c - a.c)) { const u = g[g.length - 1]; if (u && n.tick - u[0].tick <= folga) u.push(n); else g.push([n]); }
  let vez = 0;
  for (const x of g) {
    x.sort((a, b) => b.c - a.c); if (x.every(n => n.md || n.lig)) continue;
    let ds; if (x.length === 1) ds = [x[0].mao === "E" ? "p" : "im"[vez++ % 2]];
    else { const polegar = x.length > 3 || x[0].mao === "E" || x[0].c >= 3, r = polegar ? ["i", "m", "a"] : x.length === 2 ? ["i", "m"] : ["i", "m", "a"]; ds = x.map((n, i) => { const k = x.length - i; return polegar ? (i === 0 || k > 3 ? "p" : x.length > 4 ? r[3 - k] : r[i - 1]) : r[i]; }); vez = 0; }
    x.forEach((n, i) => { if (!n.lig) n.md ??= ds[i]; });
  }
}
