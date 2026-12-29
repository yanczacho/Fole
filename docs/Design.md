---
tipo: referência
sistema: Fole
versao: 1.1.6
atualizado: 2026-12-29
tags: [fole, design]
---

# Design

Regras visuais do Fole. Servem para que telas novas combinem com as atuais.

## Ideia central

A tela é um acordeon aberto. As duas portas do início são as caixas, ligadas pelas pregas do fole. Durante o treino, o fole liga o menu ao palco e fecha quando o menu é recolhido. É o único elemento decorativo; o resto fica discreto.

O fole se mexe: respira devagar quando nada toca, muda de sentido a cada compasso durante a música e abre até cobrir a tela na troca de tela. O movimento segue as frases tocadas: abre com Mi, Mi, Lá e se fecha com Si, Si, Mi.

## Cores do tema Garrafa

| Nome | Cor | Uso |
|---|---|---|
| Garrafa | `#0d2c28` | Fundo |
| Palco | `#123a35` | Pistas e controles sobre o fundo |
| Madrepérola | `#e4ebe7` | Menu e barra inferior |
| Âmbar | `#f5bd45` | Mão direita, escolha ativa, música tocando |
| Céu | `#86cdf0` | Mão esquerda |
| Feltro | `#b8473c` | Linha em que a nota é tocada e pontas do fole |

Os outros cinco temas usam os mesmos papéis com outras cores (`src/temas.js`).

## Letra

Sofia Sans Semi Condensed em toda a interface. Títulos com peso 800 a 850, controles com 600, texto com 500.

## Regras

- **Âmbar e azul são das mãos.** Âmbar é a direita e azul é a esquerda.
- **Número em círculo é dedo**, em qualquer instrumento.
- **Borda escura da nota é o ataque.**
- **Palco escuro, música clara.** Controles sobre o palco são escuros; no menu e na barra, claros.
- **Escolhas em trilho**, como os registros do acordeon: só a opção ligada tem fundo cheio.
- **Cantos:** 4 px em teclas e notas, 8 px em controles, 14 px em superfícies.
- **Movimento:** só o fole se mexe por conta própria. Fica parado se o computador pedir menos movimento.
