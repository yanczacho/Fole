---
data: 2026-12-29
tipo: mudança
sistema: Fole
versao: 1.1.0
status: em teste
tags: [fole, midi, versão]
---

# Fole 1.1.0: Aprender, partitura e dois instrumentos

## Resumo
O programa ganhou um módulo de estudo para violão, teclado e acordeon, partitura, tablatura e treino com dois instrumentos. O visual recebeu temas de cor e menu recolhível. Foi testado no Chrome para Linux. O teste no PC do usuário está pendente.

## O que foi feito
1. Regras de escalas, acordes e cifras (`src/teoria.js`).
2. Corda, casa e dedo do violão; botões da baixaria; digitação de escalas (`src/mecanica.js`).
3. Exercícios (`src/exercicios.js`) e músicas (`src/repertorio.js`, `src/dados/partituras.js`).
4. Conversão das peças para a mesma estrutura de um MIDI (`src/peca.js`) e adaptação entre instrumentos (`src/adaptar.js`).
5. Partitura com VexFlow e tablaturas próprias (`src/notacao.js`).
6. Pistas de violão e acordeon (`src/pistas.js`) e temas (`src/temas.js`).
7. Motor de som dividido em sintetizador único e transporte por treino (`src/motor.js`).
8. Tela Aprender (`src/aprender.js`) e programa principal com dois painéis (`src/app.js`).

## Validação

| Verificação | Resultado |
|---|---|
| Testes automáticos (`npm test`) | 34 de 34 |
| Peças abertas no navegador com partitura e tablatura | 1.260 de 1.260, sem erro |
| Opções da tela, som, teclado do computador e dados guardados | 91 de 91 |
| Quatro MIDIs do usuário nos três instrumentos | Abrem com pista, partitura e tablatura |
| MIDI com 30 partes | Todas soam; antes o programa travava |
| Contraste dos textos nos seis temas | Mínimo de 4,5:1 |
| Fluidez em 1920 × 1000, com um e com dois instrumentos | 60 quadros por segundo |

## Rollback
Volte a usar o `Fole.html` da 1.0.0. As músicas e os ajustes guardados continuam no navegador.

## Resultado

| | 1.0.0 | 1.1.0 |
|---|---|---|
| Instrumentos | Teclado | Teclado, violão e acordeon |
| Exercícios | 0 | 1.125 |
| Músicas incluídas | 0 | 15, em 3 níveis por instrumento |
| Tamanho do arquivo | 14,4 MB | 15,6 MB |

## Pendências
- Confirmar o funcionamento no PC do usuário.
- Avaliar no instrumento a digitação do violão e a baixaria sugerida.
- Criar a tag `v1.1.0` e a Release com o `Fole.html`.
