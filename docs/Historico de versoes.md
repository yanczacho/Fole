---
tipo: histórico
sistema: Fole
versao: 1.0.0
atualizado: 2026-12-17
tags: [fole, midi, changelog]
---

# Histórico de versões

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
