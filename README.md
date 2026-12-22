# Fole

Programa pessoal para praticar piano com arquivos MIDI: notas caindo, mudança de tom, escolha de mãos e repetição de trechos. Roda no PC, sem internet, num único arquivo HTML.

**Versão atual:** 1.0.0 (17/12/2026)

## Para usar

1. Baixe o `Fole.html` da página [Releases](https://github.com/yanczacho/Fole/releases) deste repositório.
2. Abra no Chrome ou no Edge.
3. Arraste seus arquivos MIDI para a janela.

## Para desenvolver

Precisa do Node.js 22 ou mais novo.

```bash
npm install      # baixa as bibliotecas
npm test         # roda os testes
npm run build    # gera Fole.html e a lista de funções
```

Os testes que usam MIDIs reais leem a pasta indicada na variável `MIDIS`. Sem ela, esses testes são pulados. Os MIDIs não ficam no repositório.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/` | Código do programa |
| `tests/` | Testes automáticos |
| `tools/` | Geração do `Fole.html`, da lista de funções e do banco de sons |
| `vendor/` | Banco de sons GeneralUser GS e licenças |
| `docs/` | Documentação do projeto |

## Documentação

| Documento | Para que serve |
|---|---|
| [Leia-me](docs/Leia-me.md) | Índice e regras da documentação |
| [Roteiro](docs/Processo/Roteiro.md) | O que vem em cada versão e o estado de cada item |
| [Histórico de versões](docs/Historico%20de%20versoes.md) | O que mudou em cada versão |
| [Linha do tempo](docs/Linha%20do%20tempo.md) | Datas e marcos |
| [Diário de desenvolvimento](docs/Processo/Diario%20de%20desenvolvimento.md) | Registro de cada sessão de trabalho |
| [Problemas conhecidos](docs/Processo/Problemas%20conhecidos.md) | Defeitos e limitações em aberto |
| [Testes](docs/Processo/Testes.md) | Como testar e o que já foi testado |
| [Fluxo de trabalho](docs/Processo/Fluxo%20de%20trabalho.md) | Como uma mudança vai da ideia à versão |
| [Recursos](docs/Recursos.md) | O que o programa faz |
| [Decisões](docs/Decisoes.md) | Escolhas e motivos |
| [Funções do código](docs/Funcoes%20do%20codigo.md) | Lista técnica, gerada pelo build |

## Licenças

O código deste repositório ainda não tem licença de código aberto: pode ser lido, mas não reutilizado sem autorização do autor. Componentes de terceiros: GeneralUser GS (licença própria), SpessaSynth (Apache 2.0) e Sofia Sans (SIL OFL 1.1). Os textos estão em `vendor/`.
