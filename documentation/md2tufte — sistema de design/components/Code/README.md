# Code

Código como dado: inline no texto ou em bloco, preservado caractere a caractere.

## O autor escreve

`` `comando` `` inline; bloco cercado com a linguagem após a cerca. Para mostrar uma cerca, abra com mais crases.

## Regras

- Inline `type-code`; bloco `type-code-block`, `column-code` + `code-indent`, `space-2` acima e abaixo.
- Linha acima de 76 caracteres: o bloco vai a `fullwidth` sozinho (`calc(fullwidth − code-indent)`); mais longa ainda, rola dentro do bloco.
- Sem realce de sintaxe: a página não carrega script nem cor de código.

## Acessibilidade

`pre > code` tem `tabindex="0"`: Tab alcança e as setas rolam.
