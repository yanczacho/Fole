---
tipo: referência
sistema: Fole
versao: 1.1.6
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
| `chavePeca` | Nome dos ajustes guardados de uma peça. As terças foram refeitas na 1.1.2 e não herdam ajustes das antigas. |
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
| `ampliar` | Aumenta a baixaria do acordeon e os números dos dedos. |
| `focar` | Passa os ajustes para um dos painéis. |
| `mudarModo` | Muda entre um instrumento, dois juntos, comparação e treinos separados. |
| `atualizarFolha` | Refaz a partitura de um painel quando algo mudou. |
| `bpmOriginal` | Andamento principal da música em semínimas por minuto: o que dura mais tempo no arquivo. |
| `transpor` | Muda a transposição, entre duas oitavas abaixo e duas acima. |
| `maosNaFaixa` | No acordeon a mão esquerda toca botões, que existem em qualquer tom. |
| `grafiaAtual` | Letra e acidente do tom atual, como o usuário escolheu ou como a partitura escreve. |
| `mostrarTom` | Mostra o tom atual, o original como referência, o teclado e os três botões de escolha. |
| `mostrarEscalas` | Marca Maior, Menor ou Outras escalas, e monta os botões das outras quando estão abertas. |
| `escolherEscala` | Troca a escala da música. outra indica que veio dos botões de "Outras escalas"; id vazio volta ao original. |
| `mostrarAviso` | Avisa quantas notas não cabem no instrumento e oferece mudar a mão de oitava. |
| `montarPartes` | Monta a lista de partes com mão, instrumento, volume e oitava. |
| `mostrarTudo` | Atualiza todos os controles da tela com a música e as preferências atuais. |
| `mostrarPeca` | Mostra título, autor e dica do exercício ou da música do módulo Aprender. |
| `tocarFole` | Toca uma frase do fole, se o som dele estiver ligado. |
| `origemDoFole` | Lugar de onde o fole sai: entre as portas, ao lado do menu ou no canto em que ficou guardado. |
| `posicionarFole` | Põe a tela do fole abaixo do topo ou, para sair, sobre a janela inteira. |
| `irComFole` | Troca de tela com o fole e a frase dele. Entrar num módulo toca Mi, Mi, Lá; voltar ao início toca Si, Si, Mi. Sem movimento, a tela muda na hora e só o som acompanha. |
| `sair` | Encerra: o fole cobre a janela com Si, Si, Mi e a aba se fecha. Se o navegador não deixar, aparece a despedida. |
| `escolherTom` | Escolhe o tom por letra e acidente, na oitava mais próxima do original. |
| `mostrarSomFole` | Mostra se o som do fole está ligado, no rodapé das telas e no painel. |
| `mudarVelocidade` | Muda a velocidade, em porcentagem do andamento original, entre 10% e 300%. |
| `mudarBpm` | Muda a velocidade em bpm. O número original arredondado vale como 100% exato. |
| `usarBanco` | Troca o banco de sons por um SoundFont do usuário e guarda para as próximas vezes. |
| `descompactarBanco` | Descompacta os sons antes de tocar, para a primeira nota de cada instrumento não engasgar. |
| `iniciar` | Inicia o programa: preferências, tela inicial e banco de sons. |

## src/aprender.js

Tela do módulo Aprender: escolha de instrumento, assunto, nível e lista de exercícios e músicas.

| Função | O que faz |
|---|---|
| `tiposDe` | Assuntos de um instrumento. Os treinos de baixos só existem no acordeon. |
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
| `ARMADURA_MAIOR` | Sustenidos (+) ou bemóis (−) da armadura de cada tom maior, de Dó a Si. |
| `armadura` | Armadura de clave de um tom: número positivo são sustenidos, negativo são bemóis. |
| `nomeDaNota` | Nome de uma nota com o acidente correto para o tom (Fá♯ em Sol maior, Sol♭ em Ré♭ maior). |
| `nomeDoTom` | Nome por extenso de um tom, como "Sol maior" ou "Dó menor". Nas outras escalas (centro) mostra o nome dela, como "Ré dórico". |
| `tomPorNome` | Tom escolhido por letra (C a B), acidente (-1, 0 ou 1) e modo, com a armadura daquela grafia. arm fica de fora quando passaria de sete acidentes. |
| `OUTRAS_ESCALAS` | Escalas oferecidas em "Outras escalas". Todas têm sete notas, por isso servem para qualquer melodia. |
| `NOTAS_DO_MODO` | Notas do botão Maior e do botão Menor. O Menor mantém a sétima maior, como na escala menor harmônica. |
| `modoTrocado` | Diz se os ajustes trocam a escala da música, e para qual: "maior", "menor" ou uma das outras. |
| `notasDe` | Notas da escala escolhida. Em "Outras escalas", "menor" é a menor natural. |
| `trocaDeModo` | Função que ajusta uma nota original à troca de escala: cada grau vai para o mesmo grau da escala nova, e as notas de passagem ficam. |
| `tomAtual` | Tom em que a música está agora, com transposição, escala e grafia escolhidas. |
| `explicarEscala` | Explica uma escala comparando com a maior ou com a menor natural, a que tiver a mesma terça. |
| `notasDaEscala` | Nomes das notas de uma escala no tom informado. |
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
| `vistaDoInstrumento` | Calcula como as notas aparecem no instrumento. Devolve a lista para desenhar e quantas notas não cabem na mão. op: { baixos, transp, tom, ppq, propria, modo, escola } — propria indica uma peça escrita para este instrumento; modo, que ele foi trocado; escola, o dedo da fundamental no acordeon. |
| `caber` | Desloca uma melodia em oitavas inteiras para caber no instrumento e dobra o que ainda sobrar. |
| `adaptarPeca` | Adapta uma peça do módulo Aprender para outro instrumento, com as mesmas notas, tom, andamento e compassos. As músicas usam o arranjo próprio do outro instrumento no mesmo nível. |
| `versaoAcompanhamento` | No violão, quem faz só o acompanhamento toca baixo e acordes, em vez da linha de baixo do arranjo solo. Usa o acompanhamento do teclado na região grave do violão. |

## src/motor.js

Motor de som: agenda as notas no sintetizador SoundFont e mantém a posição da música. A posição é contada em segundos da música; a velocidade só muda a conversão para o relógio de áudio.

| Função | O que faz |
|---|---|
| `atraso` | Tempo entre o cálculo do som e ele sair na caixa: limitador, placa de som e o ajuste fino do usuário, em segundos. |
| `preparar` | Cria a saída de áudio, que serve às frases do fole antes de o banco de sons ficar pronto. |
| `carregarVinhetas` | Guarda as frases curtas do fole. frases: { nome: Uint8Array em Ogg Opus }. |
| `vinheta` | Toca uma frase do fole; a anterior, se ainda soar, some depressa. Se o navegador ainda segura o som, ela sai assim que ele liberar. |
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
| `desenharDedo` | Número de dedo: sempre dentro de um círculo escuro, em todas as pistas e teclas. |
| `desenharBloco` | Desenha um bloco de nota, com o nome na base e o dedo no alto. A borda escura marca o ataque. Se só couber um dos dois, fica o dedo: o nome também aparece na tecla. |
| `desenharTeclas` | Pista do teclado: raias, compassos, notas e teclas. e.primeira e e.teclas dizem o tamanho do teclado. |
| `desenharLinha` | Desenha a música inteira em miniatura, com o trecho repetido e o ponto atual. O fundo só é refeito quando muda. |

## src/pistas.js

Pistas de cada instrumento: teclado, violão (cordas e casas) e acordeon (teclas e botões da baixaria).

| Função | O que faz |
|---|---|
| `desenharPista` | Desenha um quadro da pista do instrumento escolhido. |
| `violao` | Violão na horizontal, na mesma ordem da tablatura: Mi agudo em cima, casas da esquerda para a direita. Em cima, as notas vêm da direita e tocam na linha da esquerda; embaixo, o braço acende a casa certa. |
| `baixaria` | Baixaria: colunas de notas caindo e, embaixo, os botões que acendem. Ampliada, ganha nomes das fileiras e botões maiores. |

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
| `sobra` | Altura extra que os dedos dos acordes pedem acima e abaixo das pautas. |
| `dedos` | Escreve os dedos fora da haste e do feixe, na mesma ordem das notas do acorde. |
| `marcos` | Lista os momentos em que o cursor muda de lugar: cada ataque, e o começo dos compassos sem ataque. |
| `xDoMarco` | Posição horizontal de um marco dentro da linha dele. |
| `posicao` | Põe o cursor sobre a nota que está soando e rola a página para a linha dela. Ele fica parado na nota e desliza para a próxima logo antes do ataque, chegando junto com o som. veloc é a velocidade da música. |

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

## src/fole.js

O fole do acordeon: respira no início, acompanha os compassos no treino e abre a tela na troca de módulo.

| Função | O que faz |
|---|---|
| `PREGAS` | O mesmo número de pregas no início e na troca de tela, para uma virar a outra sem salto. |
| `mistura` | Mistura duas cores #rrggbb. p é a parte da primeira. |
| `desenharFole` | Desenha as pregas entre x0 e x1. Fechado, elas ficam finas e juntas; aberto, cada uma mostra a face clara e a escura. op: { pregas, onda } — onda desloca as pregas do meio. |
| `respiro` | Respiração do fole parado, entre -1 e 1. Duas ondas de períodos diferentes evitam que pareça mecânica. |
| `impulso` | Começa recuando um pouco, como quem toma impulso. |
| `criarFoleInicio` | Fole do início: liga as duas portas e as afasta e aproxima. |
| `retangulo` | Posição atual do fole na janela, de onde sai a troca de tela. |
| `fechar` | Recomeça com o fole fechado, para ele abrir ao entrar no início. |
| `assentar` | Fica logo na posição de repouso, para receber o fole da troca de tela. |
| `empurrar` | Empurra as portas para que encostem nas pontas dadas. |
| `criarFoleMenu` | Fole entre o menu e o palco: respira parado e, tocando, abre num compasso e fecha no outro, como na mão do acordeonista. |
| `desenhar` | compasso: número do compasso e fração já tocada, ou null com a música parada. |
| `abrirFole` | Troca de tela: o fole abre do lugar onde está até cobrir a janela, a tela muda por baixo e ele se fecha. de: retângulo de partida; ida e volta: duração em ms; trocar: muda a tela; aoAcabar: roda no fim. lado: "e" ou "d", o canto em que termina. ate: função que dá o retângulo final, quando ele termina no meio do início. ficar: não fecha. aoMover recebe as pontas a cada quadro, na ida e na volta. |

## src/vinheta.js

Frases curtas de acordeon que acompanham o fole: Mi, Mi, Lá ao abrir e Si, Si, Mi ao terminar.

| Função | O que faz |
|---|---|
| `TEMPO` | Duração de um tempo, em segundos (126 bpm). |
| `FRASES` | n: nota MIDI; t: duração em tempos; v: força. forca: expressão do fole no começo e no fim da frase. |
| `ultimaNota` | Momento, em milissegundos, em que começa a última nota de uma frase: é quando o fole muda de sentido ou se fecha. |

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

## src/digitacao.js

Digitação de teclas (teclado e mão direita do acordeon) e da mão direita do violão. Os dedos das teclas saem do menor esforço: cada par de dedos tem distâncias confortáveis, e abrir demais, cruzar, repetir o dedo em outra tecla ou pôr o polegar em tecla preta tem custo. O modelo segue as ideias de Parncutt e outros (1997).

| Função | O que faz |
|---|---|
| `preta` | Digitação de teclas (teclado e mão direita do acordeon) e da mão direita do violão. Os dedos das teclas saem do menor esforço: cada par de dedos tem distâncias confortáveis, e abrir demais, cruzar, repetir o dedo em outra tecla ou pôr o polegar em tecla preta tem custo. O modelo segue as ideias de Parncutt e outros (1997). |
| `VAO` | Distâncias em semitons entre dois dedos: [mínimo possível, mínimo cômodo, cômodo de, cômodo até, máximo cômodo, máximo possível]. |
| `vao` | Custo de ter dois dedos a uma distância. d é positivo quando o dedo b fica mais agudo (mão direita). |
| `parado` | Custo de um acorde ou nota com um conjunto de dedos. |
| `PESOS` | Pesos do custo, acertados para reproduzir as digitações tradicionais das escalas e dos arpejos. |
| `mudanca` | Custo de passar de um acorde ou nota para o seguinte. |
| `memoria` | Custo entre um ataque e o seguinte ao próximo: evita pular com o mesmo dedo e trocar o dedo de uma nota que volta. |
| `digitarTeclas` | Dedos de uma sequência de ataques de uma mão. ataques: [{ notas: [grave → aguda], t, fim, dedos? }], com t e fim em segundos ou batidas. dedos fixa a digitação já conhecida. Devolve uma lista de dedos por ataque. |
| `espelho` | Espelha a mão esquerda na direita: troca grave por agudo mantendo teclas brancas e pretas (o Ré é o centro da simetria do teclado). |
| `completarDedos` | Preenche os dedos que faltam numa lista de notas de teclas. Notas que começam juntas formam um ataque. notas: [{ tick, ini, fim, nota, dedo? }] de uma mão só. |
| `completarMaoDireita` | Dedos da mão direita do violão: p no baixo, i e m alternados na melodia, p-i-m-a nos acordes. Só preenche o que falta. notas: [{ tick, c, f, mao, md?, lig? }], com c = 0 na corda mais aguda. |

## src/exercicios.js

Exercícios do módulo Aprender: escalas, terças, sextas, articulação e arpejos. São 15 por nível, em cinco níveis, para cada um dos três instrumentos. Cada linha das tabelas descreve um exercício; as notas são calculadas para a extensão do instrumento.

| Função | O que faz |
|---|---|
| `HANON` | Exercícios 1 a 20 de Hanon (O Pianista Virtuoso, 1873): desenho subindo e descendo, em graus, e dedos originais. |
| `desenho` | Desenho melódico: devolve a sequência de graus (ou pares de graus) de um exercício. |
| `NOME_TERCA` | Nome dos desenhos nas terças, sempre com a fundamental e a terça dela. |
| `encaixar` | Escolhe a oitava da tônica para o exercício caber na extensão do instrumento. |
| `noTempo` | Coloca uma sequência de alturas no tempo, com o ritmo pedido, e termina numa nota longa no fim do compasso. |
| `baixaria` | Acompanhamento da mão esquerda do acordeon: só baixos, ou baixo e acorde. |
| `modoNoNome` | Diz se o nome da escala já informa o modo, como "pentatônica menor". Dórico, blues e outras têm modo próprio. |
| `montarEscala` | Monta um exercício de escala, terça ou sexta. |
| `dividir` | Divide um acorde longo em compassos, para o acompanhamento recomeçar a cada um. |
| `montarHanon` | Monta um exercício de Hanon para teclado ou acordeon. |
| `montarArticulacaoViolao` | Monta um exercício de articulação para violão, com corda, casa e dedo definidos. |
| `desenhoArpejo` | Sequência de graus de um arpejo sobre as notas de um acorde. |
| `TOM_DA_SEQUENCIA` | Tom das sequências que não começam no acorde de repouso. |
| `tomDosAcordes` | Tom de uma sequência de acordes: o da tabela ou o do primeiro acorde. Diminutos, aumentados e suspensos não são maiores nem menores. |
| `POSICOES` | Posições de acorde do violão: casas da 6ª à 1ª corda (x não toca) e corda do baixo. |
| `montarArpejoViolao` | Monta um arpejo de mão direita para violão sobre posições de acorde. |
| `listarExercicios` | Lista os títulos de uma categoria e nível, sem montar as notas de todos. |
| `montarExercicio` | Monta um exercício completo: título, tom, andamento e notas com mão, dedo, corda ou botão. |

## src/baixos.js

Treinos só para os baixos do acordeon: digitação, escalas e acordes na baixaria. Também calcula o dedo de cada botão, para estes treinos e para qualquer acompanhamento. Digitação de referência: escala maior 4-2-4-5-3-5-3-4 e baixo alternado 4-3-2-3 (maior) ou 4-2-3-2 (menor e sétima), e a escola alternativa com o dedo 3 na fundamental, 3-2-3-4-2-4-2-3.

| Função | O que faz |
|---|---|
| `passo` | Custo de ir de um botão a outro com dois dedos. Colunas mais altas pedem dedos mais perto do indicador. |
| `digitarLinha` | Escolhe botão e dedo para uma linha de baixos com o menor movimento de mão. passos: [[botões possíveis]]; op: { escola: 4 ou 3 (dedo da fundamental), ref: coluna da tônica }. |
| `dedosDaBaixaria` | Dedos de uma sequência de ataques da mão esquerda. ataques: [[{f, col}...]] em ordem de tempo; devolve [[dedo...]]. Baixo com acorde segue o padrão da escola; linhas de três ou mais baixos seguidos são digitadas como escala. |
| `SINAL` | Botão de cada sinal, contado da coluna da fundamental. A é o acorde do momento. |
| `PADROES` | Padrões: nome, sinais (sinal ou sinal:duração; + junta dois botões) e compasso. Sem duração, vale o passo da linha. |
| `SEQ` | Sequências: nome e colunas a partir do Dó. A letra é o tipo do acorde; antes da barra vai o baixo, quando é outro. |
| `DIG` | Exercícios por nível: padrão, sequência, passo (4 = semínima, 8 = colcheia, 3 = tercina, 16 = semicolcheia) e andamento. |
| `ESC_B` | Escalas: tônica, tipo, desenho (sd, g3, g4, q = terças quebradas, 2 = duas vezes, d = cada nota duas vezes), passo e andamento. |
| `por` | Põe um botão na peça: as notas que soam e a que se escreve. |
| `montarPadrao` | Monta um exercício de padrão: digitação ou acordes. |
| `acorde` | Botão do acorde. Sem fileira de diminuto, usa a sétima que tem as mesmas notas. |
| `BOTAO_DO_GRAU` | Botão usual de cada distância da tônica, em semitons: a escala maior fica numa posição só da mão. |
| `montarEscalaB` | Monta uma escala nos baixos, com botão e dedo escolhidos pelo menor movimento. |
| `montarBaixos` | Monta um treino de baixos completo, na mesma estrutura dos outros exercícios. |
| `listarBaixos` | Lista os 15 treinos de baixos de um nível. |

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
