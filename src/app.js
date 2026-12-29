/**
 * Programa principal: liga as telas, os ajustes de cada música, os dois painéis de instrumento, o som e o armazenamento.
 */
import { lerMidi } from "./midi.js";
import * as M from "./musica.js";
import { Motor, Som } from "./motor.js";
import { desenharLinha, ehPreta, aplicarTema } from "./tela.js";
import { criarFoleInicio, criarFoleMenu, abrirFole } from "./fole.js";
import { ultimaNota, TEMPO } from "./vinheta.js";
import { desenharPista } from "./pistas.js";
import { TEMAS } from "./temas.js";
import { INSTRUMENTOS } from "./mecanica.js";
import { ESCALAS } from "./teoria.js";
import { pecaParaMusica } from "./peca.js";
import { faixaDoInstrumento, vistaDoInstrumento, adaptarPeca, versaoAcompanhamento } from "./adaptar.js";
import { Notacao, prepararNotacao } from "./notacao.js";
import { mostrarAprender, montarPeca, nomeDoNivel, TIPOS } from "./aprender.js";
import { FAMILIAS, nomeDoInstrumento } from "./instrumentos.js";
import { BasicSoundBank, SoundBankLoader } from "spessasynth_core";
import * as G from "./armazenamento.js";

const $ = id => document.getElementById(id);
const som = new Som(), motores = [new Motor(som), new Motor(som)];
const VISTA = { pista: true, partitura: true, tablatura: false, corte: 0.46 };
const PADRAO = {
  teclas: 61, primeira: 36, nomes: "do", espaco: 150, verFundo: false, volume: 0.8, metronomo: false, contar: true, somMao: 1,
  tema: "garrafa", menu: true, sinc: 0, baixos: 80, escola: 4, ampliar: false, dedos: true, fole: true, somFole: true, zoomFolha: 1, modo: "um", divisao: "lado", corte: 0.5, instr: ["teclado", "violao"], vistas: [VISTA, VISTA], papeis: ["mel", "aco"], soa: "0",
  aprender: { instr: "teclado", cat: "escalas", nivel: 0 }, recente: null,
};
const TAMANHOS = [[25, "2 oitavas (25 teclas)"], [37, "3 oitavas (37 teclas)"], [49, "4 oitavas (49 teclas)"], [61, "5 oitavas (61 teclas)"], [73, "6 oitavas (73 teclas)"], [76, "6 oitavas e meia (76 teclas)"], [88, "7 oitavas e meia (88 teclas)"]];
let prefs = structuredClone(PADRAO), foco = 0, linhaSuja = true, lacoTemp = null, tela = "inicio";

const base64 = id => { const el = $(id), s = atob(el.textContent.trim()); el.textContent = ""; const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
const relogio = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };

let timerRecado;
/** Mostra uma mensagem curta na parte de baixo da tela. */
function avisar(texto) { const r = $("recado"); r.textContent = texto; r.hidden = false; clearTimeout(timerRecado); timerRecado = setTimeout(() => (r.hidden = true), 6000); }

/* ---------- Painéis: um para cada instrumento na tela ---------- */

/** Um painel guarda a música aberta nele, o instrumento e os elementos da tela. */
const paineis = [0, 1].map(i => ({ i, musica: null, cfg: null, reg: null, peca: null, notas: [], vista: [], compassos: [], maiorNota: 0, base: 0 }));
const junto = () => prefs.modo === "juntos" || prefs.modo === "comparar";
const dois = () => prefs.modo !== "um";
/** Painel que recebe os ajustes de tom, trecho e velocidade: o primeiro quando os dois tocam a mesma música. */
const S = () => (junto() ? paineis[0] : paineis[foco]);
/** Painel em foco, que recebe os ajustes do instrumento. */
const F = () => paineis[dois() ? foco : 0];
const motorDe = p => motores[prefs.modo === "separados" ? p.i : 0];
const motor = () => motorDe(S());
const instrDe = p => prefs.instr[p.i];
const estilo = () => (prefs.nomes === "c" ? "c" : "do");
const tomDe = p => M.tomAtual(p.cfg);
const grupo = p => (junto() ? paineis : [p]);
const faixa = p => faixaDoInstrumento(instrDe(p), prefs);

/* ---------- Músicas ---------- */

/** Cria os ajustes iniciais de uma música recém-aberta. */
function ajustesIniciais(musica) {
  const sug = musica.papeis ? structuredClone(musica.papeis) : M.sugerirPapeis(musica.partes, prefs.primeira, prefs.teclas);
  for (const p of musica.partes) Object.assign(sug[p.id], { volume: 1, instrumento: null });
  return { transp: 0, tom: { ...musica.estimado }, partes: sug, praticar: "DE", velocidade: 100, laco: null, lacoLigado: false, formula: "", desloc: 0, modo: "", outra: false, grafia: null };
}
const mesclar = (ini, a) => ({ ...ini, ...a, partes: Object.fromEntries(Object.entries(ini.partes).map(([id, x]) => [id, { ...x, ...a?.partes?.[id] }])) });

/** Recebe arquivos escolhidos ou arrastados, guarda todos e abre o primeiro. */
async function receberArquivos(arquivos) {
  let primeira = null; const ruins = [];
  for (const f of arquivos) {
    try {
      const bytes = new Uint8Array(await f.arrayBuffer()), id = G.identificar(bytes), musica = M.prepararMusica(lerMidi(bytes));
      const antiga = await G.obterMusica(id);
      const reg = { ...antiga, id, nome: antiga?.nome ?? f.name.replace(/\.(midi?|kar|rmi)$/i, "").replace(/_/g, " ").trim(), bytes, duracao: musica.duracao, usadaEm: Date.now() - (primeira ? 1 : 0), ajustes: antiga?.ajustes ?? ajustesIniciais(musica) };
      await G.salvarMusica(reg);
      primeira ??= { reg, musica };
    } catch (e) { console.error(e); ruins.push(`${f.name}: ${e.message}`); }
  }
  if (ruins.length) avisar(ruins.join(" "));
  if (primeira) abrirMusica(primeira.reg, primeira.musica);
}

/** Abre um MIDI no estúdio, no painel em foco, com os ajustes guardados. */
function abrirMusica(reg, musica = M.prepararMusica(lerMidi(reg.bytes))) {
  const p = S(); motorDe(p).pausar();
  Object.assign(p, { reg, musica, peca: null, cfg: mesclar(ajustesIniciais(musica), reg.ajustes), ordem: undefined });
  prefs.recente = { tipo: "midi", id: reg.id, nome: reg.nome }; aoAbrir(p); reg.usadaEm = Date.now(); guardar();
}

/** Nome dos ajustes guardados de uma peça. As terças foram refeitas na 1.1.2 e não herdam ajustes das antigas. */
const chavePeca = p => `peca:${p.id}${p.cat === "tercas" ? ":2" : ""}`;

/** Abre um exercício ou uma música do módulo Aprender no painel em foco. */
async function abrirPeca(peca) {
  const p = S(); motorDe(p).pausar();
  if (p.i === 0 || !dois()) prefs.instr[p.i] = peca.instr; else prefs.instr[p.i] = peca.instr;
  const musica = pecaParaMusica(peca), aj = await G.ler(chavePeca(peca));
  Object.assign(p, { reg: null, musica, peca, cfg: { ...mesclar(ajustesIniciais(musica), aj), tom: { ...peca.tom } }, ordem: undefined }); // o tom original vem sempre da peça
  Object.assign(prefs.aprender, { instr: peca.instr, cat: peca.cat, nivel: peca.nivel });
  prefs.recente = { tipo: "peca", instr: peca.instr, cat: peca.cat, nivel: peca.nivel, n: peca.n, nome: `${peca.titulo}, ${INSTRUMENTOS[peca.instr].nome.toLowerCase()}` }; aoAbrir(p);
}

/** Passos comuns depois de abrir uma música. */
function aoAbrir(p) {
  outrasAbertas = false;
  const m = motorDe(p); m.parada = 0; m.definirVelocidade(p.cfg.velocidade / 100); guardarPrefs();
  irPara("estudio"); recompor(p, true); mostrarTudo();
}

/** O que o painel toca no modo Juntos: tudo, a melodia ou o acompanhamento. Exercícios são sempre tocados inteiros. */
const papelDe = p => (prefs.modo === "juntos" && (paineis[0].peca ? paineis[0].peca.cat === "musicas" : true) ? prefs.papeis[p.i] : "tudo");
/** Troca o arranjo do violão conforme ele faça a música inteira ou só o acompanhamento. */
function ajustarArranjo(p) {
  const quer = papelDe(p) === "aco"; if (!p.peca || p.peca.instr !== "violao" || p.peca.cat !== "musicas" || !!p.peca.aco === quer) return;
  p.peca = versaoAcompanhamento(p.peca, quer); p.musica = pecaParaMusica(p.peca); const ini = ajustesIniciais(p.musica);
  if (p.i === 1 && junto()) p.partesDeriv = ini.partes; p.cfg = mesclar(ini, p.cfg); p.ordem = undefined;
}

/** Prepara o segundo painel quando os dois tocam a mesma música: mesmo tom, trecho e andamento no outro instrumento. */
function derivarSegundo() {
  const [a, b] = paineis; if (!a.musica) { b.musica = null; return; }
  ajustarArranjo(a);
  const chave = [a.peca?.id ?? a.reg?.id, instrDe(b), prefs.baixos, a.peca ? 1 : 0].join("|");
  if (a.peca) {
    if (b.chave !== chave) { const pc = adaptarPeca(a.peca, instrDe(b), prefs.baixos), musica = pecaParaMusica(pc); Object.assign(b, { musica, peca: pc, reg: null, chave, partesDeriv: null }); }
    ajustarArranjo(b); b.partesDeriv ??= ajustesIniciais(b.musica).partes; b.cfg = { ...a.cfg, partes: b.partesDeriv, praticar: b.praticar ?? "DE" };
  } else {
    if (b.chave !== chave) { b.oit = {}; b.chave = chave; } Object.assign(b, { musica: a.musica, peca: null, reg: a.reg });
    b.cfg = { ...a.cfg, praticar: b.praticar ?? "DE", partes: Object.fromEntries(Object.entries(a.cfg.partes).map(([id, x]) => [id, { ...x, oitava: x.oitava + (b.oit[id] ?? 0), instrumento: "DEX".includes(x.papel) ? { banco: 0, programa: INSTRUMENTOS[instrDe(b)].programa } : x.instrumento }])) };
  }
}

/** Troca o instrumento de um painel. Em Aprender, abre a versão do mesmo exercício para o novo instrumento. */
function trocarInstrumento(p, instr) {
  if (instr === instrDe(p)) return; prefs.instr[p.i] = instr; guardarPrefs();
  if (p.peca && !(junto() && p.i === 1)) { const pc = montarPeca(instr, p.peca.cat, p.peca.nivel, p.peca.n, prefs.baixos), pos = motorDe(p).posicao(), tocava = motorDe(p).tocando; return abrirPeca(pc).then(() => { if (!tocava && pc.cat === "musicas") motorDe(p).irPara(pos); }); }
  if (p.musica || junto()) { recompor(p, true); mostrarTudo(); } else montarPaineis();
}

let timerGuardar;
/** Guarda os ajustes da música aberta, com uma pequena espera para não gravar a cada clique. */
function guardar() { const { reg, cfg, peca } = S(); clearTimeout(timerGuardar); timerGuardar = setTimeout(() => { if (reg) { reg.ajustes = cfg; G.salvarMusica(reg); } else if (peca) G.gravar(chavePeca(peca), cfg); }, 300); }
function guardarPrefs() { G.gravar("preferencias", prefs); }

/* ---------- Telas ---------- */

/** Vai para uma das telas: inicio, treinar, aprender ou estudio. */
async function irPara(t) {
  if (t !== "estudio") { som.pausarTudo(); botaoTocar(); }
  tela = document.body.dataset.tela = t;
  const atualModulo = t === "estudio" ? (S().peca ? "aprender" : "treinar") : t;
  document.querySelectorAll(".abas button").forEach(b => b.setAttribute("aria-current", String(b.dataset.ir === atualModulo)));
  document.querySelectorAll(".destino").forEach(d => { d.hidden = prefs.modo !== "separados"; d.textContent = `Você está escolhendo para o instrumento ${foco + 1}: ${INSTRUMENTOS[instrDe(paineis[foco])].nome}.`; });
  if (t === "inicio") { document.title = "Fole"; const r = prefs.recente; $("blocoRecente").hidden = !r; if (r) $("recente").replaceChildren(el("span", { textContent: "Continuar" }), el("b", { textContent: r.nome })); }
  if (t === "treinar") await mostrarLista();
  if (t === "aprender") telaAprender();
}
function telaAprender() { mostrarAprender($, el, prefs.aprender, estilo(), prefs.baixos, x => { Object.assign(prefs.aprender, x); if (prefs.aprender.cat === "musicas") prefs.aprender.nivel = Math.min(2, prefs.aprender.nivel); guardarPrefs(); telaAprender(); }, abrirPeca); }
async function abrirRecente() {
  const r = prefs.recente; if (r.tipo === "peca") return abrirPeca(montarPeca(r.instr, r.cat, r.nivel, r.n, prefs.baixos));
  const m = await G.obterMusica(r.id); m ? abrirMusica(m) : irPara("treinar");
}

/** Mostra as músicas guardadas. */
async function mostrarLista() {
  const l = await G.listarMusicas();
  $("blocoMusicas").hidden = !l.length;
  $("lista").replaceChildren(...l.map(m => {
    const a = m.ajustes, t = a ? M.nomeDoTom(M.transporTom(a.tom, a.transp), estilo()) : "";
    const b = el("button", { className: "abrir" }, el("span", { textContent: m.nome }), el("span", { textContent: t }), el("span", { textContent: relogio(m.duracao) }));
    b.onclick = () => abrirMusica(m);
    const r = el("button", { className: "bt liso", textContent: "Remover", title: "Tira da lista e apaga os ajustes. O arquivo no computador continua." });
    r.onclick = async () => { if (confirm(`Remover “${m.nome}” da lista e apagar os ajustes dela?`)) { await G.apagarMusica(m.id); if (prefs.recente?.id === m.id) { prefs.recente = null; guardarPrefs(); } mostrarLista(); } };
    return el("li", {}, b, r);
  }));
}

/* ---------- Som ---------- */

/** Informa ao motor os canais das músicas do grupo: uma entrada por parte. */
function canaisDoMotor(p) {
  const canais = [];
  for (const q of grupo(p)) if (q.musica) {
    q.base = canais.length; const seg = q.musica.midi.tempo.seg;
    canais.push(...q.musica.partes.map(x => ({ bateria: x.bateria, programaInicial: x.programa, volume: q.cfg.partes[x.id].volume, instrumento: q.cfg.partes[x.id].instrumento, controles: x.controles.map(c => ({ seg: seg(c.tick), tipo: c.tipo, d1: c.d1, d2: c.d2 })) })));
  }
  motorDe(p).prepararCanais(canais);
}

/** Calcula o que um painel toca e mostra. */
function compor(p) {
  const { musica, cfg } = p, seg = junto() && p.i === 1, papel = papelDe(p), pratica = cfg.praticar;
  const soa = !junto() || prefs.modo === "juntos" || prefs.soa === "2" || prefs.soa === String(p.i);
  p.compassos = M.montarCompassos(musica.midi, musica.grade, cfg.formula ? { num: +cfg.formula[0], den: +cfg.formula[2] } : null, cfg.desloc);
  p.notas = M.aplicarAjustes(musica, cfg).filter(n => n.mao ? papel === "tudo" || papel === (n.mao === "D" ? "mel" : "aco") : !seg);
  for (const n of p.notas) {
    const minha = n.mao && pratica.includes(n.mao);
    n.som = n.mao && !soa ? 0 : minha ? +prefs.somMao : 1;
    n.papel = n.mao || (prefs.verFundo && !musica.partes[n.parte].bateria ? "F" : null);
    n.fantasma = !!(n.mao && pratica && !minha);
  }
  const instr = instrDe(p), v = vistaDoInstrumento(p.notas, instr, { baixos: prefs.baixos, transp: cfg.transp, tom: tomDe(p), ppq: musica.midi.ppq * musica.grade.escala, modo: !!M.modoTrocado(cfg), escola: prefs.escola, propria: p.peca?.instr === instr && Object.values(cfg.partes).every(x => !x.oitava) });
  p.vista = v.vista; p.semMao = v.semMao; p.maiorNota = p.vista.reduce((m, n) => Math.max(m, n.fim - n.ini), 0);
  p.maiorCasa = p.vista.reduce((m, n) => Math.max(m, n.f ?? 0), 0); const cs = p.vista.filter(n => n.bt).map(n => n.bt.col); p.temE = cs.length > 0; p.temD = p.vista.some(n => n.papel && !n.bt); p.colunas = cs.length ? [Math.min(...cs), Math.max(...cs)] : [0, 0];
}

/** Refaz notas, som e partitura depois de qualquer ajuste. Com canais=true, também recarrega os instrumentos. */
function recompor(p = S(), canais = false) {
  if (junto()) { p = paineis[0]; derivarSegundo(); }
  if (!p.musica) return;
  if (!junto()) ajustarArranjo(p);
  const g = grupo(p).filter(q => q.musica); g.forEach(compor);
  if (canais || junto()) canaisDoMotor(p);
  const m = motorDe(p), cliques = p.compassos.flatMap(c => c.batidas.map((seg, i) => ({ seg, forte: i === 0 })));
  m.definirNotas(g.flatMap(q => (q.base ? q.notas.map(n => ({ ...n, parte: n.parte + q.base })) : q.notas)), Math.max(p.peca ? p.compassos.fim : 0, ...g.map(q => q.musica.duracao), 0.5), cliques);
  aplicarLaco(p); linhaSuja = true; g.forEach(q => (q.folhaSuja = true));
}

const indiceDe = l => pos => { let a = 0, b = l.length; while (a < b) { const c = (a + b) >> 1; l[c].ini < pos ? (a = c + 1) : (b = c); } return a; };
const compassoEm = (pos, p = S()) => { const c = p.compassos; let i = 0; while (i + 1 < c.length && c[i + 1].seg <= pos + 0.01) i++; return i; };

/** Toca ou pausa, com contagem de um compasso se estiver ligada. */
async function tocarPausar(p = S()) {
  const m = motorDe(p); if (!p.musica || !som.pronto) return;
  if (m.tocando) m.pausar();
  else {
    if (m.parada >= m.fim - 0.02) m.parada = 0;
    if (p.trecho && (m.parada < p.trecho.a || m.parada >= p.trecho.b - 0.02)) m.parada = p.trecho.a;
    const c = p.compassos[compassoEm(m.parada, p)];
    if (prefs.contar && c) m.parada = c.seg; // com contagem, recomeça do início do compasso
    await m.tocar(prefs.contar && c ? { batidas: c.num, intervalo: (c.batidas[c.num - 1] - c.batidas[0]) / Math.max(1, c.num - 1) || 0.5 } : null);
  }
  botaoTocar();
}
const ICONE = t => (t ? "M4 3h4.5v14H4zM11.5 3H16v14h-4.5z" : "M5 2.5v15l12.5-7.5z");
function botaoTocar() {
  const t = motor().tocando; $("icone").setAttribute("d", ICONE(t)); $("tocar").classList.toggle("tocando", t); $("tocar").setAttribute("aria-label", t ? "Pausar" : "Tocar");
  for (const p of paineis) if (p.play) { p.play.firstElementChild.firstElementChild.setAttribute("d", ICONE(motorDe(p).tocando)); p.play.setAttribute("aria-label", `${motorDe(p).tocando ? "Pausar" : "Tocar"} o instrumento ${p.i + 1}`); }
}
motores.forEach(m => (m.aoTerminar = botaoTocar));

/** Converte o trecho escolhido em compassos para segundos e envia ao motor. */
function aplicarLaco(p = S()) {
  const { laco, lacoLigado } = p.cfg, max = p.compassos.length, m = motorDe(p);
  if (laco) { laco.de = Math.min(max, Math.max(1, laco.de)); laco.ate = Math.min(max, Math.max(laco.de, laco.ate)); }
  p.trecho = laco && lacoLigado ? { a: p.compassos[laco.de - 1].seg, b: Math.min(m.fim, p.compassos[laco.ate]?.seg ?? m.fim) } : null;
  m.definirLaco(p.trecho); linhaSuja = true; if (p !== S()) return;
  $("lacoLigado").checked = !!(laco && lacoLigado); $("lacoDe").value = laco?.de ?? 1; $("lacoAte").value = laco?.ate ?? Math.min(4, max);
  $("lacoDe").max = $("lacoAte").max = max;
}

/* ---------- Painéis na tela ---------- */

/** Faz uma divisória arrastável, também pelo teclado. */
function divisoria(vertical, valor, ao) {
  const d = el("div", { className: `divisor ${vertical ? "v" : "h"}`, tabIndex: 0 }); d.setAttribute("role", "separator"); d.setAttribute("aria-label", "Mudar o tamanho"); d.setAttribute("aria-orientation", vertical ? "vertical" : "horizontal");
  const por = e => { const r = d.parentElement.getBoundingClientRect(); ao(Math.max(0.15, Math.min(0.85, vertical ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height)), false); };
  d.onpointerdown = e => { d.setPointerCapture(e.pointerId); d.arr = true; }; d.onpointermove = e => d.arr && por(e); d.onpointerup = d.onpointercancel = () => { if (d.arr) { d.arr = false; ao(null, true); } };
  d.onkeydown = e => { const k = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); ao(Math.max(0.15, Math.min(0.85, valor() + k * 0.04)), true); } };
  return d;
}

/** Monta os painéis conforme o modo: um ou dois instrumentos, com as vistas escolhidas em cada um. */
function montarPaineis() {
  const caixa = $("paineis"), lado = prefs.divisao === "lado"; caixa.className = `paineis ${dois() ? "dois" : ""} ${lado ? "lado" : "pilha"}`; const nos = [];
  for (const p of dois() ? paineis : [paineis[0]]) {
    const v = prefs.vistas[p.i], art = el("section", { className: "instr" }), barra = el("div", { className: "barra-instr" }); art.setAttribute("aria-label", `Instrumento ${p.i + 1}`); p.no = art; p.play = null;
    if (dois()) {
      const linha = el("div", { className: "nome-peca" + (prefs.modo === "separados" ? " cheia" : "") }); if (prefs.modo === "separados" && p.musica) { p.play = el("button", { className: "tocar-mini" }); p.play.innerHTML = '<svg viewBox="0 0 20 20"><path/></svg>'; p.play.onclick = e => { e.stopPropagation(); focar(p.i); tocarPausar(p); }; linha.append(p.play); }
      linha.append(el("span", { textContent: junto() ? `Instrumento ${p.i + 1}` : `${p.i + 1}. ${p.musica ? (p.peca?.titulo ?? p.reg?.nome) : "Nada aberto"}` })); barra.append(linha);
      if (dois() && caixa.clientWidth / (lado ? 2 : 1) < 760) { const s = el("select"); s.setAttribute("aria-label", "Instrumento"); s.append(...Object.entries(INSTRUMENTOS).map(([id, x]) => el("option", { value: id, textContent: x.nome }))); s.value = instrDe(p); s.onchange = () => { focar(p.i); trocarInstrumento(p, s.value); }; barra.append(s); }
      else barra.append(seletorInstr(p));
      if (prefs.modo === "juntos" && !(paineis[0].peca && paineis[0].peca.cat !== "musicas")) { const s = el("select"); s.setAttribute("aria-label", "O que este instrumento toca"); s.append(...[["tudo", "Toca tudo"], ["mel", "Toca a melodia"], ["aco", "Toca o acompanhamento"]].map(([k, t]) => el("option", { value: k, textContent: t }))); s.value = prefs.papeis[p.i]; s.onchange = () => { prefs.papeis[p.i] = s.value; guardarPrefs(); recompor(); mostrarTudo(); }; barra.append(s); }
      if (prefs.modo === "comparar") { const l = el("input", { type: "checkbox", checked: prefs.soa === "2" || prefs.soa === String(p.i) }); l.onchange = () => { const o = prefs.soa === "2" || prefs.soa === String(1 - p.i); prefs.soa = l.checked ? (o ? "2" : String(p.i)) : o ? String(1 - p.i) : "-"; guardarPrefs(); recompor(); }; barra.append(el("label", { className: "marcar" }, l, "Som")); }
    } else barra.append(seletorInstr(p));
    for (const [k, t] of [["pista", instrDe(p) === "violao" ? "Mostrar braço do violão" : "Mostrar notas caindo"], ["partitura", "Mostrar partitura"], ["tablatura", "Mostrar tablatura"]]) { const c = el("input", { type: "checkbox", checked: v[k] }); c.dataset.vista = k; c.onchange = () => alternarVista(p, k); barra.append(el("label", { className: "marcar" }, c, dois() ? t.replace("Mostrar ", "").replace(/^./, x => x.toUpperCase()) : t)); }
    if (instrDe(p) === "acordeon" && v.pista) { const c = el("input", { type: "checkbox", checked: prefs.ampliar }); c.dataset.ampliar = 1; c.onchange = ampliar; barra.append(el("label", { className: "marcar" }, c, "Ampliar baixos")); }
    const linhaUnica = dois() && !lado, cont = el("div", { className: "conteudo" + (linhaUnica ? " linha" : "") }), folha = v.partitura || v.tablatura, medida = linhaUnica ? "width" : "maxHeight";
    p.folha = null; p.canvas = null;
    if (folha) { const f = el("div", { className: "folha" + (v.pista ? "" : " sozinha") }); f.tabIndex = 0; f.setAttribute("role", "region"); f.setAttribute("aria-label", [v.partitura && "Partitura", v.tablatura && "Tablatura"].filter(Boolean).join(" e ")); if (v.pista) f.style[medida] = v.corte * 100 + "%"; cont.append(f); p.folha = new Notacao(f, seg => { focar(p.i); motorDe(p).irPara(seg); }); p.folhaSuja = true; }
    if (folha && v.pista) cont.append(divisoria(linhaUnica, () => v.corte, (x, fim) => { if (x !== null) { v.corte = x; cont.firstElementChild.style[medida] = x * 100 + "%"; p.folhaSuja = true; } if (fim) guardarPrefs(); }));
    if (v.pista) { p.canvas = el("canvas"); p.canvas.setAttribute("aria-label", "Notas caindo"); p.canvas.addEventListener("wheel", e => { if (p.musica) { e.preventDefault(); const m = motorDe(p); m.irPara(m.posicao() - e.deltaY / prefs.espaco); } }, { passive: false }); cont.append(el("div", { className: "moldura" }, p.canvas)); }
    p.conta = el("div", { className: "contagem" }); p.conta.setAttribute("aria-hidden", "true"); cont.append(p.conta);
    if (!p.musica) { const b1 = el("button", { className: "bt claro", textContent: "Escolher exercício ou música" }), b2 = el("button", { className: "bt claro", textContent: "Abrir MIDI" }); b1.onclick = () => { focar(p.i); prefs.aprender.instr = instrDe(p); irPara("aprender"); }; b2.onclick = () => { focar(p.i); irPara("treinar"); }; cont.append(el("div", { className: "vazio" }, el("p", { textContent: `Escolha o que o instrumento ${p.i + 1} vai treinar` }), el("div", {}, b1, b2))); }
    art.append(barra, cont); art.addEventListener("pointerdown", () => focar(p.i), true); art.addEventListener("focusin", () => focar(p.i)); nos.push(art);
  }
  if (nos.length === 2) { const [um, outro] = nos, largura = () => { um.style.flex = `${prefs.corte} 1 0`; outro.style.flex = `${1 - prefs.corte} 1 0`; }; largura(); nos.splice(1, 0, divisoria(lado, () => prefs.corte, (x, fim) => { if (x !== null) { prefs.corte = x; largura(); } if (fim) guardarPrefs(); })); }
  caixa.replaceChildren(...nos); observador.disconnect(); for (const p of paineis) if (p.folha) observador.observe(p.folha.caixa.parentElement); marcarFoco(); botaoTocar();
}
function seletorInstr(p) { const s = segmento(Object.entries(INSTRUMENTOS).map(([id, x]) => [id, x.nome]), instrDe(p), v => { focar(p.i); trocarInstrumento(p, v); }); s.setAttribute("role", "group"); s.setAttribute("aria-label", "Instrumento"); return s; }
const observador = new ResizeObserver(l => { for (const e of l) for (const p of paineis) if (p.folha?.caixa.parentElement === e.target) { const t = `${Math.round(e.contentRect.width / 3)}x${Math.round(e.contentRect.height / 8)}`; if (p.tamFolha !== t) { p.tamFolha = t; p.folhaSuja = true; } } });

/** Liga ou desliga pista, partitura ou tablatura. Uma delas fica sempre ligada. */
function alternarVista(p, k) { const v = prefs.vistas[p.i] = { ...prefs.vistas[p.i] }; v[k] = !v[k]; v.corte = v.partitura && v.tablatura ? 0.6 : 0.46; if (!v.pista && !v.partitura && !v.tablatura) v[k === "pista" ? "partitura" : "pista"] = true; guardarPrefs(); montarPaineis(); }

/** Aumenta a baixaria do acordeon e os números dos dedos. */
function ampliar() { prefs.ampliar = !prefs.ampliar; guardarPrefs(); document.querySelectorAll("[data-ampliar]").forEach(c => (c.checked = prefs.ampliar)); }

/** Passa os ajustes para um dos painéis. */
function focar(i) { if (!dois()) i = 0; if (foco === i) return; foco = i; marcarFoco(); for (const m of motores) m.metronomo = false; motor().metronomo = prefs.metronomo; if (S().musica) mostrarTudo(false); else mostrarInstrumento(); linhaSuja = true; }
function marcarFoco() { for (const p of paineis) p.no?.classList.toggle("foco", p.i === foco); }

/** Muda entre um instrumento, dois juntos, comparação e treinos separados. */
function mudarModo(modo) {
  const pos = motor().posicao(); som.pausarTudo(); const antes = prefs.modo, eraJunto = junto(); prefs.modo = modo; foco = 0;
  if (eraJunto && !junto()) Object.assign(paineis[1], { musica: null, cfg: null, peca: null, reg: null, chave: null, vista: [], notas: [], compassos: [] });
  if (junto()) paineis[1].chave = null;
  if (modo === "comparar" && antes !== "comparar") prefs.soa = "0";
  guardarPrefs(); recompor(paineis[0], true); if (modo === "separados" && paineis[1].musica) recompor(paineis[1], true); motores[0].irPara(pos); mostrarTudo();
}

/** Refaz a partitura de um painel quando algo mudou. */
function atualizarFolha(p) {
  p.folhaSuja = false; const v = prefs.vistas[p.i]; if (!p.folha || !p.musica) return;
  const { musica } = p, tom = tomDe(p), instr = instrDe(p);
  try { p.folha.montar(prepararNotacao(p.vista, p.compassos, { instr, tom, ppq: musica.midi.ppq, escala: musica.grade.escala, exata: !!musica.exata }), { ...v, instr, tom, nomes: prefs.nomes, baixos: prefs.baixos, dedos: prefs.dedos, zoom: prefs.zoomFolha, altura: v.pista && !(dois() && prefs.divisao !== "lado") ? p.folha.caixa.parentElement.clientHeight * v.corte : p.folha.caixa.clientHeight }); }
  catch (e) { console.error(e); avisar("Não foi possível montar a partitura desta música. A pista continua funcionando."); }
}

/* ---------- Painel lateral ---------- */

/** Andamento principal da música em semínimas por minuto: o que dura mais tempo no arquivo. */
function bpmOriginal(p) {
  const { midi, grade, duracao } = p.musica; if (p.musica.bpm0) return p.musica.bpm0; const a = midi.andamentos.length ? midi.andamentos : [{ tick: 0, us: 5e5 }], soma = new Map();
  a.forEach((x, i) => { const d = Math.min(duracao, a[i + 1] ? midi.tempo.seg(a[i + 1].tick) : duracao) - midi.tempo.seg(x.tick), b = Math.round(6e8 / x.us) / 10; soma.set(b, (soma.get(b) ?? 0) + Math.max(0, d)); });
  return (p.musica.bpm0 = [...soma].sort((x, y) => y[1] - x[1])[0][0] / grade.escala);
}

/** Muda a transposição, entre duas oitavas abaixo e duas acima. */
function transpor(semitons) {
  const c = S().cfg; c.transp = Math.max(-24, Math.min(24, semitons)); if (c.transp === 0) c.grafia = null; mudou();
}

/** No acordeon a mão esquerda toca botões, que existem em qualquer tom. */
const maosNaFaixa = p => (instrDe(p) === "acordeon" ? "D" : "DE");

/** Letra e acidente do tom atual, como o usuário escolheu ou como a partitura escreve. */
function grafiaAtual() {
  const c = S().cfg, t = tomDe(S()), g = c.grafia; if (g && M.tomPorNome(g.letra, g.ac, t.menor).tonica === t.tonica) return g;
  const n = M.nomeDaNota(t.tonica, { ...t, centro: false }, "c"); return { letra: n[0], ac: n.includes("♯") ? 1 : n.includes("♭") ? -1 : 0 };
}
/** Mostra o tom atual, o original como referência, o teclado e os três botões de escolha. */
function mostrarTom() {
  const { cfg, musica } = S(), est = estilo(), fx = faixa(S()), maos = maosNaFaixa(S()), orig = cfg.tom, t = cfg.transp, atual = tomDe(S()), g = grafiaAtual(), modo = M.modoTrocado(cfg);
  const dist = t ? `, ${Math.abs(t)} ${Math.abs(t) > 1 ? "semitons" : "semitom"} ${t > 0 ? "acima" : "abaixo"}` : "";
  $("tomAtual").replaceChildren(M.nomeDoTom(atual, est), el("small", { textContent: `Original: ${orig.menor && ["harm", "melod"].includes(orig.esc) ? M.nomeDoTom({ ...orig, centro: true }, est) : M.nomeDoTom(orig, est)}${dist}` }));
  let branca = 0;
  $("seletorTom").replaceChildren(...[...Array(12).keys()].map(pc => {
    let d = (pc - orig.tonica + 12) % 12; if (d > 6) d -= 12;
    const f = M.foraDoTeclado(musica, cfg, d, fx.primeira, fx.teclas, maos), qtd = f.D + f.E, preta = ehPreta(pc), tom = pc === atual.tonica ? atual : { ...atual, tonica: pc, arm: undefined };
    const b = el("button", { className: (preta ? "preta" : "branca") + (qtd ? " fora" : "") });
    b.style.left = preta ? `calc(${(branca * 100) / 7}% - 5.3%)` : `${(branca++ * 100) / 7}%`;
    if (d === 0) b.append(el("i"));
    b.append(M.nomeDaNota(pc, tom, est));
    b.setAttribute("aria-pressed", String(pc === atual.tonica));
    b.title = M.nomeDoTom(tom, est) + (d === 0 ? ", nota do tom original" : ` (${d > 0 ? "+" : "−"}${Math.abs(d)})`) + (qtd ? `. ${qtd} notas fora do seu instrumento` : "");
    b.setAttribute("aria-label", b.title);
    b.onclick = () => { cfg.grafia = null; transpor(d); };
    return b;
  }));
  if (!$("tomLetra").children.length) $("tomLetra").append(...["C", "D", "E", "F", "G", "A", "B"].map((l, i) => { const b = el("button", {}, l, el("small", { textContent: ["Dó", "Ré", "Mi", "Fá", "Sol", "Lá", "Si"][i] })); b.dataset.l = l; return b; }));
  for (const b of $("tomLetra").children) b.setAttribute("aria-pressed", String(b.dataset.l === g.letra));
  for (const b of $("tomAcidente").children) b.setAttribute("aria-pressed", String(+b.dataset.ac === g.ac));
  mostrarEscalas();
  const nome = `${{ C: "Dó", D: "Ré", E: "Mi", F: "Fá", G: "Sol", A: "Lá", B: "Si" }[g.letra]}${{ "-1": "♭", 0: "", 1: "♯" }[g.ac]}`, escrito = M.nomeDaNota(atual.tonica, atual, "do"), notas = [];
  if (nome !== escrito) notas.push(`${nome} e ${escrito} são o mesmo som. A partitura usa ${escrito} para ter menos acidentes.`);
  const esc = atual.esc ?? (modo ? { maior: "maior", menor: "harm" }[modo] : null), sete = esc && ESCALAS[esc][1];
  if (atual.centro && M.OUTRAS_ESCALAS.includes(esc)) notas.push(M.explicarEscala(esc));
  else if (modo) notas.push(modo === "menor" ? "De maior para menor: a terça e a sexta descem meio tom (menor harmônica)." : "A música passou para a escala maior.");
  if (sete && (modo || atual.centro)) notas.push(`Notas: ${M.notasDaEscala(atual, sete, est)}.`);
  $("notaTom").textContent = notas.join(" "); $("notaTom").hidden = !notas.length;
}

let outrasAbertas = false;
/** Marca Maior, Menor ou Outras escalas, e monta os botões das outras quando estão abertas. */
function mostrarEscalas() {
  const { cfg } = S(), orig = cfg.tom, atual = tomDe(S()), ativa = atual.centro ? "outras" : atual.menor ? "menor" : "maior", abertas = outrasAbertas || ativa === "outras";
  for (const b of $("tomModo").children) { b.setAttribute("aria-pressed", String(b.dataset.m === ativa)); if (b.dataset.m === "outras") b.setAttribute("aria-expanded", String(abertas)); }
  $("outras").hidden = !abertas; if (!abertas) return;
  const l = M.OUTRAS_ESCALAS.map(id => [id, ESCALAS[id][0].replace(/ \(.*/, "")]);
  if (orig.centro && !M.OUTRAS_ESCALAS.includes(orig.esc)) l.unshift(["", orig.esc ? ESCALAS[orig.esc][0] : "Original do exercício"]);
  $("outras").replaceChildren(...l.map(([id, t]) => {
    const b = el("button", { textContent: t[0].toUpperCase() + t.slice(1), title: id ? M.explicarEscala(id) : "Como o exercício foi escrito" });
    b.dataset.e = id; b.setAttribute("aria-pressed", String(ativa === "outras" && (id ? atual.esc === id : !M.modoTrocado(cfg)))); b.onclick = () => escolherEscala(id, true); return b;
  }));
}
/** Troca a escala da música. outra indica que veio dos botões de "Outras escalas"; id vazio volta ao original. */
function escolherEscala(id, outra) { const c = S().cfg; Object.assign(c, { modo: id, outra: !!(outra && id) }); if (id === c.tom.esc && c.tom.centro) Object.assign(c, { modo: "", outra: false }); mudou(); }

/** Avisa quantas notas não cabem no instrumento e oferece mudar a mão de oitava. */
function mostrarAviso() {
  const a = $("aviso"), itens = [];
  for (const p of grupo(S())) if (p.musica) {
    const { musica, cfg } = p, fx = faixa(p), maos = maosNaFaixa(p), conta = c => M.foraDoTeclado(musica, c, cfg.transp, fx.primeira, fx.teclas, maos), f = conta(cfg), total = f.D + f.E, quem = dois() ? ` do ${INSTRUMENTOS[instrDe(p)].nome.toLowerCase()} (instrumento ${p.i + 1})` : instrDe(p) === "teclado" ? " do seu teclado" : ` do ${INSTRUMENTOS[instrDe(p)].nome.toLowerCase()}`;
    if (total) itens.push(el("span", { textContent: `${total} ${total > 1 ? "notas ficam" : "nota fica"} fora${quem} (${[f.E && "mão esquerda", f.D && "mão direita"].filter(Boolean).join(" e ")}).` }));
    for (const mao of ["E", "D"]) if (f[mao]) for (const passo of [1, -1]) {
      const ids = musica.partes.filter(x => cfg.partes[x.id].papel === mao).map(x => x.id); if (!ids.length) continue;
      const teste = { ...cfg, partes: { ...cfg.partes } }; for (const id of ids) teste.partes[id] = { ...cfg.partes[id], oitava: cfg.partes[id].oitava + passo };
      if (conta(teste)[mao] < f[mao]) {
        const b = el("button", { className: "bt", textContent: `${passo > 0 ? "Subir" : "Descer"} a mão ${mao === "D" ? "direita" : "esquerda"} uma oitava` });
        b.onclick = () => { for (const id of ids) if (junto() && p.i === 1 && !p.peca) p.oit[id] = (p.oit[id] ?? 0) + passo; else cfg.partes[id].oitava += passo; montarPartes(); mudou(); };
        itens.push(b);
      }
    }
    if (p.semMao) itens.push(el("span", { textContent: `${p.semMao} ${p.semMao > 1 ? "notas não cabem" : "nota não cabe"} na mão no violão junto com as outras e não ${p.semMao > 1 ? "aparecem" : "aparece"} na pista.` }));
  }
  a.hidden = !itens.length; a.replaceChildren(...itens);
}

function mudou() { recompor(); mostrarTom(); mostrarAviso(); guardar(); }

function segmento(opcoes, valor, ao) {
  const s = el("div", { className: "segmento" });
  for (const [v, t, dica] of opcoes) { const b = el("button", { textContent: t, title: dica || "" }); b.dataset.v = v; b.setAttribute("aria-pressed", String(v === valor)); b.onclick = () => ao(v); s.append(b); }
  return s;
}

function opcoesInstrumento(p, aj) {
  const s = el("select"); s.setAttribute("aria-label", "Instrumento");
  s.append(el("option", { value: "", textContent: `Do arquivo: ${nomeDoInstrumento(p.programa)}` }));
  for (const [i, f] of FAMILIAS.entries()) s.append(el("optgroup", { label: f.nome }, ...f.itens.map((n, k) => el("option", { value: `0:${i * 8 + k}`, textContent: n }))));
  const extras = (som.synth?.presetList || []).filter(x => x.bankMSB > 0 && x.bankMSB < 120 && !x.isGMGSDrum).sort((a, b) => a.program - b.program || a.bankMSB - b.bankMSB);
  if (extras.length) s.append(el("optgroup", { label: "Variações do banco de sons" }, ...extras.map(x => el("option", { value: `${x.bankMSB}:${x.program}`, textContent: x.name }))));
  s.value = aj.instrumento ? `${aj.instrumento.banco}:${aj.instrumento.programa}` : "";
  return s;
}

const abertos = new Set();
/** Monta a lista de partes com mão, instrumento, volume e oitava. */
function montarPartes() {
  const p0 = S(), { musica, cfg } = p0, rotulo = r => ({ D: 0, E: 1, X: 0, F: 2, M: 3 })[r];
  const ordem = musica.partes.map((p, k) => ({ p, k })).sort((a, b) => (p0.ordem ??= Object.fromEntries(musica.partes.map(x => [x.id, rotulo(cfg.partes[x.id].papel)])))[a.p.id] - p0.ordem[b.p.id]);
  $("partes").replaceChildren(...ordem.map(({ p, k }) => {
    const aj = cfg.partes[p.id], inst = p.bateria ? "Bateria" : nomeDoInstrumento(aj.instrumento && !aj.instrumento.banco ? aj.instrumento.programa : p.programa);
    const d = el("div", { className: "parte" });
    const titulo = p.nomeTrilha && p.nomeTrilha.toLowerCase() !== inst.toLowerCase() ? p.nomeTrilha : inst;
    d.append(el("div", { className: "nome" }, el("b", { textContent: titulo, title: titulo }), el("span", { textContent: titulo === inst ? `${p.notas.length} notas` : inst })));
    const vio = instrDe(p0) === "violao"; const ops = p.bateria ? [["F", "Fundo"], ["M", "Mudo"]] : [["E", vio ? "Baixo" : "Esquerda"], ["D", vio ? "Melodia" : "Direita"], ["X", "Dividir", "Uma parte para as duas mãos"], ["F", "Fundo", "O programa toca sozinho"], ["M", "Mudo"]];
    const s = segmento(ops, aj.papel, v => { if (v === "X" && aj.papel !== "X") aj.corte = M.melhorCorte(p); aj.papel = v; montarPartes(); mudou(); });
    s.setAttribute("role", "group"); s.setAttribute("aria-label", `Quem toca ${titulo}`); d.append(s);
    if (aj.papel === "X") {
      const c = el("select"); for (let n = Math.max(p.min + 1, 24); n <= p.max; n++) c.append(el("option", { value: n, textContent: `${M.nomeDaNota(n, cfg.tom, estilo())} ${Math.floor(n / 12) - 1}` }));
      c.value = aj.corte; c.onchange = () => { aj.corte = +c.value; mudou(); };
      d.append(el("label", { className: "campo" }, "Direita a partir de", c));
    }
    const det = el("details", { open: abertos.has(p.id) }, el("summary", { textContent: p.bateria ? "Volume" : "Instrumento, volume e oitava" }));
    det.ontoggle = () => (det.open ? abertos.add(p.id) : abertos.delete(p.id));
    if (!p.bateria) {
      const i = opcoesInstrumento(p, aj);
      i.onchange = () => { const [b, g] = i.value.split(":"); aj.instrumento = i.value ? { banco: +b, programa: +g } : null; canaisDoMotor(p0); montarPartes(); if (motor().tocando) motor().irPara(motor().posicao()); guardar(); };
      det.append(el("label", { className: "campo" }, "Instrumento", i));
    }
    const v = el("input", { type: "range", min: 0, max: 2, step: 0.05, value: aj.volume }); v.oninput = () => { aj.volume = +v.value; motor().volumeDoCanal(k + p0.base, aj.volume); guardar(); };
    det.append(el("label", { className: "campo" }, "Volume", v));
    if (!p.bateria) {
      const o = el("select"); for (let n = 2; n >= -2; n--) o.append(el("option", { value: n, textContent: n ? `${Math.abs(n)} ${Math.abs(n) > 1 ? "oitavas" : "oitava"} ${n > 0 ? "acima" : "abaixo"}` : "Original" }));
      o.value = aj.oitava; o.onchange = () => { aj.oitava = +o.value; mudou(); };
      det.append(el("label", { className: "campo" }, "Oitava", o));
    }
    d.append(det); return d;
  }));
}

/** Atualiza todos os controles da tela com a música e as preferências atuais. */
function mostrarTudo(paineisTambem = true) {
  const p = S(); if (paineisTambem) montarPaineis(); mostrarPrefs(); mostrarInstrumento(); botaoTocar();
  if (!p.musica) return;
  mostrarTom(); mostrarAviso(); montarPartes(); mostrarPeca();
  const { cfg, musica } = p, alvo = F().cfg ?? cfg, instr = instrDe(F()), nomes = instr === "violao" ? ["Melodia", "Baixo", "Tudo"] : ["Mão direita", "Mão esquerda", "As duas"], tem = m => F().notas.some(n => n.mao === m);
  [...$("praticar").children].forEach((b, i) => { b.setAttribute("aria-pressed", String(b.dataset.v === alvo.praticar)); if (i < 3) b.textContent = nomes[i]; b.disabled = (b.dataset.v === "D" && !tem("D")) || (b.dataset.v === "E" && !tem("E")); });
  $("legPraticar").textContent = dois() ? `Praticar no instrumento ${foco + 1}` : "Praticar";
  $("campoSom").style.visibility = alvo.praticar ? "visible" : "hidden";
  mostrarVelocidade(); aplicarLaco(p);
  $("formula").value = cfg.formula; $("desloc").textContent = cfg.desloc > 0 ? `+${cfg.desloc}` : cfg.desloc; $("secCompasso").hidden = !!p.peca;
  $("notaGrade").textContent = musica.grade.corrigida ? "O andamento gravado neste arquivo não acompanha as notas. Os compassos foram realinhados." : "Se o compasso 1 começar no lugar errado, mova o primeiro tempo.";
}
/** Mostra título, autor e dica do exercício ou da música do módulo Aprender. */
function mostrarPeca() {
  const p = S(), pc = p.peca, nome = pc?.titulo ?? p.reg?.nome ?? ""; $("titulo").textContent = nome; document.title = `${nome} no Fole`;
  $("secPeca").hidden = !pc; $("exAnterior").hidden = $("exProximo").hidden = !pc; $("sugerir").hidden = !!pc; if (!pc) return;
  $("pecaTipo").textContent = `${TIPOS[pc.cat]}, ${nomeDoNivel(pc.cat, pc.nivel).toLowerCase()}, ${pc.n + 1} de 15`; $("pecaTitulo").textContent = pc.titulo; $("pecaAutor").textContent = pc.autor ?? ""; $("pecaAutor").hidden = !pc.autor; $("pecaDica").textContent = pc.dica;
  $("exAnterior").disabled = pc.n === 0; $("exProximo").disabled = pc.n === 14;
}
const vizinha = d => { const pc = S().peca, n = pc && pc.n + d; if (pc && n >= 0 && n < 15) abrirPeca(montarPeca(pc.instr, pc.cat, pc.nivel, n, prefs.baixos)); };
function mostrarVelocidade() {
  const p = S(), o = bpmOriginal(p), v = p.cfg.velocidade, s = $("velocidade"); s.min = Math.round(o * 0.25); s.max = Math.round(o * 2); s.value = Math.round((o * v) / 100); $("bpm").value = Math.round((o * v) / 100);
  const b = $("bpmOriginal"), igual = Math.abs(v - 100) < 0.01; b.textContent = igual ? `original` : `${Math.round(v)}% de ${Math.round(o)}`; b.disabled = igual; b.title = `Voltar ao andamento original, ${Math.round(o)} bpm`;
  s.title = `Original: ${Math.round(o)} bpm`;
}
function mostrarInstrumento() {
  const i = instrDe(F()); document.querySelectorAll("#secInstrumento [data-de]").forEach(d => (d.hidden = d.dataset.de !== i));
  for (const b of $("baixos").children) b.setAttribute("aria-pressed", String(+b.dataset.v === prefs.baixos));
  for (const b of $("escola").children) b.setAttribute("aria-pressed", String(+b.dataset.v === prefs.escola));
  $("notaBaixos").textContent = prefs.baixos === 80 ? "37 teclas e 5 fileiras de baixos: contrabaixo, baixo, maior, menor e sétima." : "41 teclas e 6 fileiras de baixos: contrabaixo, baixo, maior, menor, sétima e diminuto.";
}
function mostrarPrefs() {
  $("teclas").value = prefs.teclas; $("nomes").value = prefs.nomes; $("espaco").value = prefs.espaco; $("verFundo").checked = prefs.verFundo; $("dedos").checked = prefs.dedos; $("foleVivo").checked = prefs.fole; mostrarSomFole(); $("zoomFolha").value = prefs.zoomFolha; $("sinc").value = prefs.sinc; $("tema").value = prefs.tema;
  $("volume").value = prefs.volume; $("metronomo").checked = prefs.metronomo; $("contar").checked = prefs.contar; $("somMao").value = String(prefs.somMao);
  $("modo").value = prefs.modo; $("divisao").hidden = $("trocarLados").hidden = !dois(); for (const b of $("divisao").children) b.setAttribute("aria-pressed", String(b.dataset.v === prefs.divisao));
  document.body.classList.toggle("menu-fechado", !prefs.menu); $("recolher").textContent = prefs.menu ? "Recolher menu" : "Abrir menu"; $("recolher").setAttribute("aria-expanded", String(prefs.menu)); $("recolher").title = "Tecla B";
  const p = $("primeira");
  p.replaceChildren(...[...Array(109 - prefs.teclas - 20).keys()].map(i => i + 21).filter(n => !ehPreta(n)).map(n => el("option", { value: n, textContent: `${M.nomeDaNota(n, { tonica: 0 }, estilo())} ${Math.floor(n / 12) - 1}` })));
  p.value = prefs.primeira;
}
function usarTema(id) { prefs.tema = TEMAS[id] ? id : "garrafa"; aplicarTema(prefs.tema); document.documentElement.dataset.tema = prefs.tema; document.documentElement.dataset.esquema = document.documentElement.style.colorScheme = TEMAS[prefs.tema].ui.esquema; linhaSuja = true; }

/* ---------- Eventos ---------- */

const abrirSeletor = () => $("arquivo").click();
$("abrir").onclick = $("abrir2").onclick = abrirSeletor;
$("arquivo").onchange = e => { receberArquivos([...e.target.files]); e.target.value = ""; };
let acabarFole = null, tocouFole = false;
/** Toca uma frase do fole, se o som dele estiver ligado. */
function tocarFole(nome) { tocouFole = true; if (prefs.somFole) som.vinheta(nome); }
/** Lugar de onde o fole sai: entre as portas, ao lado do menu ou no canto em que ficou guardado. */
function origemDoFole() {
  if (tela === "inicio" && $("foleInicio").offsetParent) return foleInicio.retangulo();
  const y0 = document.querySelector(".topo").getBoundingClientRect().bottom, m = tela === "estudio" && $("foleMenu").offsetParent && $("foleMenu").getBoundingClientRect();
  if (m) return { x0: m.left, x1: m.left + 15, y0: m.top, y1: m.bottom };
  return tela === "treinar" ? { x0: innerWidth - 15, x1: innerWidth, y0, y1: innerHeight } : { x0: 0, x1: 15, y0, y1: innerHeight };
}
/** Põe a tela do fole abaixo do topo ou, para sair, sobre a janela inteira. */
function posicionarFole(tudo) { const y = tudo ? 0 : document.querySelector(".topo").getBoundingClientRect().bottom; $("foleTela").style.top = y + "px"; $("foleTela").style.height = innerHeight - y + "px"; }
/**
 * Troca de tela com o fole e a frase dele. Entrar num módulo toca Mi, Mi, Lá; voltar ao início toca Si, Si, Mi.
 * Sem movimento, a tela muda na hora e só o som acompanha.
 */
function irComFole(destino) {
  if (destino === tela && !abrindo) return irPara(destino); acabarFole?.(); acabarFole = null; if (destino === tela) return;
  const volta = destino === "inicio", frase = volta ? "final" : "abertura", marca = ultimaNota(frase), portas = tela === "inicio" || volta; som.pausarTudo(); botaoTocar(); tocarFole(frase);
  if (parado.matches) { foleInicio.assentar(); return irPara(destino); }
  const de = origemDoFole(); posicionarFole(); abrindo = true;
  acabarFole = abrirFole($("foleTela"), {
    de, ida: volta ? marca / 2 : marca, volta: volta ? marca / 2 : 420, lado: destino === "treinar" ? "d" : "e", trocar: () => { if (volta) foleInicio.assentar(); irPara(destino); },
    ate: () => volta && $("foleInicio").offsetParent ? foleInicio.retangulo() : null, aoMover: portas && ((a, b) => tela === "inicio" && $("foleInicio").offsetParent && foleInicio.empurrar(a, b)), aoAcabar: () => { abrindo = false; if (tela === "inicio") foleInicio.desenhar(performance.now(), true); },
  });
}
/** Encerra: o fole cobre a janela com Si, Si, Mi e a aba se fecha. Se o navegador não deixar, aparece a despedida. */
function sair() {
  acabarFole?.(); som.pausarTudo(); botaoTocar(); guardarPrefs(); tocarFole("final"); const de = origemDoFole(); posicionarFole(true); abrindo = true;
  const fim = ultimaNota("final"), espera = prefs.somFole ? fim + TEMPO * 1000 + 350 : fim;
  if (parado.matches) $("despedida").hidden = false; else acabarFole = abrirFole($("foleTela"), { de, ida: fim, volta: 0, ficar: true, aoMover: (a, b) => tela === "inicio" && $("foleInicio").offsetParent && foleInicio.empurrar(a, b) });
  setTimeout(() => { window.close(); setTimeout(() => { $("despedida").hidden = false; $("foleTela").hidden = true; $("reabrir").focus(); }, 250); }, espera);
}
$("irInicio").onclick = () => irComFole("inicio");
$("sair").onclick = sair;
$("reabrir").onclick = () => { $("despedida").hidden = true; abrindo = false; foleInicio.fechar(); irPara("inicio"); tocarFole("abertura"); };
document.querySelectorAll("[data-ir]").forEach(b => (b.onclick = () => irComFole(b.dataset.ir)));
$("recente").onclick = abrirRecente; $("verLista").onclick = () => irPara("aprender");
$("exAnterior").onclick = () => vizinha(-1); $("exProximo").onclick = () => vizinha(1);
$("tema").replaceChildren(...Object.entries(TEMAS).map(([id, t]) => el("option", { value: id, textContent: t.nome })));
$("tema").onchange = e => { usarTema(e.target.value); guardarPrefs(); };
const menu = () => { prefs.menu = !prefs.menu; mostrarPrefs(); guardarPrefs(); };
$("recolher").onclick = menu;
$("modo").onchange = e => mudarModo(e.target.value);
for (const b of $("divisao").children) b.onclick = () => { prefs.divisao = b.dataset.v; guardarPrefs(); mostrarPrefs(); montarPaineis(); };
$("trocarLados").onclick = () => {
  if (prefs.modo === "separados") { som.pausarTudo(); const [a, b] = paineis, pos = motores.map(m => m.parada), campos = ["musica", "cfg", "reg", "peca", "ordem"]; for (const c of campos) [a[c], b[c]] = [b[c], a[c]]; prefs.instr.reverse(); prefs.vistas.reverse(); for (const p of paineis) if (p.musica) { recompor(p, true); motorDe(p).definirVelocidade(p.cfg.velocidade / 100); motorDe(p).irPara(pos[1 - p.i]); } guardarPrefs(); return mostrarTudo(); }
  const [a, b] = paineis, i = instrDe(b); prefs.papeis.reverse(); prefs.vistas.reverse(); if (prefs.soa.length === 1 && "01".includes(prefs.soa)) prefs.soa = String(1 - prefs.soa); prefs.instr.reverse(); guardarPrefs(); b.chave = null;
  if (a.peca) { const pos = motor().posicao(), pc = a.peca; abrirPeca(montarPeca(i, pc.cat, pc.nivel, pc.n, prefs.baixos)).then(() => pc.cat === "musicas" && motor().irPara(pos)); } else { recompor(a, true); mostrarTudo(); }
};
$("ajuda").onclick = () => $("dialogo").showModal();
$("tocar").onclick = () => tocarPausar();
$("inicioBt").onclick = () => motor().irPara(S().trecho?.a ?? 0);
for (const b of document.querySelectorAll("[data-transp]")) b.onclick = () => transpor(S().cfg.transp + +b.dataset.transp);
/** Escolhe o tom por letra e acidente, na oitava mais próxima do original. */
function escolherTom(letra, ac) { const c = S().cfg, t = M.tomPorNome(letra, ac, tomDe(S()).menor); let d = (t.tonica - c.tom.tonica + 12) % 12; if (d > 6) d -= 12; c.grafia = { letra, ac }; c.transp = d; mudou(); }
$("tomLetra").onclick = e => { const b = e.target.closest("button"); if (b) escolherTom(b.dataset.l, 0); };
$("tomAcidente").onclick = e => { const b = e.target.closest("button"); if (b) escolherTom(grafiaAtual().letra, +b.dataset.ac); };
$("tomModo").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.m === "outras") { outrasAbertas = !(outrasAbertas || !$("outras").hidden) || !!tomDe(S()).centro; return mostrarEscalas(); }
  outrasAbertas = false; escolherEscala(b.dataset.m, false);
};
$("sugerir").onclick = () => { const p = S(), s = M.sugerirPapeis(p.musica.partes, prefs.primeira, prefs.teclas); for (const id in s) Object.assign(p.cfg.partes[id], s[id]); p.ordem = undefined; montarPartes(); mudou(); };
$("teclas").replaceChildren(...TAMANHOS.map(([v, t]) => el("option", { value: v, textContent: t })));
const mudouTeclado = () => { mostrarPrefs(); if (S().musica) { mostrarTom(); mostrarAviso(); } guardarPrefs(); };
$("teclas").onchange = e => { prefs.teclas = +e.target.value; prefs.primeira = { 25: 48, 37: 48, 49: 36, 61: 36, 73: 24, 76: 28, 88: 21 }[prefs.teclas]; mudouTeclado(); };
$("primeira").onchange = e => { prefs.primeira = +e.target.value; mudouTeclado(); };
for (const b of $("escola").children) b.onclick = () => { prefs.escola = +b.dataset.v; guardarPrefs(); for (const p of junto() ? [paineis[0]] : paineis) if (p.musica) recompor(p); mostrarInstrumento(); };
for (const b of $("baixos").children) b.onclick = () => {
  prefs.baixos = +b.dataset.v; guardarPrefs(); mostrarInstrumento(); paineis[1].chave = null;
  for (const p of paineis) if (p.peca?.instr === "acordeon" && !(junto() && p.i === 1)) { p.peca = montarPeca("acordeon", p.peca.cat, p.peca.nivel, p.peca.n, prefs.baixos); p.musica = pecaParaMusica(p.peca); }
  for (const p of junto() ? [paineis[0]] : paineis) if (p.musica) recompor(p, true); mostrarTudo();
};
$("nomes").onchange = e => { prefs.nomes = e.target.value; guardarPrefs(); mostrarTudo(); };
$("espaco").oninput = e => { prefs.espaco = +e.target.value; guardarPrefs(); };
$("zoomFolha").oninput = e => { prefs.zoomFolha = +e.target.value; paineis.forEach(p => (p.folhaSuja = true)); guardarPrefs(); };
$("sinc").onchange = e => { prefs.sinc = Math.max(-300, Math.min(300, Math.round(+e.target.value || 0))); som.ajuste = prefs.sinc / 1000; mostrarPrefs(); guardarPrefs(); };
$("dedos").onchange = e => { prefs.dedos = e.target.checked; paineis.forEach(p => (p.folhaSuja = true)); guardarPrefs(); };
/** Mostra se o som do fole está ligado, no rodapé das telas e no painel. */
function mostrarSomFole() { $("somFole").checked = prefs.somFole; $("somFoleBt").textContent = `Som do fole ${prefs.somFole ? "ligado" : "desligado"}`; $("somFoleBt").setAttribute("aria-pressed", prefs.somFole); }
function mudarSomFole(v) { prefs.somFole = v; mostrarSomFole(); guardarPrefs(); if (v) tocarFole("abertura"); else tocouFole = true; }
$("somFole").onchange = e => mudarSomFole(e.target.checked); $("somFoleBt").onclick = () => mudarSomFole(!prefs.somFole);
$("foleVivo").onchange = e => { prefs.fole = e.target.checked; guardarPrefs(); };
$("verFundo").onchange = e => { prefs.verFundo = e.target.checked; recompor(); guardarPrefs(); };
$("formula").onchange = e => { S().cfg.formula = e.target.value; recompor(); guardar(); };
for (const b of document.querySelectorAll("[data-batida]")) b.onclick = () => { const c = S().cfg; c.desloc = Math.max(-8, Math.min(8, c.desloc + +b.dataset.batida)); recompor(); mostrarTudo(false); guardar(); };
for (const b of $("praticar").children) b.onclick = () => { const p = F(); if (junto() && p.i === 1) p.praticar = b.dataset.v; else p.cfg.praticar = b.dataset.v; recompor(); mostrarTudo(false); guardar(); };
$("somMao").onchange = e => { prefs.somMao = +e.target.value; for (const p of junto() ? [paineis[0]] : paineis) recompor(p); guardarPrefs(); };
/** Muda a velocidade, em porcentagem do andamento original, entre 10% e 300%. */
function mudarVelocidade(v) { if (!(v > 0)) return mostrarVelocidade(); const c = S().cfg; c.velocidade = Math.max(10, Math.min(300, v)); motor().definirVelocidade(c.velocidade / 100); mostrarVelocidade(); guardar(); }
/** Muda a velocidade em bpm. O número original arredondado vale como 100% exato. */
function mudarBpm(v) { const o = bpmOriginal(S()); mudarVelocidade(v === Math.round(o) ? 100 : (v / o) * 100); }
$("velocidade").oninput = $("bpm").onchange = e => mudarBpm(+e.target.value);
$("bpmOriginal").onclick = () => mudarVelocidade(100);
$("bpm").onkeydown = e => { if (e.key === "Enter") e.target.blur(); };
$("metronomo").onchange = e => { motor().metronomo = prefs.metronomo = e.target.checked; guardarPrefs(); };
$("contar").onchange = e => { prefs.contar = e.target.checked; guardarPrefs(); };
$("volume").oninput = e => { prefs.volume = +e.target.value; som.definirVolume(prefs.volume); guardarPrefs(); };
$("lacoLigado").onchange = e => { const c = S().cfg; c.laco ??= { de: +$("lacoDe").value || 1, ate: +$("lacoAte").value || 4 }; c.lacoLigado = e.target.checked; aplicarLaco(); guardar(); };
for (const id of ["lacoDe", "lacoAte"]) $(id).onchange = () => { S().cfg.laco = { de: +$("lacoDe").value || 1, ate: +$("lacoAte").value || 1 }; aplicarLaco(); guardar(); };

/* Linha do tempo: clique vai ao ponto, arrastar escolhe o trecho em compassos inteiros. */
{
  const c = $("linha"); let x0 = null, moveu = false;
  const seg = e => { const r = c.getBoundingClientRect(); return (Math.max(0, Math.min(r.width, e.clientX - r.left)) / r.width) * motor().fim; };
  c.onpointerdown = e => { if (!S().musica) return; x0 = e.clientX; moveu = false; c.setPointerCapture(e.pointerId); c.dataset.s = seg(e); };
  c.onpointermove = e => {
    if (x0 === null) return; if (Math.abs(e.clientX - x0) > 5) moveu = true; if (!moveu) return;
    const [a, b] = [+c.dataset.s, seg(e)].sort((p, q) => p - q), de = compassoEm(a), ate = compassoEm(Math.max(a, b - 0.02));
    lacoTemp = { de: de + 1, ate: ate + 1, a: S().compassos[de].seg, b: S().compassos[ate + 1]?.seg ?? motor().fim }; linhaSuja = true;
  };
  c.onpointerup = e => {
    if (x0 === null) return; x0 = null;
    if (moveu && lacoTemp) { S().cfg.laco = { de: lacoTemp.de, ate: lacoTemp.ate }; S().cfg.lacoLigado = true; lacoTemp = null; aplicarLaco(); motor().irPara(S().trecho.a); guardar(); }
    else motor().irPara(seg(e));
  };
  c.onpointercancel = () => { x0 = null; lacoTemp = null; linhaSuja = true; };
}

addEventListener("keydown", e => {
  if (tela !== "estudio" || !S().musica || $("dialogo").open || e.ctrlKey || e.metaKey || e.altKey) return;
  const campo = e.target.closest?.("input:not([type=checkbox]),select"), k = e.key;
  if (campo && !(k === " " && e.target.type === "range")) return;
  const ir = d => motor().irPara(S().compassos[Math.max(0, Math.min(S().compassos.length - 1, compassoEm(motor().posicao() - (d < 0 ? 0.4 : 0)) + (d > 0 ? 1 : 0)))].seg);
  const acao = { " ": () => tocarPausar(), Home: () => $("inicioBt").click(), ArrowLeft: () => ir(-1), ArrowRight: () => ir(1), "+": () => transpor(S().cfg.transp + 1), "=": () => transpor(S().cfg.transp + 1), "-": () => transpor(S().cfg.transp - 1), l: () => $("lacoLigado").click(), m: () => $("metronomo").click(), b: menu, p: () => alternarVista(F(), "partitura"), t: () => alternarVista(F(), "tablatura"), n: () => alternarVista(F(), "pista"), a: () => paineis.some(p => p.no?.isConnected && instrDe(p) === "acordeon") && ampliar() }[k.length === 1 ? k.toLowerCase() : k];
  if (acao) { e.preventDefault(); if (k === " " && document.activeElement?.blur) document.activeElement.blur(); acao(); }
});
addEventListener("dragover", e => { e.preventDefault(); document.body.classList.add("arrastando"); });
addEventListener("dragleave", e => { if (!e.relatedTarget) document.body.classList.remove("arrastando"); });
addEventListener("drop", e => {
  e.preventDefault(); document.body.classList.remove("arrastando");
  const fs = [...e.dataTransfer.files], sons = fs.filter(f => /\.(sf2|sf3|dls)$/i.test(f.name));
  if (sons[0]) usarBanco(sons[0]);
  const midis = fs.filter(f => !sons.includes(f)); if (midis.length) receberArquivos(midis);
});
addEventListener("resize", () => (linhaSuja = true));

/** Troca o banco de sons por um SoundFont do usuário e guarda para as próximas vezes. */
async function usarBanco(arquivo, lembrar = true) {
  if (!som.pronto) return;
  try {
    await som.carregarBancoExtra(await arquivo.arrayBuffer());
    mostrarBanco(arquivo.name); if (lembrar) G.gravar("banco", { nome: arquivo.name, blob: new Blob([arquivo]) });
    if (S().musica) montarPartes();
  } catch (e) { console.error(e); avisar(`Não foi possível usar ${arquivo.name}. O arquivo precisa ser um SoundFont .sf2 ou .sf3.`); }
  botaoTocar();
}
function mostrarBanco(nome) { $("nomeBanco").textContent = nome ? `Em uso: ${nome}. O que faltar nele vem do GeneralUser GS.` : "Em uso: GeneralUser GS, com 128 instrumentos, variações e baterias."; $("bancoPadrao").hidden = !nome; }
$("trocarBanco").onclick = () => $("arquivoBanco").click();
$("arquivoBanco").onchange = e => { if (e.target.files[0]) usarBanco(e.target.files[0]); e.target.value = ""; };
$("bancoPadrao").onclick = async () => { await som.removerBancoExtra(); G.gravar("banco", undefined); mostrarBanco(); if (S().musica) montarPartes(); botaoTocar(); };

/* ---------- Desenho e partida ---------- */

const amostras = [["amostraTreinar", "teclado", 4], ["amostraAprender", "violao", 0]].map(([id, instr, n]) => {
  const pc = montarPeca(instr, "musicas", 1, n, 80), m = pecaParaMusica(pc), notas = M.aplicarAjustes(m, { transp: 0, partes: m.papeis }).map(x => ({ ...x, papel: x.mao }));
  const vista = vistaDoInstrumento(notas, instr, { baixos: 80, transp: 0, tom: m.estimado, ppq: 480, propria: true }).vista;
  return { id, dur: m.duracao, e: { instr, notas: vista, indice: indiceDe(vista), maiorNota: 6, compassos: [], laco: null, tom: m.estimado, nomes: "nao", primeira: 36, teclas: 61, espaco: 80, baixos: 80, maiorCasa: Math.max(5, ...vista.map(x => x.f ?? 0)), dedos: false } };
});
const parado = matchMedia("(prefers-reduced-motion: reduce)");
const foleInicio = criarFoleInicio($("foleInicio"), document.querySelectorAll(".porta")), foleMenu = criarFoleMenu($("foleMenu")); let abrindo = false;
let ultimaPos = -1, erroDesenho = 0;
function quadro(agora) {
  requestAnimationFrame(quadro);
  try { desenhar(agora); } catch (e) { if (!erroDesenho++) console.error(e); }
}
function desenhar(agora) {
  if (tela === "inicio") { if (!abrindo) foleInicio.desenhar(agora, !parado.matches); for (const a of amostras) desenharPista($(a.id), { ...a.e, pos: parado.matches ? 3 : (3 + (agora / 1000) * 0.55) % a.dur }); return; }
  if (tela !== "estudio") return;
  { const p = S(), m = motor(), c = p.musica && m.tocando ? p.compassos : null; let comp = null; if (c?.length) { const pos = m.posicao(true), i = compassoEm(pos), fim = c[i + 1]?.seg ?? m.fim; comp = { n: i, f: Math.max(0, Math.min(1, (pos - c[i].seg) / Math.max(0.1, fim - c[i].seg))) }; } foleMenu.desenhar(agora, prefs.fole && !parado.matches, !prefs.menu, comp); }
  for (const p of dois() ? paineis : [paineis[0]]) {
    if (!p.musica) continue; const m = motorDe(p), pos = m.posicao(true), laco = (p === S() && lacoTemp) || (junto() ? paineis[0].trecho : p.trecho);
    if (p.folhaSuja) atualizarFolha(p);
    if (p.canvas) desenharPista(p.canvas, { instr: instrDe(p), pos, notas: p.vista, indice: indiceDe(p.vista), maiorNota: p.maiorNota, compassos: p.compassos, laco, tom: tomDe(p), nomes: prefs.nomes, primeira: prefs.primeira, teclas: prefs.teclas, espaco: prefs.espaco, baixos: prefs.baixos, dedos: prefs.dedos, maiorCasa: p.maiorCasa, colunas: p.colunas, temE: p.temE, temD: p.temD, ampliar: prefs.ampliar });
    p.folha?.posicao(pos, m.tocando, m.velocidade);
    const a = m.ancoras[0], falta = m.tocando && m.ancoras.length === 1 && pos < a.pos - 0.05 && prefs.contar ? p.compassos[compassoEm(a.pos, p)] : null; let txt = "";
    if (falta) { const iv = (falta.batidas[falta.num - 1] - falta.batidas[0]) / Math.max(1, falta.num - 1) || 0.5; txt = falta.num - Math.ceil((a.pos - pos) / iv) + 1; if (txt < 1) txt = ""; }
    if (p.contaTxt !== txt || p.conta.textContent !== String(txt)) p.conta.textContent = p.contaTxt = txt;
  }
  const p = S(); if (!p.musica) return; const m = motor(), pos = m.posicao(true), notas = junto() ? [...p.vista, ...paineis[1].vista] : p.vista;
  if (linhaSuja || pos !== ultimaPos) { desenharLinha($("linha"), { pos, notas, duracao: m.fim, laco: lacoTemp || p.trecho }, linhaSuja); linhaSuja = false; }
  if (pos !== ultimaPos) { $("relogio").textContent = relogio(pos); $("compassoAtual").textContent = `compasso ${compassoEm(pos) + 1} de ${p.compassos.length}`; }
  ultimaPos = pos;
}

/** Descompacta os sons antes de tocar, para a primeira nota de cada instrumento não engasgar. */
async function descompactarBanco(sf3) {
  await BasicSoundBank.ready;
  return SoundBankLoader.fromArrayBuffer(sf3).writeSF2();
}

/** Inicia o programa: preferências, tela inicial e banco de sons. */
async function iniciar() {
  const g = await G.ler("preferencias"); prefs = { ...structuredClone(PADRAO), ...g }; prefs.vistas = prefs.vistas.map(v => ({ ...VISTA, ...v })); if (prefs.modo === "separados" || !["um", "juntos", "comparar"].includes(prefs.modo)) prefs.modo = "um";
  usarTema(prefs.tema); mostrarPrefs(); mostrarInstrumento(); mostrarBanco(); motores[0].metronomo = prefs.metronomo; som.volume = prefs.volume; som.ajuste = prefs.sinc / 1000;
  $("tocar").disabled = true; montarPaineis(); irPara("inicio"); requestAnimationFrame(quadro);
  try { await som.carregarVinhetas({ abertura: base64("dadosAbertura"), final: base64("dadosFinal") }); } catch (e) { console.error(e); }
  // O navegador costuma segurar o som até o primeiro clique ou tecla; nesse caso a abertura toca nesse momento.
  const abertura = () => { if (tocouFole || tela !== "inicio" || abrindo || document.querySelector("dialog[open]")) { tocouFole = true; return; } foleInicio.fechar(); tocarFole("abertura"); };
  const gesto = () => { removeEventListener("click", gesto); removeEventListener("keydown", gesto); setTimeout(abertura); }; addEventListener("click", gesto); addEventListener("keydown", gesto);
  try {
    await new Promise(r => setTimeout(r, 30));
    await som.iniciar($("dadosMotor").textContent.trim(), await descompactarBanco(base64("dadosSom").buffer));
    for (const p of junto() ? [paineis[0]] : paineis) if (p.musica) canaisDoMotor(p); if (S().musica) montarPartes();
    const b = await G.ler("banco"); if (b) await usarBanco(Object.assign(b.blob, { name: b.nome }), false);
    $("tocar").disabled = false; if (som.ctx.state === "running") gesto();
  } catch (e) { console.error(e); avisar("O som não iniciou. Abra o arquivo no Chrome ou no Edge atualizado."); }
}
iniciar();
globalThis.fole = { som, motores, paineis, get motor() { return motor(); }, get prefs() { return prefs; }, get atual() { return S(); }, abrirPeca, montarPeca, mudarModo, TEMAS };
