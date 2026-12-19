# Contrato de marcação

O CSS não tem componentes próprios: ele estiliza a marcação que o pipeline (`src/lib/`) emite e as poucas classes que o autor escreve em HTML. Qualquer implementação que reproduza este manual emite exatamente estas estruturas.

## Esqueleto

```html
<html lang="…">
<body>
  <a class="skip-link" href="#content">Skip to content</a>
  <main id="content">
    <article>
      <section>                       <!-- abertura: h1 + texto antes do primeiro # -->
        <h1>Título</h1>
        <p>…</p>
      </section>
      <nav class="contents" aria-label="Contents">   <!-- só com 2+ seções -->
        <ul><li><a href="#secao">Seção</a></li>…</ul>
      </nav>
      <section id="secao">            <!-- uma por # -->
        <h2>Seção</h2>
        <h3>Subseção</h3>             <!-- ## -->
        <h4>Título menor</h4>         <!-- ### -->
      </section>
    </article>
  </main>
</body>
</html>
```

- `content` é reservado: nenhuma âncora de seção o recebe.
- As seções não têm nome acessível, de propósito: uma `<section>` nomeada vira landmark, e vinte delas soterrariam a lista de landmarks. O `nav` é o único landmark acrescentado.
- Página escrita em Astro (404) embrulha o conteúdo numa `<section>` sem `id`.

## Notas

Sidenote (numerada; `texto^[nota]` ou `texto[^id]` + `[^id]: nota`):

```html
<label for="sn-1" class="margin-toggle sidenote-number"><span class="visually-hidden">Sidenote 1</span></label>
<input type="checkbox" id="sn-1" class="margin-toggle">
<span class="sidenote">Nota.</span>
```

Margin note (sem número; `*glosa*{:.marginnote}`, `[texto](url){:.marginnote}` ou à mão):

```html
<label for="mn-1" class="margin-toggle"><span class="visually-hidden">Margin note</span><span aria-hidden="true">⊕</span></label>
<input type="checkbox" id="mn-1" class="margin-toggle">
<span class="marginnote">Glosa.</span>
```

- A ordem rótulo → checkbox → nota é obrigatória: `.margin-toggle:checked + .sidenote` abre a nota e `label:has(+ input:focus-visible)` desenha o foco.
- O `id` é único na página. Toggles escritos à mão usam prefixo próprio (`fig-…`) para não colidir com `sn-N` e `mn-N`.
- O número desenhado vem do contador CSS; o nome falado vem do `span.visually-hidden`, contado na mesma ordem.

## Imagens

Imagem com legenda sozinha no parágrafo (`![alt](src "Legenda")`):

```html
<figure>
  <label for="mn-2" class="margin-toggle">…⊕</label>
  <input type="checkbox" id="mn-2" class="margin-toggle">
  <span class="marginnote">Legenda.</span>
  <img src="/static/img/x.png" alt="…">
</figure>
```

- Dentro de uma frase a imagem fica inline, seguida da nota.
- A legenda não está associada à figura (não há `figcaption`): ver Diagnóstico B13.
- Figura larga e colcha, à mão: `<figure class="fullwidth"><img …><figcaption>…</figcaption></figure>`, `<div class="image-quilt fullwidth"><img …>…</div>`.
- Imagens em `content/img/`, referidas como `/static/img/…`.

## Tabelas

```html
<div class="table-scroll" tabindex="0">
  <table class="fullwidth">          <!-- fullwidth só se rehype-widths decidir -->
    <caption>…</caption>             <!-- à mão, primeiro filho; exibida embaixo -->
    <thead><tr><th>…</th><th align="right">…</th></tr></thead>
    <tbody><tr><td class="nowrap">…</td><td>…</td></tr></tbody>
  </table>
</div>
```

- Todo `<table>` é embrulhado em `.table-scroll` focável.
- Cabeçalho vazio (GFM exige um) é removido; `th` vazio entre outros vira `td`.
- `align` vem dos dois-pontos da linha separadora do Markdown.

## Código, matemática, tarefas

```html
<pre><code tabindex="0">…</code></pre>                <!-- pre.fullwidth acima de 76 caracteres -->
<span class="katex-display" tabindex="0">…</span>      <!-- $$…$$; inline: span.katex -->
<li class="task-list-item"><label><input type="checkbox" disabled> Tarefa</label></li>
```

## Contatos

`mailto:` e `tel:` saem percent-encoded; o endereço visível leva um `<span hidden>` falso no meio. `[hidden]` é `display: none !important` e nada pode revelá-lo.

## Classes

| Classe | Quem escreve | Efeito |
| --- | --- | --- |
| `.skip-link` | layout | Link "Skip to content", fora da tela até receber foco |
| `.contents` | pipeline | Lista de seções; liga o recuo |
| `.margin-toggle`, `.sidenote-number` | pipeline / autor | Rótulo e checkbox das notas |
| `.sidenote`, `.marginnote` | pipeline / autor | A nota na margem |
| `.visually-hidden` | pipeline | Texto só para tecnologia assistiva |
| `.table-scroll` | pipeline | Caixa rolável da tabela |
| `.nowrap` | pipeline | Coluna curta sem quebra |
| `.fullwidth` | pipeline / autor | Largura cheia (tabela, pre, figure, div) |
| `.image-quilt` | autor | Grade de imagens comparáveis |
| `.epigraph` | autor | div > blockquote > p + footer > cite |
| `.subtitle` | autor | p sob o título |
| `.newthought` | autor | Abertura em versaletes |
| `.sans` | autor | Rótulo em sem-serifa |
| `.numeral` | autor | Algarismos de texto |
| `.danger` | autor | Aviso em `danger`, sempre com palavra |

Classes do Tufte CSS original sem uso aqui e fora deste contrato: `.marginfigure`, `.table-wrapper`, `.iframe-wrapper`, `.image-quilts` (Diagnóstico C3).
