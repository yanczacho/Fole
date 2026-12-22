---
tipo: testes
sistema: Fole
atualizado: 2026-12-22
tags: [fole, testes]
---

# Testes

## Automáticos

`npm test` roda os testes do núcleo (`tests/nucleo.test.js`). Para incluir os MIDIs reais:

```bash
MIDIS="C:/caminho/dos/midis" npm test
```

| Teste | Verifica |
|---|---|
| Tio Mederico | Tom, mãos, número de notas, alcance da transposição |
| Godfather | Tom e escolha das trilhas de piano |
| Polquinha | Correção do tom declarado |
| Cana Verde | Tom, realinhamento dos compassos e duração |
| Nomes das notas | Acidentes corretos em todos os tons |
| Transposição | Melodia sobe, bateria não muda |
| Arquivo inválido | Mensagem em português |

## Roteiro manual antes de cada versão

1. Abrir o `Fole.html` direto do disco, no Chrome e no Edge.
2. Abrir os quatro MIDIs de referência.
3. Tocar, pausar, voltar ao início e ir ao fim: sem notas presas.
4. Transpor para cima e para baixo e conferir o aviso de alcance.
5. Praticar cada mão com o som da mão em "Sem som".
6. Repetir um trecho arrastando na linha do tempo.
7. Fechar e reabrir: os ajustes continuam.

## Resultados

| Versão | Data | Ambiente | Resultado |
|---|---|---|---|
| 1.0.0 | 17/12/2026 | Chromium e Chrome no Linux (desenvolvimento) | Aprovado |
| 1.0.0 | – | PC do usuário | Pendente |
