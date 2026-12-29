---
tipo: referência
sistema: Fole
versao: 1.1.4
atualizado: 2026-12-29
tags: [fole, músicas, créditos]
---

# Músicas e exercícios: fontes e adaptações

Todas as composições estão em domínio público. Os arranjos por instrumento e nível são gerados pelo código (`src/repertorio.js`).

## Músicas

| # | Música | Autor | Fonte das notas | No nível "Original adaptado" |
|---|---|---|---|---|
| 1 | Ode à Alegria | Beethoven | Mutopia 2009/08/05-528 (CC0) | Tema completo a quatro vozes |
| 2 | Cânone em Ré | Pachelbel | Melodia e harmonia transcritas para o projeto | Cinco variações principais, não a obra inteira |
| 3 | Minueto em Sol | Petzold | Mutopia 2017/01/19-75 (CC0) | Obra completa, sem repetições |
| 4 | Prelúdio BWV 846 | J. S. Bach | Mutopia 2011/09/12-5 (CC0) | Obra completa |
| 5 | Für Elise | Beethoven | Mutopia 2015/08/18-931 (CC0) | Obra completa, sem repetições |
| 6 | Valsa op. 39 nº 15 | Brahms | Mutopia 2006/07/30-794 (CC0) | Obra completa |
| 7 | Valsa op. 69 nº 2 | Chopin | Mutopia 2013/03/23-511 (CC0) | Obra completa, sem repetições |
| 8 | Danúbio Azul | Strauss II | Melodia transcrita para o projeto e conferida com edição da Mutopia | Só o tema da primeira valsa |
| 9 | Trovões e Relâmpagos | Strauss II | Mutopia 2005/10/17-610 (CC0) | Obra completa, sem repetições |
| 10 | Gaúcho (O Corta-Jaca) | Chiquinha Gonzaga | Melodia e cifras conferidas no Caderno de Choros da EPM Floripa (2026) | Melodia completa, com acompanhamento criado pelo programa |
| 11 | Brejeiro | Ernesto Nazareth | Melodia e cifras conferidas na edição do Instituto Moreira Salles (2012) | Primeira parte |
| 12 | Prenda Minha | Folclore gaúcho | Mário de Andrade, "Ensaio sobre a Música Brasileira" (1928) | Estrofe e refrão, com acompanhamento criado pelo programa |
| 13 | Toada do Oneron | Folclore gaúcho, Missões | Mário de Andrade (1928) | Melodia completa, com acompanhamento criado pelo programa |
| 14 | Samba Lelê | Folclore brasileiro | Melodia conferida em "Canções do Brasil" (UNIRIO, 2017) | Melodia completa, com acompanhamento criado pelo programa |
| 15 | A Canoa Virou | Folclore brasileiro | Melodia conferida em "Canções do Brasil" (UNIRIO, 2017) | Melodia completa, com acompanhamento criado pelo programa |

## O que muda em cada nível

| Nível | O que faz |
|---|---|
| Fácil | Trecho curto, melodia com poucas notas e andamento perto de 70% |
| Intermediário | Trecho maior, melodia completa com acompanhamento e andamento perto de 88% |
| Original adaptado | Notas da fonte no andamento normal, ajustadas à extensão e à mão do instrumento |

## Limites das adaptações

- **Violão:** cada ataque tem no máximo quatro notas e precisa caber na mão. Sobram melodia e baixo; notas do meio podem sair. As peças de piano mais cheias são as que mais perdem: "Trovões e Relâmpagos" (cerca de 13% das notas) e a valsa de Brahms (cerca de 20%).
- **Acordeon:** a mão esquerda vira baixo e acordes da baixaria, escolhidos pelo código. Trechos com melodia na mão esquerda são simplificados. Na baixaria de 80 não há fileira de diminuto: o programa usa a sétima mais próxima.
- **Digitação:** escalas maiores e menores, Hanon e posição de cinco notas usam a digitação tradicional. O resto é calculado pelo programa: ele busca o menor esforço da mão, considerando a distância entre os dedos, a passagem do polegar e as teclas pretas, na linha do modelo de Parncutt e outros (1997). No violão, corda, casa e dedo são calculados para mover pouco a mão. É uma sugestão, não revisada por professor.

## Exercícios

São 1.350. Os três instrumentos têm cinco tipos, em cinco níveis, com 15 por nível (1.125). O acordeon tem mais três tipos só para os baixos (225).

| Tipo | Origem |
|---|---|
| Terças | Fundamental e terça dela soando juntas, em todos os níveis. Refeitas na 1.1.2 |
| Escalas, sextas e arpejos | Construídos pelas regras da teoria (`src/teoria.js`), com 29 tipos de escala |
| Articulação no teclado e no acordeon | Padrões 1 a 20 de "O Pianista Virtuoso", de Charles-Louis Hanon (1873). Só os padrões foram usados, conferidos com a edição da Mutopia |
| Baixos do acordeon | Padrões criados para o projeto. Digitação da escala maior (4-2-4-5-3-5-3-4 e 3-2-3-4-2-4-2-3) e do baixo alternado (4-3-2-3 e 4-2-3-2) conforme o artigo [Stradella bass system](https://en.wikipedia.org/wiki/Stradella_bass_system); menor harmônica conforme [Accordion Life](https://accordionlife.com/post/scale-hero-pt-2). As demais escalas são calculadas pelo menor movimento da mão |
| Articulação no violão | Cromatismos, ligados, alternância de dedos e saltos de corda, criados para o projeto |
