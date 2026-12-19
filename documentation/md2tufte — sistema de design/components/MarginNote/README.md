# MarginNote

Glosa sem número na margem: definição, fonte, imagem pequena; no estreito, recolhida atrás de ⊕.

## O autor escreve

`*glosa*{:.marginnote}` ou `[texto](url){:.marginnote}`; à mão, para imagem: `<label for="fig-x" class="margin-toggle">&#8853;</label><input type="checkbox" id="fig-x" class="margin-toggle"/><span class="marginnote"><img …></span>`.

## Regras

- Mesma geometria e tipo de **Sidenote** (`type-note`, `note-width`, `note-offset`).
- Imagem na nota ocupa a largura da nota.
- `id` único na página; prefixo próprio (`fig-…`) em toggles à mão.
- Conteúdo essencial não vai para a margem: no estreito ele some atrás de um ⊕ (Diagnóstico B10).

## Acessibilidade

O rótulo ganha "Margin note" oculto e o ⊕ é marcado `aria-hidden`. Rótulo escrito com palavras é mantido como está.
