# Headings

Três níveis de título dentro de uma seção: `#` vira h2 em itálico grande, `##` h3 em negrito no tamanho do corpo, `###` h4 em itálico no tamanho do corpo.

## O autor escreve

`# Seção`, `## Subseção`, `### Título menor`; `{#nome}` no fim escolhe a âncora.

## Regras

- h2: `type-section`, `space-6` acima. h3: `type-subsection`, `space-4` acima. h4–h6: `type-minor`, `space-3` acima. Abaixo de todos, `space-2`.
- Sem hifenização; quebra equilibrada (`text-wrap: balance`).
- Código em título: 0.8em do título.
- Um rótulo que parece título é título. Parágrafo em negrito tem a mesma aparência do h3 e confunde a hierarquia (Diagnóstico B16): use `###`.

## Acessibilidade

Não pule nível: leitores de tela navegam pelos títulos, e um salto de `#` para `###` soa como subseção perdida.
