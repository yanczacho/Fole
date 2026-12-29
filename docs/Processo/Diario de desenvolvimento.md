---
tipo: diário
sistema: Fole
atualizado: 2026-12-29
tags: [fole, diário]
---

# Diário de desenvolvimento

Uma entrada por sessão de trabalho, da mais recente para a mais antiga.

## 29/12/2026 – Versão 1.1.6

- As frases são geradas por `tools/gerar-vinhetas.mjs`, a partir das notas em `src/vinheta.js`. Para mudar notas, tempos ou força, edite esse arquivo e rode o comando.
- A saída de áudio do programa foi gravada nos testes para conferir as notas e comparar o volume com o de uma música.
- Testado num Chrome aberto como num duplo clique: o som fica preso até o primeiro clique, e o botão Sair fecha a aba. Quando o endereço é aberto numa aba que já tinha outra página, o navegador não deixa fechar e aparece a despedida.

## 29/12/2026 – Versão 1.1.5

- Criado `src/fole.js`, que desenha as pregas e cuida dos três movimentos: início, treino e troca de tela. O fole do início e o da troca têm o mesmo número de pregas, para um virar o outro sem salto.
- Dois cliques seguidos em módulos diferentes: vale o último.
- Medição no ambiente de testes, sem placa de vídeo: com a música pausada, o programa usa quase o mesmo processador que tocando (cerca de 37% contra 48%), porque redesenha a tela sem necessidade. Anotado em [Problemas conhecidos](<Problemas conhecidos.md>).
- `main` atualizada para a 1.1.5.

## 29/12/2026 – Versão 1.1.4

- Auditoria dos dedos em todas as peças. No teclado, faltavam em 43 das 75 peças de escalas, 65 das 75 de terças, 46 das 75 de arpejos e em todas as de sextas, articulação (ao menos na nota final) e músicas. O acordeon tinha as mesmas faltas na mão direita. No violão, a mão esquerda estava completa.
- Criado `src/digitacao.js`. Os pesos do cálculo foram acertados comparando com as digitações tradicionais. Nas escalas maiores em duas oitavas, 88% dos dedos calculados são iguais aos da tabela; as escalas maiores e menores do programa continuam usando a tabela.
- Os números da partitura passaram a ser desenhados pelo próprio programa, porque os do VexFlow caíam sobre as hastes.
- Direção visual registrada em [Design](<../Design.md>). A disposição das telas não mudou.

## 29/12/2026 – Versão 1.1.3

- O autor esclareceu que "Natural" é a escala maior. O botão saiu e deu lugar a "Outras escalas".
- A troca de modo passou a funcionar por grau: cada nota da escala original vai para o mesmo grau da nova, e as notas de passagem ficam como estão.

## 29/12/2026 – Versão 1.1.2

- Auditoria do tom de todos os exercícios. O modo vinha errado em todos. Parte das sequências de acordes, das escalas por ciclo e dos exercícios cromáticos tinha também o tom errado na origem.
- O atraso entre a barra e o som foi medido gravando a saída do sintetizador e comparando com um sinal de referência: cerca de 110 ms antes, 8 ms depois. A causa era o relógio do SpessaSynth, que conta a partir do momento em que é criado e perde o tempo até ser ligado à saída.
- A correção fica em `tools/build.mjs`, que envolve o processador de áudio sem alterar a biblioteca.
- Uma revisão das terças no violão mostrou notas que não cabiam na mão nas cordas graves. A faixa foi elevada e virou teste.

## 29/12/2026 – Versão 1.1.1

- Correções pedidas pelo autor depois de usar a 1.1.0: representação do violão, escolha do tom e velocidade.
- Criado o módulo `src/baixos.js`. A digitação dos baixos foi pesquisada antes e virou teste automático: a escala maior sai igual à publicada nas duas escolas, e a menor harmônica na do dedo 3.
- Defeitos achados nos testes: nome do tom sem "maior" ou "menor" nas escalas, rótulo cortado na tablatura do acordeon e pista do violão ilegível em telas baixas.

## 29/12/2026 – Versão 1.1.0

- Conferido que a partitura não existia na 1.0.0; estava no roteiro para a 1.3 e foi adiantada.
- Definidos com o autor: tipo de acordeon, repertório, modos de dois instrumentos e o que fica para a 1.2.
- Criados os módulos de teoria, mecânica dos instrumentos, exercícios, repertório, partitura, pistas e temas. O programa principal foi reescrito para ter dois painéis.
- Sete músicas vieram de edições CC0 da Mutopia. As demais foram transcritas e conferidas com publicações listadas em [Músicas](<../Musicas.md>).
- Defeitos achados nos testes e corrigidos: travamento com mais de 14 partes no MIDI (existia desde a 1.0.0), tercinas em compassos 3/8 deslocadas na partitura, divisória entre os instrumentos invertida e melodia da Ode à Alegria com uma nota de outra voz.
- Testes no Chrome para Linux. Falta o teste no PC do autor.

## 22/12/2026 – Repositório no GitHub

- Projeto colocado sob controle de versão no repositório público `yanczacho/Fole`.
- Criados README, roteiro, diário, problemas conhecidos, testes, fluxo de trabalho e modelos de issue.
- Repositório criado pelo autor no formato SHA-256 do Git. O commit foi refeito nesse formato.
- Tag `v1.0.0` e Release com o `Fole.html` ficam a criar pelo autor na página do GitHub: esta sessão do Claude não tem permissão para criá-las.
- Nenhuma mudança no código do programa.

## 17/12/2026 – Versão 1.0.0

- Requisitos definidos e confirmados a partir de quatro MIDIs enviados.
- Construídos o leitor de MIDI, a análise musical, o motor de som, a tela e o armazenamento.
- Corrigidos durante os testes: leitura de SysEx, carregamento do som com o arquivo aberto do disco, botão sem contraste e destaque da tecla preta.
- Testes no Chromium com os quatro MIDIs. Falta testar no PC do usuário.
