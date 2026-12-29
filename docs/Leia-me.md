---
tipo: índice
sistema: Fole
versao: 1.1.6
atualizado: 2026-12-29
tags: [fole, midi]
---

# Fole

Programa pessoal para treinar músicas em MIDI e aprender violão, teclado e acordeon, com notas caindo, partitura e tablatura. Roda no PC, sem internet, num único arquivo: `Fole.html`.

## Documentos

- [Histórico de versões](<Historico de versoes.md>): o que entrou, mudou ou foi corrigido em cada versão.
- [Linha do tempo](<Linha do tempo.md>): datas e marcos do projeto.
- [Recursos](<Recursos.md>): o que o programa faz e em que versão cada recurso entrou.
- [Músicas](<Musicas.md>): fontes, créditos e limites das adaptações.
- [Funções do código](<Funcoes do codigo.md>): lista técnica gerada automaticamente.
- [Decisões](<Decisoes.md>): escolhas do projeto e os motivos.
- [Design](<Design.md>): cores, letra, cantos e regras visuais.
- [Roteiro](<Processo/Roteiro.md>): o que vem em cada versão.
- [Diário de desenvolvimento](<Processo/Diario de desenvolvimento.md>): registro de cada sessão.
- [Problemas conhecidos](<Processo/Problemas conhecidos.md>): defeitos e limitações em aberto.
- [Testes](<Processo/Testes.md>): como testar e resultados.
- [Fluxo de trabalho](<Processo/Fluxo de trabalho.md>): da ideia à versão publicada.
- [Versão 1.1.6](<Versoes/2026-12-29 - Fole - Versao 1.1.6.md>): registro técnico da versão.
- [Versão 1.1.5](<Versoes/2026-12-29 - Fole - Versao 1.1.5.md>): registro técnico da versão.
- [Versão 1.1.4](<Versoes/2026-12-29 - Fole - Versao 1.1.4.md>): registro técnico da versão.
- [Versão 1.1.3](<Versoes/2026-12-29 - Fole - Versao 1.1.3.md>): registro técnico da versão.
- [Versão 1.1.2](<Versoes/2026-12-29 - Fole - Versao 1.1.2.md>): registro técnico da versão.
- [Versão 1.1.1](<Versoes/2026-12-29 - Fole - Versao 1.1.1.md>): registro técnico da versão.
- [Versão 1.1.0](<Versoes/2026-12-29 - Fole - Versao 1.1.0.md>): registro técnico da versão.
- [Versão 1.0.0](<Versoes/2026-12-17 - Fole - Versao 1.0.0.md>): registro técnico da versão.

## Como abrir

1. Salve `Fole.html` numa pasta fixa.
2. Abra com o Chrome ou o Edge.
3. Arraste os arquivos MIDI para a janela.

## Como atualizar

Substitua o `Fole.html` antigo pelo novo, na mesma pasta e no mesmo navegador. Antes de trocar, guarde uma cópia do anterior (por exemplo, `Fole 1.0.0.html`) para poder voltar.

As músicas e os ajustes ficam no navegador, não no arquivo. Limpar os dados de navegação apaga a lista e os ajustes, mas não os MIDIs originais.

## Como gerar a partir do código

Precisa do Node.js 22 ou mais novo. Na pasta do código:

```bash
npm install      # baixa as bibliotecas
npm test         # roda os testes
npm run build    # gera Fole.html e a lista de funções
```

Parte dos testes usa seus MIDIs. Para rodá-los, informe a pasta na variável `MIDIS`; sem ela, esses testes são pulados.

## Regra de documentação

Toda versão nova atualiza, no mínimo: histórico, linha do tempo, recursos, roteiro, diário e um registro em `Versoes`. Código: repositório público [yanczacho/Fole](https://github.com/yanczacho/Fole) no GitHub. A numeração segue `maior.menor.correção`: recurso novo sobe o número do meio; correção sobe o último.
