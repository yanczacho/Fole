/**
 * Tela do módulo Aprender: escolha de instrumento, assunto, nível e lista de exercícios e músicas.
 */
import { listarExercicios, montarExercicio, CATEGORIAS, NIVEIS } from "./exercicios.js";
import { MUSICAS, NIVEIS_MUSICA, montarMusica } from "./repertorio.js";
import { INSTRUMENTOS } from "./mecanica.js";
import { BAIXOS, montarBaixos, listarBaixos } from "./baixos.js";
import { adaptarPeca } from "./adaptar.js";
import { nomeDoTom } from "./musica.js";

export const TIPOS = { ...CATEGORIAS, musicas: "Músicas", ...BAIXOS };
/** Assuntos de um instrumento. Os treinos de baixos só existem no acordeon. */
export const tiposDe = instr => Object.fromEntries(Object.entries(TIPOS).filter(([k]) => instr === "acordeon" || !BAIXOS[k]));
const TEXTOS = {
  escalas: "Dedos soltos e tons na memória. Do Dó maior aos modos e escalas exóticas.", tercas: "A fundamental sempre com a terça dela, em todos os níveis: primeiro devagar, depois em escalas inteiras.", sextas: "Notas separadas por uma sexta, o intervalo que mais aparece em duetos e valsas.",
  articulacao: { violao: "Independência dos dedos: cromatismos, ligados, alternância e saltos.", outros: "Os padrões de “O Pianista Virtuoso”, de Charles-Louis Hanon (1873), em ordem de dificuldade." },
  arpejos: { violao: "Dedilhados sobre acordes: p é polegar, i indicador, m médio e a anular.", outros: "Acordes tocados nota por nota, do trio de Dó às sétimas em várias oitavas." },
  bdig: "Só a mão esquerda: achar os botões pelo tato e usar os dedos 2, 3, 4 e 5.", besc: "Escalas nas fileiras de baixo e contrabaixo, das cinco notas aos ciclos de tons.", baco: "Baixo e acorde: valsa, marcha, habanera, 3-3-2 e sequências de acordes, até os compostos.",
  musicas: ["As melodias em poucas notas e andamento lento.", "Melodia com acompanhamento de verdade, em trechos menores e mais lentos.", "A música como foi escrita, adaptada à extensão e à mão de cada instrumento."],
};
const DESENHO = {
  teclado: '<path d="M4 6h78v40H4z" fill="currentColor"/><path d="M15 6v40M26 6v40M37 6v40M48 6v40M59 6v40M70 6v40" stroke="var(--palco)" stroke-width="1.5"/><path d="M11.5 6h7v24h-7zM22.5 6h7v24h-7zM44.5 6h7v24h-7zM55.5 6h7v24h-7zM66.5 6h7v24h-7z" fill="var(--palco)"/>',
  violao: '<path d="M4 15h13v22H4z" fill="currentColor"/><path d="M17 17h65v18H17z" fill="currentColor"/><path d="M27 17v18M38 17v18M48.5 17v18M58 17v18M67 17v18M75 17v18" stroke="var(--palco)" stroke-width="2"/><path d="M17 20h65M17 23h65M17 26h65M17 29h65M17 32h65" stroke="var(--palco)" stroke-width=".8"/><circle cx="53.5" cy="26" r="2.6" fill="var(--palco)"/><circle cx="6.5" cy="11.5" r="2.5" fill="currentColor"/><circle cx="13" cy="11.5" r="2.5" fill="currentColor"/><circle cx="6.5" cy="40.5" r="2.5" fill="currentColor"/><circle cx="13" cy="40.5" r="2.5" fill="currentColor"/>',
  acordeon: '<path d="M4 5h19v42H4zM63 5h19v42H63z" fill="currentColor"/><path d="M26 9l4-3v40l-4-3zM33 9l4-3v40l-4-3zM40 9l4-3v40l-4-3zM47 9l4-3v40l-4-3zM54 9l4-3v40l-4-3z" fill="currentColor"/><g fill="var(--palco)"><circle cx="9" cy="12" r="1.8"/><circle cx="14" cy="13.5" r="1.8"/><circle cx="19" cy="15" r="1.8"/><circle cx="9" cy="19" r="1.8"/><circle cx="14" cy="20.5" r="1.8"/><circle cx="19" cy="22" r="1.8"/><circle cx="9" cy="26" r="1.8"/><circle cx="14" cy="27.5" r="1.8"/><circle cx="19" cy="29" r="1.8"/><circle cx="9" cy="33" r="1.8"/><circle cx="14" cy="34.5" r="1.8"/><circle cx="19" cy="36" r="1.8"/><path d="M72 9h10v3H72zM72 15h10v3H72zM72 24h10v3H72zM72 30h10v3H72zM72 36h10v3H72z"/></g>',
};

/** Monta a peça escolhida: exercício ou música. */
export const montarPeca = (instr, cat, nivel, n, baixos) => (BAIXOS[cat] ? adaptarPeca(montarBaixos(cat, nivel, n, baixos), instr, baixos) : cat === "musicas" ? montarMusica(n, instr, nivel, baixos) : montarExercicio(instr, cat, nivel, n, baixos));
/** Nome do nível, que muda entre exercícios e músicas. */
export const nomeDoNivel = (cat, nivel) => (cat === "musicas" ? NIVEIS_MUSICA : NIVEIS)[nivel];

/** Desenha a tela Aprender. estado: { instr, cat, nivel }; mudar(parcial) guarda a escolha; abrir(peca) leva ao estúdio. */
export function mostrarAprender($, el, estado, estilo, baixos, mudar, abrir) {
  if (!tiposDe(estado.instr)[estado.cat]) estado.cat = "escalas";
  const mus = estado.cat === "musicas", niveis = mus ? NIVEIS_MUSICA : NIVEIS, nivel = Math.min(estado.nivel, niveis.length - 1);
  $("apInstr").replaceChildren(...Object.entries(INSTRUMENTOS).map(([id, i]) => { const b = el("button", { onclick: () => mudar({ instr: id }) }); b.innerHTML = `<svg viewBox="0 0 86 52" aria-hidden="true">${DESENHO[id]}</svg>`; b.append(i.nome); b.dataset.v = id; b.setAttribute("aria-pressed", String(id === estado.instr)); return b; }));
  const seg = (alvo, l, v, ao) => $(alvo).replaceChildren(...l.map(([id, t]) => { const b = el("button", { textContent: t, onclick: () => ao(id) }); b.dataset.n = id; b.setAttribute("aria-pressed", String(id === v)); return b; }));
  seg("apTipo", Object.entries(tiposDe(estado.instr)), estado.cat, cat => mudar({ cat })); seg("apNivel", niveis.map((t, i) => [i, t]), nivel, n => mudar({ nivel: n }));
  $("apTitulo").textContent = `${TIPOS[estado.cat]}, nível ${niveis[nivel].toLowerCase()}`;
  const t = TEXTOS[estado.cat]; $("apTexto").textContent = mus ? t[nivel] : typeof t === "string" ? t : estado.instr === "violao" ? t.violao : t.outros;
  const itens = mus ? MUSICAS.map((m, n) => { const p = montarMusica(n, estado.instr, nivel, baixos); return { n, titulo: m.titulo, sub: m.autor, tom: p.tom, bpm: p.bpm }; }) : (BAIXOS[estado.cat] ? listarBaixos(estado.cat, nivel, baixos) : listarExercicios(estado.instr, estado.cat, nivel)).map(x => ({ ...x, sub: x.dica }));
  $("apLista").replaceChildren(...itens.map(x => {
    const nome = el("span", { textContent: x.titulo }, el("small", { textContent: x.sub }));
    return el("li", {}, el("button", { className: "abrir", onclick: () => abrir(montarPeca(estado.instr, estado.cat, nivel, x.n, baixos)) }, el("span", { textContent: x.n + 1 }), nome, el("span", { textContent: nomeDoTom(x.tom, estilo) }), el("span", { textContent: `${x.bpm} bpm` })));
  }));
}
