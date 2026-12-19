# Contents

A lista das seções da página, emitida pelo pipeline entre a abertura e a primeira seção quando há duas seções ou mais.

## O autor escreve

Nada: vem dos títulos `#`.

## Regras

- Na coluna (`column`), corpo `type-body`, sem marcadores, sem sublinhado até hover ou foco: uma coluna de dezenove linhas sublinhadas pesava mais que a abertura.
- Sua presença liga o recuo das seções, por `nav.contents ~ section` (combinador de irmão, sem `:has`). Página de uma seção nunca recua.
- Seção lida: `text`; demais: `text-recede`. Seção alvo ou com foco dentro fica em `text`.

## Acessibilidade

`<nav aria-label="Contents">`: o único landmark que as seções acrescentam. O recuo é desligado com `prefers-contrast: more`.
