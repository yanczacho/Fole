---
data: 2026-12-29
tipo: mudança
sistema: Fole
versao: 1.1.3
status: em teste
tags: [fole, midi, versão, escalas]
---

# Fole 1.1.3: botão "Outras escalas"

## Resumo
O modo do tom passou a ter Maior, Menor e "Outras escalas", que abre 13 escalas com explicação. Foi testado no Chrome para Linux. O teste no PC do usuário está pendente.

## O que foi feito
1. Troca de escala por grau e explicação de cada escala (`src/musica.js`).
2. Botões das escalas no painel "Tom" (`src/app.js`, `src/index.html`, `src/estilo.css`).
3. Escala de origem guardada em cada exercício (`src/exercicios.js`, `src/baixos.js`).

## Validação

| Verificação | Resultado |
|---|---|
| Testes automáticos (`npm test`) | 53 de 53 |
| Peças abertas no navegador com partitura e tablatura | 1.485 de 1.485, sem erro |
| Opções da tela, som e dados guardados | 144 de 144 |

## Rollback
Volte a usar o `Fole.html` da 1.1.2. As músicas e os ajustes guardados continuam no navegador. Uma música deixada em outra escala deve voltar para Maior ou Menor antes.

## Pendências
- Confirmar no PC do usuário, incluindo a sincronia da barra feita na 1.1.2.
- Criar a tag e a Release com o `Fole.html`.
