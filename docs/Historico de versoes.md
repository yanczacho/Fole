---
tipo: histórico
sistema: Fole
versao: 1.1.6
atualizado: 2026-12-29
tags: [fole, midi, changelog]
---

# Histórico de versões

## 1.1.6 (29/12/2026)

### Adicionado
- **Som do fole**, com o acordeon do banco de sons. Ao abrir o programa e entrar em Treinar ou Aprender: Mi (1/2), Mi (1/2), Lá (1), crescendo. Ao voltar ao início ou sair: Si (1/2), Si (1), Mi (1).
- Botão **Sair**, no topo: o fole cobre a janela, toca a finalização e a aba se fecha. Se o navegador não deixar fechar, aparece um aviso com a opção de abrir de novo.
- "Som do fole", no canto inferior esquerdo do início e no painel "Tela", para ligar e desligar.

### Alterado
- Voltar ao início também tem o fole: ele cobre a tela e se fecha entre as duas portas.
- O movimento do fole segue as notas: ele muda de sentido, ou termina de se fechar, quando a última nota começa.
- Sair da tela de treino para a música antes da frase do fole.

### Limites
- O navegador costuma segurar qualquer som até o primeiro clique ou tecla. Nesse caso a abertura toca nesse momento.
- Fechar pelo X da janela não toca a finalização, porque o navegador encerra a página na hora.

## 1.1.5 (29/12/2026)

### Alterado
- **Velocidade só em bpm:** o campo de porcentagem saiu. O número digitado e a barra são sempre em batidas por minuto. Ao lado aparece quanto isso é do original, por exemplo "50% de 200", e clicar ali volta ao andamento original.
- **Fole em movimento:** no início ele abre e fecha de leve e leva as portas junto. No treino, com a música tocando, abre num compasso e fecha no seguinte.
- Ao clicar em Treinar ou Aprender, o fole abre até cobrir a tela e fecha mostrando o módulo escolhido.

### Adicionado
- Versão do programa no canto inferior esquerdo, em todas as telas.
- "Fole em movimento", no painel "Tela", para desligar o movimento durante o treino. Se o computador estiver configurado para reduzir animações, o fole fica parado e as telas trocam na hora.

## 1.1.4 (29/12/2026)

### Corrigido
- **Dedos que faltavam:** todas as notas dos exercícios e das músicas têm o dedo indicado, nas duas mãos. No teclado faltavam em parte das escalas e dos arpejos, em quase todas as terças e em todas as sextas e músicas. No acordeon faltavam na mão direita.
- Os dedos não somem mais ao transpor ou trocar de escala. São recalculados para o novo tom.
- Notas curtas e acordes de três ou mais notas também mostram os dedos.
- Na partitura, os números ficam fora das hastes, e o número do compasso ficou cinza e itálico para não se confundir com eles.

### Adicionado
- Dedos nos MIDIs abertos em Treinar.
- Violão: dedos da mão esquerda na partitura, letras da mão direita (p, i, m, a) em todas as peças e número do dedo no círculo da próxima nota.
- Explicação dos números e letras na Ajuda.

### Alterado
- **Visual refinado, com a mesma disposição:** o fole do acordeon liga as duas portas do início e o menu ao palco; uma tira de feltro marca a linha em que a nota deve ser tocada; teclas, braço e botões ganharam volume.
- O dedo aparece sempre num círculo escuro. Só em teclas muito estreitas ele fica sem o círculo.
- Botões de escolha, listas, caixas de marcar e controles deslizantes foram redesenhados. Sobre o palco eles são escuros, para a música se destacar.
- O botão de tocar fica na cor da mão direita enquanto a música toca.
- A borda escura de cada nota marca o momento do ataque.

## 1.1.3 (29/12/2026)

### Adicionado
- Botão **Outras escalas**, no modo do tom, com 13 escalas: menor natural, menor harmônica, menor melódica, dórico, frígio, lídio, mixolídio, lócrio, maior harmônica, lídio dominante, espanhola, cigana e bizantina.
- Ao escolher uma delas, a música muda para aquela escala. O painel explica a diferença em relação à maior ou à menor natural e lista as notas.
- O nome da escala aparece no tom e na lista de exercícios, como "Ré dórico".

### Alterado
- Saiu o botão "Natural", que é o mesmo que a escala maior.
- Nos exercícios de escalas que não são maiores nem menores, "Outras escalas" já vem marcado, com a escala do exercício.

## 1.1.2 (29/12/2026)

### Corrigido
- **Tom pré-selecionado:** nota, acidente e modo vêm marcados conforme o exercício. Antes, "Natural" vinha marcado em tudo.
- **Tom errado na origem** em sequências que não começam no acorde de repouso (por exemplo, Ré menor, Sol com sétima e Dó, que é Dó maior), nas escalas pelos ciclos de tons e nos acordes compostos do acordeon.
- **Som atrasado em relação à barra:** o relógio interno do sintetizador começava atrasado em relação ao do navegador, cerca de 0,1 segundo no teste. O atraso variava conforme o computador e existia desde a 1.0.0. Agora ele é acertado a cada bloco de áudio.
- Nome "Contrabaixo" cortado quando partitura e tablatura aparecem juntas. A correção da 1.1.1 só valia para a tablatura sozinha.

### Alterado
- **Terças refeitas:** os 225 exercícios antigos (75 por instrumento) saíram. Nos novos, a fundamental soa junto com a terça dela, em todos os níveis. Os quatro primeiros do nível Iniciante tocam a fundamental, a terça e depois as duas juntas.
- A barra da partitura e da tablatura virou uma faixa que fica sobre a nota que está soando e chega à próxima junto com o som.
- "Natural" fica ativo só em escalas que não são maiores nem menores, como dórico e blues.

### Adicionado
- "Atrasar a barra (ms)", no painel "Tela": ajuste fino para quando o equipamento de som tem atraso próprio, como fone Bluetooth.

## 1.1.1 (29/12/2026)

### Adicionado
- Treinos só para os baixos do acordeon: digitação, escalas e acordes, com 15 em cada um dos cinco níveis (225 no total).
- **Ampliar baixos**, acima da pista ou pela tecla A: botões maiores, com o nome e o dedo dentro de cada um. O botão seguinte aparece contornado.
- Dedos da mão esquerda do acordeon na pista, na partitura e na tablatura, com escolha do dedo do baixo fundamental: 4 (anelar) ou 3 (médio).
- Velocidade em batidas por minuto: digitando o valor ou arrastando a barra. A porcentagem também pode ser digitada.
- Escolha do tom em três cliques: nota (C a B), acidente (bemol ou sustenido) e modo (maior, menor ou natural).
- Troca de modo: passa a música de maior para menor, ou o contrário.

### Alterado
- O violão fica na horizontal, na ordem da tablatura: corda Mi aguda em cima e casas da esquerda para a direita. As notas vêm da direita e a casa a tocar acende no braço.
- O tom original aparece só como referência. Saíram a lista "Tom original" e o botão "Voltar ao tom original".

### Corrigido
- As escalas maiores e menores mostravam só a tônica, por exemplo "Dó" em vez de "Dó maior".
- O nome "Contrabaixo" aparecia cortado na tablatura do acordeon.
- Textos com pouco contraste no braço do violão e na baixaria, no tema Claro.

### Limitações conhecidas
- Sem a lista "Tom original", não é mais possível corrigir o nome do tom quando a estimativa do arquivo erra. As notas e o som não são afetados.

## 1.1.0 (29/12/2026)

### Adicionado
- Tela inicial com dois caminhos: **Treinar** (seus MIDIs) e **Aprender** (exercícios e músicas).
- **Aprender:** escalas, terças, sextas, articulação e arpejos para violão, teclado e acordeon, com 15 exercícios em cada um dos cinco níveis (1.125 no total).
- 15 músicas adaptadas para cada instrumento, em três níveis: Fácil, Intermediário e Original adaptado.
- **Mostrar partitura**, sincronizada, com clique para ir ao compasso e tamanho ajustável.
- **Mostrar tablatura** para violão (cordas e casas), teclado (oitavas) e acordeon (teclas e fileiras de baixos).
- Pista do violão, com as seis cordas e o braço, e pista do acordeon, com teclas e botões da baixaria (80 ou 120 baixos).
- Qualquer MIDI pode ser visto nos três instrumentos.
- **Dois instrumentos na tela**, em três modos: juntos na mesma música, para comparar, ou treinos separados. Divisão lado a lado ou um sobre o outro, com proporção ajustável.
- Menu lateral recolhível, pelo botão ou pela tecla B.
- Seis temas de cor: Garrafa, Noite, Pampa, Vinho, Claro e Alto contraste.
- Dedos na pista e na partitura, com opção de esconder.
- "Continuar" na tela inicial, que reabre a última música ou exercício.

### Alterado
- A lista de músicas saiu da tela inicial e fica em Treinar.
- "Teclado", no painel, virou "Meu instrumento" e muda conforme o instrumento.
- Tamanho das notas e da partitura separados, no painel "Tela".
- Em tons menores, os acidentes usam a grafia da sensível: Ré♯ em Lá menor, antes Mi♭.
- A velocidade mostra também as batidas por minuto.

### Corrigido
- O programa travava ao abrir um MIDI com mais de 14 partes. O defeito existia na 1.0.0.

### Limitações conhecidas
- Ainda não ouve o instrumento nem pontua (previsto para a 1.2).
- Os arranjos são gerados pelo programa. Veja os limites em [Músicas](<Musicas.md>).
- A partitura de MIDIs tocados livremente é aproximada.

## 1.0.0 (17/12/2026)

Primeira versão.

### Adicionado
- Leitura de MIDI (`.mid`, `.midi`, `.kar`, `.rmi`), por botão ou arrastando, com vários arquivos de uma vez.
- Lista de músicas com os ajustes de cada uma guardados no navegador.
- Notas caindo, com nomes em Dó-Ré-Mi ou C-D-E e acidentes corretos para o tom.
- Transposição pelo tom desejado, por semitom ou por oitava. A bateria não é transposta.
- Estimativa do tom pelas notas, com correção manual.
- Papel de cada parte: direita, esquerda, dividida, fundo ou mudo, com sugestão automática.
- Prática de uma mão, das duas ou só ouvir, com o som da sua mão normal, baixo ou sem som.
- Teclado de 25 a 88 teclas, com aviso de notas fora do alcance e mudança de oitava por mão.
- Velocidade de 25% a 150%, metrônomo, contagem inicial e repetição de trecho.
- Som com GeneralUser GS 2.0.3 embutido, troca de instrumento e volume por parte, e uso de outro SoundFont.
- Realinhamento dos compassos quando o andamento gravado no arquivo não acompanha as notas.

### Corrigido durante a construção
- Mensagens SysEx eram lidas com um byte a menos. A Cana Verde aparecia com 32 minutos em vez de 2min34s.
- O motor de som não carregava com o programa aberto direto do disco.
- O botão "Escolher arquivos" aparecia sem texto legível.
- A tecla preta do tom escolhido não ficava destacada com o mouse em cima.

### Limitações conhecidas
- Ainda não ouve o teclado, não pontua e não mostra partitura.
- Considera um único tom por música, mesmo que ela module.
- A estimativa de tom e a sugestão de mãos podem errar; as duas podem ser corrigidas na tela.
- Os ajustes ficam presos ao navegador usado.
