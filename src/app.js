/**
 * Programa principal: liga a tela, os ajustes de cada música, o som e o armazenamento.
 */
import { lerMidi } from "./midi.js";
import * as M from "./musica.js";
import { Motor } from "./motor.js";
import { desenharPalco, desenharLinha, ehPreta } from "./tela.js";
import { FAMILIAS, nomeDoInstrumento } from "./instrumentos.js";
import { BasicSoundBank, SoundBankLoader } from "spessasynth_core";
import * as G from "./armazenamento.js";

const $ = id => document.getElementById(id);
const motor = new Motor();
const PADRAO = { teclas: 61, primeira: 36, nomes: "do", espaco: 150, verFundo: false, volume: 0.8, metronomo: false, contar: true, somMao: 1 };
const TAMANHOS = [[25, "2 oitavas (25 teclas)"], [37, "3 oitavas (37 teclas)"], [49, "4 oitavas (49 teclas)"], [61, "5 oitavas (61 teclas)"], [73, "6 oitavas (73 teclas)"], [76, "6 oitavas e meia (76 teclas)"], [88, "7 oitavas e meia (88 teclas)"]];
let prefs = { ...PADRAO }, atual = null, notas = [], compassos = [], cliques = [], maiorNota = 0, linhaSuja = true, lacoTemp = null;

const base64 = id => { const el = $(id), s = atob(el.textContent.trim()); el.textContent = ""; const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
const relogio = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;
const tomAgora = () => M.transporTom(atual.cfg.tom, atual.cfg.transp);
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };

let timerRecado;
/** Mostra uma mensagem curta na parte de baixo da tela. */
function avisar(texto) { const r = $("recado"); r.textContent = texto; r.hidden = false; clearTimeout(timerRecado); timerRecado = setTimeout(() => (r.hidden = true), 6000); }

/* ---------- Músicas ---------- */

/** Cria os ajustes iniciais de uma música recém-aberta. */
function ajustesIniciais(musica) {
  const sug = M.sugerirPapeis(musica.partes, prefs.primeira, prefs.teclas);
  for (const p of musica.partes) Object.assign(sug[p.id], { volume: 1, instrumento: null });
  return { transp: 0, tom: { ...musica.estimado }, partes: sug, praticar: "DE", velocidade: 100, laco: null, lacoLigado: false, formula: "", desloc: 0 };
}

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

/** Abre uma música no estúdio com os ajustes guardados. */
function abrirMusica(reg, musica = M.prepararMusica(lerMidi(reg.bytes))) {
  motor.pausar();
  const ini = ajustesIniciais(musica), cfg = { ...ini, ...reg.ajustes, partes: { ...ini.partes, ...reg.ajustes?.partes } };
  atual = { reg, musica, cfg };
  document.body.classList.remove("sem-musica");
  $("titulo").textContent = reg.nome; document.title = `${reg.nome} no Fole`;
  motor.parada = 0; motor.definirVelocidade(cfg.velocidade / 100);
  canaisDoMotor(); montarPartes(); recompor(); mostrarTudo();
  reg.usadaEm = Date.now(); guardar();
}

/** Volta para a lista de músicas. */
async function irParaMusicas() {
  motor.pausar(); atual = null; document.body.classList.add("sem-musica"); $("titulo").textContent = ""; document.title = "Fole";
  const l = await G.listarMusicas();
  $("blocoMusicas").hidden = !l.length;
  $("lista").replaceChildren(...l.map(m => {
    const a = m.ajustes, t = a ? M.nomeDoTom(M.transporTom(a.tom, a.transp), prefs.nomes === "c" ? "c" : "do") : "";
    const b = el("button", { className: "abrir" }, el("span", { textContent: m.nome }), el("span", { textContent: t }), el("span", { textContent: relogio(m.duracao) }));
    b.onclick = () => abrirMusica(m);
    const r = el("button", { className: "bt liso", textContent: "Remover", title: "Tira da lista e apaga os ajustes. O arquivo no computador continua." });
    r.onclick = async () => { if (confirm(`Remover “${m.nome}” da lista e apagar os ajustes dela?`)) { await G.apagarMusica(m.id); irParaMusicas(); } };
    return el("li", {}, b, r);
  }));
}

let timerGuardar;
/** Guarda os ajustes da música aberta, com uma pequena espera para não gravar a cada clique. */
function guardar() { const a = atual; clearTimeout(timerGuardar); timerGuardar = setTimeout(() => { if (a) { a.reg.ajustes = a.cfg; G.salvarMusica(a.reg); } }, 300); }
function guardarPrefs() { G.gravar("preferencias", prefs); }

/* ---------- Som ---------- */

/** Informa ao motor os canais da música: uma entrada por parte. */
function canaisDoMotor() {
  const seg = atual.musica.midi.tempo.seg;
  motor.prepararCanais(atual.musica.partes.map(p => ({
    bateria: p.bateria, programaInicial: p.programa, volume: atual.cfg.partes[p.id].volume, instrumento: atual.cfg.partes[p.id].instrumento,
    controles: p.controles.map(c => ({ seg: seg(c.tick), tipo: c.tipo, d1: c.d1, d2: c.d2 })),
  })));
}

/** Refaz as notas na tela e no som depois de qualquer ajuste de tom, mãos ou prática. */
function recompor() {
  const { musica, cfg } = atual, pratica = cfg.praticar;
  compassos = M.montarCompassos(musica.midi, musica.grade, cfg.formula ? { num: +cfg.formula[0], den: +cfg.formula[2] } : null, cfg.desloc);
  cliques = compassos.flatMap(c => c.batidas.map((seg, i) => ({ seg, forte: i === 0 })));
  notas = M.aplicarAjustes(musica, cfg); maiorNota = 0;
  for (const n of notas) {
    const minha = n.mao && pratica.includes(n.mao);
    n.som = minha ? +prefs.somMao : 1;
    n.papel = n.mao || (prefs.verFundo && !musica.partes[n.parte].bateria ? "F" : null);
    n.fantasma = !!(n.mao && pratica && !minha);
    maiorNota = Math.max(maiorNota, n.fim - n.ini);
  }
  motor.definirNotas(notas, Math.max(musica.duracao, 0.5), cliques);
  aplicarLaco(); linhaSuja = true;
}

const indiceNota = pos => { let a = 0, b = notas.length; while (a < b) { const c = (a + b) >> 1; notas[c].ini < pos ? (a = c + 1) : (b = c); } return a; };
const compassoEm = pos => { let i = 0; while (i + 1 < compassos.length && compassos[i + 1].seg <= pos + 0.01) i++; return i; };

/** Toca ou pausa, com contagem de um compasso se estiver ligada. */
async function tocarPausar() {
  if (!atual || !motor.pronto) return;
  if (motor.tocando) motor.pausar();
  else {
    if (motor.parada >= motor.fim - 0.02) motor.parada = 0;
    if (atual.trecho && (motor.parada < atual.trecho.a || motor.parada >= atual.trecho.b - 0.02)) motor.parada = atual.trecho.a;
    const c = compassos[compassoEm(motor.parada)];
    if (prefs.contar && c) motor.parada = c.seg; // com contagem, recomeça do início do compasso
    await motor.tocar(prefs.contar && c ? { batidas: c.num, intervalo: (c.batidas[c.num - 1] - c.batidas[0]) / Math.max(1, c.num - 1) || 0.5 } : null);
  }
  botaoTocar();
}
function botaoTocar() { $("icone").setAttribute("d", motor.tocando ? "M4 3h4.5v14H4zM11.5 3H16v14h-4.5z" : "M5 2.5v15l12.5-7.5z"); $("tocar").setAttribute("aria-label", motor.tocando ? "Pausar" : "Tocar"); }
motor.aoTerminar = botaoTocar;

/** Converte o trecho escolhido em compassos para segundos e envia ao motor. */
function aplicarLaco() {
  const { laco, lacoLigado } = atual.cfg, max = compassos.length;
  if (laco) { laco.de = Math.min(max, Math.max(1, laco.de)); laco.ate = Math.min(max, Math.max(laco.de, laco.ate)); }
  atual.trecho = laco && lacoLigado ? { a: compassos[laco.de - 1].seg, b: Math.min(motor.fim, compassos[laco.ate]?.seg ?? motor.fim) } : null;
  motor.definirLaco(atual.trecho);
  $("lacoLigado").checked = !!(laco && lacoLigado); $("lacoDe").value = laco?.de ?? 1; $("lacoAte").value = laco?.ate ?? Math.min(4, max);
  $("lacoDe").max = $("lacoAte").max = max; linhaSuja = true;
}

/* ---------- Painel ---------- */

/** Muda a transposição, entre duas oitavas abaixo e duas acima. */
function transpor(semitons) {
  atual.cfg.transp = Math.max(-24, Math.min(24, semitons));
  recompor(); mostrarTom(); mostrarAviso(); guardar();
}

/** Mostra o tom atual, o seletor em forma de teclado e os tons que cabem no teclado do usuário. */
function mostrarTom() {
  const { cfg, musica } = atual, estilo = prefs.nomes === "c" ? "c" : "do", orig = cfg.tom, t = cfg.transp;
  const sinal = t > 0 ? `${t} semiton${t > 1 ? "s" : ""} acima` : t < 0 ? `${-t} semiton${t < -1 ? "s" : ""} abaixo` : "";
  $("tomAtual").replaceChildren(M.nomeDoTom(tomAgora(), estilo), el("small", { textContent: t ? `${sinal.replace("semiton ", "semitom ")} do original, ${M.nomeDoTom(orig, estilo)}` : "Tom original" }));
  $("tomOriginal").hidden = !t;
  let branca = 0;
  $("seletorTom").replaceChildren(...[...Array(12).keys()].map(pc => {
    let d = (pc - orig.tonica + 12) % 12; if (d > 6) d -= 12;
    const f = M.foraDoTeclado(musica, cfg, d, prefs.primeira, prefs.teclas), qtd = f.D + f.E, preta = ehPreta(pc), tom = { tonica: pc, menor: orig.menor };
    const b = el("button", { className: (preta ? "preta" : "branca") + (qtd ? " fora" : "") });
    b.style.left = preta ? `calc(${(branca * 100) / 7}% - 5.3%)` : `${(branca++ * 100) / 7}%`;
    if (d === 0) b.append(el("i"));
    b.append(M.nomeDaNota(pc, tom, estilo));
    b.setAttribute("aria-pressed", String(((orig.tonica + t) % 12 + 12) % 12 === pc));
    b.title = M.nomeDoTom(tom, estilo) + (d === 0 ? ", tom original" : ` (${d > 0 ? "+" : "−"}${Math.abs(d)})`) + (qtd ? `. ${qtd} notas fora do seu teclado` : "");
    b.setAttribute("aria-label", b.title);
    b.onclick = () => transpor(d);
    return b;
  }));
  const dec = musica.declarado, dif = dec && (M.armadura(dec) !== M.armadura(musica.estimado));
  $("notaTom").textContent = dif ? `O arquivo diz ${M.nomeDoTom(dec, estilo)}, mas pelas notas parece ${M.nomeDoTom(musica.estimado, estilo)}. Corrija acima se não for.` : "";
  $("tomBase").replaceChildren(...[false, true].map(menor => el("optgroup", { label: menor ? "Menores" : "Maiores" }, ...[...Array(12).keys()].map(tonica => el("option", { value: `${tonica}${menor ? "m" : ""}`, textContent: M.nomeDoTom({ tonica, menor }, estilo) })))));
  $("tomBase").value = `${orig.tonica}${orig.menor ? "m" : ""}`;
}

/** Avisa quantas notas não cabem no teclado e oferece mudar a mão de oitava. */
function mostrarAviso() {
  const { musica, cfg } = atual, f = M.foraDoTeclado(musica, cfg, cfg.transp, prefs.primeira, prefs.teclas), total = f.D + f.E, a = $("aviso");
  a.hidden = !total; if (!total) return;
  const itens = [el("span", { textContent: `${total} ${total > 1 ? "notas ficam" : "nota fica"} fora do seu teclado (${[f.E && "mão esquerda", f.D && "mão direita"].filter(Boolean).join(" e ")}).` })];
  for (const mao of ["E", "D"]) if (f[mao]) for (const passo of [1, -1]) {
    const ids = musica.partes.filter(p => cfg.partes[p.id].papel === mao).map(p => p.id); if (!ids.length) continue;
    const teste = { ...cfg, partes: { ...cfg.partes } }; for (const id of ids) teste.partes[id] = { ...cfg.partes[id], oitava: cfg.partes[id].oitava + passo };
    const novo = M.foraDoTeclado(musica, teste, cfg.transp, prefs.primeira, prefs.teclas)[mao];
    if (novo < f[mao]) {
      const b = el("button", { className: "bt", textContent: `${passo > 0 ? "Subir" : "Descer"} a mão ${mao === "D" ? "direita" : "esquerda"} uma oitava` });
      b.onclick = () => { for (const id of ids) cfg.partes[id].oitava += passo; montarPartes(); mudou(); };
      itens.push(b);
    }
  }
  a.replaceChildren(...itens);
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
  const extras = (motor.synth?.presetList || []).filter(x => x.bankMSB > 0 && x.bankMSB < 120 && !x.isGMGSDrum).sort((a, b) => a.program - b.program || a.bankMSB - b.bankMSB);
  if (extras.length) s.append(el("optgroup", { label: "Variações do banco de sons" }, ...extras.map(x => el("option", { value: `${x.bankMSB}:${x.program}`, textContent: x.name }))));
  s.value = aj.instrumento ? `${aj.instrumento.banco}:${aj.instrumento.programa}` : "";
  return s;
}

const abertos = new Set();
/** Monta a lista de partes com mão, instrumento, volume e oitava. */
function montarPartes() {
  const { musica, cfg } = atual, rotulo = r => ({ D: 0, E: 1, X: 0, F: 2, M: 3 })[r];
  const ordem = musica.partes.map((p, k) => ({ p, k })).sort((a, b) => (atual.ordem ??= Object.fromEntries(musica.partes.map(x => [x.id, rotulo(cfg.partes[x.id].papel)])))[a.p.id] - atual.ordem[b.p.id]);
  $("partes").replaceChildren(...ordem.map(({ p, k }) => {
    const aj = cfg.partes[p.id], inst = p.bateria ? "Bateria" : nomeDoInstrumento(aj.instrumento && !aj.instrumento.banco ? aj.instrumento.programa : p.programa);
    const d = el("div", { className: "parte" });
    const titulo = p.nomeTrilha && p.nomeTrilha.toLowerCase() !== inst.toLowerCase() ? p.nomeTrilha : inst;
    d.append(el("div", { className: "nome" }, el("b", { textContent: titulo, title: titulo }), el("span", { textContent: titulo === inst ? `${p.notas.length} notas` : inst })));
    const ops = p.bateria ? [["F", "Fundo"], ["M", "Mudo"]] : [["E", "Esquerda"], ["D", "Direita"], ["X", "Dividir", "Uma parte para as duas mãos"], ["F", "Fundo", "O programa toca sozinho"], ["M", "Mudo"]];
    const s = segmento(ops, aj.papel, v => { if (v === "X" && aj.papel !== "X") aj.corte = M.melhorCorte(p); aj.papel = v; montarPartes(); mudou(); });
    s.setAttribute("role", "group"); s.setAttribute("aria-label", `Quem toca ${titulo}`); d.append(s);
    if (aj.papel === "X") {
      const c = el("select"); for (let n = Math.max(p.min + 1, 24); n <= p.max; n++) c.append(el("option", { value: n, textContent: `${M.nomeDaNota(n, cfg.tom, prefs.nomes === "c" ? "c" : "do")} ${Math.floor(n / 12) - 1}` }));
      c.value = aj.corte; c.onchange = () => { aj.corte = +c.value; mudou(); };
      d.append(el("label", { className: "campo" }, "Direita a partir de", c));
    }
    const det = el("details", { open: abertos.has(p.id) }, el("summary", { textContent: p.bateria ? "Volume" : "Instrumento, volume e oitava" }));
    det.ontoggle = () => (det.open ? abertos.add(p.id) : abertos.delete(p.id));
    if (!p.bateria) {
      const i = opcoesInstrumento(p, aj);
      i.onchange = () => { const [b, g] = i.value.split(":"); aj.instrumento = i.value ? { banco: +b, programa: +g } : null; canaisDoMotor(); montarPartes(); if (motor.tocando) motor.irPara(motor.posicao()); guardar(); };
      det.append(el("label", { className: "campo" }, "Instrumento", i));
    }
    const v = el("input", { type: "range", min: 0, max: 2, step: 0.05, value: aj.volume }); v.oninput = () => { aj.volume = +v.value; motor.volumeDoCanal(k, aj.volume); guardar(); };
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
function mostrarTudo() {
  mostrarTom(); mostrarAviso(); mostrarPrefs(); botaoTocar();
  const { cfg, musica } = atual;
  for (const b of $("praticar").children) b.setAttribute("aria-pressed", String(b.dataset.v === cfg.praticar));
  $("campoSom").style.visibility = cfg.praticar ? "visible" : "hidden";
  $("velocidade").value = cfg.velocidade; mostrarVelocidade();
  $("formula").value = cfg.formula; $("desloc").textContent = cfg.desloc > 0 ? `+${cfg.desloc}` : cfg.desloc;
  $("notaGrade").textContent = musica.grade.corrigida ? "O andamento gravado neste arquivo não acompanha as notas. Os compassos foram realinhados." : "Se o compasso 1 começar no lugar errado, mova o primeiro tempo.";
}
function mostrarVelocidade() { $("velTexto").textContent = `${atual.cfg.velocidade}%`; $("velocidade").title = `${Math.round(atual.musica.midi.tempo.bpm(motor.posicao()) * atual.cfg.velocidade / 100)} batidas por minuto`; }
function mostrarPrefs() {
  $("teclas").value = prefs.teclas; $("nomes").value = prefs.nomes; $("espaco").value = prefs.espaco; $("verFundo").checked = prefs.verFundo;
  $("volume").value = prefs.volume; $("metronomo").checked = prefs.metronomo; $("contar").checked = prefs.contar; $("somMao").value = String(prefs.somMao);
  const p = $("primeira"), est = prefs.nomes === "c" ? "c" : "do";
  p.replaceChildren(...[...Array(109 - prefs.teclas - 20).keys()].map(i => i + 21).filter(n => !ehPreta(n)).map(n => el("option", { value: n, textContent: `${M.nomeDaNota(n, { tonica: 0 }, est)} ${Math.floor(n / 12) - 1}` })));
  p.value = prefs.primeira;
}

/* ---------- Eventos ---------- */

const abrirSeletor = () => $("arquivo").click();
$("abrir").onclick = $("abrir2").onclick = abrirSeletor;
$("arquivo").onchange = e => { receberArquivos([...e.target.files]); e.target.value = ""; };
$("irMusicas").onclick = irParaMusicas;
$("ajuda").onclick = () => $("dialogo").showModal();
$("tocar").onclick = tocarPausar;
$("inicioBt").onclick = () => motor.irPara(atual.trecho?.a ?? 0);
$("tomOriginal").onclick = () => transpor(0);
for (const b of document.querySelectorAll("[data-transp]")) b.onclick = () => transpor(atual.cfg.transp + +b.dataset.transp);
$("tomBase").onchange = e => { atual.cfg.tom = { tonica: parseInt(e.target.value), menor: e.target.value.endsWith("m") }; mudou(); };
$("sugerir").onclick = () => { const s = M.sugerirPapeis(atual.musica.partes, prefs.primeira, prefs.teclas); for (const id in s) Object.assign(atual.cfg.partes[id], s[id]); atual.ordem = undefined; montarPartes(); mudou(); };
$("teclas").replaceChildren(...TAMANHOS.map(([v, t]) => el("option", { value: v, textContent: t })));
$("teclas").onchange = e => { prefs.teclas = +e.target.value; prefs.primeira = { 25: 48, 37: 48, 49: 36, 61: 36, 73: 28, 76: 28, 88: 21 }[prefs.teclas]; if (prefs.teclas === 73) prefs.primeira = 24; mostrarPrefs(); mostrarTom(); mostrarAviso(); guardarPrefs(); };
$("primeira").onchange = e => { prefs.primeira = +e.target.value; mostrarTom(); mostrarAviso(); guardarPrefs(); };
$("nomes").onchange = e => { prefs.nomes = e.target.value; mostrarPrefs(); mostrarTom(); montarPartes(); guardarPrefs(); };
$("espaco").oninput = e => { prefs.espaco = +e.target.value; guardarPrefs(); };
$("verFundo").onchange = e => { prefs.verFundo = e.target.checked; recompor(); guardarPrefs(); };
$("formula").onchange = e => { atual.cfg.formula = e.target.value; recompor(); guardar(); };
for (const b of document.querySelectorAll("[data-batida]")) b.onclick = () => { atual.cfg.desloc = Math.max(-8, Math.min(8, atual.cfg.desloc + +b.dataset.batida)); recompor(); mostrarTudo(); guardar(); };
for (const b of $("praticar").children) b.onclick = () => { atual.cfg.praticar = b.dataset.v; recompor(); mostrarTudo(); guardar(); };
$("somMao").onchange = e => { prefs.somMao = +e.target.value; recompor(); guardarPrefs(); };
$("velocidade").oninput = e => { atual.cfg.velocidade = +e.target.value; motor.definirVelocidade(atual.cfg.velocidade / 100); mostrarVelocidade(); guardar(); };
$("metronomo").onchange = e => { motor.metronomo = prefs.metronomo = e.target.checked; guardarPrefs(); };
$("contar").onchange = e => { prefs.contar = e.target.checked; guardarPrefs(); };
$("volume").oninput = e => { prefs.volume = +e.target.value; motor.definirVolume(prefs.volume); guardarPrefs(); };
$("lacoLigado").onchange = e => { const c = atual.cfg; c.laco ??= { de: +$("lacoDe").value || 1, ate: +$("lacoAte").value || 4 }; c.lacoLigado = e.target.checked; aplicarLaco(); guardar(); };
for (const id of ["lacoDe", "lacoAte"]) $(id).onchange = () => { atual.cfg.laco = { de: +$("lacoDe").value || 1, ate: +$("lacoAte").value || 1 }; aplicarLaco(); guardar(); };

/* Linha do tempo: clique vai ao ponto, arrastar escolhe o trecho em compassos inteiros. */
{
  const c = $("linha"); let x0 = null, moveu = false;
  const seg = e => { const r = c.getBoundingClientRect(); return (Math.max(0, Math.min(r.width, e.clientX - r.left)) / r.width) * motor.fim; };
  c.onpointerdown = e => { if (!atual) return; x0 = e.clientX; moveu = false; c.setPointerCapture(e.pointerId); c.dataset.s = seg(e); };
  c.onpointermove = e => {
    if (x0 === null) return; if (Math.abs(e.clientX - x0) > 5) moveu = true; if (!moveu) return;
    const [a, b] = [+c.dataset.s, seg(e)].sort((p, q) => p - q), de = compassoEm(a), ate = compassoEm(Math.max(a, b - 0.02));
    lacoTemp = { de: de + 1, ate: ate + 1, a: compassos[de].seg, b: compassos[ate + 1]?.seg ?? motor.fim }; linhaSuja = true;
  };
  c.onpointerup = e => {
    if (x0 === null) return; x0 = null;
    if (moveu && lacoTemp) { atual.cfg.laco = { de: lacoTemp.de, ate: lacoTemp.ate }; atual.cfg.lacoLigado = true; lacoTemp = null; aplicarLaco(); motor.irPara(atual.trecho.a); guardar(); }
    else motor.irPara(seg(e));
  };
  c.onpointercancel = () => { x0 = null; lacoTemp = null; linhaSuja = true; };
}
$("palco").addEventListener("wheel", e => { if (atual) { e.preventDefault(); motor.irPara(motor.posicao() - e.deltaY / prefs.espaco); } }, { passive: false });

addEventListener("keydown", e => {
  if (!atual || $("dialogo").open || e.ctrlKey || e.metaKey || e.altKey) return;
  const campo = e.target.closest?.("input:not([type=checkbox]),select"), k = e.key;
  if (campo && !(k === " " && e.target.type === "range")) return;
  const ir = d => motor.irPara(compassos[Math.max(0, Math.min(compassos.length - 1, compassoEm(motor.posicao() - (d < 0 ? 0.4 : 0)) + (d > 0 ? 1 : 0)))].seg);
  const acao = { " ": tocarPausar, Home: () => $("inicioBt").click(), ArrowLeft: () => ir(-1), ArrowRight: () => ir(1), "+": () => transpor(atual.cfg.transp + 1), "=": () => transpor(atual.cfg.transp + 1), "-": () => transpor(atual.cfg.transp - 1), l: () => $("lacoLigado").click(), m: () => $("metronomo").click() }[k.length === 1 ? k.toLowerCase() : k];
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
  if (!motor.pronto) return;
  try {
    await motor.carregarBancoExtra(await arquivo.arrayBuffer());
    mostrarBanco(arquivo.name); if (lembrar) G.gravar("banco", { nome: arquivo.name, blob: new Blob([arquivo]) });
    if (atual) montarPartes();
  } catch (e) { console.error(e); avisar(`Não foi possível usar ${arquivo.name}. O arquivo precisa ser um SoundFont .sf2 ou .sf3.`); }
  botaoTocar();
}
function mostrarBanco(nome) { $("nomeBanco").textContent = nome ? `Em uso: ${nome}. O que faltar nele vem do GeneralUser GS.` : "Em uso: GeneralUser GS, com 128 instrumentos, variações e baterias."; $("bancoPadrao").hidden = !nome; }
$("trocarBanco").onclick = () => $("arquivoBanco").click();
$("arquivoBanco").onchange = e => { if (e.target.files[0]) usarBanco(e.target.files[0]); e.target.value = ""; };
$("bancoPadrao").onclick = async () => { await motor.removerBancoExtra(); G.gravar("banco", undefined); mostrarBanco(); if (atual) montarPartes(); botaoTocar(); };

/* ---------- Desenho e partida ---------- */

let ultimaPos = -1;
function quadro() {
  requestAnimationFrame(quadro);
  if (!atual) return;
  const pos = motor.posicao(true), laco = lacoTemp || atual.trecho;
  desenharPalco($("palco"), { pos, notas, indice: indiceNota, maiorNota, compassos, laco, tom: tomAgora(), nomes: prefs.nomes, primeira: prefs.primeira, teclas: prefs.teclas, espaco: prefs.espaco });
  if (linhaSuja || pos !== ultimaPos) { desenharLinha($("linha"), { pos, notas, duracao: motor.fim, laco }, linhaSuja); linhaSuja = false; }
  if (pos !== ultimaPos) {
    $("relogio").textContent = relogio(pos); $("compassoAtual").textContent = `compasso ${compassoEm(pos) + 1} de ${compassos.length}`;
    const a = motor.ancoras[0], falta = motor.tocando && motor.ancoras.length === 1 && pos < a.pos - 0.05 && prefs.contar ? compassos[compassoEm(a.pos)] : null;
    let txt = "";
    if (falta) { const iv = (falta.batidas[falta.num - 1] - falta.batidas[0]) / Math.max(1, falta.num - 1) || 0.5; txt = falta.num - Math.ceil((a.pos - pos) / iv) + 1; if (txt < 1) txt = ""; }
    $("contagem").textContent = txt;
  }
  ultimaPos = pos;
}

/** Descompacta os sons antes de tocar, para a primeira nota de cada instrumento não engasgar. */
async function descompactarBanco(sf3) {
  await BasicSoundBank.ready;
  return SoundBankLoader.fromArrayBuffer(sf3).writeSF2();
}

/** Inicia o programa: preferências, lista de músicas e banco de sons. */
async function iniciar() {
  prefs = { ...PADRAO, ...(await G.ler("preferencias")) };
  mostrarPrefs(); mostrarBanco(); motor.metronomo = prefs.metronomo; motor.volume = prefs.volume;
  $("tocar").disabled = true; irParaMusicas(); requestAnimationFrame(quadro);
  try {
    await new Promise(r => setTimeout(r, 30));
    await motor.iniciar($("dadosMotor").textContent.trim(), await descompactarBanco(base64("dadosSom").buffer));
    if (atual) { canaisDoMotor(); montarPartes(); }
    const b = await G.ler("banco"); if (b) await usarBanco(Object.assign(b.blob, { name: b.nome }), false);
    $("tocar").disabled = false;
  } catch (e) { console.error(e); avisar("O som não iniciou. Abra o arquivo no Chrome ou no Edge atualizado."); }
}
iniciar();
globalThis.fole = { motor, get atual() { return atual; }, get notas() { return notas; }, get compassos() { return compassos; } };
