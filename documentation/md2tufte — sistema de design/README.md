md2tufte publica Markdown como uma página de Tufte: uma coluna de texto, uma margem para notas e uma largura cheia para a evidência que não cabe na coluna. Tinta cinza sobre papel, uma família serifada, nenhum script. Este manual é normativo: cada regra nomeia o token, o estilo ou a classe que a realiza. Os valores vêm do código em produção (`cruz.rio.br`, stylesheet `styles.min.css?v=dd88e28d`); onde a produção diverge da norma, a seção **Diagnóstico** registra a divergência e a correção, e `components/bundle.css` já a aplica.

## Princípios

1. **Coluna e margem.** Texto corrido fica em `column` (55% da seção). Notas, legendas e glosas vão para a margem. Só tabela, código, figura e colcha largos demais ocupam `fullwidth` (90%).
2. **Tinta sóbria.** A interface é cinza: `text` sobre `background`. Cor própria só para aviso (`danger`) e para ilustração (`art-orange`, `art-green`).
3. **Um módulo de espaço.** Todo intervalo vertical é múltiplo de 0.7rem (`space-1` … `space-6`).
4. **Nada escrito duas vezes.** Cor, espaço, largura e traço existem uma vez, em `tokens.json`; nenhuma regra repete um literal.
5. **Sem JavaScript.** Notas abrem com checkbox e CSS; a política de segurança (`script-src 'none'`) impede qualquer script, inclusive os injetados pela borda.
6. **Acessível por construção.** O pipeline acrescenta o que o autor não escreve (nomes de controles, foco em caixas roláveis, rótulos de tarefas). O autor responde por texto alternativo, ordem de títulos, texto de link e `id` único em toggles escritos à mão.

## Conteúdo

- Código, documentação e mensagens do sistema em inglês técnico; o conteúdo em `content/` pode estar em qualquer língua, desde que a página declare a sua (`<html lang>`). Hoje a declaração é global (`en-US`) e a home está em português: ver Diagnóstico A1.
- Um parágrafo, uma afirmação. Ênfase rara: itálico para termos, negrito para afirmação forte, tachado para correção visível.
- Texto de link nomeia o destino ("PPGAS", "Tufte CSS"), nunca "clique aqui".
- Texto alternativo descreve o que a imagem mostra, não que é imagem. Numa colcha, diz qual vista é e como difere das outras.
- Títulos sem pular nível: `#`, `##`, `###`. Um rótulo que parece título é título: use `###`, não um parágrafo em negrito (Diagnóstico B16).
- Travessão com espaços (" – ") como no guia; aspas tipográficas. Sem emoji.
- Endereços de e-mail e telefone escritos por extenso no Markdown: o build os ofusca.
- Número e unidade (`48 GB`, `17.5 %`, `250 ms`) ficam na mesma linha sozinhos: o build troca o espaço por um espaço inquebrável.

## Cor

| Token | Claro | Escuro | Uso | Contraste |
| --- | --- | --- | --- | --- |
| `background` | #ffffff | #1c1c1c | Página; linha e cabeçalho de tabela sob o ponteiro | — |
| `text` | #333 | #d4d4d4 | Todo texto | 12.6 / 11.5 sobre `background`; 11.6 / 10.5 sobre `table-background` |
| `text-recede` | #6b6b6b | #8f8f8f | Seção fora de leitura | 5.3 / 5.3; 4.9 / 4.8 sobre o painel |
| `rule` | #ccc | #555 | hr, filete do cabeçalho | 1.6 / 2.3 (decorativo) |
| `table-background` | #f5f5f5 | #242424 | Painel da tabela | 1.09 / 1.10 contra a página |
| `danger` | #c00 | #ff6b6b | Aviso, com palavra | 5.9 / 6.1; 5.4 / 5.6 sobre o painel |
| `art-orange` | #e6aa62 | #e6aa62 | Tinta de ilustração | 2.0 sobre branco: nunca texto |
| `art-green` | #5e8b6a | #5e8b6a | Tinta de ilustração | 3.9 / 4.4: nunca texto |

- Nunca escreva um literal de cor numa regra. Precisa de uma cor nova: crie o token, dê valor escuro, comprove 4.5:1 do texto sobre cada fundo em que ele aparece, nos dois modos.
- O modo escuro é um único bloco que redefine os tokens: `@media (prefers-color-scheme: dark) { :root { … } }` no site, `[data-theme="dark"]` neste manual. Mantenha o texto escuro entre 10:1 e 12:1; acima disso a serifa fina ofusca.
- `background` deve ser igual a `theme_light` / `theme_dark` em `config.ini`: é a cor que o navegador pinta em volta da página.
- `text-recede` só chega ao texto pela animação de recuo; não o aplique à mão para "texto secundário".
- `rule` não separa controles nem carrega sentido: está abaixo de 3:1.
- `danger` vem sempre com a palavra que diz que é aviso; cor sozinha não basta.
- Imagens aparecem como são no modo escuro (um fundo claro atrás delas foi testado e rejeitado). Arte em tinta escura sobre transparência precisa de versão escura via `<picture>` e `media="(prefers-color-scheme: dark)"`.

## Tipografia

TeX Gyre Pagella (`TG Pagella`), quatro faces: regular, itálico, negrito, negrito itálico (`fonts/`). Pilha: `--font-serif`. Sem-serifa (`--font-sans`, Gill Sans do sistema) só em `.sans`; monoespaçada (`--font-mono`) só em código. A raiz é `93.75%` (15px) acima de 760px e `87.5%` (14px) abaixo, em porcentagem para que a preferência do leitor escale tudo.

| Estilo | Elemento | Tamanho | Entrelinha | Forma |
| --- | --- | --- | --- | --- |
| `type-title` | h1 | 3.2rem (48px) | 1.1 | regular |
| `type-title-narrow` | h1 ≤760px | 2.6rem (36.4px) | 1.1 | regular |
| `type-section` | h2 (`#`) | 2.2rem (33px) | 1.1 | itálico |
| `type-subtitle` | p.subtitle | 1.8rem (27px) | 1.1 | itálico |
| `type-body` | p, li, dd, blockquote, details, contents | 1.4rem (21px) | 2rem (30px) | regular |
| `type-subsection` | h3 (`##`) | 1.4rem | 2rem | negrito |
| `type-minor` | h4–h6 (`###`) | 1.4rem | 2rem | itálico |
| `type-table` | td, th | 1.3rem (19.5px) | 1.6 | regular; th negrito |
| `type-note` | sidenote, margin note, figcaption, caption, footer de citação | 1.1rem (16.5px) | 1.4 | regular |
| `type-newthought` | span.newthought | 1.2em | — | versaletes |
| `type-code` | code | 1rem (15px) | 1.42 | mono; 0.8em em títulos |
| `type-code-block` | pre > code | 0.9rem (13.5px) | 1.42 | mono |
| `type-label` | span.sans | herda | — | sem-serifa, +0.03em |

- Dois pesos: 400 e 700. A face não tem 600; não declare 600.
- A hierarquia é tamanho e forma: h2 itálico grande, h3 negrito no tamanho do corpo, h4–h6 itálico no tamanho do corpo.
- Alinhado à esquerda, nunca justificado. O corpo hifeniza (`hyphens: auto`; palavras de 6+ letras, 3 de cada lado, no máximo 2 linhas seguidas) e quebra com `text-wrap: pretty`. Títulos, links, código e cabeçalhos de tabela não hifenizam; títulos quebram com `balance`. A hifenização segue `<html lang>`: língua errada, quebras erradas.
- Algarismos de texto (`.numeral`, números de nota) usam `font-variant-numeric: oldstyle-nums`.
- Medida: cerca de 68 caracteres por linha (medidos: 60–69), garantidos por `measure` (80rem). Não alargue a coluna.

## Grade e larguras

- `body`: `page-width` (87.5%) com `page-inset` (12.5%) à esquerda, até `measure`. Abaixo de `breakpoint` (760px): `page-width-narrow` (84%) com `page-inset-narrow` (8%) dos dois lados.
- Coluna: `column` (55%) para p, footer, details, tabela, fórmula, hr, contents, figura, blockquote p.
- Listas: `column-list` (50%) + `list-indent` (5%) = coluna. Código: `column-code` (52.5%) + `code-indent` (2.5%) = coluna.
- Notas: `note-width` (50% do parágrafo), deslocadas por `note-offset` (−60%); a borda direita cai em 88% da seção.
- Largura cheia: `fullwidth` (90%), por `.fullwidth`.
- O pipeline escolhe a largura de tabelas e blocos de código pelo conteúdo (`rehype-widths.js`): tabela cuja linha sem quebra (mais 3 caracteres por coluna) passa de 72 × 1.2 caracteres vai a `fullwidth`; código com linha acima de 76 caracteres também. Colunas de até 20 caracteres recebem `.nowrap` quando cabem. Esses limites são contados contra os valores acima e mudam com eles.
- Abaixo de 760px tudo ocupa a largura do corpo; tabela e código largos rolam dentro da própria caixa, nunca a página.
- As larguras dependem de `section > X`. Um bloco embrulhado em outro (div, details) escapa da coluna se não estiver listado; ao introduzir um wrapper, inclua-o na regra da coluna.

## Espaço e ritmo

| Token | Valor | Onde |
| --- | --- | --- |
| `space-1` | 0.7rem | margem de p.subtitle, legenda de tabela, nota aberta no estreito, vão da colcha |
| `space-2` | 1.4rem | entre parágrafos e listas; acima e abaixo de todo bloco; abaixo de todo título |
| `space-3` | 2.1rem | acima de h4–h6; acima de subtítulo depois de parágrafo; recuo de citação no estreito |
| `space-4` | 2.8rem | acima de h3; abaixo do h1; citação na epígrafe |
| `space-6` | 4.2rem | acima de h2 e do h1; article; epígrafe |
| `space-line` | 2rem | `scroll-margin-top` da seção-âncora |

- O espaço acima de um título cresce com o nível; o de baixo é sempre `space-2`, para o título se ligar ao texto que segue.
- Seção-âncora (`article > section[id]`) não tem padding: a margem do h2 colapsa através dela. A seção de abertura mantém `space-2` em cima e embaixo.
- Ajustes ópticos fora do módulo, por medida: `pad-cell-block` 0.4rem, `pad-cell-inline` 0.9rem (colunas a 1.8rem, cerca de cinco espaços de palavra), `pad-head-block` 0.6rem, `gap-item` 0.25rem, `nudge-note` 0.3rem. Não crie outros.

## Estrutura da página

- Um arquivo é uma página; cada `#` abre uma seção-âncora em `/{página}#{âncora}`.
- O h1 é o `title` do frontmatter (aceita Markdown inline) ou, sem ele, o primeiro `#`, que então sai do fluxo.
- Todo título desce um nível: `#` → h2, `##` → h3, `###` → h4.
- A âncora é `{#nome}` no fim do título ou as palavras do título (minúsculas, sem acento, hífen). Âncoras são únicas na página (`-2`, `-3`).
- Com duas seções ou mais, `nav.contents` lista as seções entre a abertura e a primeira seção; é também o que liga o recuo das seções.
- Esqueleto: skip link → `main#content` → `article` → seção de abertura → contents → seções. Detalhes em **Contrato de marcação**.

## Estados e interação

- **Link:** cor do texto, sublinhado fino (`0.05em`, afastado `0.1em`). No contents, sublinhado só em hover e foco.
- **Foco:** anel sólido `focus-width` em `currentColor`, afastado `focus-offset`, em todo elemento focável. Na tabela o anel é desenhado na tabela, não na caixa rolável; no estreito, numa nota, é desenhado no rótulo. Anel nunca removido sem substituto.
- **Tabela sob o ponteiro** (só com `hover: hover`): a linha e o cabeçalho voltam a `background`. Dois tons só; coluna não acende. Apenas `:hover` simples, nunca `:has(:hover)` (o Safari o deixa preso).
- **Seções que recuam:** a seção que cobre a metade superior da tela fica em `text`; as outras passam a `text-recede`, guiadas pela rolagem. Seção alvo (`:target`) ou com foco dentro fica acesa. Desligado com `prefers-contrast: more` e sem suporte a `animation-timeline`.
- **Notas no estreito:** recolhidas atrás do número (sidenote) ou de ⊕ (margin note); o checkbox some da vista mas fica na ordem de tabulação; Espaço abre.

## Movimento

- Rolagem suave para âncoras só com `prefers-reduced-motion: no-preference`.
- O recuo das seções segue a rolagem, sem duração própria; a única transição é `--lit` 0.6s `ease`, ao alvejar ou focar uma seção.
- Nada se move sozinho.

## Iconografia e imagens

- Não há sistema de ícones. O único glifo de interface é ⊕ (U+2295), rótulo da margin note; o leitor de tela ouve "Margin note" no lugar dele.
- Ícones do site (`assets/Icons`): arte de autor, "bccc" em sem-serifa branca sobre #112211, cantos arredondados. Não seguem a tipografia nem a paleta da página (Diagnóstico B11).
- Cartão social (`assets/Card`): o retrato do autor, 1150 × 604. Seu texto alternativo configurado descreve outra imagem (Diagnóstico A3).
- Ilustrações (`assets/Illustrations`): redes e curvas em `art-orange` e `art-green`, fundo transparente, geradas por `docs/image-maker.py`.
- Exporte imagens a até 2× a largura máxima em que aparecem: coluna até 660px (exportar ~1320px), margem até 330px (~660px), largura cheia até 1080px (~2160px). Declare `width` e `height`. Hoje há PNGs de 6400px exibidos a 308px (Diagnóstico B14).

## Acessibilidade

Piso obrigatório, medido em cada mudança (procedimento em **Verificação**):

- WCAG 2.2 AA e boas práticas do axe-core sem violações, em toda página, claro e escuro, 1280px e 390px, no topo e no meio da rolagem (o recuo muda o contraste).
- Texto a 4.5:1 ou mais sobre o fundo em que aparece, nos dois modos, inclusive linha de tabela sob o ponteiro e seção recuada.
- Reflow a 320px sem rolagem lateral da página.
- Tudo por teclado: skip link primeiro, toda parada com anel visível, toda caixa rolável alcançável, toda nota aberta com Espaço.
- Nomes acessíveis: "Sidenote N" e "Margin note" nos toggles; o número desenhado sai da árvore (`content: … / ""`).
- Matemática lida pelo MathML que o KaTeX inclui.
- `prefers-color-scheme`, `prefers-contrast` e `prefers-reduced-motion` respeitados.
- `<html lang>` igual à língua do conteúdo; trechos em outra língua com `lang` próprio.

## Reprodução

1. Carregue `tokens.css` e depois `components/bundle.css`. No site, troque o bloco `[data-theme]` por `:root` + `@media (prefers-color-scheme: dark)`; o resto é idêntico.
2. Emita a marcação do **Contrato de marcação**; o CSS depende dela, não de classes extras.
3. Carregue o CSS do KaTeX depois do stylesheet do site (por isso o contador de notas é reiniciado em `html`).
4. Rode a **Verificação**.
