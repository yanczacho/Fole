---
data: 2026-12-29
tipo: mudança
sistema: Fole
versao: 1.1.2
status: em teste
tags: [fole, midi, versão]
---

# Fole 1.1.2: tom pré-selecionado, barra junto com o som e terças refeitas

## Resumo
Três correções pedidas depois do uso da 1.1.1. Foi testado no Chrome para Linux. O teste no PC do usuário está pendente.

## O que foi feito
1. Tom, acidente e modo pré-selecionados conforme cada exercício (`src/app.js`, `src/exercicios.js`, `src/baixos.js`).
2. Relógio do sintetizador acertado com o do navegador (`tools/build.mjs`) e ajuste fino em milissegundos (`src/motor.js`).
3. Barra da partitura parada sobre a nota que soa (`src/notacao.js`).
4. 225 exercícios de terças novos, com fundamental e terça juntas (`src/exercicios.js`).

## Validação

| Verificação | Resultado |
|---|---|
| Testes automáticos (`npm test`) | 48 de 48 |
| Tom, acidente e modo marcados na tela | Certos em 1.485 de 1.485 peças |
| Atraso do som gerado em relação ao previsto | Cerca de 110 ms antes, 8 ms depois |
| Chegada da barra em cada nota, tocando | Até 35 ms do momento do som, com o atraso informado pelo sistema já descontado |
| Barra sobre a nota | 31.140 posições em 405 peças, distância máxima de 4 pixels |
| Opções da tela, som e dados guardados | 127 de 127 |

O atraso foi medido na saída do programa. O atraso da placa de som ou do fone vem do que o sistema informa ao navegador e não foi medido.

## Rollback
Volte a usar o `Fole.html` da 1.1.1. As músicas e os ajustes guardados continuam no navegador.

## Pendências
- Confirmar no PC do usuário se a barra acompanha o som.
- Confirmar o uso de "Natural" no modo do tom.
- Criar a tag e a Release com o `Fole.html`.
