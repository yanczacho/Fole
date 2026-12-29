---
data: 2026-12-29
tipo: mudança
sistema: Fole
versao: 1.1.5
status: em teste
tags: [fole, midi, versão, design]
---

# Fole 1.1.5: velocidade em bpm e fole em movimento

## Resumo
A velocidade passou a ser ajustada só em batidas por minuto. O fole ganhou movimento no início, no treino e na troca entre Treinar e Aprender. A versão aparece no canto inferior esquerdo. Foi testado no Chrome para Linux. O teste no PC do usuário está pendente.

## O que foi feito
1. Campo de porcentagem retirado; a porcentagem virou informação e botão para voltar ao original (`src/app.js`, `src/index.html`).
2. Fole animado (`src/fole.js`).
3. Versão na tela e opção "Fole em movimento" (`src/index.html`, `src/estilo.css`).

## Validação

| Verificação | Resultado |
|---|---|
| Testes automáticos (`npm test`) | 59 de 59 |
| Peças abertas no navegador com partitura e tablatura | 1.485 de 1.485, sem erro |
| Opções da tela, som e dados guardados | 144 de 144 |
| Fole, versão e velocidade | 14 de 14 |
| Original de 100 bpm, digitando 50 | 50% da velocidade |
| Original de 200 bpm, digitando 100 | 50% da velocidade |

## Rollback
Volte a usar o `Fole.html` da 1.1.4. As músicas e os ajustes guardados continuam no navegador.

## Pendências
- Confirmar no PC do usuário.
- Criar a tag e a Release com o `Fole.html`.
