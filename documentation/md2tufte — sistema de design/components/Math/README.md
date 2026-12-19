# Math

Equações compostas pelo KaTeX no build, inline ou em linha própria; a página não carrega script.

## O autor escreve

`$E = mc^2$` inline; `$$ … $$` em bloco. Em prosa, valores monetários como "USD 5" ou `\$`.

## Regras

- `.katex` a 1.05em do texto; `.katex-display` a 1.4rem, na coluna, centrada, `space-2` acima e abaixo, rolagem horizontal se larga.
- O CSS do KaTeX carrega depois do stylesheet do site.
- Em produção a fonte `KaTeX_Size3` embutida como `data:` é bloqueada pela CSP (Diagnóstico C8).

## Acessibilidade

O build inclui MathML junto do HTML; leitores de tela leem o MathML. `.katex-display` tem `tabindex="0"` para rolar por teclado.
