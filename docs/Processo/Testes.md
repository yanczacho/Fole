---
tipo: testes
sistema: Fole
atualizado: 2026-12-29
tags: [fole, testes]
---

# Testes

## Automáticos

`npm test` roda 61 testes em nove arquivos: núcleo, mecânica dos instrumentos, exercícios e músicas, partitura, baixos, tons, escalas, digitação e frases do fole. Para incluir os MIDIs reais:

```bash
MIDIS="C:/caminho/dos/midis" npm test
```

| Teste | Verifica |
|---|---|
| Tio Mederico | Tom, mãos, número de notas, alcance da transposição |
| Godfather | Tom e escolha das trilhas de piano |
| Polquinha | Correção do tom declarado |
| Cana Verde | Tom, realinhamento dos compassos e duração |
| Nomes das notas | Acidentes corretos em todos os tons |
| Transposição | Melodia sobe, bateria não muda |
| Arquivo inválido | Mensagem em português |
| Exercícios | 15 por nível, em 5 níveis e 5 tipos, nos 3 instrumentos: extensão, corda e casa, botões e títulos sem repetição |
| Músicas | 15 em 3 níveis por instrumento, com os mesmos compassos e tom nos três |
| Partitura | Todo compasso soma a duração certa e nenhuma nota se perde, nas 1.260 peças |
| Adaptação | Cada exercício adaptado aos outros dois instrumentos continua tocável |
| Baixos | Digitação publicada, 225 treinos em 80 e 120 baixos, dedos diferentes para botões simultâneos |
| Tom | Letra, acidente e modo; a troca de modo muda só terça, sexta e sétima |
| Tom pré-selecionado | Título e tom combinam em todos os exercícios; sequências usam o acorde de repouso |
| Terças | Fundamental e terça juntas em todos os níveis e todas cabem na mão no violão |
| Outras escalas | Cada uma transforma maior, menor e dórico nas notas certas; as músicas continuam tocáveis |
| Dedos | Toda nota das 1.485 peças tem dedo (uma em cada cinco também em outros dois tons); dedos diferentes e em ordem nos acordes; sem cruzamentos fora do polegar; resultado comparado com digitações conhecidas |
| Frases do fole | Notas, tempos, crescendo e gravações |
| Melodias conhecidas | Primeiras notas da Ode, do Minueto, de Für Elise e do Hanon nº 1 |

## Roteiro manual antes de cada versão

1. Abrir o `Fole.html` direto do disco, no Chrome e no Edge.
2. Abrir os quatro MIDIs de referência.
3. Tocar, pausar, voltar ao início e ir ao fim: sem notas presas.
4. Transpor para cima e para baixo e conferir o aviso de alcance.
5. Praticar cada mão com o som da mão em "Sem som".
6. Repetir um trecho arrastando na linha do tempo.
7. Fechar e reabrir: os ajustes continuam.
8. Em Aprender, abrir um exercício e uma música de cada instrumento, com partitura e tablatura.
9. Passar pelos três modos de dois instrumentos e pelas duas divisões de tela.
10. Trocar os seis temas e recolher o menu.

## Resultados

| Versão | Data | Ambiente | Resultado |
|---|---|---|---|
| 1.0.0 | 17/12/2026 | Chromium e Chrome no Linux (desenvolvimento) | Aprovado |
| 1.0.0 | – | PC do usuário | Pendente |
| 1.1.0 | 29/12/2026 | Chrome no Linux (desenvolvimento) | Aprovado: 34 testes automáticos, 1.260 peças abertas no navegador e 91 verificações de opções |
| 1.1.0 | 29/12/2026 | PC do usuário | Aberta e usada; correções pedidas entraram na 1.1.1 |
| 1.1.1 | 29/12/2026 | Chrome no Linux (desenvolvimento) | Aprovado: 41 testes automáticos, 1.485 peças abertas no navegador e 118 verificações de opções |
| 1.1.1 | 29/12/2026 | PC do usuário | Aberta e usada; correções pedidas entraram na 1.1.2 |
| 1.1.2 | 29/12/2026 | Chrome no Linux (desenvolvimento) | Aprovado: 48 testes automáticos, 1.485 peças abertas no navegador, 127 verificações de opções e barra conferida em 31.140 posições |
| 1.1.2 | – | PC do usuário | Substituída pela 1.1.3 |
| 1.1.3 | 29/12/2026 | Chrome no Linux (desenvolvimento) | Aprovado: 53 testes automáticos, 1.485 peças abertas no navegador e 144 verificações de opções |
| 1.1.3 | 29/12/2026 | PC do usuário | Aberta e usada; correções pedidas entraram na 1.1.4 |
| 1.1.4 | 29/12/2026 | Chrome no Linux (desenvolvimento) | Aprovado: 59 testes automáticos, 1.485 peças abertas no navegador, 144 verificações de opções, barra conferida em 31.140 posições e capturas nos seis temas |
| 1.1.4 | 29/12/2026 | PC do usuário | Aberta e usada; ajustes pedidos entraram na 1.1.5 |
| 1.1.5 | 29/12/2026 | Chrome no Linux (desenvolvimento) | Aprovado: 59 testes automáticos, 1.485 peças abertas no navegador, 144 verificações de opções e 14 do fole e da velocidade |
| 1.1.5 | – | PC do usuário | Substituída pela 1.1.6 |
| 1.1.6 | 29/12/2026 | Chrome no Linux (desenvolvimento) | Aprovado: 61 testes automáticos, 1.485 peças abertas no navegador, 144 verificações de opções, 14 do fole e da velocidade e 13 do som do fole |
| 1.1.6 | – | PC do usuário | Pendente |
