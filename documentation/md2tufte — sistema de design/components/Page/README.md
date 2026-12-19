# Page

O esqueleto de toda página: skip link, `main#content`, `article`, seção de abertura com o título, contents e uma seção por `#`.

## O autor escreve

Um arquivo `content/<nome>.md`, publicado em `/<nome>`. Frontmatter opcional (`title`, `description`, `keywords`, `image`, `imageAlt`, `date`, `noindex`). Texto antes do primeiro `#` é a abertura.

## Regras

- O h1 usa `type-title` (`type-title-narrow` abaixo de `breakpoint`), `space-6` acima e `space-4` abaixo.
- `article` tem `space-6` em cima e embaixo; a seção de abertura, `space-2`; as seções-âncora, nada (a margem do h2 colapsa através delas) e `scroll-margin-top: space-line`.
- O skip link é o primeiro foco: fora da tela até receber foco, então em `background` sobre `text` com anel `focus-width` em `text`.
- Com duas seções ou mais, as seções recuam: ver **Contents**.

## Acessibilidade

- Seções sem nome acessível (não viram landmarks); o `nav` é o único landmark extra.
- `<html lang>` precisa ser a língua do texto (Diagnóstico A1).
