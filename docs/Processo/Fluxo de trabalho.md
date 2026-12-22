---
tipo: procedimento
sistema: Fole
atualizado: 2026-12-22
tags: [fole, processo, git]
---

# Fluxo de trabalho

## Da ideia à versão

1. **Registrar:** abrir uma issue com o modelo "Recurso" ou "Problema".
2. **Planejar:** colocar no [Roteiro](Roteiro.md) com a versão prevista.
3. **Desenvolver:** num ramo próprio, por exemplo `versao-1.1` ou `corrige-tom-polquinha`.
4. **Testar:** `npm test` e o roteiro manual de [Testes](Testes.md).
5. **Documentar:** atualizar histórico, linha do tempo, recursos, roteiro, diário e, se for o caso, problemas conhecidos.
6. **Juntar:** levar o ramo para `main`.
7. **Publicar:** subir o número em `package.json`, gerar o `Fole.html` e criar no GitHub a Release com a tag (`v1.1.0`) e o arquivo anexado. A Release é criada pelo autor na página do repositório.

## Numeração

`maior.menor.correção`. Recurso novo sobe o número do meio (1.1.0). Só correção sobe o último (1.0.1).

## Mensagens de commit

Em português, no imperativo, dizendo o que muda: "Adiciona modo de espera", "Corrige nota presa ao pausar".

## O que não vai para o repositório

- `node_modules/` (recriado pelo `npm install`).
- `Fole.html` (vai nas Releases).
- Arquivos MIDI pessoais.

## Checklist de versão

- [ ] Testes automáticos passando
- [ ] Roteiro manual feito
- [ ] `package.json` com a versão nova
- [ ] Histórico, linha do tempo, recursos, roteiro e diário atualizados
- [ ] Registro em `docs/Versoes/`
- [ ] Tag e Release com `Fole.html`
