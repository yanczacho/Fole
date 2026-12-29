/**
 * Partitura e tablatura: organiza as notas em figuras, desenha as pautas e as tablaturas
 * de teclado, violão e acordeon, e acompanha a música com um cursor.
 */
import { Renderer, Stave, StaveNote, StaveConnector, Voice, Formatter, Beam, Accidental, Tuplet, StaveTie, Fraction, GhostNote, GraceNote, GraceNoteGroup, Annotation, Dot, Barline } from "vexflow/bravura";
import { armadura, nomeDaNota } from "./musica.js";
import { nomeDoBotao, FILEIRAS, BAIXARIAS } from "./mecanica.js";

const U = 24; // unidades por semínima
const mod = (a, n) => ((a % n) + n) % n;

/* ---------- Ritmo ---------- */

/** Converte as notas em figuras por compasso: { ini, dur, notas } em unidades de 1/24 de semínima. */
export function quantizar(notas, compassos, ppq, escala, exata) {
  const porCompasso = compassos.map(c => ({ n: Math.round(((c.num * 4) / c.den) * U), u0: 0 }));
  let s = 0; porCompasso.forEach(c => { c.u0 = s; s += c.n; });
  const pos = (tick, i) => porCompasso[i].u0 + ((tick - compassos[i].tick) / (ppq * escala)) * U;
  const achar = tick => { let a = 0, b = compassos.length - 1; while (a < b) { const c = (a + b + 1) >> 1; compassos[c].tick <= tick + 1 ? (a = c) : (b = c - 1); } return a; };
  // Tempo de uma posição, contado dentro do compasso (num 3/8 os compassos começam no meio de uma semínima).
  const local = u => { let a = 0, b = porCompasso.length - 1; while (a < b) { const c = (a + b + 1) >> 1; porCompasso[c].u0 <= u + 1 ? (a = c) : (b = c - 1); } const t = Math.floor((u - porCompasso[a].u0) / U + 0.04); return { k: `${a}:${t}`, base: porCompasso[a].u0 + t * U }; };
  const lista = notas.map(n => { const i = achar(n.tick), u = pos(n.tick, i); return { n, u, f: u + (n.dur / (ppq * escala)) * U }; });
  // Escolhe, para cada tempo e cada mão, a divisão que melhor explica os ataques.
  const tempos = new Map(); for (const x of lista) { const o = local(x.u), k = x.n.mao + o.k; (tempos.get(k) ?? tempos.set(k, []).get(k)).push(x.u - o.base); }
  const grade = new Map();
  const simples = exata ? [24, 12, 6, 8, 4, 3] : [24, 12, 6, 8, 4];
  for (const [b, todos] of tempos) {
    const fino = todos.filter(x => Math.abs(x - Math.round(x)) < 0.1 && (Math.round(x) === 23 || Math.round(x) === 11 || Math.round(x) === 5)), l = exata && todos.length > fino.length ? todos.filter(x => !fino.includes(x)) : todos; let m = null;
    simples.forEach((g, k) => { const erro = l.reduce((a, x) => a + Math.abs(x - Math.round(x / g) * g), 0) / l.length, c = erro * (exata ? 10 : 1) + k * (exata ? 0.01 : 0.55) + (g === 8 || g === 4 ? (exata ? 0 : 0.5) : 0); if (!m || c < m.c) m = { g, c }; });
    grade.set(b, m.g);
  }
  const gr = (u, mao) => { const o = local(u), g = grade.get(mao + o.k) ?? 12; return o.base + Math.round((u - o.base) / g) * g; };
  for (const x of lista) { const mao = x.n.mao; x.q = Math.max(0, gr(x.u, mao)); const g = grade.get(mao + local(x.q).k) ?? 12; let f = exata ? Math.round(x.f + 0.9) : x.f; const of = local(f), gf = grade.get(mao + of.k) ?? 12, passo = Math.min(g, gf); f = of.base + Math.round((f - of.base) / passo) * passo; x.qf = Math.max(x.q + Math.min(g, 6), f); x.g = g; }
  // Apojaturas: notas curtíssimas logo antes de outra são desenhadas pequenas, presas à nota seguinte.
  if (exata) for (const x of lista) if (x.f - x.u <= 1.6) { const y = lista.find(y => y !== x && y.n.mao === x.n.mao && y.u > x.u && y.u - x.u <= 1.6); if (y) { x.graca = y; x.q = y.q; } }
  return { lista, porCompasso, grade };
}

/** Durações escrevíveis, da maior para a menor: [unidades, figura, pontos, tercina]. */
const FIGURAS = [[96, "w", 0], [72, "h", 1], [48, "h", 0], [36, "q", 1], [24, "q", 0], [18, "8", 1], [12, "8", 0], [9, "16", 1], [6, "16", 0], [3, "32", 0]];
const FIG_T = [[16, "q", 0], [8, "8", 0], [4, "16", 0], [2, "32", 0]];

/** Divide uma duração em figuras que respeitam os tempos do compasso. */
function partir(pos, dur, bar, ternario, tercinas) {
  const r = [], bt = ternario ? 36 : 24;
  while (dur > 0.5) {
    const b = Math.floor(pos / U) * U, emT = tercinas.has(b / U), off = pos - b, resto = bt - (pos % bt);
    let f;
    if (emT && (off % 6 !== 0 || off > 0 || dur < 24)) { const lim = Math.min(dur, U - off); f = FIG_T.find(x => x[0] <= lim + 0.1 && (x[0] !== 16 || off % 8 === 0)) ?? FIG_T[3]; f = [f[0], f[1], f[2], true]; }
    else {
      // Uma nota que começa fora do tempo não atravessa o tempo seguinte, exceto a síncope simples.
      let lim = dur;
      if (pos % bt !== 0) lim = !ternario && pos % 24 === 12 && dur >= 24 && !tercinas.has(b / U + 1) ? Math.min(dur, 24) : Math.min(dur, resto);
      else { let k = pos + bt; while (k < pos + dur) { if (tercinas.has(Math.floor(k / U)) && (pos + dur) - k < 24 && (pos + dur) % 24 !== 0) { lim = k - pos; break; } k += bt; } }
      f = FIGURAS.find(x => x[0] <= lim + 0.1 && (x[0] !== 96 || pos % 96 === 0) && (x[0] !== 48 || ternario ? x[0] !== 48 || pos % 24 === 0 : pos % 48 === 0 || pos % 24 === 0) && !(ternario && (x[0] === 48 && pos % 36 !== 0))) ?? FIGURAS[9];
    }
    r.push({ pos, dur: f[0], fig: f[1], pontos: f[2], t: !!f[3] }); pos += f[0]; dur -= f[0];
  }
  return r;
}

const LET = ["f", "c", "g", "d", "a", "e", "b"];
/** Nome da nota na partitura, com o acidente do tom: ["f#", 4]. */
export function soletrar(nota, tom) {
  const s = armadura(tom) + (tom.menor ? 1 : 0), pc = mod(nota, 12);
  for (let f = s - 3; f <= s + 8; f++) if (mod(f * 7, 12) === pc) {
    const l = LET[mod(f + 1, 7)], a = Math.floor((f + 1) / 7), base = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[l] + a;
    return [l + (a > 0 ? "#".repeat(a) : "b".repeat(-a)), Math.round((nota - base) / 12) - 1];
  }
  return ["c", 4];
}
const ARM = { "-7": "Cb", "-6": "Gb", "-5": "Db", "-4": "Ab", "-3": "Eb", "-2": "Bb", "-1": "F", 0: "C", 1: "G", 2: "D", 3: "A", 4: "E", 5: "B", 6: "F#", 7: "C#" };

/* ---------- Preparação ---------- */

/**
 * Prepara a partitura de uma parte: pautas, vozes e figuras de cada compasso.
 * op: { instr, tom, ppq, escala, exata }.
 */
export function prepararNotacao(notas, compassos, op) {
  const alvo = notas.filter(n => n.papel && n.papel !== "F"), { lista, porCompasso, grade } = quantizar(alvo, compassos, op.ppq, op.escala, op.exata);
  const duas = op.instr !== "violao" && lista.some(x => x.n.mao === "E"), soEsq = duas && !lista.some(x => x.n.mao === "D");
  const pautas = op.instr === "violao" ? [{ clave: "treble", v: ["D", "E"] }] : soEsq ? [{ clave: "bass", v: ["E"] }] : duas ? [{ clave: "treble", v: ["D"] }, { clave: "bass", v: ["E"] }] : [{ clave: "treble", v: ["D"] }];
  const comps = compassos.map((c, i) => ({ i, num: c.num, den: c.den, u0: porCompasso[i].u0, n: porCompasso[i].n, seg: c.seg, vozes: pautas.map(() => []), ataques: new Set() }));
  const tercina = (i, mao) => { const s = new Set(), c = comps[i]; for (let b = 0; b * U < c.n; b++) { const g = grade.get(`${mao}${i}:${b}`); if (g === 8 || g === 4) s.add(b); } return s; };
  const compDe = u => { let a = 0, b = comps.length - 1; while (a < b) { const c = (a + b + 1) >> 1; comps[c].u0 <= u ? (a = c) : (b = c - 1); } return a; };

  pautas.forEach((p, ip) => {
    let grupos = [];
    const mont = (l, voz) => {
      const m = new Map(); for (const x of l) (m.get(x.q) ?? m.set(x.q, []).get(x.q)).push(x);
      const g = [...m.entries()].sort((a, b) => a[0] - b[0]).map(([q, xs]) => ({ q, xs, f: Math.max(...xs.map(x => x.qf)) }));
      g.forEach((x, i) => { const px = g[i + 1]?.q ?? Infinity; x.f = Math.min(x.f, px); if (px - x.f > 0 && px - x.f < (op.exata ? 4 : 12)) x.f = px; x.voz = voz; });
      return g;
    };
    if (p.v.length === 2) grupos = p.v.map((v, k) => mont(lista.filter(x => x.n.mao === v && !x.graca), k)).filter(g => g.length);
    else {
      const l = lista.filter(x => x.n.mao === p.v[0] && !x.graca);
      // Notas graves presas enquanto outras se movem vão para uma segunda voz.
      const qs = [...new Set(l.map(x => x.q))].sort((a, b) => a - b), prox = new Map(qs.map((q, i) => [q, qs[i + 1] ?? Infinity]));
      const presas = op.exata ? l.filter(x => x.qf > prox.get(x.q) + 5 && !x.n.bt) : [];
      grupos = presas.length > 3 ? [mont(l.filter(x => !presas.includes(x)), 0), mont(presas, 1)].filter(g => g.length) : [mont(l, 0)];
    }
    grupos.forEach((g, k) => {
      const seg = comps.map(() => []);
      for (const x of g) { let i = compDe(x.q), a = x.q; while (a < x.f - 0.5 && i < comps.length) { const c = comps[i], b = Math.min(x.f, c.u0 + c.n); seg[i].push({ a: a - c.u0, b: b - c.u0, xs: x.xs, lig: a > x.q, cont: b < x.f }); if (a === x.q) c.ataques.add(a - c.u0); a = b; i++; } }
      seg.forEach((l, i) => {
        const c = comps[i], t = tercina(i, g[0].xs[0].n.mao), tern = c.den === 8 && c.num % 3 === 0, figs = []; let u = 0;
        const pausa = (a, b) => { if (b - a > 0.5) partir(a, b - a, c, tern, t).forEach(f => figs.push({ ...f, pausa: true })); };
        for (const x of l) { pausa(u, x.a); const ps = partir(x.a, x.b - x.a, c, tern, t); ps.forEach((f, j) => figs.push({ ...f, xs: x.xs, ligAntes: j > 0 || x.lig, ligDepois: j < ps.length - 1 || x.cont })); u = x.b; }
        const vazio = !l.length; if (!vazio) pausa(u, c.n);
        if (!vazio || k === 0) c.vozes[ip].push({ voz: g[0].voz, vazio, figs, sozinha: grupos.length === 1 });
      });
    });
    if (!grupos.length) comps.forEach(c => c.vozes[ip].push({ voz: 0, vazio: true, figs: [], sozinha: true }));
  });
  return { comps, pautas, lista, op };
}

/* ---------- Desenho ---------- */

const NS = "http://www.w3.org/2000/svg";
const el = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt !== undefined) e.textContent = txt; return e; };

/** Altura do bloco de tablatura de cada instrumento e as linhas que ele usa. */
function linhasTab(instr, prep, op) {
  if (instr === "violao") return { tipo: "violao", linhas: ["Mi", "Si", "Sol", "Ré", "Lá", "Mi"].map((n, i) => ({ n: op.nomes === "c" ? ["E", "B", "G", "D", "A", "E"][i] : n })), passo: 13 };
  const mao = m => { const o = new Set(prep.lista.filter(x => x.n.mao === m && !x.n.bt).map(x => Math.floor(x.n.nota / 12))); if (!o.size) return []; const r = []; for (let k = Math.max(...o); k >= Math.min(...o); k--) r.push({ oit: k, mao: m, n: `${op.nomes === "c" ? "C" : "Dó"} ${k - 1}` }); return r; };
  const d = mao("D"), linhas = [...d];
  if (instr === "acordeon") { const us = new Set(prep.lista.filter(x => x.n.bt).map(x => x.n.bt.f)); BAIXARIAS[op.baixos].fileiras.filter(f => us.has(f)).forEach((f, i) => linhas.push({ fil: f, n: FILEIRAS[f], salto: i === 0 && d.length })); mao("E").forEach((x, i) => linhas.push({ ...x, salto: i === 0 && linhas.length })); }
  else mao("E").forEach((x, i) => linhas.push({ ...x, salto: i === 0 && d.length }));
  return { tipo: instr, linhas: linhas.length ? linhas : [{ n: "" }], passo: 17 };
}

/** Cria o painel de partitura e tablatura dentro de um elemento. */
export class Notacao {
  constructor(caixa, aoClicar) {
    this.caixa = caixa; this.aoClicar = aoClicar; this.sis = []; this.cursor = document.createElement("div"); this.cursor.className = "cursor-notacao"; this.usuarioRolou = 0;
    caixa.addEventListener("wheel", () => (this.usuarioRolou = performance.now()), { passive: true });
    caixa.addEventListener("pointerdown", () => (this.usuarioRolou = performance.now()));
    caixa.addEventListener("click", e => { const s = this.sis.find(s => s.div.contains(e.target)); if (!s) return; const r = s.div.getBoundingClientRect(), x = (e.clientX - r.left) / this.zoom; this.desenhar(s); const c = s.xs.find((c, i) => x < (s.xs[i + 1]?.x0 ?? Infinity)); if (c) this.aoClicar(c.seg); });
    caixa.addEventListener("scroll", () => this.visiveis(), { passive: true });
  }

  /** Recebe a música preparada e divide em linhas que cabem na largura. op: { partitura, tablatura, instr, tom, nomes, baixos, dedos, zoom } */
  montar(prep, op) {
    this.prep = prep; this.op = op; this.ev = this.marcos(prep); this.ligas = new Map(); this.tab = op.tablatura ? linhasTab(op.instr, prep, op) : null;
    const nP = prep.pautas.length, margem = 58 + (op.tablatura && op.instr === "acordeon" ? 32 : 0) + (op.partitura ? 34 + Math.abs(armadura(op.tom)) * 10 : 0);
    const sobra = op.partitura && op.dedos ? this.sobra(prep, op) : { cima: 0, baixo: 0 }, altP = sobra.cima + sobra.baixo + (op.partitura ? (nP === 2 ? 212 : op.instr === "violao" ? 138 : 122) : 0), saltos = this.tab ? this.tab.linhas.filter(l => l.salto).length : 0, altT = this.tab ? (this.tab.linhas.length - 1) * this.tab.passo + saltos * 10 + 44 : 0;
    this.alt = altP + altT; this.altP = altP; this.sobe = sobra.cima; this.margem = margem; this.esq = op.tablatura && op.instr === "acordeon" ? 72 : 40;
    const larg = c => { const at = c.ataques.size, dens = this.tab && !op.partitura && this.tab.tipo !== "violao" ? 27 : 24; return Math.max(70, 26 + at * (op.dedos ? dens + 2 : dens)); };
    // Um sistema inteiro precisa caber na altura escolhida; se não couber, a partitura encolhe até um limite legível.
    this.zoom = Math.min(op.zoom ?? 1, Math.max(0.72, ((op.altura || 9999) - 16) / this.alt)); const maiorComp = Math.max(...prep.comps.map(c => larg(c))) + margem + 30; this.zoom = Math.min(this.zoom, Math.max(0.5, this.caixa.clientWidth / maiorComp)); const L = Math.max(320, this.caixa.clientWidth / this.zoom - 26); this.largura = L;
    this.sis = []; let i = 0; this.caixa.replaceChildren(this.cursor);
    while (i < prep.comps.length) {
      let s = 0, j = i; while (j < prep.comps.length && (j === i || s + larg(prep.comps[j]) <= L - margem) && j - i < 8) s += larg(prep.comps[j++]);
      const div = document.createElement("div"); div.className = "sistema"; div.style.height = this.alt * this.zoom + "px"; this.caixa.append(div);
      const ult = j >= prep.comps.length, usado = ult && s < (L - margem) * 0.7 ? s * 1.25 : L - margem;
      this.sis.push({ de: i, ate: j, div, larg: prep.comps.slice(i, j).map(c => (larg(c) / s) * usado) }); i = j;
    }
    this.atual = -1; this.visiveis();
  }

  /** Altura extra que os dedos dos acordes pedem acima e abaixo das pautas. */
  sobra(prep, op) {
    const vio = op.instr === "violao", ult = prep.pautas.length - 1, r = { cima: 0, baixo: 0 }, passo = q => { const [l, o] = soletrar((q.n.bt ? q.n.esc : q.n.nota) + (vio ? 12 : 0), op.tom); return "cdefgab".indexOf(l[0]) + 7 * o; };
    for (const c of prep.comps) c.vozes.forEach((vs, ip) => vs.forEach(v => (v.figs ?? []).forEach(f => {
      if (f.pausa || f.ligAntes) return; const xs = f.xs.filter(q => !(q.n.bt && !q.n.esc) && Number.isFinite(q.n.nota)), nd = Math.min(5, xs.filter(q => q.n.dedo).length); if (!nd || (vio && xs.length > 3)) return;
      const ps = xs.map(passo), grave = prep.pautas[ip].clave === "bass", baixo = grave || (v.voz && !v.sozinha), linha = grave ? 26 : 38; // Lá3 e Fá5, as linhas de cima
      if (!baixo && ip === 0) { const alto = Math.max(...ps), y = (alto - linha) * 5, haste = !v.sozinha ? 42 : alto < linha - 2 ? 35 : 0; r.cima = Math.max(r.cima, y + haste + nd * 13 - (vio ? 56 : 40)); }
      if (baixo && ip === ult) { const fundo = Math.min(...ps), y = (linha - 8 - fundo) * 5, haste = !v.sozinha ? 42 : fundo > linha - 5 ? 35 : 0; r.baixo = Math.max(r.baixo, y + haste + nd * 13 - (vio ? 24 : 34)); }
    })));
    r.cima = Math.min(70, Math.max(0, Math.round(r.cima))); r.baixo = Math.min(70, Math.max(0, Math.round(r.baixo))); return r;
  }

  visiveis() { const a = this.caixa.scrollTop - 400, b = a + this.caixa.clientHeight + 1000, h = this.alt * this.zoom + 10; this.sis.forEach((s, i) => { const y = i * h; if (y + h > a && y < b) this.desenhar(s); }); }

  desenhar(s) {
    if (s.pronto) return; s.pronto = true; const { prep, op } = this, W = this.largura + 20;
    const caixa = document.createElement("div"); s.div.append(caixa); let svg, x = 6, xs = [];
    if (op.partitura) {
      const r = new Renderer(caixa, Renderer.Backends.SVG); r.resize(W, this.alt); const ctx = r.getContext(); ctx.setFillStyle("currentColor"); ctx.setStrokeStyle("currentColor"); svg = caixa.querySelector("svg"); this.pautas(ctx, s, xs);
    } else {
      svg = el("svg", { width: W, height: this.alt }); caixa.append(svg); x = this.margem;
      s.larg.forEach((l, k) => { const c = prep.comps[s.de + k], at = [...c.ataques].sort((a, b) => a - b), m = new Map(); const uu = at.length ? at : [0]; uu.forEach((u, i) => m.set(u, x + 16 + (i * (l - 22)) / uu.length)); xs.push({ c, x0: x, x1: x + l, m, seg: c.seg }); x += l; });
    }
    svg.setAttribute("width", W * this.zoom); svg.setAttribute("height", this.alt * this.zoom); svg.setAttribute("viewBox", `0 0 ${W} ${this.alt}`); svg.style.width = svg.style.height = "";
    if (this.tab) this.tablatura(svg, s, xs);
    s.xs = xs;
  }

  pautas(ctx, s, xs) {
    const { prep, op } = this, arm = ARM[armadura(op.tom)], vio = op.instr === "violao", ant = this.ligas ??= new Map(); let x = this.esq;
    s.larg.forEach((l, k) => {
      const c = prep.comps[s.de + k], pri = k === 0, w = l + (pri ? this.margem - this.esq : 0), antC = prep.comps[s.de + k - 1], ultimo = s.de + k === prep.comps.length - 1;
      const pautas = prep.pautas.map((p, ip) => {
        const st = new Stave(x, (vio ? 22 : 6) + this.sobe + ip * 92, w, { spacingBetweenLinesPx: 10 });
        if (pri) { vio ? st.addClef("treble", "default", "8vb") : st.addClef(p.clave); st.addKeySignature(arm); }
        if (!antC || antC.num !== c.num || antC.den !== c.den) st.addTimeSignature(`${c.num}/${c.den}`);
        if (ultimo) st.setEndBarType(Barline.type.END);
        return st;
      });
      const ini = Math.max(...pautas.map(p => p.getNoteStartX())); pautas.forEach(p => p.setNoteStartX(ini)); pautas.forEach(p => p.setContext(ctx).draw());
      // Número do compasso em cinza e itálico, para não se confundir com os dedos.
      ctx.save(); ctx.setFillStyle("#6f7a76"); ctx.setFont("Georgia, serif", 8.5, "normal", "italic"); ctx.fillText(String(c.i + 1), x + (pri ? -2 : 3), pautas[0].getYForLine(0) - 5); ctx.restore();
      if (pautas.length === 2) { if (pri) { new StaveConnector(pautas[0], pautas[1]).setType("brace").setContext(ctx).draw(); new StaveConnector(pautas[0], pautas[1]).setType("singleLeft").setContext(ctx).draw(); } new StaveConnector(pautas[0], pautas[1]).setType(ultimo ? "boldDoubleRight" : "singleRight").setContext(ctx).draw(); }
      const m = new Map(), todas = [], feixes = [], tuplas = [], ligas = [], porPauta = pautas.map(() => []);
      c.vozes.forEach((vs, ip) => vs.forEach(v => {
        const clave = prep.pautas[ip].clave, notas = [], dir = v.sozinha ? 0 : v.voz ? -1 : 1;
        if (v.vazio) { const r = new StaveNote({ keys: [clave === "bass" ? "d/3" : "b/4"], duration: "wr", alignCenter: true, clef: clave }); const vz = new Voice({ numBeats: c.num, beatValue: c.den }).setStrict(false).addTickables([r]); r.v = true; porPauta[ip].push(vz); todas.push({ vz, notas: [r], figs: [] }); return; }
        for (const f of v.figs) {
          let nt; const dur = f.fig + (f.pontos ? "d" : "");
          if (f.pausa) { if (v.voz) nt = new GhostNote({ duration: dur }); else { nt = new StaveNote({ keys: [clave === "bass" ? "d/3" : "b/4"], duration: dur + "r", clef: clave }); if (f.pontos) Dot.buildAndAttach([nt], { all: true }); } }
          else {
            const vistos = new Set(), xsn = f.xs.filter(q => !(q.n.bt && !q.n.esc)).map(q => ({ q, h: (q.n.bt ? q.n.esc : q.n.nota) + (vio ? 12 : 0) })).filter(q => !vistos.has(q.h) && vistos.add(q.h)).sort((a, b) => a.h - b.h);
            const sol = xsn.map(q => soletrar(q.h, op.tom)); nt = new StaveNote({ keys: sol.map(([n, o]) => `${n}/${o}`), duration: dur, clef: clave, autoStem: !dir, ...(dir ? { stemDirection: dir } : {}) });
            if (f.pontos) Dot.buildAndAttach([nt], { all: true });
            const ac = xsn.map(q => q.q.n.bt).find(b => b && "Mm7d".includes(b.f)); if (ac && !f.ligAntes) nt.addModifier(new Annotation({ M: "M", m: "m", 7: "7", d: "dim" }[ac.f]).setFont("Sofia Sans Semi Condensed, sans-serif", 11, "bold").setVerticalJustification(Annotation.VerticalJustify.TOP), 0);
            // Dedos: em cima na clave de Sol, embaixo na de Fá e na segunda voz, na mesma ordem das notas do acorde.
            if (op.dedos && !f.ligAntes && xsn.length <= (vio ? 3 : 5)) { const baixo = clave === "bass" || (v.voz && !v.sozinha), l = xsn.map((q, i) => [q.q.n.dedo, i]).filter(([d]) => d); if (l.length) nt.dedos = { baixo, l: l.map(([d]) => d) }; }
            const gr = f.ligAntes ? [] : prep.lista.filter(q => q.graca && f.xs.includes(q.graca)); if (gr.length) nt.addModifier(new GraceNoteGroup([new GraceNote({ keys: [...new Set(gr.map(q => soletrar(q.n.nota + (vio ? 12 : 0), op.tom)).map(([a, o]) => `${a}/${o}`))], duration: "8", slash: true, clef: clave })]).beamNotes(), 0);
            f.xs.forEach(q => { const u = f.pos; if (!f.ligAntes) m.set(u, null); });
            if (f.ligAntes || f.ligDepois) ligas.push({ nt, f, ip, voz: v.voz });
          }
          nt.fg = f; notas.push(nt);
        }
        const vz = new Voice({ numBeats: c.num, beatValue: c.den }).setStrict(false).addTickables(notas); porPauta[ip].push(vz); todas.push({ vz, notas, figs: v.figs });
        // Tercinas e sextinas: agrupa as figuras do mesmo tempo.
        const tt = new Map(); notas.forEach(n => { if (n.fg.t) { const b = Math.floor(n.fg.pos / U); (tt.get(b) ?? tt.set(b, []).get(b)).push(n); } });
        for (const g of tt.values()) { const soma = g.reduce((a, n) => a + n.fg.dur, 0), sexta = g.some(n => n.fg.dur <= 4); if (soma >= 7) tuplas.push(new Tuplet(g, sexta ? { numNotes: 6, notesOccupied: 4 } : { numNotes: 3, notesOccupied: 2 })); }
        const grupos = c.den === 8 ? [new Fraction(3, 8)] : [new Fraction(1, 4)];
        feixes.push(...Beam.generateBeams(notas.filter(n => !(n instanceof GhostNote)), { groups: grupos, ...(dir ? { stemDirection: dir, maintainStemDirections: true } : {}) }));
      }));
      pautas.forEach((p, ip) => porPauta[ip].length && Accidental.applyAccidentals(porPauta[ip], arm));
      const fm = new Formatter(); porPauta.forEach(v => v.length && fm.joinVoices(v)); fm.format(porPauta.flat(), Math.max(30, x + w - ini - 14));
      porPauta.forEach((vs, ip) => vs.forEach(v => v.draw(ctx, pautas[ip]))); feixes.forEach(b => b.setContext(ctx).draw()); tuplas.forEach(t => t.setContext(ctx).draw());
      if (op.dedos) todas.forEach(({ notas }) => notas.forEach(nt => nt.dedos && this.dedos(ctx, nt)));
      todas.forEach(({ notas }) => notas.forEach(n => { if (n.fg && !n.fg.pausa && !n.fg.ligAntes && !(n instanceof GhostNote)) m.set(n.fg.pos, Math.min(m.get(n.fg.pos) ?? Infinity, n.getAbsoluteX() + 6)); }));
      // Ligaduras dentro da linha; as que atravessam a quebra são desenhadas pela metade.
      ligas.forEach(({ nt, f, ip, voz }) => {
        const ch = ip + ":" + voz, idx = nt.getKeys().map((_, i) => i);
        if (f.ligAntes) { const a = ant.get(ch); const de = a && a.s === s ? a.nt : null, n = Math.min(idx.length, de ? de.getKeys().length : idx.length); try { new StaveTie({ firstNote: de, lastNote: nt, firstIndexes: idx.slice(0, n), lastIndexes: idx.slice(0, n) }).setContext(ctx).draw(); } catch { /* sem ligadura */ } }
        if (f.ligDepois) { ant.set(ch, { nt, s }); if (k === s.larg.length - 1 && f.pos + f.dur >= c.n - 0.5) try { new StaveTie({ firstNote: nt, lastNote: null, firstIndexes: idx, lastIndexes: idx }).setContext(ctx).draw(); } catch { /* sem ligadura */ } }
      });
      for (const [u, v] of m) if (v === null || !Number.isFinite(v)) m.delete(u);
      xs.push({ c, x0: x, x1: x + w, xn: ini, m, seg: c.seg }); x += w;
    });
  }

  /** Escreve os dedos fora da haste e do feixe, na mesma ordem das notas do acorde. */
  dedos(ctx, nt) {
    const { baixo, l } = nt.dedos, ys = nt.getYs(), h = nt.getStemDirection() && nt.hasStem() ? nt.getStemExtents() : null, st = nt.getStave(), x = nt.getAbsoluteX() + 6;
    const hs = h ? [h.topY, h.baseY] : [], P = 13; ctx.save(); ctx.setFont("Sofia Sans Semi Condensed, sans-serif", 10.5, "bold");
    const y = baixo ? Math.max(...ys.map(v => v + 6), ...hs, st.getYForLine(4)) + 12 : Math.min(...ys.map(v => v - 6), ...hs, st.getYForLine(0)) - 5;
    const ordem = baixo ? [...l].reverse() : l; // do mais perto da nota para fora
    ordem.forEach((d, i) => { const t = String(d); ctx.fillText(t, x - ctx.measureText(t).width / 2, baixo ? y + i * P : y - i * P); }); ctx.restore();
  }

  tablatura(svg, s, xs) {
    const { prep, op, tab } = this, y0 = this.altP + 20, g = el("g", { class: "tab" }); svg.append(g); let y = y0; const ys = tab.linhas.map((l, i) => { if (i) y += tab.passo + (l.salto ? 10 : 0); return y; });
    const X0 = xs[0].x0, X1 = xs[xs.length - 1].x1;
    tab.linhas.forEach((l, i) => { g.append(el("line", { x1: X0, x2: X1, y1: ys[i], y2: ys[i], class: "l" })); if (l.n) g.append(el("text", { x: X0 - 6, y: ys[i] + 3.5, class: "rot", "text-anchor": "end" }, l.n)); });
    const topo = ys[0], fundo = ys[ys.length - 1];
    xs.forEach((c, k) => { g.append(el("line", { x1: c.x0, x2: c.x0, y1: topo, y2: fundo, class: "b" })); if (k === xs.length - 1) g.append(el("line", { x1: c.x1, x2: c.x1, y1: topo, y2: fundo, class: "b" })); if (!op.partitura) g.append(el("text", { x: c.x0 + 2, y: topo - 9, class: "num" }, c.c.i + 1)); });
    const ini = prep.comps[s.de].u0, fim = prep.comps[s.ate - 1].u0 + prep.comps[s.ate - 1].n;
    const vistos = new Set(), pes = new Map();
    for (const q of prep.lista) {
      if (q.q < ini || q.q >= fim) continue; const c = xs.find(c => q.q < c.c.u0 + c.c.n), px = c.m.get(q.q - c.c.u0); if (px === undefined || !Number.isFinite(px)) continue;
      const n = q.n; let li, t, tam = 12, cls = n.mao;
      if (tab.tipo === "violao") { if (n.f === undefined) continue; li = n.c; t = String(n.f); }
      else if (n.bt && tab.tipo === "acordeon") { const id = `${q.q}|${n.bt.f}|${n.bt.col}`; if (vistos.has(id)) continue; vistos.add(id); li = tab.linhas.findIndex(l => l.fil === n.bt.f); t = nomeDoBotao({ f: n.bt.f === "C" ? "C" : "B", col: n.bt.col }, op.nomes === "c" ? "c" : "do"); }
      else { li = tab.linhas.findIndex(l => l.mao === n.mao && l.oit === Math.floor(n.nota / 12)); t = nomeDaNota(n.nota, op.tom, op.nomes === "c" ? "c" : "do"); tam = t.length > 3 ? 10 : 11.5; }
      if (li < 0) continue; const w = t.length * tam * 0.5 + 3;
      g.append(el("rect", { x: px - w / 2, y: ys[li] - 7, width: w, height: 14, class: "fundo" }), el("text", { x: px, y: ys[li] + tam * 0.35, class: "n " + cls, "text-anchor": "middle", "font-size": tam }, t));
      if (tab.tipo === "violao" && n.md && op.dedos) { const k = `${q.q}`, ja = pes.get(k); if (ja) { ja.textContent = [...new Set([...ja.textContent, n.md])].sort((a, b) => "pima".indexOf(a) - "pima".indexOf(b)).join(""); continue; } const z = el("text", { x: px, y: fundo + 16, class: "dedo", "text-anchor": "middle" }, n.md); pes.set(k, z); g.append(z); }
      else if (n.bt && tab.tipo === "acordeon" && n.dedo && op.dedos) { const k = `${q.q}`, ja = pes.get(k); if (ja) ja.textContent += "-" + n.dedo; else { const z = el("text", { x: px, y: fundo + 16, class: "dedo", "text-anchor": "middle" }, n.dedo); pes.set(k, z); g.append(z); } }
      else if (tab.tipo === "violao" && n.lig) g.append(el("text", { x: px, y: fundo + 16, class: "dedo", "text-anchor": "middle" }, "lig."));
    }
  }

  /** Lista os momentos em que o cursor muda de lugar: cada ataque, e o começo dos compassos sem ataque. */
  marcos(prep) {
    const l = new Map(); let a = 0;
    for (const x of [...prep.lista].sort((p, q) => p.q - q.q)) { if (x.graca) continue; while (a + 1 < prep.comps.length && prep.comps[a + 1].u0 <= x.q) a++; const e = l.get(x.q); if (e) e.seg = Math.min(e.seg, x.n.ini); else l.set(x.q, { seg: x.n.ini, comp: a, u: x.q - prep.comps[a].u0 }); }
    for (const c of prep.comps) if (!l.has(c.u0)) l.set(c.u0, { seg: c.seg, comp: c.i, u: null });
    return [...l.values()].sort((p, q) => p.seg - q.seg || p.comp - q.comp);
  }

  /** Posição horizontal de um marco dentro da linha dele. */
  xDoMarco(e) { const s = this.sis.find(s => e.comp < s.ate); this.desenhar(s); const c = s.xs[e.comp - s.de], x = e.u === null ? undefined : c.m.get(e.u); return { s, x: x ?? (c.xn ?? c.x0) + 14 }; }

  /**
   * Põe o cursor sobre a nota que está soando e rola a página para a linha dela.
   * Ele fica parado na nota e desliza para a próxima logo antes do ataque, chegando junto com o som. veloc é a velocidade da música.
   */
  posicao(seg, tocando, veloc = 1) {
    if (!this.prep || !this.sis.length || !this.caixa.clientHeight) return;
    const l = this.ev, n = l.length; let a = 0, b = n - 1; while (a < b) { const c = (a + b + 1) >> 1; l[c].seg <= seg + 1e-3 ? (a = c) : (b = c - 1); }
    const p = this.xDoMarco(l[a]), k = this.sis.indexOf(p.s); let x = p.x; const px = l[a + 1];
    if (px && tocando) { const passo = Math.min(0.07 * veloc, (px.seg - l[a].seg) * 0.3), f = px.seg - seg; if (f < passo) { const q = this.xDoMarco(px); if (q.s === p.s) x += (q.x - x) * (1 - f / passo); } }
    this.cursor.style.width = 18 * this.zoom + "px"; this.cursor.style.transform = `translate(${(x - 9) * this.zoom}px, ${p.s.div.offsetTop + 4}px)`; this.cursor.style.height = this.alt * this.zoom - 8 + "px";
    if (k !== this.atual) { const pri = this.atual < 0; this.atual = k; if (pri || tocando || performance.now() - this.usuarioRolou > 1500) this.caixa.scrollTo({ top: Math.max(0, p.s.div.offsetTop - 2), behavior: pri || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); this.visiveis(); }
  }
}
