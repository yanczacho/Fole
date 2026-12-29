---
tipo: referência
sistema: Fole
versao: 1.1.0
tags: [fole, midi, código]
---

# Funções do código

Lista gerada automaticamente pelo comando `npm run build`. Não edite à mão: altere o comentário da função no código.

## src/app.js

Programa principal: liga as telas, os ajustes de cada música, os dois painéis de instrumento, o som e o armazenamento.

| Função | O que faz |
|---|---|
| `avisar` | Mostra uma mensagem curta na parte de baixo da tela. |
| `paineis` | Um painel guarda a música aberta nele, o instrumento e os elementos da tela. |
| `S` | Painel que recebe os ajustes de tom, trecho e velocidade: o primeiro quando os dois tocam a mesma música. |
| `F` | Painel em foco, que recebe os ajustes do instrumento. |
| `ajustesIniciais` | Cria os ajustes iniciais de uma música recém-aberta. |
| `receberArquivos` | Recebe arquivos escolhidos ou arrastados, guarda todos e abre o primeiro. |
| `abrirMusica` | Abre um MIDI no estúdio, no painel em foco, com os ajustes guardados. |
| `abrirPeca` | Abre um exercício ou uma música do módulo Aprender no painel em foco. |
| `aoAbrir` | Passos comuns depois de abrir uma música. |
| `papelDe` | O que o painel toca no modo Juntos: tudo, a melodia ou o acompanhamento. Exercícios são sempre tocados inteiros. |
| `ajustarArranjo` | Troca o arranjo do violão conforme ele faça a música inteira ou só o acompanhamento. |
| `derivarSegundo` | Prepara o segundo painel quando os dois tocam a mesma música: mesmo tom, trecho e andamento no outro instrumento. |
| `trocarInstrumento` | Troca o instrumento de um painel. Em Aprender, abre a versão do mesmo exercício para o novo instrumento. |
| `guardar` | Guarda os ajustes da música aberta, com uma pequena espera para não gravar a cada clique. |
| `irPara` | Vai para uma das telas: inicio, treinar, aprender ou estudio. |
| `mostrarLista` | Mostra as músicas guardadas. |
| `canaisDoMotor` | Informa ao motor os canais das músicas do grupo: uma entrada por parte. |
| `compor` | Calcula o que um painel toca e mostra. |
| `recompor` | Refaz notas, som e partitura depois de qualquer ajuste. Com canais=true, também recarrega os instrumentos. |
| `tocarPausar` | Toca ou pausa, com contagem de um compasso se estiver ligada. |
| `aplicarLaco` | Converte o trecho escolhido em compassos para segundos e envia ao motor. |
| `divisoria` | Faz uma divisória arrastável, também pelo teclado. |
| `montarPaineis` | Monta os painéis conforme o modo: um ou dois instrumentos, com as vistas escolhidas em cada um. |
| `alternarVista` | Liga ou desliga pista, partitura ou tablatura. Uma delas fica sempre ligada. |
| `focar` | Passa os ajustes para um dos painéis. |
| `mudarModo` | Muda entre um instrumento, dois juntos, comparação e treinos separados. |
| `atualizarFolha` | Refaz a partitura de um painel quando algo mudou. |
| `transpor` | Muda a transposição, entre duas oitavas abaixo e duas acima. |
| `maosNaFaixa` | No acordeon a mão esquerda toca botões, que existem em qualquer tom. |
| `mostrarTom` | Mostra o tom atual, o seletor em forma de teclado e os tons que cabem no teclado do usuário. |
| `mostrarAviso` | Avisa quantas notas não cabem no instrumento e oferece mudar a mão de oitava. |
| `montarPartes` | Monta a lista de partes com mão, instrumento, volume e oitava. |
| `mostrarTudo` | Atualiza todos os controles da tela com a música e as preferências atuais. |
| `mostrarPeca` | Mostra título, autor e dica do exercício ou da música do módulo Aprender. |
| `usarBanco` | Troca o banco de sons por um SoundFont do usuário e guarda para as próximas vezes. |
| `descompactarBanco` | Descompacta os sons antes de tocar, para a primeira nota de cada instrumento não engasgar. |
| `iniciar` | Inicia o programa: preferências, tela inicial e banco de sons. |

## src/aprender.js

Tela do módulo Aprender: escolha de instrumento, assunto, nível e lista de exercícios e músicas.

| Função | O que faz |
|---|---|
| `montarPeca` | Monta a peça escolhida: exercício ou música. |
| `nomeDoNivel` | Nome do nível, que muda entre exercícios e músicas. |
| `mostrarAprender` | Desenha a tela Aprender. estado: { instr, cat, nivel }; mudar(parcial) guarda a escolha; abrir(peca) leva ao estúdio. |

## src/midi.js

Leitura de arquivos MIDI (.mid, .midi, .kar, .rmi). Não altera o conteúdo: devolve notas, controles, andamentos, compassos e tons como estão no arquivo.

| Função | O que faz |
|---|---|
| `lerMidi` | Lê os bytes de um arquivo MIDI e devolve a estrutura usada pelo resto do programa. |
| `criarMapaDeTempo` | Cria a conversão entre ticks do MIDI e segundos, respeitando todas as mudanças de andamento. |

## src/musica.js

Entendimento musical do arquivo: partes, tom, nomes das notas, mãos, compassos e transposição.

| Função | O que faz |
|---|---|
| `LETRAS` | Entendimento musical do arquivo: partes, tom, nomes das notas, mãos, compassos e transposição. |
| `ARMADURA_MAIOR` | Sustenidos (+) ou bemóis (−) da armadura de cada tom maior, de Dó a Si. |
| `armadura` | Armadura de clave de um tom: número positivo são sustenidos, negativo são bemóis. |
| `nomeDaNota` | Nome de uma nota com o acidente correto para o tom (Fá♯ em Sol maior, Sol♭ em Ré♭ maior). |
| `nomeDoTom` | Nome por extenso de um tom, como "Sol maior" ou "Dó menor". Em modos e escalas simétricas (centro) mostra só a tônica. |
| `transporTom` | Transpõe um tom em semitons. |
| `separarPartes` | Separa o arquivo em partes tocáveis: uma por combinação de trilha e canal. |
| `estimarTom` | Estima o tom da música pelas notas tocadas, sem confiar no que o arquivo declara. Combina o perfil das notas, quanto elas cabem na escala e a nota mais grave do final. |
| `tomDeclarado` | Tom declarado no arquivo, ou null quando ele não informa. |
| `sugerirPapeis` | Sugere o papel de cada parte: D (mão direita), E (mão esquerda), X (dividida nas duas) ou F (fundo). Dá preferência a piano e acordeon; sem eles, usa a melodia mais aguda e o acompanhamento mais grave. |
| `melhorCorte` | Procura, perto do Dó central, o ponto do teclado com menos notas para separar as mãos. |
| `acharGrade` | Verifica se as notas seguem os compassos declarados. Quando o arquivo foi gravado com um andamento ligeiramente errado, descobre o passo e o início reais. |
| `montarCompassos` | Monta a lista de compassos e batidas em segundos, com a fórmula de compasso do arquivo ou a escolhida. |
| `maoDaNota` | Mão que toca uma nota, conforme o papel da parte: "D", "E" ou null (fundo). |
| `aplicarAjustes` | Aplica transposição, oitavas e mãos às notas originais. O arquivo nunca é alterado; a bateria nunca é transposta. |
| `foraDoTeclado` | Conta, por mão, quantas notas não existem no teclado do usuário numa dada transposição. |
| `prepararMusica` | Prepara uma música completa a partir do MIDI lido: partes, tom, grade e durações em segundos. |

## src/peca.js

Transforma um exercício ou arranjo do módulo Aprender na mesma estrutura de uma música aberta de um MIDI, para que tela, som, partitura e tablatura funcionem igual nos dois módulos.

| Função | O que faz |
|---|---|
| `porAtaque` | Agrupa notas que começam juntas. |
| `digitarNotas` | Calcula corda, casa e dedo de cada nota no violão. Notas que não cabem na mão ficam sem corda. |
| `pecaParaMusica` | Converte uma peça do módulo Aprender em música. |

## src/adaptar.js

Mostra qualquer música no instrumento escolhido: corda e casa no violão, botões da baixaria no acordeon, e adapta exercícios de um instrumento para outro no treino a dois.

| Função | O que faz |
|---|---|
| `faixaDoInstrumento` | Primeira tecla e quantidade de teclas que o instrumento alcança. |
| `porAcorde` | Junta notas que começam quase ao mesmo tempo, como num acorde gravado à mão. |
| `vistaDoInstrumento` | Calcula como as notas aparecem no instrumento. Devolve a lista para desenhar e quantas notas não cabem na mão. op: { baixos, transp, tom, ppq, propria } — propria indica uma peça escrita para este instrumento. |
| `caber` | Desloca uma melodia em oitavas inteiras para caber no instrumento e dobra o que ainda sobrar. |
| `adaptarPeca` | Adapta uma peça do módulo Aprender para outro instrumento, com as mesmas notas, tom, andamento e compassos. As músicas usam o arranjo próprio do outro instrumento no mesmo nível. |
| `versaoAcompanhamento` | No violão, quem faz só o acompanhamento toca baixo e acordes, em vez da linha de baixo do arranjo solo. Usa o acompanhamento do teclado na região grave do violão. |

## src/motor.js

Motor de som: agenda as notas no sintetizador SoundFont e mantém a posição da música. A posição é contada em segundos da música; a velocidade só muda a conversão para o relógio de áudio.

| Função | O que faz |
|---|---|
| `iniciar` | Prepara o áudio e carrega o banco de sons padrão. |
| `carregarBancoExtra` | Põe outro SoundFont na frente do padrão; instrumentos que faltarem nele continuam vindo do padrão. |
| `removerBancoExtra` | Volta a usar só o banco de sons padrão. |
| `novoCanal` | Reserva um canal do sintetizador. |
| `garantirCanais` | Pede canais novos ao sintetizador e espera ele confirmar. O pedido é assíncrono: a lista só cresce depois da resposta. |
| `prepararCanais` | Define os canais da música: bateria ou não, controles do arquivo, volume e instrumento escolhido. |
| `volumeDoCanal` | Muda o volume de uma parte sem interromper a música. |
| `definirNotas` | Troca as notas agendadas (por exemplo, ao transpor) mantendo a posição atual. |
| `posicao` | Posição atual em segundos da música. Com visual=true, desconta o atraso da saída de som. |
| `tocar` | Começa a tocar da posição atual; contagem é o número de batidas antes da música e o intervalo entre elas. |
| `pausar` | Pausa e silencia, guardando a posição. |
| `irPara` | Vai para outro ponto da música, tocando ou parado. |
| `definirVelocidade` | Muda a velocidade (1 = original) sem saltar de posição. |
| `definirLaco` | Define o trecho que se repete, em segundos da música, ou null para tocar tudo. |
| `aplicarEstado` | Recompõe instrumento, volume, pedal e afinação de cada canal como estariam naquele ponto da música. |

## src/tela.js

Desenho das notas caindo, do teclado e da linha do tempo.

| Função | O que faz |
|---|---|
| `CORES` | Cores do desenho, trocadas pelo tema. |
| `aplicarTema` | Aplica um tema à interface e às pistas. |
| `geometria` | Calcula a posição e a largura de cada tecla para o teclado escolhido. |
| `desenharTempo` | Fundo comum das pistas: linhas de compasso, números e o que está fora do trecho repetido. |
| `notasVisiveis` | Notas visíveis no momento, das de fundo para as da mão direita. |
| `desenharBloco` | Desenha um bloco de nota com o texto na base. |
| `desenharTeclas` | Pista do teclado: raias, compassos, notas e teclas. e.primeira e e.teclas dizem o tamanho do teclado. |
| `desenharLinha` | Desenha a música inteira em miniatura, com o trecho repetido e o ponto atual. O fundo só é refeito quando muda. |

## src/pistas.js

Pistas de cada instrumento: teclado, violão (cordas e casas) e acordeon (teclas e botões da baixaria).

| Função | O que faz |
|---|---|
| `desenharPista` | Desenha um quadro da pista do instrumento escolhido. |

## src/temas.js

Temas de cor da interface e das pistas.

| Função | O que faz |
|---|---|
| `tema` | Temas de cor: cada um define as cores da interface (variáveis CSS) e as do desenho das pistas. |

## src/notacao.js

Partitura e tablatura: organiza as notas em figuras, desenha as pautas e as tablaturas de teclado, violão e acordeon, e acompanha a música com um cursor.

| Função | O que faz |
|---|---|
| `quantizar` | Converte as notas em figuras por compasso: { ini, dur, notas } em unidades de 1/24 de semínima. |
| `FIGURAS` | Durações escrevíveis, da maior para a menor: [unidades, figura, pontos, tercina]. |
| `partir` | Divide uma duração em figuras que respeitam os tempos do compasso. |
| `soletrar` | Nome da nota na partitura, com o acidente do tom: ["f#", 4]. |
| `prepararNotacao` | Prepara a partitura de uma parte: pautas, vozes e figuras de cada compasso. op: { instr, tom, ppq, escala, exata }. |
| `linhasTab` | Altura do bloco de tablatura de cada instrumento e as linhas que ele usa. |
| `montar` | Recebe a música preparada e divide em linhas que cabem na largura. op: { partitura, tablatura, instr, tom, nomes, baixos, dedos, zoom } |
| `posicao` | Move o cursor para a posição atual e rola a página para a linha que está sendo tocada. |

## src/teoria.js

Teoria usada pelo módulo Aprender: escalas, acordes, notas de um tom e leitura de cifras.

| Função | O que faz |
|---|---|
| `mod` | Teoria usada pelo módulo Aprender: escalas, acordes, notas de um tom e leitura de cifras. |
| `ESCALAS` | Escalas disponíveis: nome, intervalos a partir da tônica e se o tom é menor. |
| `ACORDES` | Acordes: sufixo da cifra, intervalos e nome por extenso. |
| `altura` | Altura (0 a 11) de um nome como "C", "F#" ou "Bb". |
| `notaMidi` | Número MIDI de um nome com oitava, como "C4" (60) ou "Bb3". |
| `lerCifra` | Lê uma cifra ("F#m7", "D/F#") e devolve tônica, tipo, notas e baixo. |
| `grau` | Nota de um grau da escala; graus além da oitava continuam subindo (ou descendo, se negativos). |

## src/mecanica.js

Mecânica dos instrumentos: onde e com que dedo cada nota é tocada. Violão: escolhe corda e casa. Acordeon: escolhe o botão da baixaria. Teclado: digitação de escalas.

| Função | O que faz |
|---|---|
| `INSTRUMENTOS` | Os três instrumentos de treino, com timbre padrão e extensão. |
| `CORDAS` | Cordas soltas do violão, da 1ª (mais aguda) à 6ª. |
| `formas` | Todas as formas de tocar um conjunto de notas ao mesmo tempo, em cordas diferentes e com a mão possível. |
| `digitarViolao` | Digita uma sequência de acordes ou notas no violão, com o menor movimento de mão possível. Notas que não cabem na mão são retiradas (primeiro as do meio), preservando melodia e baixo. grupos: [{ notas: [midi...], fixas?: [{c,f}] }]. Devolve, para cada grupo, [{ c, f, dedo } \| null]. |
| `FILEIRAS` | Fileiras da baixaria, na ordem do fole para fora. |
| `BAIXARIAS` | Fileiras e colunas de cada tamanho de baixaria. A coluna 0 é o Dó; cada passo é uma quinta. |
| `nomeDaColuna` | Nome da fundamental de uma coluna da baixaria. |
| `colunaDe` | Coluna da fundamental mais próxima de uma coluna de referência. |
| `somDoBotao` | Notas que soam ao apertar um botão da baixaria. A sétima não tem a quinta, como no instrumento. |
| `notaEscrita` | Nota escrita na partitura para um botão: baixos na parte grave da pauta, acordes pela fundamental na parte aguda. |
| `nomeDoBotao` | Texto curto de um botão, como "Dó" (baixo), "Mi" sublinhado (contrabaixo) ou "Dó M". |
| `botaoDeBaixo` | Botão de baixo solto para uma nota, usando a fileira de contrabaixos quando a coluna fica mais perto da mão. |
| `botaoDeAcorde` | Botão de acorde para uma cifra. Tipos que não existem na baixaria usam o mais próximo. |
| `botoesDoGrupo` | Interpreta um grupo de notas da mão esquerda como botões da baixaria: a nota mais grave vira baixo e as demais viram o acorde que mais combina. Com o tom informado, prefere acordes do próprio tom quando falta a terça. |
| `dedoDaEscala` | Dedo tradicional de uma nota da escala no teclado, ou undefined quando não há digitação consagrada. g: grau contado da tônica mais grave; total: último grau tocado. |

## src/exercicios.js

Exercícios do módulo Aprender: escalas, terças, sextas, articulação e arpejos. São 15 por nível, em cinco níveis, para cada um dos três instrumentos. Cada linha das tabelas descreve um exercício; as notas são calculadas para a extensão do instrumento.

| Função | O que faz |
|---|---|
| `HANON` | Exercícios 1 a 20 de Hanon (O Pianista Virtuoso, 1873): desenho subindo e descendo, em graus, e dedos originais. |
| `desenho` | Desenho melódico: devolve a sequência de graus (ou pares de graus) de um exercício. |
| `encaixar` | Escolhe a oitava da tônica para o exercício caber na extensão do instrumento. |
| `noTempo` | Coloca uma sequência de alturas no tempo, com o ritmo pedido, e termina numa nota longa no fim do compasso. |
| `baixaria` | Acompanhamento da mão esquerda do acordeon: só baixos, ou baixo e acorde. |
| `montarEscala` | Monta um exercício de escala, terça ou sexta. |
| `dividir` | Divide um acorde longo em compassos, para o acompanhamento recomeçar a cada um. |
| `montarHanon` | Monta um exercício de Hanon para teclado ou acordeon. |
| `montarArticulacaoViolao` | Monta um exercício de articulação para violão, com corda, casa e dedo definidos. |
| `desenhoArpejo` | Sequência de graus de um arpejo sobre as notas de um acorde. |
| `montarArpejo` | Monta um arpejo para teclado ou acordeon. |
| `POSICOES` | Posições de acorde do violão: casas da 6ª à 1ª corda (x não toca) e corda do baixo. |
| `montarArpejoViolao` | Monta um arpejo de mão direita para violão sobre posições de acorde. |
| `listarExercicios` | Lista os títulos de uma categoria e nível, sem montar as notas de todos. |
| `montarExercicio` | Monta um exercício completo: título, tom, andamento e notas com mão, dedo, corda ou botão. |

## src/repertorio.js

As 15 músicas do módulo Aprender, em três níveis para cada instrumento. Todas em domínio público. Os arranjos são calculados a partir da partitura original ou da melodia com cifra.

| Função | O que faz |
|---|---|
| `MUSICAS` | Catálogo: transposição por nível em cada instrumento, trechos (em semínimas) e créditos. |
| `lerMelodia` | Lê um trecho de melodia escrito em texto e confere a duração de cada compasso. |
| `RITMOS` | Acompanhamentos por estilo: início, duração e função (b = baixo, q = quinta, a = acorde) em cada compasso. |
| `caber` | Ajusta a música inteira por oitavas para caber na extensão pedida. |
| `simplificar` | Simplifica a melodia: uma nota por passo da grade, prolongada até a próxima. |
| `voz` | Só a voz mais aguda (ou mais grave) de uma mão. |
| `emTercas` | Acrescenta à melodia uma terça ou sexta abaixo, usando notas do acorde do momento. |
| `acompanhar` | Mão esquerda a partir das cifras, no estilo da música. |
| `baixariaDaPartitura` | Mão esquerda do acordeon a partir da partitura: baixo no começo de cada harmonia e acorde nos outros tempos. |
| `semRufos` | Junta repetições muito rápidas da mesma nota (rufos) numa nota só, para violão e acordeon. |
| `noMaximoQuatro` | No violão, guarda no máximo quatro notas por ataque: melodia, baixo e duas do meio. |
| `distancia` | Distância em semitons para levar um tom a outro, pelo caminho mais curto. |
| `montarMusica` | Monta o arranjo de uma música para um instrumento e nível (0 fácil, 1 intermediário, 2 original adaptado). |

## src/instrumentos.js

Nomes dos instrumentos em português.

| Função | O que faz |
|---|---|
| `FAMILIAS` | Nomes em português dos 128 instrumentos General MIDI, agrupados por família. |
| `nomeDoInstrumento` | Nome em português de um instrumento pelo número do programa MIDI (0 a 127). |

## src/armazenamento.js

Guarda músicas, ajustes e preferências no próprio navegador. Nada sai do computador. Se o navegador bloquear o armazenamento, o programa continua funcionando sem lembrar.

| Função | O que faz |
|---|---|
| `BANCO` | Guarda músicas, ajustes e preferências no próprio navegador. Nada sai do computador. Se o navegador bloquear o armazenamento, o programa continua funcionando sem lembrar. |
| `identificar` | Identificador de um arquivo pelo conteúdo: o mesmo MIDI recupera os mesmos ajustes, mesmo renomeado. |
| `listarMusicas` | Lista as músicas guardadas, da mais recente para a mais antiga. |
| `obterMusica` | Busca uma música guardada pelo identificador. |
| `salvarMusica` | Guarda ou atualiza uma música com seus ajustes. |
| `apagarMusica` | Remove uma música da lista (o arquivo original no computador não é tocado). |
| `ler` | Lê uma preferência geral. |
| `gravar` | Grava uma preferência geral; undefined apaga. |
