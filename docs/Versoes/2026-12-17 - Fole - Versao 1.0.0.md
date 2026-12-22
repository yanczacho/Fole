---
data: 2026-12-17
tipo: mudança
sistema: Fole
versao: 1.0.0
status: em teste
tags: [fole, midi, versão]
---

# Fole 1.0.0: primeira versão

## Resumo
Criação do programa de prática com MIDI: abre músicas, mostra as notas caindo, muda o tom e separa as mãos. Foi testado no Chromium em ambiente de desenvolvimento. O teste no PC do usuário está pendente.

## O que foi feito
1. Leitor de MIDI próprio (`src/midi.js`).
2. Análise musical: partes, tom, mãos, compassos e transposição (`src/musica.js`).
3. Motor de som sobre o SpessaSynth, com repetição de trecho e metrônomo (`src/motor.js`).
4. Desenho das notas, do teclado e da linha do tempo (`src/tela.js`).
5. Tela, ajustes por música e armazenamento (`src/app.js`, `src/armazenamento.js`).
6. Geração do arquivo único e da lista de funções (`tools/`).

## Validação

| Verificação | Resultado |
|---|---|
| Leitura comparada com a biblioteca `mido` em 19 arquivos MIDI | Notas, durações e tempos iguais |
| Testes automáticos do núcleo | 7 de 7 |
| Altura do som ao transpor um Lá (440 Hz) | +3: 525 Hz (esperado 523); +12: 878 Hz (esperado 880); −5: harmônico de 330 Hz |
| Regularidade dos ataques das notas | Diferença de até 5 ms |
| Repetição de trecho, pausa e fim da música | Funcionando, sem notas presas |
| Ajustes após fechar e reabrir | Mantidos |
| Cana Verde | Andamento real de 121,9 identificado; compassos acompanham o baixo do início ao fim |

### Resultado por música

| Música | Tom declarado | Tom usado | Mãos sugeridas |
|---|---|---|---|
| Tio Mederico | Sol maior | Sol maior | As duas trilhas de acordeon |
| Godfather | Mi♭ maior (mesma armadura) | Dó menor | Piano 1 Treble e Piano 1 Bass |
| Polquinha | Dó maior | Sol maior | Gaita de boca na direita, violão na esquerda |
| Cana Verde | Dó maior | Sol maior | Acordeon na direita, baixo na esquerda (+1 oitava) |

## Rollback
Primeira versão: basta apagar `Fole.html`. Nada é instalado no computador.

## Pendências
- Confirmar o funcionamento no PC do usuário (Chrome ou Edge).
- Confirmar de ouvido o tom da Polquinha e da Cana Verde.
- Comprar o adaptador USB-MIDI de 5 pinos para a versão 1.1.
