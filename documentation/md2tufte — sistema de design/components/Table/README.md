# Table

Valores exatos num painel um degrau fora da página; linha e cabeçalho voltam à cor da página sob o ponteiro.

## O autor escreve

Tabela GFM; `:-:` centra e `--:` alinha à direita (números à direita). Cabeçalho vazio produz tabela sem cabeçalho. À mão: `<table class="fullwidth"><caption>…</caption>…`.

## Regras

- Fundo `table-background`; `type-table`; cabeçalho em negrito (700) com filete `rule-width` em `rule`; linhas separadas por `rule-width` em `background`.
- Células `pad-cell-block` `pad-cell-inline`; cabeçalho e última linha `pad-head-block`.
- Largura pelo conteúdo: coluna até 72 × 1.2 caracteres, depois `fullwidth`; colunas de até 20 caracteres em `.nowrap` quando cabem.
- Sob o ponteiro (`hover: hover`): linha e cabeçalho em `background`. Dois tons; coluna não acende; só `:hover`.
- Legenda (`caption`) embaixo, `type-note`, `space-1` acima.
- No estreito: tabela larga rola dentro de `.table-scroll`; célula de prosa ao lado de colunas `.nowrap` mantém 16em.

## Acessibilidade

`.table-scroll` é focável (Tab + setas) e o anel é desenhado na tabela. Texto a 10.5:1 ou mais em qualquer estado.
