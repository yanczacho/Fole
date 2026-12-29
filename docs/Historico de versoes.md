---
tipo: histórico
sistema: Fole
versao: 1.1.0
atualizado: 2026-12-29
tags: [fole, midi, changelog]
---

# Histórico de versões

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
