/**
 * Entendimento musical do arquivo: partes, tom, nomes das notas, mãos, compassos e transposição.
 */
import { ESCALAS } from "./teoria.js";

const LETRAS = { do: ["Fá", "Dó", "Sol", "Ré", "Lá", "Mi", "Si"], c: ["F", "C", "G", "D", "A", "E", "B"] };
const ACIDENTE = { "-2": "♭♭", "-1": "♭", 0: "", 1: "♯", 2: "𝄪" };
const mod = (a, n) => ((a % n) + n) % n;
/** Sustenidos (+) ou bemóis (−) da armadura de cada tom maior, de Dó a Si. */
const ARMADURA_MAIOR = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5];

/** Armadura de clave de um tom: número positivo são sustenidos, negativo são bemóis. */
export function armadura(tom) {
  if (tom.arm !== undefined) return tom.arm;
  if (!tom.menor) return ARMADURA_MAIOR[tom.tonica];
  const s = ARMADURA_MAIOR[mod(tom.tonica + 3, 12)];
  return s === 6 ? -6 : s;
}

/** Nome de uma nota com o acidente correto para o tom (Fá♯ em Sol maior, Sol♭ em Ré♭ maior). */
export function nomeDaNota(nota, tom, estilo = "do") {
  // Em tons menores, os acidentes comuns são os sustenidos da sensível e do quarto grau.
  const s = armadura(tom) + (tom.menor ? 1 : 0), pc = mod(nota, 12);
  for (let f = s - 3; f <= s + 8; f++) if (mod(f * 7, 12) === pc) return LETRAS[estilo][mod(f + 1, 7)] + (ACIDENTE[Math.floor((f + 1) / 7)] ?? "");
  return "";
}

/** Nome por extenso de um tom, como "Sol maior" ou "Dó menor". Nas outras escalas (centro) mostra o nome dela, como "Ré dórico". */
export function nomeDoTom(tom, estilo = "do") {
  if (tom.centro) return nomeDaNota(tom.tonica, tom, estilo) + (tom.esc ? ` ${ESCALAS[tom.esc][0].replace(/ \(.*/, "")}` : "");
  return nomeDaNota(tom.tonica, tom, estilo) + (estilo === "c" ? (tom.menor ? "m" : "") : tom.menor ? " menor" : " maior");
}

const QUINTA = { F: -1, C: 0, G: 1, D: 2, A: 3, E: 4, B: 5 }, ALTURA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** Tom escolhido por letra (C a B), acidente (-1, 0 ou 1) e modo, com a armadura daquela grafia. arm fica de fora quando passaria de sete acidentes. */
export function tomPorNome(letra, acidente, menor) {
  const s = QUINTA[letra] + acidente * 7 - (menor ? 3 : 0), t = { tonica: mod(ALTURA[letra] + acidente, 12), menor: !!menor };
  return Math.abs(s) <= 7 ? { ...t, arm: s } : t;
}

/** Escalas oferecidas em "Outras escalas". Todas têm sete notas, por isso servem para qualquer melodia. */
export const OUTRAS_ESCALAS = ["menor", "harm", "melod", "dorico", "frigio", "lidio", "mixo", "locrio", "maiorHarm", "lidioDom", "espanhola", "cigana", "bizantina"];
/** Notas do botão Maior e do botão Menor. O Menor mantém a sétima maior, como na escala menor harmônica. */
const NOTAS_DO_MODO = { maior: ESCALAS.maior[1], menor: ESCALAS.harm[1] };
/** Diz se os ajustes trocam a escala da música, e para qual: "maior", "menor" ou uma das outras. */
export function modoTrocado(cfg) {
  const m = cfg.modo, t = cfg.tom; if (!m || m === t.esc) return null;
  return !t.centro && ((m === "maior" && !t.menor) || (m === "menor" && t.menor && !cfg.outra)) ? null : m;
}
/** Notas da escala escolhida. Em "Outras escalas", "menor" é a menor natural. */
const notasDe = cfg => (cfg.outra ? ESCALAS[cfg.modo][1] : NOTAS_DO_MODO[cfg.modo] ?? ESCALAS[cfg.modo]?.[1]);
/** Função que ajusta uma nota original à troca de escala: cada grau vai para o mesmo grau da escala nova, e as notas de passagem ficam. */
export function trocaDeModo(cfg) {
  if (!modoTrocado(cfg)) return () => 0;
  const { tonica, menor, esc } = cfg.tom, nova = notasDe(cfg), propria = ESCALAS[esc]?.[1], velha = propria?.length === 7 ? propria : ESCALAS[menor ? "menor" : "maior"][1], muda = {};
  if (menor && propria?.length !== 7) Object.assign(muda, { 9: nova[5] - 9, 11: nova[6] - 11 }); // sexta e sétima elevadas da menor melódica e harmônica
  velha.forEach((v, g) => (muda[v] = nova[g] - v));
  return nota => muda[mod(nota - tonica, 12)] ?? 0;
}
/** Tom em que a música está agora, com transposição, escala e grafia escolhidas. */
export function tomAtual(cfg) {
  const { arm, ...base } = cfg.tom, m = modoTrocado(cfg), t = { ...base, tonica: mod(base.tonica + cfg.transp, 12), menor: !!base.menor };
  if (m) { const n = notasDe(cfg); t.menor = n.includes(3) && !n.includes(4); delete t.centro; delete t.esc; if (cfg.outra || !NOTAS_DO_MODO[m]) Object.assign(t, { centro: true, esc: m }); }
  else if (arm !== undefined && !cfg.transp) t.arm = arm;
  const g = cfg.grafia && tomPorNome(cfg.grafia.letra, cfg.grafia.ac, t.menor); return g && g.tonica === t.tonica && g.arm !== undefined ? { ...t, arm: g.arm } : t;
}
/** Explica uma escala comparando com a maior ou com a menor natural, a que tiver a mesma terça. */
export function explicarEscala(esc) {
  const n = ESCALAS[esc][1], menor = n.includes(3), base = ESCALAS[menor ? "menor" : "maior"][1], NOMES = ["tônica", "segunda", "terça", "quarta", "quinta", "sexta", "sétima"], dif = n.map((x, i) => [NOMES[i], x - base[i]]).filter(x => x[1]);
  if (!dif.length) return "Como a maior, com a terça, a sexta e a sétima meio tom abaixo.";
  const lista = d => dif.filter(x => x[1] === d).map(x => "a " + x[0]), junta = l => (l.length > 1 ? `${l.slice(0, -1).join(", ")} e ${l[l.length - 1]}` : l[0]);
  return `Como a ${menor ? "menor natural" : "maior"}, com ${[[1, "acima"], [-1, "abaixo"]].filter(([d]) => lista(d).length).map(([d, t]) => `${junta(lista(d))} meio tom ${t}`).join(" e ")}.`;
}
/** Nomes das notas de uma escala no tom informado. */
export const notasDaEscala = (tom, notas, estilo) => notas.map(n => nomeDaNota(tom.tonica + n, tom, estilo)).join(" ");

/** Transpõe um tom em semitons. */
export const transporTom = (tom, semitons) => ({ ...tom, tonica: mod(tom.tonica + semitons, 12) });

/** Separa o arquivo em partes tocáveis: uma por combinação de trilha e canal. */
export function separarPartes(midi) {
  const mapa = new Map();
  for (const n of midi.notas) {
    const id = n.trilha + ":" + n.canal;
    if (!mapa.has(id)) mapa.set(id, { id, trilha: n.trilha, canal: n.canal, bateria: midi.canaisBateria.has(n.canal), notas: [] });
    mapa.get(id).notas.push(n);
  }
  const partes = [...mapa.values()].sort((a, b) => a.trilha - b.trilha || a.canal - b.canal);
  const porTrilha = {};
  for (const p of partes) porTrilha[p.trilha] = (porTrilha[p.trilha] || 0) + 1;
  for (const p of partes) {
    p.controles = midi.controles.filter(c => c.canal === p.canal);
    const prog = p.controles.find(c => c.tipo === 0xc0);
    p.programa = prog ? prog.d1 : 0;
    p.min = Infinity; p.max = -Infinity;
    let soma = 0;
    for (const n of p.notas) { p.min = Math.min(p.min, n.nota); p.max = Math.max(p.max, n.nota); soma += n.nota; }
    p.media = soma / p.notas.length;
    p.acorde = p.notas.length / new Set(p.notas.map(n => n.tick)).size;
    p.nomeTrilha = porTrilha[p.trilha] === 1 ? midi.nomes[p.trilha] || "" : "";
  }
  return partes;
}

const KS = {
  maior: [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88],
  menor: [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17],
};
const ESCALA = { maior: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10] };

function correlacao(a, b) {
  const ma = a.reduce((x, y) => x + y) / 12, mb = b.reduce((x, y) => x + y) / 12;
  let n = 0, da = 0, db = 0;
  for (let i = 0; i < 12; i++) { n += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; }
  return n / Math.sqrt(da * db || 1);
}

/**
 * Estima o tom da música pelas notas tocadas, sem confiar no que o arquivo declara.
 * Combina o perfil das notas, quanto elas cabem na escala e a nota mais grave do final.
 */
export function estimarTom(partes, ppq) {
  const pc = new Array(12).fill(0), notas = partes.filter(p => !p.bateria).flatMap(p => p.notas);
  if (!notas.length) return { tonica: 0, menor: false };
  for (const n of notas) pc[n.nota % 12] += Math.min(n.dur, ppq);
  const total = pc.reduce((a, b) => a + b) || 1;
  const fim = Math.max(...notas.map(n => n.tick)), finais = notas.filter(n => n.tick >= fim - ppq * 0.35);
  const baixoFinal = Math.min(...finais.map(n => n.nota)) % 12;
  let melhor = null;
  for (const modo of ["maior", "menor"]) for (let t = 0; t < 12; t++) {
    const dentro = ESCALA[modo].reduce((s, g) => s + pc[(t + g) % 12], 0) + (modo === "menor" ? 0.7 * pc[(t + 11) % 12] : 0);
    const nota = correlacao(pc, KS[modo].map((_, i) => KS[modo][mod(i - t, 12)])) + 1.5 * (dentro / total) + (baixoFinal === t ? 0.3 : 0);
    if (!melhor || nota > melhor.nota) melhor = { nota, tonica: t, menor: modo === "menor" };
  }
  return { tonica: melhor.tonica, menor: melhor.menor };
}

/** Tom declarado no arquivo, ou null quando ele não informa. */
export function tomDeclarado(midi) {
  const t = midi.tons[0];
  if (!t || Math.abs(t.sustenidos) > 7) return null;
  return { tonica: mod(t.sustenidos * 7 + (t.menor ? 9 : 0), 12), menor: t.menor };
}

const ehTeclado = p => p.programa < 8 || (p.programa >= 16 && p.programa < 24 && p.programa !== 22);
const NOME_D = /treble|right|direita|\brh\b|\bmd\b|melod|solo|agud/i, NOME_E = /bass|left|esquerda|\blh\b|\bme\b|baixo|grave/i;

/**
 * Sugere o papel de cada parte: D (mão direita), E (mão esquerda), X (dividida nas duas) ou F (fundo).
 * Dá preferência a piano e acordeon; sem eles, usa a melodia mais aguda e o acompanhamento mais grave.
 */
export function sugerirPapeis(partes, primeira = 36, teclas = 61) {
  const r = Object.fromEntries(partes.map(p => [p.id, { papel: "F", corte: 60, oitava: 0 }]));
  const tons = partes.filter(p => !p.bateria);
  if (!tons.length) return r;
  const maxNotas = Math.max(...tons.map(p => p.notas.length));
  const tecl = tons.filter(ehTeclado);
  let d = null, e = null;
  if (tecl.length >= 2) {
    d = tecl.find(p => NOME_D.test(p.nomeTrilha)); e = tecl.find(p => p !== d && NOME_E.test(p.nomeTrilha));
    if (!d || !e) {
      const par = [...tecl].sort((a, b) => b.notas.length - a.notas.length).slice(0, 2).sort((a, b) => b.media - a.media);
      [d, e] = par;
    }
  } else if (tecl.length === 1) d = tecl[0];
  else d = tons.filter(p => p.notas.length > maxNotas * 0.25 && p.acorde < 1.8).sort((a, b) => b.media - a.media)[0] || tons[0];

  if (!e) {
    const amplo = d.max - d.min > 30 && d.min < 55 && d.acorde > 1.2;
    const resto = tons.filter(p => p !== d && p.notas.length > 20);
    if (amplo || !resto.length) {
      if (d.max - d.min > 19) { r[d.id].papel = "X"; r[d.id].corte = melhorCorte(d); d = null; }
    } else e = resto.find(p => p.programa >= 32 && p.programa < 40) || resto.sort((a, b) => a.media - b.media)[0];
  }
  if (d) r[d.id].papel = "D";
  if (e) r[e.id].papel = "E";
  for (const p of [d, e]) if (p) {
    const ult = primeira + teclas - 1;
    while (p.min + r[p.id].oitava * 12 < primeira && p.max + r[p.id].oitava * 12 + 12 <= ult && r[p.id].oitava < 2) r[p.id].oitava++;
    while (p.max + r[p.id].oitava * 12 > ult && p.min + r[p.id].oitava * 12 - 12 >= primeira && r[p.id].oitava > -2) r[p.id].oitava--;
  }
  return r;
}

/** Procura, perto do Dó central, o ponto do teclado com menos notas para separar as mãos. */
export function melhorCorte(parte) {
  const h = new Array(128).fill(0);
  for (const n of parte.notas) h[n.nota]++;
  let melhor = 60, custo = Infinity;
  for (let c = 53; c <= 66; c++) { const k = h[c - 1] + h[c] + Math.abs(c - 60) * 0.02 * parte.notas.length * 0.1; if (k < custo) { custo = k; melhor = c; } }
  return melhor;
}

/**
 * Verifica se as notas seguem os compassos declarados. Quando o arquivo foi gravado com um
 * andamento ligeiramente errado, descobre o passo e o início reais.
 */
export function acharGrade(midi, partes) {
  const T = midi.ppq, normal = { origem: 0, escala: 1, corrigida: false };
  const todas = midi.notas, perto = (t, g) => Math.abs(t - Math.round(t / g) * g);
  if (todas.length < 200) return normal;
  const noLugar = todas.filter(n => Math.min(perto(n.tick, T / 4), perto(n.tick, T / 3)) <= T * 0.03).length / todas.length;
  if (noLugar >= 0.6 || todas.length < 200) return normal;
  const ritmo = partes.filter(p => p.bateria || (p.programa >= 24 && p.programa < 40));
  const ticks = (ritmo.length ? ritmo : partes).flatMap(p => p.notas.map(n => n.tick));
  if (ticks.length < 100) return normal;
  const medir = per => { let c = 0, s = 0; for (const t of ticks) { const a = (2 * Math.PI * t) / per; c += Math.cos(a); s += Math.sin(a); } return { r: Math.hypot(c, s) / ticks.length, fase: (mod(Math.atan2(s, c), 2 * Math.PI) / (2 * Math.PI)) * per }; };
  let melhor = { r: 0 };
  for (let k = -300; k <= 300; k++) { const per = (T / 4) * (1 + k * 0.0001), m = medir(per); if (m.r > melhor.r) melhor = { ...m, per }; }
  if (melhor.r < 0.75) return normal;
  const batida = melhor.per * 4;
  const graves = partes.flatMap(p => p.bateria ? p.notas.filter(n => n.nota === 35 || n.nota === 36) : p.programa >= 32 && p.programa < 40 ? p.notas : []);
  const ref = graves.length > 8 ? graves : todas;
  let fase = 0, pontos = -1;
  for (let k = 0; k < 4; k++) {
    const f = melhor.fase + k * melhor.per, q = ref.filter(n => perto(n.tick - f, batida) < melhor.per / 3).length;
    if (q > pontos) { pontos = q; fase = f; }
  }
  const primeiro = ref[0].tick;
  const origem = fase + Math.round((primeiro - fase) / batida) * batida;
  return { origem, escala: melhor.per / (T / 4), corrigida: true };
}

/** Monta a lista de compassos e batidas em segundos, com a fórmula de compasso do arquivo ou a escolhida. */
export function montarCompassos(midi, grade, escolha = null, desloc = 0) {
  const T = midi.ppq, fim = Math.max(...midi.notas.map(n => n.tick + n.dur));
  const formulas = escolha ? [{ tick: 0, ...escolha }] : midi.compassos.length ? midi.compassos.map((c, i) => (i ? c : { ...c, tick: 0 })) : [{ tick: 0, num: 4, den: 4 }];
  const lista = [];
  let i = 0, t = grade.corrigida ? grade.origem : 0;
  const tamBat = f => ((T * 4) / f.den) * grade.escala, tam = f => tamBat(f) * f.num;
  t += desloc * tamBat(formulas[0]);
  while (t > midi.notas[0].tick) t -= tam(formulas[0]);
  while (t < fim && lista.length < 5000) {
    if (!grade.corrigida) while (i + 1 < formulas.length && formulas[i + 1].tick <= t + 1) i++;
    const f = formulas[i], tb = tamBat(f), batidas = [];
    for (let k = 0; k < f.num; k++) batidas.push(midi.tempo.seg(Math.max(0, t + k * tb)) + Math.min(0, t + k * tb) * 0);
    lista.push({ tick: t, seg: midi.tempo.seg(Math.max(0, t)), batidas, num: f.num, den: f.den });
    t += tam(f);
  }
  lista.fim = midi.tempo.seg(t);
  return lista;
}

/** Mão que toca uma nota, conforme o papel da parte: "D", "E" ou null (fundo). */
export const maoDaNota = (aj, nota) => aj.papel === "D" || aj.papel === "E" ? aj.papel : aj.papel === "X" ? (nota >= aj.corte ? "D" : "E") : null;

/**
 * Aplica transposição, oitavas e mãos às notas originais.
 * O arquivo nunca é alterado; a bateria nunca é transposta.
 */
export function aplicarAjustes(musica, cfg) {
  const saida = [], modo = trocaDeModo(cfg);
  musica.partes.forEach((p, indice) => {
    const aj = cfg.partes[p.id];
    if (aj.papel === "M") return;
    for (const n of p.notas) {
      let nota = n.nota;
      if (!p.bateria) { nota += modo(n.nota) + cfg.transp + aj.oitava * 12; while (nota > 127) nota -= 12; while (nota < 0) nota += 12; }
      saida.push({ ...n, nota, parte: indice, mao: p.bateria ? null : maoDaNota(aj, n.nota) });
    }
  });
  return saida.sort((a, b) => a.ini - b.ini || a.nota - b.nota);
}

/** Conta, por mão, quantas notas não existem no teclado do usuário numa dada transposição. */
export function foraDoTeclado(musica, cfg, transp, primeira, teclas, maos = "DE") {
  const r = { D: 0, E: 0, abaixo: 0, acima: 0 }, ult = primeira + teclas - 1, modo = trocaDeModo(cfg);
  for (const p of musica.partes) {
    const aj = cfg.partes[p.id];
    if (p.bateria || !"DEX".includes(aj.papel)) continue;
    for (const n of p.notas) {
      const k = n.nota + modo(n.nota) + transp + aj.oitava * 12;
      if ((k < primeira || k > ult) && maos.includes(maoDaNota(aj, n.nota))) { r[maoDaNota(aj, n.nota)]++; k < primeira ? r.abaixo++ : r.acima++; }
    }
  }
  return r;
}

/** Prepara uma música completa a partir do MIDI lido: partes, tom, grade e durações em segundos. */
export function prepararMusica(midi) {
  const partes = separarPartes(midi);
  for (const n of midi.notas) { n.ini = midi.tempo.seg(n.tick); n.fim = Math.max(n.ini + 0.04, midi.tempo.seg(n.tick + n.dur)); }
  return {
    midi, partes, grade: acharGrade(midi, partes), declarado: tomDeclarado(midi), estimado: estimarTom(partes, midi.ppq),
    duracao: midi.notas.reduce((m, n) => Math.max(m, n.fim), 0),
  };
}
