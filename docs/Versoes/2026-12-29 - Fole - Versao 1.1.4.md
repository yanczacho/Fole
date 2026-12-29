---
data: 2026-12-29
tipo: mudança
sistema: Fole
versao: 1.1.4
status: em teste
tags: [fole, midi, versão, digitação, design]
---

# Fole 1.1.4: dedos em todas as notas e visual refinado

## Resumo
Faltava o dedo em grande parte das notas de teclado e da mão direita do acordeon. Agora todas têm, em qualquer tom. O visual foi refinado sem mudar a disposição das telas. Foi testado no Chrome para Linux. O teste no PC do usuário está pendente.

## Antes e depois

| Notas sem dedo | Antes | Depois |
|---|---|---|
| Teclado, exercícios | 27.977 de 48.556 | 0 |
| Teclado, músicas | 15.198 de 15.198 | 0 |
| Acordeon, exercícios das cinco categorias | 12.737 de 29.288 | 0 |
| Acordeon, músicas | 7.432 de 11.729 | 0 |

## O que foi feito
1. Cálculo dos dedos das teclas e da mão direita do violão (`src/digitacao.js`).
2. Ligação do cálculo a exercícios, músicas e MIDIs, com prioridade para as digitações tradicionais (`src/adaptar.js`, `src/exercicios.js`, `src/peca.js`).
3. Dedos visíveis em notas curtas, teclas, braço, botões, partitura e tablatura (`src/tela.js`, `src/pistas.js`, `src/notacao.js`).
4. Visual refinado (`src/estilo.css`, `src/temas.js`), descrito em [Design](<../Design.md>).
5. Seis testes novos (`tests/digitacao.test.js`).

## Validação

| Verificação | Resultado |
|---|---|
| Testes automáticos (`npm test`) | 59 de 59 |
| Peças abertas no navegador com partitura e tablatura | 1.485 de 1.485, sem erro |
| Opções da tela, som e dados guardados | 144 de 144 |
| Barra sobre a nota | 31.140 posições, nenhuma fora |

## Rollback
Volte a usar o `Fole.html` da 1.1.3. As músicas e os ajustes guardados continuam no navegador.

## Pendências
- Confirmar no PC do usuário, incluindo a digitação tocando no instrumento.
- Criar a tag e a Release com o `Fole.html`.
