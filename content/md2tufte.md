---
title: "**The *md2tufte* Possibilities**: a Practical Guide"
description: "A practical guide to the md2tufte Markdown syntax: sidenotes, margin notes, full-width figures, tables and math, rendered with Tufte CSS."
keywords: [md2tufte, Tufte CSS, Edward Tufte, Markdown, sidenotes, margin notes, Astro, static site, information design, technical writing]
---

This document is a comprehensive, self-contained demonstration of Markdown syntax and advanced styling techniques, showcasing how to create clear, effective, and visually sophisticated technical writing. Written entirely in Markdown with embedded HTML where necessary, it serves as both a reference and a live example: every feature the site supports appears below with the syntax that produces it and the result it renders.

The guide emphasizes readability, logical structure, and thoughtful integration of text, code, images, and tables. It draws inspiration from Edward Tufte’s principles of information design – prioritizing clarity, precision, efficiency, high data-ink ratio, and respect for the reader’s intelligence – while adapting them to modern web-based Markdown rendering.

<label for="fig-tufte" class="margin-toggle">Portrait &#8853;</label>
<input type="checkbox" id="fig-tufte" class="margin-toggle"/>
<span class="marginnote">
<img src="/static/img/tufte.png" alt="Line drawing of Edward Tufte in orange ink: smiling, wearing glasses and an open-collared shirt."/>
</span>

Edward Tufte, professor emeritus at Yale University, revolutionized data visualization and communication through works such as *The Visual Display of Quantitative Information* (1983), *Envisioning Information* (1990), and *Visual Explanations* (1997). His philosophy advocates graphical excellence, elimination of “chartjunk,” seamless integration of evidence, and multifunctional elements that serve multiple purposes simultaneously.

Here, we apply these ideas to Markdown documents by maintaining a focused main column for primary content, placing supplementary material in margins or full-width sections, and ensuring every visual or structural element contributes meaningfully to understanding.

Key Tufte concepts appear throughout this guide: high data-ink ratio, careful layering of information, tight coupling of words and visuals, and a preference for small multiples over single, overloaded graphics.

Each category below includes not just syntax, but the reason the layout supports cognition.

# Document Structure: Title, Sections and Anchors {#structure}

## Tuftean Rationale: Macro/Micro Readings

Headings provide a macro-structure that allows readers to understand the document’s scope at a glance while navigating to specific micro-details.

This hierarchical layering prevents “flatland” (the lack of depth in information presentation) and establishes a clear path for cognitive processing.

In Tufte’s terms, headings should function like a map legend: concise, stable, and informative. Keep the hierarchy shallow so the reader can scan without losing the narrative thread. Headings are not decoration; they are a high-level index to the evidence that follows.

A page is one Markdown file, and each `#` in it opens a section: a page within the page, with an address of its own. The contents above are drawn from the sections, and as the reader moves through them, the section being read keeps its full ink while the others recede to a lighter grey. The title above them all comes from the frontmatter.

## Markdown Syntax

```md
---
title: "The *md2tufte* Possibilities"
---

Text before the first section opens the page.

# A Section
## A Subsection
### A Minor Heading

# Another Section {#another}
```

## Rendered Example

The large heading at the top of this page is its `title`, and every section of this guide is a `#`, set like the heading of this one. Inside a section:

## A Subsection (`##`)

### A Minor Heading (`###`)

Each section is reached at `/page#anchor`. The anchor is the heading’s words in lower case, joined by hyphens, without accents, so *Seção Dois* is `#secao-dois`; a `{#name}` at the end of the heading chooses it instead, as `{#structure}` does for this section. A link to a section is an ordinary link to its anchor: [the tables](#tables) on this page, or `/md2tufte#structure` from another. No two sections share an anchor; a second *Notes* on a page becomes `#notes-2`.

Text before the first `#` opens the page beneath the title, and a page needs two sections or more for the contents to appear. A page without a `title` in its frontmatter takes its first `#` heading as the title instead, and that heading opens no section.

Keep to these three levels, and do not skip one: screen-reader users move through a page by its headings, and a jump from `#` to `###` reads as a missing subsection. A label that looks like a heading should be one: a paragraph in bold has the look of a `##` and none of its use, so this guide sets its own “Markdown Syntax” and “Rendered Example” as headings, one level below whatever holds them.

# Text Formatting: Paragraphs, Breaks, and Emphasis

## Tuftean Rationale: Minimalist Elegance and Signal-to-Noise Ratio

Tufte advocates for using the minimum amount of formatting necessary to convey meaning. Paragraph breaks provide structural “white space,” which functions as a silent separator.

Bold and italic tools must be used strictly for “signal” enhancement; over-formatting creates visual noise that competes with the data.

Treat the paragraph as the primary unit of reasoning. Each paragraph should make one claim or advance one step, with emphasis used to clarify, not to decorate. If everything is emphasized, nothing is.

## Markdown Syntax

```md
This paragraph contains *italic*, **bold**, ***bold italic*** and ~~struck-through~~ text.

Another paragraph follows.

Line with hard break.  
Next line after two spaces.
```

## Rendered Example

This paragraph contains *italic*, **bold**, ***bold italic*** and ~~struck-through~~ text.

Another paragraph follows.

Line with hard break.  
Next line after two spaces.

Use emphasis purposefully: bold for strong claims, italics for terms or nuance, strikethrough for a visible correction. Overuse diminishes impact and creates visual noise.

## Line Breaks and Hyphenation

Text is set flush left and ragged right, as Tufte CSS sets it, and the build and the stylesheet keep the ragged edge even without the author doing anything. Words of six letters or more hyphenate at the line’s end, with at least three letters on each side of the break and never more than two hyphens in a row; the browser weighs a paragraph’s line breaks together, so no line is left much shorter than its neighbours. Headings, links and code are never hyphenated. A number stays on the line of its unit – `48 GB`, `17.5 %`, `250 ms` – because the build turns the space between them into a no-break space.

### Rendered Example

The Ethnos corpus currently holds 7,698,445 works and 7,786,681 publications, distilled from 22,678,823 fetched source records – 297 GB of cached responses – in a 48 GB database: a characteristically interdisciplinary, institutionally heterogeneous literature, reconstructed source by source.

# Lists: Unordered, Ordered, and Nested

## Tuftean Rationale: Parallelism and Comparison

Lists facilitate the comparison of discrete items within a single visual field. By organizing data into parallel structures, the reader can more easily identify patterns and relationships between variables, which is a core tenet of Tufte’s analytical design.

Use lists when the reader benefits from scanning and comparing items side by side. Avoid long, decorative lists; in Tufte’s view, each item should earn its place by adding evidence or a distinct concept.

## Markdown Syntax

```md
- Unordered item
- Another item
  - Nested level
    - Deeper level (use sparingly)

1. Ordered step
2. Next step
   1. Sub-step
   2. Another sub-step
```

## Rendered Example

- Unordered item
- Another item
  - Nested level
    - Deeper level (use sparingly)

1. Ordered step
2. Next step
   1. Sub-step
   2. Another sub-step

Keep nesting shallow to preserve clarity and maintain high informational density.

# Links and Images

## Tuftean Rationale: Integration of Visual Evidence

Evidence should be placed exactly where it is needed.

Tufte argues that text and graphics should be “seamlessly integrated” so the eye does not have to jump across pages to find the relevant illustration.

Links serve as “micro-pathways” to deeper evidence without cluttering the primary narrative.

Images should carry information, not mood. A link is an invitation to verify or extend the claim. When you can, connect the claim directly to its evidence in the same visual neighborhood.

## Links

### Markdown Syntax

```md
[Display text](https://example.com)

A bare address such as https://edwardtufte.github.io/tufte-css/ becomes a link by itself.
```

### Rendered Example

[PPGAS](https://ppgas.mn.ufrj.br)

A bare address such as https://edwardtufte.github.io/tufte-css/ becomes a link by itself.

Make the link text say where it leads. “PPGAS” or “Tufte CSS” can be read out of context – in a screen reader’s list of links, for instance; “click here” cannot.

## Contact Links

Write an address the way you would say it. The build publishes it obfuscated: the link’s address is percent-encoded, and an address shown in the text is broken by a hidden decoy, so a harvester reading the page collects a mailbox that cannot receive mail. The link still works, the address still copies, and a screen reader still reads the real one. There is nothing to remember and nothing to encode by hand.

### Markdown Syntax

```md
[Mail](mailto:someone@example.com)

Or simply someone@example.com in a sentence.
```

### Rendered Example

[Mail](mailto:someone@example.com) – or simply someone@example.com in a sentence. Both are safe to write; view the page source to see what a scraper gets instead.

## Images

Images should provide substantive visual evidence, not decoration. The text in brackets is the image’s alt text: what a screen reader says in its place, and what shows if it fails to load. Describe what the image shows, not that it is an image.

Place images adjacent to the paragraph that references them, so the reader can compare claim and evidence without scrolling.

### Markdown Syntax

```md
![Architectural survey drawing of a house plan](/static/img/imga.png)
```

### Rendered Example

![Architectural survey drawing of a house plan](/static/img/imga.png)

Images live in `content/img/` and are referenced as `/static/img/…`. The build reads each one’s dimensions from the file and writes them into the page, so the text does not jump while the images load, and it warns when a file is not there.

Export an image at no more than twice the width it is shown at: about 1,320 pixels for the text column, 660 for the margin and 2,160 for full width. A larger file costs the reader time and shows nothing more.

## Images in Dark Mode

An image sits on the dark page as it is, which suits a photograph or a drawing in colour. A drawing in dark ink on a transparent background would fade there, so give it a second version: the same name with `-dark` before the extension, in the same folder. The build finds it, and the browser shows the one that matches the reader’s setting. Nothing changes in the Markdown.

```text
content/img/imga.png        shown in light mode
content/img/imga-dark.png   shown in dark mode
```

The house plan above is drawn this way. Switch the system between light and dark to see its ink change.

## Captioned Images

A title after the path becomes the image’s caption, placed in the margin beside it. On a narrow screen the caption folds behind a ⊕ that opens it. An image alone in its paragraph becomes a figure, which a screen reader announces by its caption; one inside a sentence stays in the line of text.

### Markdown Syntax

```md
![Architectural survey drawing of a house plan](/static/img/imga.png "A caption sits in the margin, level with the top of its figure, and may carry *emphasis*.")
```

### Rendered Example

![Architectural survey drawing of a house plan](/static/img/imga.png "A caption sits in the margin, level with the top of its figure, and may carry *emphasis*.")

# Blockquotes

## Tuftean Rationale: Layering and Separation

Blockquotes provide a visual cue that information is being “borrowed” or emphasized from another source. This creates a secondary layer of information within the primary text, allowing for the inclusion of external authority without breaking the internal logic of the document.

Use blockquotes sparingly and keep them short. Tufte prefers that quotations sit close to the argument they support, with minimal typographic drama so the evidence, not the ornament, stands out.

## Markdown Syntax

```md
> Primary quote line.
> Continues across lines.
>
> - Can contain lists
> - Or other elements
```

## Rendered Example

> Primary quote line.
> Continues across lines.
>
> - Can contain lists
> - Or other elements

Pair blockquotes with a nearby comment or margin note that explains why the quoted material matters.

## Epigraphs

An epigraph opens a chapter with a quotation set in italics and attributed underneath. Markdown inside an HTML block is not parsed, so the whole epigraph is written in HTML.

### HTML Syntax

```html
<div class="epigraph">
<blockquote>
<p>Above all else show the data.</p>
<footer>Edward Tufte, <cite>The Visual Display of Quantitative Information</cite></footer>
</blockquote>
</div>
```

### Rendered Example

<div class="epigraph">
<blockquote>
<p>Above all else show the data.</p>
<footer>Edward Tufte, <cite>The Visual Display of Quantitative Information</cite></footer>
</blockquote>
</div>

# Code: Inline and Blocks

## Tuftean Rationale: Precision and Technical Literacy

For technical documentation, code is the “raw data.” Tufte emphasizes the importance of showing exact data to allow the reader to verify conclusions.

Differentiating between inline commands and functional blocks maintains technical precision while preserving the flow of prose.

Treat code as evidence. Keep it readable, name the language after the opening fence, and prefer small, relevant snippets over long dumps unless the full context is essential to the claim.

## Inline Code

Use backticks for technical terms or short commands.

### Syntax

```md
Run `npm run dev` to preview.
```

### Rendered Example

Run `npm run dev` to preview.

## Fenced Code Blocks

Preserve formatting exactly, line breaks and indentation included.

### Syntax

To show a fence inside a fence, open the outer one with more backticks than the inner one uses:

````md
```js
const message = "Hello, Markdown!";
console.log(message);
```
````

### Rendered Example

```js
const message = "Hello, Markdown!";
console.log(message);
```

A block whose longest line runs past about 76 characters is set full width by itself, taking in the margin, as the syntax example above shows. A line too long even for that scrolls inside its block rather than widening the page, and the block can be focused with Tab and scrolled with the arrow keys.

# Mathematics

## Tuftean Rationale: Exact Statement

An equation is the most compressed form of a quantitative claim. Typeset properly, it can be read and checked in place, instead of being paraphrased into prose that loses its precision.

Math is typeset with KaTeX at build time, so the page carries no script. A screen reader reads the equation from the MathML the build includes alongside it.

## Markdown Syntax

```md
Inline, as in $E = mc^2$, or on its own line:

$$
\bar{x} = \frac{1}{n} \sum_{i=1}^{n} x_i
$$
```

## Rendered Example

Inline, as in $E = mc^2$, or on its own line:

$$
\bar{x} = \frac{1}{n} \sum_{i=1}^{n} x_i
$$

Keep the dollar sign for math: in prose, write amounts as “USD 5” or escape the sign as `\$`.

# Tables

## Tuftean Rationale: High Data Density

Tables are often superior to graphics for small datasets. They allow for the presentation of precise numbers and categorical data in a compact format.

Tufte suggests that tables should be “rich in information but thin in ink,” avoiding heavy borders that distract from the data itself.

Use tables when exact values matter. A clean table lets the reader compare without decoding an image. Keep the structure simple and align numbers and labels so patterns can be seen quickly.

## Markdown Syntax

Colons in the separator row align a column, header included: `:--` left (the default), `:-:` centre, `--:` right. Right-align numbers, so their digits line up.

```md
| Feature      | Purpose             | Notes                       |
| :----------- | :------------------ | :-------------------------- |
| Headings     | Hierarchy           | Consistent levels           |
| Lists        | Organization        | Limit nesting depth         |
| Code Blocks  | Technical examples  | Use language identifiers    |
```

## Rendered Example

| Feature      | Purpose             | Notes                       |
| :----------- | :------------------ | :-------------------------- |
| Headings     | Hierarchy           | Consistent levels           |
| Lists        | Organization        | Limit nesting depth         |
| Code Blocks  | Technical examples  | Use language identifiers    |

Align columns logically and keep entries brief. If a table needs interpretation, add a short sentence directly below it to guide the reader.

Every table is set on a panel one shade off the page, so it reads as one object apart from the text, with its rows divided by hairlines of the page colour. While the pointer is on a table, its header returns to the page colour, and so does the row under the pointer, so the eye follows the row across and reads each value against the heading that names it. Nothing else changes tone.

## Table Width {#table-width}

A table’s width follows from what it holds, counted in characters. If its widest row, unwrapped, fits the text column (about 72 characters of table type) or overruns it by no more than a fifth, the table stays in the column and a few cells wrap. A wider table is set full width, taking in the margin, so a long column of prose wraps into fewer, longer lines. Columns of numbers and short labels, up to 20 characters, are kept on one line, and the wrapping falls on the prose. The tables on this page are examples of both widths.

## Tables Without Headers

Markdown requires a header row. Leave its cells empty and the table renders without one: an empty header row is dropped, and a single empty header cell among others, such as a corner cell, is published as an ordinary cell, since a header that says nothing labels nothing.

```md
|                                                |      |
| ---------------------------------------------- | ---: |
| The Visual Display of Quantitative Information | 1983 |
| Envisioning Information                        | 1990 |
| Visual Explanations                            | 1997 |
| Beautiful Evidence                             | 2006 |
```

|                                                |      |
| ---------------------------------------------- | ---: |
| The Visual Display of Quantitative Information | 1983 |
| Envisioning Information                        | 1990 |
| Visual Explanations                            | 1997 |
| Beautiful Evidence                             | 2006 |

On a narrow screen a table wider than the column scrolls sideways inside its own box, which Tab can reach, while the text around it keeps to the width of the screen.

# Task Lists

## Tuftean Rationale: Functional Elements

Task lists serve as multifunctional elements – they provide both information (what needs to be done) and a mechanism for status tracking (what has been done).

This dual-purpose design increases the utility of the document.

Use them to make progress visible without adding narrative clutter. The check mark is a compact signal with a high information value, consistent with Tufte’s preference for efficiency.

## Markdown Syntax

```md
- [x] Completed task
- [ ] Pending task
```

## Rendered Example

- [x] Completed task
- [ ] Pending task

Each box is labelled by its item’s text, so a screen reader announces “Completed task, checked”. The boxes show state; the reader cannot tick them. Use task lists for process documentation, not for narrative sections.

# Sidenotes and Footnotes

## Tuftean Rationale: Parallel Information Streams

Sidenotes (and footnotes) allow for “side-streaming” of information. This enables the author to include necessary definitions, citations, or asides without interrupting the reader’s primary focus on the main narrative.

Keep sidenotes brief and relevant. They are most effective when they clarify, cite, or add a small but useful detail. Long digressions belong in the main text or a separate section.

There are two ways to write one. An inline sidenote keeps the note where it applies; a footnote keeps a long note out of the sentence and can be defined anywhere in the file. Both render the same way: numbered, in the margin.

## Markdown Syntax

```md
Text with an inline sidenote.^[Written in place. It may carry *emphasis*, `code` or a [link](https://edwardtufte.github.io/tufte-css/).]

Text with a footnote.[^1]

[^1]: Defined anywhere in the file, and still shown in the margin.

    A second paragraph, indented by four spaces, stays in the same note.
```

## Rendered Example

Text with an inline sidenote.^[Written in place. It may carry *emphasis*, `code` or a [link](https://edwardtufte.github.io/tufte-css/).]

Text with a footnote.[^1]

In this project, footnote syntax renders in the margin, so the reader never needs to jump to the bottom of the page. This keeps references close to the claim, which is a key Tufte principle. On a narrow screen the notes fold away; tap or tab to a note’s number to open it. Square brackets may appear inside an inline note, as in “[sic]”, as long as each one that opens also closes.

# Advanced Layout Patterns (Tufte-Inspired)

## Tuftean Rationale: Multi-Window Viewing and High Resolution

These advanced patterns utilize the full available space of the digital canvas. Margin notes and image quilts allow the reader to view multiple pieces of information simultaneously, facilitating deep analytical comparisons that a standard single-column layout cannot support.

Use these patterns only when they improve comprehension. Tufte warns against empty decoration; each additional layout device should increase the clarity and density of information, not add noise.

## Margin Notes

Place non-essential but helpful content (definitions, citations, asides) in the margin. Unlike a sidenote, a margin note carries no number.

They are best for short, factual additions that enrich the main paragraph without forcing the reader to detour. Only an emphasis or a link can become one.

### Inline Syntax

```md
A claim that needs a gloss. *The gloss sits in the margin, unnumbered.*{:.marginnote} The paragraph continues.

A source worth naming. [Tufte CSS, the stylesheet behind this site](https://edwardtufte.github.io/tufte-css/){:.marginnote}
```

### Rendered Example

A claim that needs a gloss. *The gloss sits in the margin, unnumbered.*{:.marginnote} The paragraph continues.

A source worth naming. [Tufte CSS, the stylesheet behind this site](https://edwardtufte.github.io/tufte-css/){:.marginnote}

## Image Grids (Quilts)

Display related images for comparison or progression.

This is the digital equivalent of Tufte’s small multiples: many small views of the same subject make patterns visible.

### HTML Syntax

```html
<div class="image-quilt fullwidth">
  <img src="/static/img/img-1.png" alt="Network 1 of 4: …" />
  <img src="/static/img/img-2.png" alt="Network 2 of 4: …" />
  <img src="/static/img/img-3.png" alt="Network 3 of 4: …" />
  <img src="/static/img/img-4.png" alt="Network 4 of 4: …" />
</div>
```

### Rendered Example

<div class="image-quilt fullwidth">
  <img src="/static/img/img-1.png" alt="Network 1 of 4: orange points scattered over a square, a few joined at random by thin green lines." />
  <img src="/static/img/img-2.png" alt="Network 2 of 4: the same kind of random network, with different points and links." />
  <img src="/static/img/img-3.png" alt="Network 3 of 4: the same kind of random network, with different points and links." />
  <img src="/static/img/img-4.png" alt="Network 4 of 4: the same kind of random network, with different points and links." />
</div>

In a quilt, let the alt text say which view each image is and how it differs from the others; that difference is what the reader is meant to see.

## Margin Figures with Toggle

Responsive margin images with toggle on small screens.

<label for="fig-plan" class="margin-toggle">House plan &#8853;</label>
<input type="checkbox" id="fig-plan" class="margin-toggle"/>
<span class="marginnote">
<img src="/static/img/imga.png" alt="Architectural survey drawing of a house plan."/>
</span>

This keeps the margin behavior in a narrow viewport while still honoring Tufte’s preference for side-by-side evidence. The drawing beside this paragraph is the rendered example.

### HTML Syntax

```html
<label for="fig-plan" class="margin-toggle">House plan &#8853;</label>
<input type="checkbox" id="fig-plan" class="margin-toggle"/>
<span class="marginnote">
  <img src="/static/img/imga.png" alt="Architectural survey drawing of a house plan."/>
</span>
```

The `for` of the label must match the `id` of the checkbox, and that `id` must be unique on the page: two toggles sharing one would both open the first note. The words in the label show only on a narrow screen, where the figure is folded away, and say what the toggle opens; without them the reader meets a lone ⊕.

## Full-Width Code Blocks

Preserve long lines or horizontal alignment.

Use full width when formatting or alignment is part of the meaning, such as columns or long commands.

### HTML Syntax

```html
<pre class="fullwidth"><code># Long code that benefits from extra width
import matplotlib.pyplot as plt
# ... extended code
</code></pre>
```

### Rendered Example

<pre class="fullwidth"><code>import matplotlib.pyplot as plt
import numpy as np
import random
from itertools import combinations

def build_the_image(n_points, n_lines, points_color='#e6aa62', line_color='#5e8b6a', file_name="output.png"):

    coords = np.random.rand(n_points, 2)

    fig, ax = plt.subplots(figsize=(5, 5))

    fig.patch.set_facecolor('none')
    fig.patch.set_alpha(0)
    ax.set_facecolor('none')

    todas_possibilidades = list(combinations(range(n_points), 2))
    n_lines = min(n_lines, len(todas_possibilidades))
    conexoes = random.sample(todas_possibilidades, n_lines)

    for i, j in conexoes:
        p1, p2 = coords[i], coords[j]
        ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color=line_color, linewidth=0.5, alpha=0.6)

    ax.scatter(coords[:, 0], coords[:, 1], color=points_color, s=20, zorder=3)

    ax.set_axis_off()
    plt.subplots_adjust(top=1, bottom=0, right=1, left=0, hspace=0, wspace=0)
    plt.margins(0, 0)

    plt.savefig(file_name, dpi=300, transparent=True, bbox_inches='tight', pad_inches=0)
    plt.close(fig)

build_the_image(n_points=20, n_lines=10, file_name="img-N.png")
</code></pre>

## Full-Width Tables

Accommodate wide datasets or many columns.

Full-width tables should remain light on rules and heavy on useful numbers. A Markdown table goes full width by itself when it needs to (see [Table Width](#table-width)); `class="fullwidth"` sets it by hand on an HTML table. A `<caption>` goes first inside the table and is shown beneath it, and `align="right"` sets a column of numbers flush right, on its header and on each cell.

### HTML Syntax

```html
<table class="fullwidth">
  <caption>What the table shows.</caption>
  <thead><tr><th>Label</th><th align="right">Number</th></tr></thead>
  <tbody><tr><td>…</td><td align="right">…</td></tr></tbody>
</table>
```

### Rendered Example

<table class="fullwidth">
  <caption><strong>Table 1:</strong> <em>Top 10 Most Populous Countries in 2025 (Medium Variant Projections)</em></caption>
  <thead>
    <tr>
      <th align="right">Rank</th>
      <th>Country</th>
      <th align="right">Projected Population (2025)</th>
      <th align="right">World Population %</th>
      <th>Notes</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="right">1</td>
      <td>India</td>
      <td align="right">1.45 billion</td>
      <td align="right">17.5%</td>
      <td>Most populous; surpassed China in 2023</td>
    </tr>
    <tr>
      <td align="right">2</td>
      <td>China</td>
      <td align="right">1.41 billion</td>
      <td align="right">17.1%</td>
      <td>Population peaking and beginning slow decline</td>
    </tr>
    <tr>
      <td align="right">3</td>
      <td>United States</td>
      <td align="right">347 million</td>
      <td align="right">4.2%</td>
      <td>Third place; growth driven by migration</td>
    </tr>
    <tr>
      <td align="right">4</td>
      <td>Indonesia</td>
      <td align="right">286 million</td>
      <td align="right">3.5%</td>
      <td>Largest Muslim-majority country by population</td>
    </tr>
    <tr>
      <td align="right">5</td>
      <td>Pakistan</td>
      <td align="right">251 million</td>
      <td align="right">3.0%</td>
      <td>Rapid growth; high fertility rate</td>
    </tr>
    <tr>
      <td align="right">6</td>
      <td>Nigeria</td>
      <td align="right">232 million</td>
      <td align="right">2.8%</td>
      <td>Fastest-growing in top 10; Africa leader</td>
    </tr>
    <tr>
      <td align="right">7</td>
      <td>Brazil</td>
      <td align="right">211 million</td>
      <td align="right">2.6%</td>
      <td>Largest in South America</td>
    </tr>
    <tr>
      <td align="right">8</td>
      <td>Bangladesh</td>
      <td align="right">176 million</td>
      <td align="right">2.1%</td>
      <td>Highest population density among large countries</td>
    </tr>
    <tr>
      <td align="right">9</td>
      <td>Russia</td>
      <td align="right">146 million</td>
      <td align="right">1.8%</td>
      <td>Largest by land area; declining population</td>
    </tr>
    <tr>
      <td align="right">10</td>
      <td>Mexico</td>
      <td align="right">134 million</td>
      <td align="right">1.6%</td>
      <td>Growth slowing; urbanization high</td>
    </tr>
  </tbody>
</table>

## Full-Width Figures

Allow large visuals to breathe.

Use these sparingly so that wide elements remain a clear signal of importance.

### HTML Syntax

```html
<figure class="fullwidth">
  <img src="/static/img/img-full.png" alt="What the image shows."/>
  <figcaption>Caption explaining the figure.</figcaption>
</figure>
```

### Rendered Example

<figure class="fullwidth">
  <img src="/static/img/img-full.png" alt="Dozens of thin orange curves undulating across the page in overlapping bands."/>
  <figcaption>A full-width figure takes the whole width of the page, with its caption beneath.</figcaption>
</figure>

## Newthought (Small Caps Lead-In)

Subtle typographic emphasis for paragraph openings.

It is a gentle cue that a new idea has begun, without the weight of a new heading.

### HTML Syntax

```html
<span class="newthought">Opening phrase</span> continues the paragraph.
```

### Rendered Example

<span class="newthought">Opening phrase</span> continues the paragraph, and the small capitals mark the turn without breaking the text with a heading.

## Typographic Details

A few classes cover the smaller cases: a subtitle under a title, a sans-serif face for labels, old-style numerals that sit in running text, and a warning colour that keeps its contrast in light and dark mode alike.

### HTML Syntax

```html
<p class="subtitle">A subtitle, set in italics beneath the title</p>

<span class="sans">Sans-serif label</span>, <span class="numeral">1983, 1990, 1997</span> in old-style numerals, and <span class="danger">a warning</span>.
```

### Rendered Example

<p class="subtitle">A subtitle, set in italics beneath the title</p>

<span class="sans">Sans-serif label</span>, <span class="numeral">1983, 1990, 1997</span> in old-style numerals, and <span class="danger">a warning</span>.

Colour alone must not carry the meaning: say in words that something is a warning, as the text above does.

# Horizontal Rules

## Tuftean Rationale: Visual Separation

Horizontal rules act as clear, low-ink boundaries between distinct conceptual sections, signaling a transition without the need for verbose transitional text.

They are most useful between major shifts in topic, not between minor paragraphs.

## Markdown Syntax

Three hyphens on a line of their own, with a blank line above: directly under a line of text, they would turn that line into a heading instead.

```md
A paragraph before the rule.

---

A paragraph after it.
```

## Rendered Example

A paragraph before the rule.

---

A paragraph after it.

# Escaping Characters

## Tuftean Rationale: Technical Integrity

The ability to escape characters ensures that the tool (Markdown) does not interfere with the data (syntax). This prevents ambiguity, ensuring the reader sees exactly what the author intended.

When precision matters, show the literal characters so the reader can reproduce the result without guesswork.

## Markdown Syntax

```md
\*escaped asterisks\* and \`backticks\`
```

## Rendered Example

\*escaped asterisks\* and \`backticks\`

# Inline HTML (Use Judiciously)

## Tuftean Rationale: Extending the Toolkit

Standard Markdown is occasionally insufficient for high-resolution information display. Judicious use of HTML allows the author to introduce sophisticated elements like “details/summary” tags, which provide information “on demand,” maintaining a clean primary interface.

Use HTML only when it improves clarity or structure. If HTML becomes the default, you lose the simplicity that makes Markdown readable. Markdown inside an HTML block is not parsed, so links there are written as `<a href>`.

## Example: Expandable Section

```html
<details>
  <summary>Click to expand</summary>
  <p>Additional content appears here.</p>
</details>
```

## Rendered Example

<details>
  <summary>Click to expand</summary>
  <p>Additional content appears here, opened by a click, a tap, or Enter once the summary has focus.</p>
</details>

The site runs no scripts, and its security policy blocks content from other sites: an embedded video, map or web font will not load, while a linked image will.

# Page Metadata (Frontmatter)

## Tuftean Rationale: Nothing Twice

A page describes itself. Its description comes from its first paragraph of prose, and without a frontmatter title, its title comes from its first `#` heading, so a new file needs nothing else to appear correctly in search results and in link previews.

Add a frontmatter block at the very top of a file to give the page its title, or to override what is derived. The title is the heading at the top of the page and may carry inline Markdown, as this page’s does; the browser tab, search results and link previews take its words alone. The other fields show in the page’s source, not on the page.

## Syntax

```md
---
title: "**The *md2tufte* Possibilities**: a Practical Guide"
description: A practical guide to the md2tufte Markdown syntax.
keywords: [md2tufte, Tufte CSS, Markdown]
image: /static/img/custom-card.png
imageAlt: What the card shows.
date: 2026-01-31
lang: en-US
noindex: false
---
```

`image` and `imageAlt` replace the site’s social card for this page; `noindex: true` keeps the page out of search engines and the sitemap.

## Page Language

A page is in the site’s language, set in `config.ini`, unless its frontmatter names another. Hyphenation, the voice a screen reader speaks with and the words the build adds itself, such as “Sidenote 1”, all follow it, so a page in the wrong language is broken at the wrong syllables and read in the wrong accent. Mark a passage in a third language where it stands.

### Syntax

```md
---
title: Bruno Cruz
lang: pt-BR
---

A tradução de <span lang="de">Gesammelte Aufsätze zur Religionssoziologie</span>.
```

### Rendered Example

Max Weber’s <span lang="de">*Gesammelte Aufsätze zur Religionssoziologie*</span> appeared in three volumes. The title is marked as German, on a page marked as English.

# Reading Modes and Accessibility

## Tuftean Rationale: Respect for the Reader

The same evidence should reach every reader, whatever the screen, the colour scheme, or the way they move through a page. None of what follows needs to be written by hand; it is how every page renders.

- **Light and dark.** The page follows the reader’s system setting. Every colour, including the highlight on a table row under the pointer, is chosen to keep text legible in both, at about the same contrast: dark text on white, and soft light text on a dark grey rather than white on black, which makes thin serif strokes glare.
- **Measure.** A line of text holds about 68 characters, however wide the screen; the space the page does not need for text goes to the margin, to full-width tables and figures, and to the sides.
- **Narrow screens.** Below 760 pixels, and when a reader zooms in far enough to reach that width, sidenotes and margin notes fold behind their number or ⊕, and wide tables and code scroll inside their own box.
- **Sections.** The section being read keeps the full ink, and the others recede to a lighter grey that still reads at 5:1. The hand-over follows the scroll: a section takes over as it fills the top half of the screen, at the same pace everywhere on the page. A jump from the contents glides to its section rather than cutting to it, unless the reader’s system asks for reduced motion. Every section keeps the full ink when the system asks for more contrast, and in a browser without scroll-driven animations.
- **Keyboard.** Tab reaches every link, every note toggle on a narrow screen, and every box that scrolls; a “Skip to content” link comes first. A section holding the focus keeps its full ink.
- **Screen readers.** A note toggle is announced as “Sidenote” with its number, or as “Margin note”, in the language of the page, and a captioned figure by its caption. Math is read from MathML, and contact addresses read as written.
- **Text size.** Type is sized relative to the reader’s browser setting, so a larger default enlarges the whole page.

The author’s part is what no build can supply: alt text that says what an image shows, headings in order, link text that names its destination, the language of a page that is not in the site’s, and a unique `id` on each hand-written toggle.

# Common Document Patterns

## Tuftean Rationale: Structural Appropriateness

Matching the document pattern to the goal ensures that the layout supports the specific cognitive task – whether that is following a linear narrative (Essay) or performing a quick lookup (Reference Guide).

Choose the smallest structure that gets the job done. A good structure reduces searching and makes evidence easy to find.

- **Essay**: Title → Introduction → Sectioned body → Conclusion → References (use margins for citations).
- **Reference Guide**: Title → Contents (drawn from the sections) → Short topical sections → Code/table examples.
- **Tutorial**: Goal → Prerequisites → Numbered steps → Verification → Troubleshooting.

# Writing Guidelines for Clarity

## Tuftean Rationale: Principles of Analytical Design

Clarity is achieved by eliminating the “middleman” of complex prose. Active voice and direct lists reduce the cognitive distance between the reader and the information.

Aim for high data density with low visual noise. Every line should carry meaning, and every element should earn its space.

- Keep paragraphs concise for scannability.
- Favor active voice.
- Use lists and tables for structured data.
- Provide exact code in fenced blocks.
- Support claims with links or sidenotes.
- Ensure every element – text, code, image, or table – serves the reader’s understanding.

# Starter Template

## Tuftean Rationale: Simplification of Workflow

A standardized template ensures that the principles of hierarchy and layering are applied consistently across all documents, allowing the author to focus on the data rather than the formatting.

Consistency is a form of respect for the reader: it creates predictable places for evidence, notes, and examples.

```md
---
title: Document Title
---

Brief introductory paragraph stating purpose.

# First Section

Core explanation with supporting examples.^[A short aside, in the margin.]

## A Closer Look

A detail of the first section.

# Second Section

- Key point one
- Key point two[^source]

[^source]: Source or additional note.
```

This template incorporates a title, sections, lists, and sidenotes while remaining extensible with Tufte-style classes for margins and full-width elements as needed. Saved as `content/<name>.md`, it is published at `/<name>`, and its sections at `/<name>#first-section` and `/<name>#second-section`.

[^1]: Defined anywhere in the file, and still shown in the margin.

    A second paragraph, indented by four spaces, stays in the same note.
