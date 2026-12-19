# Details

Conteúdo sob demanda, aberto por clique, toque ou Enter, sem script.

## O autor escreve

`<details><summary>Rótulo</summary><p>Conteúdo.</p></details>`, com links em `<a href>` (Markdown não é processado dentro).

## Regras

- Na coluna, `type-body` no `summary` e no conteúdo, `space-2` antes e depois.
- Em produção o conteúdo corre pela largura toda e o `summary` sai a 15px (Diagnóstico B1); `bundle.css` corrige.
- Use só quando esconder melhora a leitura; a página não deve depender de abri-lo.
