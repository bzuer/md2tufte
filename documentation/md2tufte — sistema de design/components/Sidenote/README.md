# Sidenote

Nota numerada na margem, ao lado da frase a que pertence; no estreito, recolhida atrás do número.

## O autor escreve

`Texto^[Nota com *ênfase* ou [link](url).]` ou `Texto[^id]` com `[^id]: nota` em qualquer lugar do arquivo.

## Regras

- `type-note`, largura `note-width`, deslocada por `note-offset`, `nudge-note` acima.
- Número em algarismos de texto a 1rem, elevado 0.5rem, pelo contador `sidenote-counter` (reiniciado em `html`).
- No estreito: oculta; o rótulo (o número) abre; a nota aberta fica recuada `space-2` dentro da coluna.
- Breve: definição, citação, detalhe. Digressão longa vai para o texto.

## Acessibilidade

O rótulo tem nome "Sidenote N", na mesma ordem do contador; o número desenhado sai da árvore. O checkbox fica na ordem de Tab no estreito, com anel no rótulo; Espaço abre.
