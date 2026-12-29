---
data: 2026-12-29
tipo: mudança
sistema: Fole
versao: 1.1.1
status: em teste
tags: [fole, midi, versão, acordeon, violão]
---

# Fole 1.1.1: violão na horizontal, tom em três cliques e treinos de baixos

## Resumo
Correções pedidas depois do uso da 1.1.0 e um conjunto novo de treinos para a mão esquerda do acordeon. Foi testado no Chrome para Linux. O teste no PC do usuário está pendente.

## O que foi feito
1. Pista do violão redesenhada na horizontal, na ordem da tablatura (`src/pistas.js`).
2. Escolha do tom por nota, acidente e modo, com a grafia escolhida na partitura (`src/musica.js`, `src/app.js`).
3. Velocidade em bpm, digitada ou pela barra (`src/app.js`).
4. Treinos e digitação dos baixos (`src/baixos.js`) e baixaria ampliada (`src/pistas.js`).

## Validação

| Verificação | Resultado |
|---|---|
| Testes automáticos (`npm test`) | 41 de 41 |
| Peças abertas no navegador com partitura e tablatura | 1.485 de 1.485, sem erro |
| Opções da tela, som e dados guardados | 118 de 118 |
| Combinações de nota, acidente e modo | 42 de 42 |
| Digitação dos baixos comparada com a publicada | Escala maior igual nas duas escolas; menor harmônica igual na escola do dedo 3 |

## Rollback
Volte a usar o `Fole.html` da 1.1.0. As músicas e os ajustes guardados continuam no navegador.

## Pendências
- Confirmar o funcionamento no PC do usuário.
- Confirmar o significado de "Natural" no modo do tom.
- Confirmar o dedo usado no baixo fundamental (4 ou 3).
- Criar a tag e a Release com o `Fole.html`.
