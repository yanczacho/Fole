---
tipo: referência
sistema: Fole
versao: 1.0.0
tags: [fole, midi, código]
---

# Funções do código

Lista gerada automaticamente pelo comando `npm run build`. Não edite à mão: altere o comentário da função no código.

## src/app.js

Programa principal: liga a tela, os ajustes de cada música, o som e o armazenamento.

| Função | O que faz |
|---|---|
| `avisar` | Mostra uma mensagem curta na parte de baixo da tela. |
| `ajustesIniciais` | Cria os ajustes iniciais de uma música recém-aberta. |
| `receberArquivos` | Recebe arquivos escolhidos ou arrastados, guarda todos e abre o primeiro. |
| `abrirMusica` | Abre uma música no estúdio com os ajustes guardados. |
| `irParaMusicas` | Volta para a lista de músicas. |
| `guardar` | Guarda os ajustes da música aberta, com uma pequena espera para não gravar a cada clique. |
| `canaisDoMotor` | Informa ao motor os canais da música: uma entrada por parte. |
| `recompor` | Refaz as notas na tela e no som depois de qualquer ajuste de tom, mãos ou prática. |
| `tocarPausar` | Toca ou pausa, com contagem de um compasso se estiver ligada. |
| `aplicarLaco` | Converte o trecho escolhido em compassos para segundos e envia ao motor. |
| `transpor` | Muda a transposição, entre duas oitavas abaixo e duas acima. |
| `mostrarTom` | Mostra o tom atual, o seletor em forma de teclado e os tons que cabem no teclado do usuário. |
| `mostrarAviso` | Avisa quantas notas não cabem no teclado e oferece mudar a mão de oitava. |
| `montarPartes` | Monta a lista de partes com mão, instrumento, volume e oitava. |
| `mostrarTudo` | Atualiza todos os controles da tela com a música e as preferências atuais. |
| `usarBanco` | Troca o banco de sons por um SoundFont do usuário e guarda para as próximas vezes. |
| `descompactarBanco` | Descompacta os sons antes de tocar, para a primeira nota de cada instrumento não engasgar. |
| `iniciar` | Inicia o programa: preferências, lista de músicas e banco de sons. |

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
| `nomeDoTom` | Nome por extenso de um tom, como "Sol maior" ou "Dó menor". |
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

## src/motor.js

Motor de som: agenda as notas no sintetizador SoundFont e mantém a posição da música. A posição é contada em segundos da música; a velocidade só muda a conversão para o relógio de áudio.

| Função | O que faz |
|---|---|
| `iniciar` | Prepara o áudio e carrega o banco de sons padrão. |
| `carregarBancoExtra` | Põe outro SoundFont na frente do padrão; instrumentos que faltarem nele continuam vindo do padrão. |
| `removerBancoExtra` | Volta a usar só o banco de sons padrão. |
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
| `geometria` | Calcula a posição e a largura de cada tecla para o teclado escolhido. |
| `desenharPalco` | Desenha um quadro completo: raias, compassos, notas e teclado. |
| `desenharLinha` | Desenha a música inteira em miniatura, com o trecho repetido e o ponto atual. O fundo só é refeito quando muda. |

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
