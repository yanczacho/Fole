---
data: 2026-12-29
tipo: mudança
sistema: Fole
versao: 1.1.6
status: em teste
tags: [fole, midi, versão, som]
---

# Fole 1.1.6: som do fole e botão Sair

## Resumo
O fole ganhou som. Uma frase curta de acordeon acompanha a abertura e a entrada nos módulos, e outra acompanha a volta ao início e a saída. Um botão Sair encerra o programa. Foi testado no Chrome para Linux. O teste no PC do usuário está pendente.

## Frases

| Momento | Notas (tempos) | Duração |
|---|---|---|
| Abrir o programa, Treinar, Aprender | Mi (1/2), Mi (1/2), Lá (1), crescendo | 0,95 s |
| Voltar ao início, Sair | Si (1/2), Si (1), Mi (1) | 1,2 s |

## O que foi feito
1. Notas e tempos (`src/vinheta.js`) e gravação com o acordeon do banco de sons (`tools/gerar-vinhetas.mjs`).
2. Reprodução independente do banco de sons (`src/motor.js`).
3. Fole sincronizado com as notas, volta ao início e saída (`src/fole.js`, `src/app.js`).
4. Botão Sair, opção "Som do fole" e tela de despedida (`src/index.html`, `src/estilo.css`).

## Validação

| Verificação | Resultado |
|---|---|
| Testes automáticos (`npm test`) | 61 de 61 |
| Peças abertas no navegador com partitura e tablatura | 1.485 de 1.485, sem erro |
| Opções da tela, som e dados guardados | 144 de 144 |
| Fole, versão e velocidade | 14 de 14 |
| Notas conferidas na gravação da saída de áudio, volume e opção de desligar | 13 de 13 |
| Aba fechada pelo botão Sair, com o arquivo aberto direto | Fechou |

## Rollback
Volte a usar o `Fole.html` da 1.1.5. As músicas e os ajustes guardados continuam no navegador.

## Pendências
- Confirmar no PC do usuário, incluindo o volume das frases.
- Criar a tag e a Release com o `Fole.html`.
