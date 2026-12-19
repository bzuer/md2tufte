# Diagnóstico

Auditoria de 2026-12-19 sobre o repositório (`53778ff`) e a produção (`cruz.rio.br`, mesmo `styles.min.css`). Método: leitura de `styles.dev.css` e de `src/lib/`, build local, axe-core 4.10 em Chromium (3 páginas × claro/escuro × 1280/390px × topo/meio), medidas de layout, caminhada de Tab, reflow a 320px, comparação HTTP com a produção.

**O que já está certo:** zero violações axe em 24 execuções; texto de 4.8:1 a 12.6:1 em todas as combinações, inclusive sob o ponteiro e recuado; reflow a 320px sem rolagem lateral; 65 paradas de Tab no guia, todas com anel; nomes "Sidenote N" / "Margin note" corretos; medida de 60–69 caracteres por linha; `prefers-*` respeitados.

Severidade: **A** quebra algo em produção ou falha WCAG; **B** desajuste visível de UI/UX ou de uniformidade; **C** redundância e limpeza. "Aplicado" indica que `components/bundle.css` já contém a correção; o resto exige mudança em conteúdo, pipeline, configuração ou borda.

| ID | Problema | Onde corrigir | Aplicado |
| --- | --- | --- | --- |
| A1 | Língua da página errada | pipeline + frontmatter | não |
| A2 | Cloudflare quebra contatos e injeta scripts | painel Cloudflare | não |
| A3 | Cartão social com alt de outra imagem | config.ini + `npm run assets` | não |
| A4 | Repositório publica retrato quebrado | content/index.md | não |
| B1 | details e wrappers escapam da coluna | CSS | sim |
| B2 | Espaço fora do módulo | CSS | sim |
| B3 | Texto pequeno com quatro entrelinhas | CSS | sim |
| B4 | Subtítulo com entrelinha 1 | CSS | sim |
| B5 | Peso 600 inexistente | CSS | sim |
| B6 | Código inline com quatro regras de tamanho | CSS | sim |
| B7 | Toda imagem esticada a 100% no estreito | CSS | sim |
| B8 | Nota aberta ultrapassa a coluna | CSS | sim |
| B9 | Larguras incoerentes no estreito | CSS | sim |
| B10 | Retrato da home vira ⊕ isolado no estreito | content/index.md | não |
| B11 | Identidade visual fragmentada | decisão do autor | não |
| B12 | Legenda do guia desatualizada | content/md2tufte.md | não |
| B13 | Figura sem legenda associada | remark-sidenotes.js | não |
| B14 | Imagens pesadas e sem dimensões | content/img + pipeline | não |
| B15 | Arte escura sem versão escura | content | não |
| B16 | Rótulos em negrito idênticos a h3 | content/md2tufte.md | não |
| C1 | 29 fontes não usadas publicadas | public/static/tgpagella | não |
| C2 | Arquivos espúrios publicados | public/, content/img | não |
| C3 | CSS morto | CSS | sim |
| C4 | Declarações redundantes | CSS | sim |
| C5 | Literais e pilhas repetidas | CSS | sim |
| C6 | `styles.min.css` versionado | git | não |
| C7 | Borda da margem ≠ largura cheia | decisão | não |
| C8 | Fonte KaTeX bloqueada pela CSP | astro.config.mjs | não |
| C9 | Documentação do cartão desatualizada | CLAUDE.md | não |

## A — Defeitos em produção

**A1. Língua da página.** `<html lang="en-US">`, `og:locale en_US` e `inLanguage: en-US` valem para todo o site; a home está em português. Leitores de tela pronunciam o português com voz inglesa (falha WCAG 3.1.1) e a hifenização aplica padrões ingleses ao texto. O título alemão "Gesammelte Aufsätze zur Religionssoziologie" não tem `lang="de"` (3.1.2). Correção: chave `lang` no frontmatter (padrão `[site] language`), lida por `metadata.js` e `BaseLayout.astro` para `<html lang>`, `og:locale` e `inLanguage`; `<span lang="de">` no trecho alemão.

**A2. Borda da Cloudflare.** A produção difere do build em três injeções, todas bloqueadas pela própria CSP (`script-src 'none'`), com erro no console a cada página:
- *Email Address Obfuscation* reescreve os links `mailto:` já ofuscados pelo build para `/cdn-cgi/l/email-protection#…` e depende de `email-decode.min.js`, bloqueado. O link de contato leva a uma página da Cloudflare em vez de abrir o e-mail: contato quebrado.
- *Web Analytics* injeta `beacon.min.js` (bloqueado).
- *Bot Fight Mode / JS detections* injeta um script inline de desafio (bloqueado).

Correção: desligar as três na zona (Scrape Shield → Email Address Obfuscation; Web Analytics → injeção automática; Bot Fight Mode). Acrescentar a `scripts/verify.js` a falha "a página pública contém `/cdn-cgi/`".

**A3. Cartão social.** `og-default.png` (1150 × 604) é cópia byte a byte de `content/img/bruno_card.png`: o retrato. `config.ini` ainda declara `card_source = content/img/imga.png` e `card_alt = Architectural survey drawing of a house plan…`, que vai para `og:image:alt` e `twitter:image:alt`. Quem usa leitor de tela ouve a descrição de outra imagem. Correção: `card_source = content/img/bruno_card.png`, `card_alt` descrevendo o retrato, `npm run assets`.

**A4. Retrato quebrado a partir do repositório.** O `content/index.md` versionado aponta para `/static/img/brunocruz.png`, que não existe; a cópia não versionada em produção usa `bruno_cruz.png`. Um checkout limpo publica a home com imagem quebrada. Correção: versionar a cópia correta (`git add -f content/index.md`).

## B — UI/UX e uniformidade

**B1. Wrappers escapam da coluna.** As larguras dependem de `section > X`. O conteúdo de `<details>` corre por 1120px (mais de 120 caracteres por linha a 1280px) e o `summary` sai a 15px, contra 21px do corpo. Aplicado: `section > details` na coluna e no tamanho do corpo; README registra a regra para qualquer wrapper novo.

**B2. Espaço fora do módulo de 0.7rem.** Os títulos já seguem o módulo (1.4, 2.1, 2.8, 4.2rem); os blocos não. Aplicado:

| Elemento | Produção | Norma |
| --- | --- | --- |
| pre, table, blockquote, figure, colcha, `.table-scroll` | 1.6rem | `space-2` 1.4rem |
| figure, embaixo | 2.4rem | `space-2` |
| h1, embaixo | 2.6rem | `space-4` 2.8rem |
| article | 4rem | `space-6` 4.2rem |
| `.katex-display` | 1.5rem | `space-2` |
| p.subtitle | 1rem | `space-1` 0.7rem |
| legenda de tabela | 0.6rem | `space-1` |
| vão da colcha | 0.5rem | `space-1` |
| epígrafe / citação da epígrafe | 5em / 3em | `space-6` / `space-4` |
| citação no estreito | 1.5em | `space-3` 2.1rem (o mesmo valor) |
| nota aberta no estreito | 1rem 2.5% | `space-1`, recuo `space-2` |
| skip link | 0.5rem 0.75rem | `space-1` |

A página do guia fica 217px mais curta; nenhuma medida de linha muda.

**B3. Texto pequeno.** Quatro entrelinhas no mesmo 1.1rem: notas 1.3, figcaption 1.6, legenda de tabela 1.4, rodapé de citação `normal`. Aplicado: um estilo, `type-note`, 1.1rem / 1.4.

**B4. Subtítulo.** `p.subtitle` a 1.8rem com entrelinha 1: em duas linhas as ascendentes tocam as descendentes. Aplicado: 1.1, como h1 e h2.

**B5. Peso 600.** `thead th` declara 600; TG Pagella só tem 400 e 700, e o navegador usa 700. Aplicado: 700.

**B6. Código inline.** Base 1rem; notas 1rem de novo (redundante); `.sans > code` 1.2rem, maior que no corpo; 0.8em só em h1 e h2, de modo que o código num h3 fica a 15px num título de 21px. Aplicado: base 1rem, 0.8em em todo título, demais regras removidas.

**B7. Imagens esticadas.** Abaixo de 760px `img { width: 100% }` amplia qualquer imagem, inclusive pequenas e inline. Aplicado: só `max-width: 100%`.

**B8. Nota aberta.** No estreito, `left: 1rem` + `width: 95%` + `margin 2.5%` empurram a nota 8px além da coluna (medido: borda 302px contra 294px do parágrafo). Aplicado: recuo `space-2`, largura automática; borda medida 294px.

**B9. Larguras no estreito.** Texto 100%, figura 90%, listas 90% + 5%, tabelas fora de seção 85%. Aplicado: tudo 100% (listas `100% − list-indent` + `list-indent`).

**B10. Retrato da home no estreito.** O retrato é uma margin note escrita à mão antes do primeiro parágrafo; abaixo de 760px vira um ⊕ isolado entre o título e o texto, sem palavra que diga o que abre. Correção: retrato como figura no fluxo (`![alt](src)` sem título, ou `<figure>`), visível em qualquer largura; ou toggle com texto ("Retrato ⊕").

**B11. Identidade fragmentada.** Quatro conjuntos de cor sem relação: a interface cinza; a arte em `art-orange` / `art-green`; o retrato e o cartão em primárias saturadas (#1a7cce, #f5a712, #d43220); o ícone em #112211 com "bccc" numa grotesca branca, quando a página não usa sem-serifa em lugar nenhum de identidade. Decisão do autor; caminho mais curto: ícone em TG Pagella com `text` sobre `background`, ou adotar `art-green` como único acento fora da interface.

**B12. Guia contradiz a si mesmo.** Legenda a planta como "The survey drawing behind this site's *social card*", mas o cartão agora é o retrato. A Tabela 1 do próprio guia alinha números à esquerda, contra a regra que ele enuncia ("Right-align numbers"). Correção no texto e `style="text-align:right"` ou `align="right"` nas colunas numéricas.

**B13. Figura sem legenda associada.** A imagem legendada vira `<figure>` com a legenda num `span.marginnote`, sem `figcaption` nem `aria-labelledby`: a figura não tem nome acessível. Correção em `remark-sidenotes.js`: `id` no span da nota e `aria-labelledby` na figura (o checkbox precisa vir logo antes da nota, o que impede `figcaption`).

**B14. Imagens pesadas.** `imga.png` 7691 × 5569, 2.8 MB, três vezes no guia a no máximo 616px; `tufte.png` 6400 × 6400, 1.2 MB, a 308px na margem; `content/img` publica 8.2 MB. Nenhuma `<img>` declara `width` / `height`, então o texto salta enquanto carregam. Correção: exportar a 2× da largura máxima (README, Iconografia), oferecer WebP via `<picture>`, e o pipeline escrever `width` / `height` lidos do cabeçalho PNG (`imageSize()` de `assets.js` já faz isso).

**B15. Arte escura no modo escuro.** `imga.png` é traço escuro sobre transparência e quase some no fundo #1c1c1c; o guia ensina `<picture>` com versão escura e não a usa nos três exemplos. Correção: `imga-dark.png`.

**B16. Rótulos que parecem títulos.** "**Markdown Syntax**", "**Rendered Example**" e "**Tuftean Rationale: …**" são parágrafos em negrito no tamanho do corpo: idênticos ao h3. Dentro de uma subseção `##`, o rótulo tem a mesma aparência do título que o contém, e leitores de tela não os navegam como títulos (WCAG 1.3.1). Correção: `###` (h4, itálico), que põe o rótulo abaixo do h3 na aparência e na estrutura.

## C — Redundância e limpeza

**C1. Fontes não usadas.** `public/static/tgpagella/` publica 33 arquivos OTF (4.7 MB); o CSS usa 4 (864 KB). Adventor, Bonum, Chorus, Cursor, Heros, Heros Cn, Schola e Termes (3.9 MB) são servidos em produção sem uso. Correção: remover os 29; converter as 4 faces para WOFF2 (cerca de 40% menores).

**C2. Arquivos espúrios publicados.** `public/static/og/~og-default.png` (cópia de segurança do cartão antigo, servida com 200); `public/4aa1dda9c87e49e0acf1ce4411113d12.txt` (chave IndexNow antiga; a atual é gerada de `config.ini`); `content/img/imgf.png` (idêntico a `imga.png`, sem uso). Remover.

**C3. CSS morto.** `div.table-wrapper` (duas regras; o pipeline emite `.table-scroll`), `.iframe-wrapper` (a CSP bloqueia frames), `.image-quilts` (alias plural), `figure.marginfigure` e sua variante estreita (sem uso e fora do guia), `label { cursor: pointer }` em todo rótulo (inclui tarefas desativadas). Aplicado: removidos; cursor só em `label.margin-toggle`.

**C4. Declarações redundantes.** `blockquote` em duas regras; `code, pre > code`; `.marginnote > code, .sidenote > code` igual à base; `font-feature-settings: "onum"` repetindo `font-variant-numeric`; reset de `figure` (`padding`, `border`, `font-size: 100%` anulado por `font: inherit`, `vertical-align`); `p { padding-right: 0; vertical-align: baseline }`; `vertical-align` em floats (ignorado); `p.subtitle { display: block }`; `hr` com `height: 1px` além da borda (caixa de 2px); `blockquote p { margin-right: 40px }` sem efeito; `-webkit-text-size-adjust` só no código (vale para a página: movido para `html`). Aplicado.

**C5. Literais e pilhas repetidas.** Três pilhas serifadas diferentes (`body` completa; `.numeral` e números de nota curtas, redundantes porque herdam); `87.5%` do código largo escrito à mão. Aplicado: `--font-serif`, `calc(var(--fullwidth) - var(--code-indent))`, todo valor de cor, espaço, largura e traço por token.

**C6. `styles.min.css` versionado.** É gerado por `scripts/build-css.js` a cada build e está no git. Remover do índice e listar no `.gitignore`.

**C7. Grade da margem.** A borda direita das notas cai em 88% da seção (55% × 1.6) e a largura cheia em 90%: 22px de desalinhamento a 1280px. Notas dentro de citação (`margin-right: -82%`, `min-width: 59%`) vão até 1081px, contra 986px das demais. Herdado do Tufte CSS. Duas saídas: `fullwidth` 88% (tabelas e figuras largas 22px mais estreitas; `rehype-widths.js` recalibrado) ou `note-offset` −63.6% com `note-width` 53.6%. Não aplicado: muda a composição de toda página e pede aprovação visual.

**C8. Fonte KaTeX bloqueada.** O Vite embute `KaTeX_Size3` como `data:` URI; a CSP (`font-src 'self'`) a bloqueia e o navegador cai no `.woff`, com erro no console. Correção: `vite.build.assetsInlineLimit: 0` em `astro.config.mjs`, ou `data:` em `font-src`.

**C9. Documentação do cartão.** CLAUDE.md descreve o cartão como 1200 × 630 gerado por `build-og.js`; o servido tem 1150 × 604 e foi copiado à mão (A3).
