# Figure

Imagem como evidência: na coluna com legenda na margem, ou à largura cheia com legenda abaixo.

## O autor escreve

`![Texto alternativo](/static/img/x.png "Legenda com *ênfase*")` sozinho no parágrafo; largura cheia em HTML: `<figure class="fullwidth"><img src alt/><figcaption>…</figcaption></figure>`.

## Regras

- `figure` até `column`, `space-2` acima e abaixo, `display: flow-root` para conter a legenda flutuante.
- Legenda: `type-note` na margem (imagem legendada) ou `figcaption` (largura cheia).
- `.fullwidth`: até `fullwidth`.
- Imagem exportada a até 2× a largura máxima em que aparece, com `width` e `height` (Diagnóstico B14).
- Arte em tinta escura sobre transparência precisa de versão escura via `<picture>` (Diagnóstico B15).

## Acessibilidade

Texto alternativo descreve o que se vê. A legenda da imagem legendada não está associada à figura (Diagnóstico B13).
