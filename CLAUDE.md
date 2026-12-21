# CLAUDE.md

Guidance for Claude Code (and other agents) working in this repository.

## What This Is

`md2tufte` is a static site built with **Astro** and **Tufte CSS**. The author writes
Markdown in `content/` and the site renders it — preserving a custom sidenote /
margin-note syntax — with no extra authoring steps. The published example lives at
`cruz.rio.br/md2tufte`.

The core goal is **technological invisibility**: the author edits `content/index.md`
(and other `content/*.md` files) and the system renders it. A file is a page, and
each `#` heading in it is an **anchor section** of that page — a page within the
page, at `/{page}#{anchor}` — so one Markdown file can hold what would otherwise be
several pages. Preserve that workflow.
One command runs a hot-reloading dev server; publishing is a build + sync step, not a
manual multi-step deploy.

**Two files are the whole configuration surface: `content/` and `config.ini`.** A
change that forces the author to edit anything in `src/`, `scripts/` or
`astro.config.mjs` to publish is a regression. Every other value is derived — from
`config.ini`, from the Markdown itself, or from files already on disk.

> Heads-up on the port and the tunnel: the Cloudflared tunnel does not dial
> `[server] port`. Since 2026-10-15 the routes of both public hostnames —
> `cruz.rio.br` and `www.cruz.rio.br`, whose requests Nginx redirects to the apex —
> dial a gateway, `http://127.0.0.1:1200`: Nginx server blocks installed by
> `~/bot-help`, which log and classify every request (observe mode: none is refused
> yet) and forward it by `Host` to `127.0.0.1:<port>`. All traffic is policed at
> 1200 and served from the port, so the port is written in one place outside this
> checkout, `~/bot-help/config.ini` (`[ports] cruz`). Change the two together, then
> run `python3 -m bothelp render` and `scripts/manage.sh nginx` in `~/bot-help` on
> every connector host, or the gateway answers 502. The tunnel's routes stay on
> 1200. They live in the Cloudflare Zero Trust dashboard, because the tunnel runs
> from a token (`/etc/cloudflared/token`) and nothing on a host sets them;
> `journalctl -u cloudflared` (`originService=`) is the only local view.
> Removing a hostname from the tunnel also deletes its DNS record. On 2026-09-27
> the port moved from 1213 to 12121 while the tunnel still dialled 1213, and the
> public site answered 502. On 2026-10-20 it moved to 1209, this time together with
> the gateway's upstream.
>
> The tunnel can have a connector on two hosts, `server` (192.168.18.175, production,
> `/home/server/md2tufte`) and `ubuntu` (192.168.18.80, development,
> `/home/ubuntu/md2tufte`), and each runs the gateway. Cloudflare hands each request to
> one of them, so a reader gets whichever host's `dist/` answers. Since 2026-11-11 only
> `server` has one: the `cloudflared` unit is gone from `ubuntu`, so a build here
> reaches no reader and publishing means deploying on `server`. After any change to
> this chain, run `./scripts/manage.sh status`. It checks the gateway's hop to this
> origin, then asks the public site eight times and compares each `Last-Modified` with
> the origin's. A route that dials the wrong port, or a public site answered by another
> host's build, therefore fails a check instead of passing unnoticed. Two hosts' builds
> never share a `Last-Modified`, so the check fails on `ubuntu` while `server` answers,
> and on both while both run a connector. On 2026-11-03 `server`'s deploy failed on an
> answer from `ubuntu`'s older build; from `ubuntu`, 31 of 32 public requests got
> `ubuntu`'s own build. The gateway and the tunnel dial `127.0.0.1`, not `localhost`,
> because the site listens on IPv4 loopback only (see “Conventions shared with `~/app`
> and `~/api`”). `manage.sh` never deletes a config it did not name.

## Project Structure

- `config.ini` — every site-wide setting (see “Configuration”). Git-ignored and not
  tracked, so each checkout has its own and a change to a setting is made on each.
- `config.example.ini` — the tracked template a new checkout copies to `config.ini`.
  Without `config.ini` the build stops with that instruction.
- `content/` — Markdown source (the author's writing; keep edits confined here unless
  changing the pipeline or layout). **Git-ignored, and never committed, pushed or
  pulled**: each checkout has its own, like `config.ini`. Never `git add -f` anything
  in it. A page or image another checkout needs is copied there by hand. Without
  `content/index.md` the build stops and says so.
  - `content/index.md` — home page, read directly by `src/pages/index.astro`.
  - `content/md2tufte.md` — the syntax guide, **and the site's functional test
    page**: every feature the pipeline and stylesheet support appears there as
    what it is, the syntax that produces it, and the rendered result. Any change to
    `src/lib/` or the stylesheet updates it at the same time, and it is the page
    to audit afterwards (see “Testing”). No commit carries that update, so a report of
    the change says the guide was edited and has to be copied to `server`.
  - Any other `content/*.md` maps to `/{filename}` via `src/pages/[slug].astro`
    (e.g. `content/md2tufte.md` → `/md2tufte`).
  - `content/img/` — image assets, referenced in Markdown as `/static/img/...` (see
    “Images”).
  - `index.md`, `md2tufte.md` and `img/` were tracked until 2026-12-19 (`6ddf4ad`).
    A checkout or branch from before that commit still tracks them, and a pull, merge
    or rebase across it **deletes them from the disk**: copy `content/` elsewhere
    first and put it back afterwards.
- `documentation/` — the design system manual, in Portuguese, never built: the
  principles, tokens, markup contract, components, a dated audit and the verification
  procedure. It is normative for anything visual (see “Design System”).
- `docs/` — reference material, never built or published: `tufte.css` (the upstream
  Tufte CSS this site's stylesheet descends from) and `image-maker.py` (the script the
  author generated the artwork with).
- `src/pages/` — Astro routes. Besides the pages themselves, `404.astro`,
  `robots.txt.js`, `sitemap.xml.js`, `site.webmanifest.js`, `favicon.ico.js` and
  `[indexNowKey].txt.js` are **generated endpoints**, so nothing they emit can drift
  from `config.ini`.
- `src/layouts/BaseLayout.astro` — shared HTML shell (KaTeX CSS, skip link, landmark
  structure); delegates the whole `<head>` to `SiteHead`. Its `<article>` takes the
  sections the pipeline emits; a page written in Astro (`404.astro`) wraps its own
  content in a `<section>`.
- `src/components/SiteHead.astro` — every `<head>` tag: title, description, keywords,
  canonical, icons, Open Graph, Twitter and the JSON-LD block.
- `src/lib/` — configuration, rendering pipeline and metadata:
  - `paths.js` — the project's directories, all resolved from the working directory.
  - `config.js` — parses `config.ini` and exports `site`, `absoluteUrl()`,
    `documentTitle()`. The single source of site-wide metadata.
  - `assets.js` — facts read off files instead of configured: the card's dimensions,
    the icon set, the content-hashed stylesheet URL.
  - `labels.js` — the words the build itself writes into a page, by language.
  - `markdown.js` — `renderMarkdown()`, the unified processor entry point.
  - `hast.js`, `mdast.js` — the node helpers the plugins share.
  - `remark-sidenotes.js` — custom remark plugin implementing the sidenote/margin-note
    transforms.
  - `remark-sections.js` — the page's structure from its headings: the title, the
    anchor sections, the contents (see “Markdown Pipeline”).
  - `rehype-contacts.js` — obfuscates email addresses and telephone links against
    harvesting.
  - `rehype-typography.js` — binds a number to its unit with a no-break space.
  - `rehype-images.js` — writes each image's dimensions and pairs it with its dark
    version (see “Images”).
  - `rehype-widths.js` — sets each table and code block to the text column or full
    width by its content, and keeps short table columns unbroken (see “Typography
    and Layout”).
  - `rehype-accessibility.js` — the keyboard and screen-reader affordances the
    author never writes (see “Accessibility”).
  - `content-images.js` — Vite plugin serving/copying `content/img/` as `/static/img/`.
  - `content.js` — the only place mapping `content/*.md` to routes.
  - `frontmatter.js` — optional YAML-subset frontmatter parser (no dependencies).
  - `metadata.js` — frontmatter overrides layered over values derived from the Markdown.
  - `structured-data.js` — the schema.org graph.
- `public/static/` — the stylesheet and the four TG Pagella faces it uses (WOFF2),
  served as `/static/`, plus the authored `icons/` set and the generated `og/` card.
  Everything in `public/` is published, so nothing else is kept there.
- `astro.config.mjs` — Astro options only; everything variable comes from `config.js`.
- `scripts/` — build, Nginx, publish, verify and audit helpers (see below).
- `dist/` — generated build output. Git-ignored; **do not edit by hand or commit.**

## Configuration (`config.ini`)

One INI file, five sections, no comments to maintain:

- `[site]` — `url`, `name`, `short_name`, `language`, `description`, `keywords`,
  `theme_light`, `theme_dark`, `card_source`, `card_alt`.
- `[author]` — `name`, `role`, `affiliation`, `links` (comma-separated, becomes
  schema.org `sameAs`).
- `[server]` — `port`, and `nginx_conf` when the generated config should not go to
  `/etc/nginx/conf.d/<project directory>.conf`.
- `[search]` — `indexnow_key`; empty stops publishing the key file and skips submission.
- `[verification]` — one key per webmaster console, named exactly as the `<meta name>`
  it requires. An empty value emits no tag.

Anything that can be derived is **not** in the file, and must not be added to it:

- `server_name` and the `www` redirect, the preview's `allowedHosts`, IndexNow's
  `host` and `keyLocation`, and every absolute URL come from `[site] url`.
- `language` is the default for pages whose frontmatter has no `lang` (see “Page
  Language”).
- The icon set is whatever `public/static/icons/` holds, classified by filename —
  `favicon.ico`, `favicon-*.png`, `apple-touch-icon.png`, `android-chrome-*.png` — with
  the sizes read out of the PNG and ICO headers. Adding a file is the whole change.
- The social card's dimensions are read from the PNG; only its alt text and the source
  artwork are configured.
- Nginx's `root` and the sitemap path come from `paths.js`.
- The gateway's address (`127.0.0.1:1200`) is read off the installed Nginx configs
  by `manage.sh status`.

Cloudflare credentials stay out of `config.ini` because they are secret:
`CLOUDFLARE_ZONE_ID` and `CLOUDFLARE_API_TOKEN`, in the environment or in a
git-ignored `.env.deploy`.

## Markdown Pipeline (`src/lib/`)

`renderMarkdown(markdown, { title, lang })` runs a `unified` chain: `remark-parse` →
`remark-gfm` → `remark-math` → `remarkSidenotes` → `remarkSections` →
`remark-rehype` (`allowDangerousHtml`) → `rehype-raw` → `rehype-katex` →
`rehypeContacts` → `rehypeTypography` → `rehypeImages` → `rehypeWidths` →
`rehypeAccessibility` → `rehype-stringify`. The routes pass the frontmatter `title`
and the page's `lang`.

`remarkSections` turns the headings into the page's structure:

- **Title.** The h1 is the frontmatter `title`, parsed as inline Markdown (so
  `"**The *md2tufte* Possibilities**"` keeps its emphasis); without one, the file's
  first `#` heading is the title and leaves the flow. Either way a page needs no
  frontmatter. The meta tags take the title's words alone (`metadata.js`).
- **Sections.** Every other `#` opens a `<section id>` that runs to the next `#`,
  and every heading moves one rank down: `#` → h2, `##` → h3, `###` → h4 (h6 at
  most). The id is a trailing `{#name}` when the author gives one, else the
  heading's words — lower case, accents dropped (NFKD), runs of anything else made
  one hyphen. Ids are unique on the page: author-chosen ones are claimed first, then
  each derived one steps past every id already present — raw HTML's, the
  sidenotes', and `content`, `<main>`'s, passed in from `markdown.js` — with `-2`,
  `-3`. `{#name}` on a `##` or deeper stays on that heading as its own anchor.
- **Lead.** The title and whatever comes before the first `#` share the first,
  untitled `<section>` — the geometry the page had when the layout held one section.
- **Contents.** With two sections or more, a `<nav class="contents"
  aria-label="Contents">` lists them, in plain text, between the lead and the first
  section. Its presence is also what switches on the receding (see “Typography and
  Layout”), through `nav.contents ~ section`, so a page of one section never fades.

`remarkSidenotes` adds its labels, checkboxes and notes as tree nodes, never as HTML
strings, so a note's contents pass through the rest of the pipeline like any text.
(They were once rendered apart and parsed again as HTML, and a footnote of two
paragraphs spilled its second one into the body.) It handles:

- **Inline sidenotes**: `Main text^[This becomes a sidenote]` → numbered `.sidenote`.
  The note is collected across sibling nodes, not inside one, because remark has
  already split the paragraph at every link, emphasis, code span or autolinked
  address in it — so `^[a note with *emphasis*]` is a note, not literal text. It ends
  at the `]` that balances its opening, so `[sic]` inside a note is text.
- **Footnotes as sidenotes**: `Main text[^id]` + `[^id]: note text` → the definition is
  captured, removed from the flow, and rendered in the margin at the reference site.
  A note sits inside a `<p>`, where HTML allows no block, so a footnote's paragraphs
  and list items are laid end to end with a blank line between them.
- **Captioned images**: `![Alt](path "Caption")` → the title becomes a toggleable
  `.marginnote` (⊕ label + checkbox), so the caption survives on a narrow screen. An
  image alone in its paragraph replaces the paragraph with
  `<figure aria-labelledby>{note}<img></figure>` — a `<figure>` inside a `<p>` would
  split it, and a `<figcaption>` cannot hold the caption, since the note must follow
  its checkbox directly; an image inside a sentence stays inline, followed by its note.
- **Inline `{:.marginnote}`**: an emphasis (`*text*{:.marginnote}`) or link
  (`[text](url){:.marginnote}`) immediately followed by `{:.marginnote}` becomes a
  toggleable `.marginnote`.

Math is KaTeX: inline `$E = mc^2$`, block `$$ ... $$`. Raw HTML in Markdown is allowed
(`rehype-raw`), which is what enables the Tufte layout classes (`.fullwidth`,
`.image-quilt`, `.newthought`, `<label class="margin-toggle">…`, etc.) documented in
`README.md` / `content/md2tufte.md`. Note that Markdown inside a block-level HTML
element is *not* parsed — write links there as `<a href>`, not `[text](url)`.

`rehypeContacts`, like every plugin after `rehype-raw`, sees what the author wrote as
raw HTML as real elements. **Contact details are written plainly in Markdown and published
obfuscated** — the author never encodes an address by hand:

- a `mailto:` or `tel:` href is percent-encoded (`mailto:%63%75%6e…`), so the
  address is not a literal string in the markup a harvester greps. Only the address
  is encoded; a `?subject=` query keeps its separators, or it would fold into the
  mailbox name. An href that already carries `%XX` escapes is left alone.
- an address written into the visible text is split around a `<span hidden>` decoy,
  so a scraper reading the DOM text harvests a mailbox that cannot receive mail —
  the decoy leaves a dot against the `@`. A reader sees, copies and hears the real
  one: `display:none` content is in neither the selection nor the accessibility
  tree. `remark-gfm` autolinks a bare address first, so both halves apply to it.

This defeats harvesters that read HTML, which is what crawls a site this size. It
does not defeat one driving a real browser engine, and without JavaScript nothing
can. `scripts/verify.js` asserts over HTTP that no clear-text address survives to a
published page, which is what keeps the property from quietly regressing.

The site ships no client-side JavaScript: the margin-note toggles are CSS checkboxes.
Do not reintroduce a script tag without a reason a reader would feel.

### Images

`rehypeImages` reads every `/static/img/` image off `content/img/`:

- `width` and `height` come from the file's header, so the text does not jump while
  images load. The stylesheet's `height: auto` is what lets the width still shrink.
- the URL carries a hash of the file (`plan.png?v=2b55d38e`), as the stylesheet's and
  the social card's do. Images are cached for a month, at the edge too, and a replaced
  file would otherwise be shown in its old form until someone purged it.
- `plan-dark.png` beside `plan.png` is its dark-mode version, published through a
  `<picture>`. The author adds the file and changes nothing in the Markdown; a
  `<picture>` written by hand is left as it is.
- a file that is not there is reported by the build, and fails `scripts/verify.js`
  before a deploy publishes anything.

Export at no more than twice the widest an image is shown: about 1320px for the
column, 660px for the margin, 2160px for full width. `content/img/` once published
8.5 MB, most of it one 7691px drawing shown at 616px. The author embeds their own
metadata in these files; carry it over when re-exporting
(`exiftool -TagsFromFile old.png -all:all new.png`).

### Page Language

A page's language is its frontmatter `lang`, or `[site] language`. `metadata.js` puts
it in `<html lang>`, `og:locale` (`en-US` → `en_US`; a tag without a region emits
none) and the page's `inLanguage`, and hyphenation follows `<html lang>`. The words
the build writes itself — the skip link, the label of the contents, “Sidenote N”,
“Margin note” — are in `labels.js`, in English and Portuguese, because a screen
reader speaks them with the page's voice. A page in another language gets the English
ones until it has an entry there. A passage in a third language is the author's to
mark: `<span lang="de">`. The 404 declares English, the language it is written in.

## Accessibility

Every page must work in light and dark mode, reflow at 320px wide (a 1280px screen
at 400% zoom) with no sideways page scroll, and be usable by keyboard and screen
reader — all without JavaScript. Most of that is the build's job, not the author's.

`rehypeAccessibility` runs after `rehype-raw`, so it covers hand-written HTML and
pipeline output alike:

- each `<table>` is wrapped in `<div class="table-scroll" tabindex="0">`; on narrow
  screens the stylesheet makes that box scroll, so a wide table scrolls inside it
  instead of widening the page. `pre > code` and `.katex-display` get
  `tabindex="0"` for the same reason. Every such box is a tab stop, which is the
  cost of keeping it scrollable where the browser does not focus scrollers itself
  (Safari).
- GFM requires a header row, so a headerless table arrives with an empty one: a
  `<thead>` with nothing in it is removed, and an empty `<th>` among others (a
  corner cell) becomes `<td>`, which the stylesheet styles like `thead th`.
- a task-list checkbox and its inline text are wrapped in a `<label>`.
- each `label.margin-toggle` gains a visually hidden name, in the page's language:
  “Sidenote N”, or “Margin note” with the ⊕ marked `aria-hidden`. N is counted in
  document order, the order the CSS counter numbers the notes in, and the drawn number
  is emitted as `content: counter(...) / ""` so it is not announced twice. A label that
  already contains words keeps them as its name, with only its ⊕ hidden: “Portrait ⊕”
  says what it opens on a narrow screen, where a figure's toggle alone is a lone ⊕.

The anchor sections (`remark-sections.js`) carry no accessible name, on purpose: a
named `<section>` is a region landmark, and a guide of twenty would bury the
landmark list. The contents `<nav>` is the one landmark they add.

In the stylesheet (`public/static/css/styles.dev.css`):

- **Colours are tokens on `:root`**, redefined once under
  `prefers-color-scheme: dark`. Never write a colour literal in a rule; add or reuse
  a token and give it a dark value that keeps text at 4.5:1 or better. The hover
  tints are why: they were once light-mode literals, and in dark mode a hovered row
  turned near-white under light text (1.21:1). `--background` must match
  `theme_light` / `theme_dark` in `config.ini`.
- Dark mode is `#d4d4d4` on `#1c1c1c` (11.5:1), about the contrast of light mode
  (12.6:1). Near-white on near-black (`#ddd` on `#151515`, 13.3:1) made the thin
  serif strokes glare; keep dark text contrast in the 10–12:1 band, not higher.
- Images are shown as they are in dark mode. A light backdrop behind them was
  tried and rejected: it boxed every image in a grey panel that broke the page.
  Artwork in dark ink on transparency needs its own dark version (see “Images”).
- On narrow screens `input.margin-toggle` is out of sight but still in the tab
  order (`display: none` shut keyboard users out of every note); its focus ring is
  drawn on the label through `label:has(+ input:focus-visible)`.
- The sidenote counter is reset on `html`, not `body`: KaTeX's stylesheet sets
  `counter-reset` on `body` and, loading later, replaces ours, which numbered every
  note 1.
- `a:link { color: inherit }` outranks any single-class colour rule on a link; the
  skip link needs `.skip-link:link` to keep its reversed colours.
- The root size is a percentage, not px, so the reader's own font setting scales
  the page; `overflow-wrap: break-word` on `body` lets URLs break instead of
  widening it.
- A receded section's text is `--text-recede` (#6b6b6b / #8f8f8f): about 5.3:1 on
  the page and 4.8:1 on a table's panel, in either mode. The receding is off under
  `prefers-contrast: more`, and a section holding the keyboard focus is never
  receded. `scroll-behavior: smooth` applies only under
  `prefers-reduced-motion: no-preference`.

The author's part is what no build can supply: alt text that describes the image,
headings in order — and a label that looks like a heading written as one, not as a bold
paragraph — link text that names its destination, the `lang` of a page that is not in
the site's language, and a unique `id` on each hand-written toggle.
`content/md2tufte.md` demonstrates each.

## Design System

`documentation/` holds the manual the stylesheet implements. Its README states the
rules, `contract.md` the markup, `tokens.json` the values, `components/` each element.
A visual change starts there, and the two must agree. In `styles.dev.css`:

- **Every colour, gap, width and stroke is a token on `:root`**, with the manual's
  name and value, and no rule repeats a literal a token names. The tokens no rule can
  use — illustration inks, type shorthands, `breakpoint`, `radius-none` — stay in the
  manual.
- **Vertical space is a multiple of 0.7rem** (`--space-1` … `--space-6`). The five
  optical adjustments (`--pad-*`, `--gap-item`, `--nudge-note`) are the only
  exceptions; do not add others.
- **Small text is one style**, 1.1rem / 1.4: notes, captions, attributions.
- **Two weights**, 400 and 700: TG Pagella has no 600.
- **Widths hang on `section > X`.** Text in a wrapper the column rule does not list
  (`details`, a list in a `blockquote`) runs across the margin; a new wrapper is added
  to that rule, in both the wide and the narrow block. `scripts/audit.js` checks it.

The audit in the manual (`audit.md`, 2026-12-19) is a dated record. Everything in it
was applied that day, except:

- **A2, by other means** — Cloudflare's rewriting of the pages is refused by a header
  (see “The generated Nginx config”) instead of switched off in its dashboard.
- **B11** — the icon, the artwork and the page share no palette: the author's call.
- **B14, in part** — no WebP copies. At display size the artwork weighs 34 to 254 KB as
  palette PNG, and a second format would be a second file to keep in step.
- **C7** — notes end at 88% of the section, full width at 90%. Aligning them changes
  the composition of every page, so it waits for the author's eye.

Where the site departs from the manual, it is on purpose: the names the build gives to
controls follow the page's language, where the manual has them in English; and a
label that becomes a heading takes the next rank below what holds it (`##` under a
`#`), where the audit asked for `###` throughout, which would skip a level.

## Typography and Layout

The page follows Tufte CSS's grid — a text column of 55% of the section, a margin
for notes, and a full width of 90% — with the values below chosen by measurement,
not by eye. Re-measure (characters per line, gaps, raggedness) after changing any
of them.

- **Measure.** `body` is capped at `80rem`, which puts about 68 characters of body
  type on a line (45–75 is the readable range). The cap was `1400px`, which let a
  wide screen run lines to 87 characters. Being in rem, it grows with the type.
- **Size.** The root is `93.75%` (15px, Tufte's own) on wide screens and `87.5%`
  (14px) below 760px, where the column is narrow. Body text is `1.4rem` on a
  `2rem` line.
- **Headings.** The title (h1) is `3.2rem`; a section's `#` (h2) is italic
  `2.2rem`; a `##` (h3) is bold text type — `1.4rem` on the `2rem` line, the look
  of a `**bold**` run-in the guide uses for its labels, set apart by the space
  above it; `###` and below (h4–h6) are italic text type. The old h3 (italic
  `1.7rem`) has no Markdown level any more: bold is the step below italic
  display type, and the one weight TG Pagella has besides regular.
- **Rhythm.** Paragraphs, lists and every other block are `1.4rem` apart (0.7 of a
  line). Space above
  a heading grows with its rank — `h2` 4.2rem, `h3` 2.8rem, `h4` 2.1rem — and the
  space below it is the paragraph gap, so a heading binds to its text. There is no
  `p + h2` style override; an earlier one cut the space above sections to less
  than the heading's own margin. An anchor section (`article > section[id]`) has no
  padding, so its h2's margin collapses through it and sections stand exactly as
  far apart as that margin; the default `section` padding (1.4rem top and bottom)
  stays on the lead. `scroll-margin-top: 2rem`
  leaves room above a heading jumped to.
- **Contents.** `nav.contents` lists the sections in the text column, body type,
  no bullets and no underline until hover or focus: a column of nineteen
  underlined lines weighed more than the lead above it.
- **Sections recede.** The section being read is in `--text`; the others fade to
  `--text-recede`, driven by a scroll timeline, so there is no script and the fade
  follows the scroll exactly. A section is “read” while it covers the top half of
  the viewport — `view(block 0% 50%)`, keyframes on `entry` and `exit` — so a
  hand-over between neighbours runs over the same half screen of scrolling wherever
  it happens, and a jump that lands a heading at the top lands a lit section. The
  details are all forced by something:
  - colour, not opacity: opacity also fades images, and any dim that stays visible
    drops `.danger` below 4.5:1 (0.7 left it at 4.06);
  - the last section uses `view()` with `animation-range: entry`: a short one can
    never reach the top half, and must still be lit at the end of the page;
  - `:target` and `:focus-within` light a section wherever it is — a short section
    jumped to sits mostly above the band. They set a second registered number,
    `--lit`, eased by a `transition`, and the colour is a `color-mix()` of both:
    switching the animation off instead made the colour jump, because a transition
    never starts from an animated value;
  - everything hangs on `nav.contents ~ section`, a sibling combinator: no `:has`
    (see the hover rule below), and no fading on a page without contents;
  - the block sits inside `@supports (animation-timeline: view())`, so a browser
    without scroll-driven animations (Firefox, at the time of writing) shows every
    section in full ink.
- **Two widths.** `rehype-widths.js` sets a table or code block full width when it
  will not fit the column: a table whose unwrapped row (with three characters of
  padding a column) exceeds 72 characters of table type by more than a fifth, a
  code block with a line over 76 characters.
  Those limits are counted against the CSS values above and move with them. In a
  table, columns of at most 20 characters get `.nowrap` when together they leave
  room, so numbers and labels stay whole and the prose column wraps; below 760px
  a prose cell beside them keeps `min-width: 16em` and the table scrolls. Headers
  align with their column (left unless the Markdown says `:-:` or `--:`).
  `table.fullwidth` needs the `section > .table-scroll > table.fullwidth` selector,
  or the text-column rule for wrapped tables outranks it.
- **Tables are a panel.** `table` takes `--table-background`, one equal step of
  lightness off the page in each mode (#f5f5f5 / #242424, about 3.5–4 L*; the old
  #fafafa, 1.7 L*, was too faint to see). Rows are divided by hairlines of
  `--background`. Cells are padded `0.4rem 0.9rem`: columns stand 1.8rem apart,
  about five word spaces of table type — at 0.6rem a row of short cells read as
  one phrase — and the same padding keeps text off the panel's edges. Under the
  pointer (inside `@media (hover: hover)`, so a tap leaves nothing lit), the row
  it is on and the header row return to `--background`: the eye follows the row
  across and reads each value against its heading. Columns are not lit — the
  author's choice, after both were tried: the column's header beside the row,
  and a full cross of row and column, which lit up to 77% of a table with a wide
  prose column and hid the row. Two tones only: a third, for the cell under the
  pointer, made tables harder to read.
- **The hover hangs on plain `:hover`.** The row is `tbody tr:hover > *`; the
  header is `table:hover thead` cells, so it lights wherever the pointer is on the
  table, caption included. `table:has(tr:hover)` would limit it to the rows, but
  Safari left `:has(:hover)` stale — cells stayed lit after the pointer moved on —
  so no hover rule may depend on `:has`. A header row with nothing in it is
  dropped by `rehype-accessibility.js`, or it would show as a bare stripe on the
  panel.
- **Line breaking.** Text is ragged right, never justified (uneven word spacing
  reads worse than an uneven edge). `body` hyphenates (`hyphens: auto`, words of
  6+ letters, 3 on each side, at most 2 hyphenated lines in a row — with the
  `-webkit-` forms Safari reads) and wraps with `text-wrap: pretty`; headings,
  links, code and table headers do not hyphenate, and headings wrap balanced.
  Hyphenation follows `<html lang>`. `rehype-typography.js` binds a number to a
  following unit (`48 GB`, `17.5 %`, `250 ms`) from a fixed list, skipping code
  and math.

## Metadata and SEO

Content files need **no** frontmatter: `src/lib/metadata.js` derives the title from the
first `#` heading outside a code fence — the heading `remark-sections.js` makes the
title when the frontmatter names none — and the description from the first prose
paragraph (skipping HTML blocks, headings, code and the sidenote syntax), truncated to
160 characters on a word boundary. Optional frontmatter overrides any of it — `title`,
`description`, `keywords`, `image`, `imageAlt`, `date`, `lang`, `noindex` — parsed by
`src/lib/frontmatter.js`, a small YAML subset (scalars, quoted scalars, booleans,
inline and block lists). A file without a frontmatter block, or with an unterminated
one, is treated as pure Markdown. A frontmatter `title` may carry inline Markdown for
the h1; `<title>`, Open Graph, Twitter and JSON-LD take its words through the same
`stripInline()` a derived title goes through, which also drops a `{#anchor}`.

An email address is stripped from a *derived* title or description along with the
other syntax that must not leak into a meta tag. A meta tag cannot be obfuscated —
every reader of one decodes it — so the address is dropped rather than published
there in clear text. The JSON-LD graph carries no `email` or `telephone` node for
the same reason.

**Canonical URL form is without a trailing slash** (`/md2tufte`). This is enforced in
three places that must stay consistent: `trailingSlash: "never"` and
`build.format: "file"` in `astro.config.mjs` (Astro emits `md2tufte.html`), the
`<link rel="canonical">` built from `[site] url`, and the Nginx redirects.
`/md2tufte/`, `/md2tufte.html` and `/index.html` all 301 to the canonical form, and
`www` folds onto the apex host.

`robots.txt` and `sitemap.xml` are **generated routes**, not files in `public/`, so the
sitemap URL and the `<loc>` origin cannot drift. The sitemap reads the same
`listContentPages()` the `[slug]` route uses, so a new Markdown file becomes a route
and a sitemap entry in one build; `<lastmod>` comes from file mtime, and a page with
`noindex: true` is excluded.

Unknown URLs must return a real **404** (`src/pages/404.astro`), never the home page —
see the Nginx notes below.

Icons in `public/static/icons/` are **authored artwork**, not generated. They are not
listed anywhere: `src/lib/assets.js` reads the directory and the image headers, and the
`<head>` links, `/site.webmanifest`, `/favicon.ico` and `scripts/verify.js` all consume
that one derived set. `/favicon.ico` is served from the same file rather than a second
copy at the site root (crawlers, feed readers and chat unfurlers probe that path
whatever `<head>` declares). `scripts/build-og.js` must never write into this directory.

The social card is the one generated asset, rebuilt on demand:

```bash
npm run assets     # node scripts/build-og.js
```

It rebuilds `public/static/og/og-default.png` (1200×630) from `[site] card_source`.
Artwork drawn in a card's proportions fills it; any other is trimmed to its ink and
centred on white. Run it after changing `card_source`, and change `card_alt` with it:
the card was once replaced by hand while both still described the previous image. It is
deliberately **not** part of `npm run build`: that keeps `sharp` a devDependency and
out of the render path.

**Search engines are notified by the deploy, not by hand.** `scripts/publish.js` submits
the sitemap's URLs to IndexNow, which fans out to Bing, Yandex, Seznam and Naver; the
key it proves ownership with is `[search] indexnow_key`, published at `/<key>.txt` and
public by design. Google takes no part in IndexNow and needs no ping — the endpoint it
once offered was retired in 2023, so it discovers changes from the `Sitemap:` line in
`robots.txt` and each `<lastmod>` in the sitemap. Submitting the sitemap once in Google
Search Console is the only step that stays manual; `[verification]` holds the console
ownership tokens for the case where verifying by DNS TXT record is not an option.

## Build, Dev, and Deploy

```bash
npm install        # install dependencies
npm run dev        # Astro dev server with hot reload
npm run build      # build-css.js (min CSS) + astro build → dist/
npm run preview    # serve the built site on Astro's default port
npm run assets     # regenerate the social card
```

- **CSS**: `scripts/build-css.js` minifies `public/static/css/styles.dev.css` →
  `styles.min.css` (preserving `/*! ... */` license comments). Edit the `.dev.css`
  source, never the `.min.css` output, which is git-ignored. In dev, `BaseLayout`
  links `styles.dev.css`; in prod it links `styles.min.css?v=<8-char content hash>`
  for cache busting.
- **Content images**: `src/lib/content-images.js` serves `/static/img/*` from
  `content/img/` during dev and copies it into `dist/static/img/` at build. Only image
  files are served/copied, so anything else left beside the artwork stays unpublished.
- **Astro assets**: emitted to `dist/static/_astro`. `assetsInlineLimit: 0` keeps
  KaTeX's small fonts as files: inlined as `data:` URIs, the CSP blocks them.
- **Preview** runs on Astro's default port, not `[server] port`: Nginx already holds
  that one. It accepts the configured host so the built site can also be previewed
  through the tunnel.

Deploy is local only: Nginx serves `dist/` directly, and the Cloudflared tunnel
reaches it through the gateway on 1200 (see the heads-up at the top).
`scripts/manage.sh` is the single entry point, and takes no settings of its own — it
reads `config.ini` through `node scripts/config.js`:

```bash
./scripts/manage.sh dev
./scripts/manage.sh build
./scripts/manage.sh deploy           # the full pipeline, below
./scripts/manage.sh status           # build, Nginx, port, origin, gateway, public site; writes nothing
./scripts/manage.sh verify           # check the public origin over HTTP
./scripts/manage.sh verify --origin http://127.0.0.1:<port>
./scripts/manage.sh publish          # purge the edge, notify IndexNow
./scripts/manage.sh nginx            # install the generated config and reload
./scripts/manage.sh nginx --print    # render it to stdout, change nothing
./scripts/manage.sh uninstall        # remove the Nginx config, dist/, .astro/, node_modules/
```

`deploy` runs, in order: dependencies (only when needed) → `npm run build` → Nginx →
**verify the origin** at `127.0.0.1:<port>` → **publish** → **status** → **verify the
public site**. The origin is checked before anything is published on purpose: purging
the edge and inviting a crawl are worth nothing if the server behind them is answering
wrongly. `--no-publish` skips the publish stage; `--no-verify` skips the HTTP checks
and the status report.

The installed Nginx config is **compared with the rendered one on every deploy** and
reinstalled whenever they differ, so the server can never keep serving a stale copy —
an earlier version of this project broke exactly that way, answering 500 from a path
that no longer existed after the repo was renamed (a renamed checkout changes `root`,
so the comparison catches it).

- `scripts/nginx.js` renders the config from `config.ini` and prints it; it needs no
  root, so the output can be read before it is installed.
- `scripts/publish.js` purges the whole Cloudflare zone and then submits to IndexNow.
  Nothing a page shows depends on the purge, since the stylesheet, the images and the
  card carry a hash in their URL; it clears replaced icons, which do not, and files no
  longer published, which the edge keeps answering for up to a month. Absent credentials **skip**
  the purge with an explanation instead of failing the deploy; credentials that are
  present and then error do fail it. They are never printed, and `.env.deploy` is
  narrowed to mode 600 whenever it is found wider.
- `scripts/verify.js` asserts over HTTP what a build can only imply. On **every page**:
  the language, canonical tag, description, page type and JSON-LD; every image it asks
  for; **no clear-text contact address** — an unencoded `mailto:`/`tel:` href, or an
  address written out in the markup; and `no-transform` in `Cache-Control`, with no
  `/cdn-cgi/`, the mark of an edge that rewrote the page anyway. Once for the site: the link-preview tags; the 301 forms; a real
  404 on an unknown URL; `robots.txt`, `sitemap.xml`, the manifest, every icon, the
  social card and the IndexNow key file; the security and cache headers, CSP included.
  It reads the pages the author happens to have written — never a hardcoded slug — and
  `--origin <url>` points it at any origin, which is how `deploy` checks the local
  server and the public site with the same code.
- `manage.sh status` checks what `verify.js` cannot see from outside: the build
  exists, Nginx is active, the installed config equals the rendered one, the
  directory it logs into exists, the port is bound to exactly the configured
  loopback address and answered by Nginx, the origin answers 200, the gateway
  forwards the site's host to this origin (its `Last-Modified` equals the origin's),
  the public site answers 200 **and serves this build** to each of eight requests,
  and `.env.deploy` is readable by its owner only. `status` finds the gateway rather
  than reading it from the configuration. It is a server block in another config
  that names the site's host on a loopback port of its own: anything in `conf.d/`
  and `sites-enabled/`, and every file those include. If there is none, the
  gateway check is skipped and the tunnel is expected to dial the port itself.
  The public site is asked eight times because a tunnel with connectors on several
  hosts hands each request to one of them. A split is reported as the number of
  answers that carried this build, beside the other host's `Last-Modified`. Each
  failure names the command that fixes it, or where the fault lies.

### Conventions shared with `~/app` and `~/api`

`manage.sh` follows the operating rules of the other services on this server
(`~/app/scripts/manage.sh`, `~/api/scripts/manage.sh`), so the three behave alike:

- **Nginx is the only listener, on loopback.** Nothing else of the site's is
  reachable; `status` fails if the port is bound outside loopback, to other
  addresses than the config asks for, or answered by anything but Nginx.
- **The installed config is held to the rendered one.** `status` reports drift,
  `deploy` repairs it, `nginx --print` shows it without root. A config `nginx -t`
  rejects is rolled back, and a port another config listens on is refused.
- **A failure is laid at the right door.** `nginx -t` tests every site at once, so
  when it fails the test is repeated with this site's previous config back in
  place: if it still fails, the fault is not this site's config, and the message
  says so (naming the file, for a listen on an address the host no longer has)
  instead of blaming the generated config.
- **A reload cannot move a listener**: Nginx binds the new address while the old
  socket is still open, the bind fails, and the reload still returns 0. After every
  reload the sockets are compared with the config, and Nginx is restarted when they
  differ.
- **Root only when needed**, through one `as_root` helper: as root it runs directly,
  otherwise through `sudo`, which may prompt in a terminal and must already be
  granted when unattended — failing that, the step stops and names the command.
  The Nginx step asks once, up front, so sudo's own messages (a mistyped password)
  never land in captured or discarded output; reading the configs needs no root. A
  deploy that changes nothing outside the checkout asks for no password. Run as root,
  the build steps drop to the checkout's owner, so `dist/` and `node_modules/` never
  become root's.
- **`status` never writes**, and `deploy` ends with it.
- **The Node version is checked.** The minimum is Astro's `engines` field, read from
  `package-lock.json` rather than restated; when the Node on `PATH` is missing or
  older (sudo and cron drop the nvm `PATH`), the owner's nvm versions are searched,
  newest first.
- **Dependencies install themselves**: `npm ci` from the lockfile whenever
  `node_modules` is missing or older than `package-lock.json`.
- **`uninstall`** removes what the project installed — its Nginx config (only if that
  file serves this checkout's `dist/`), `dist/`, `.astro/`, `node_modules/` — and keeps
  the source, `content/` and `config.ini`.
- **Per-site logs**: `/var/log/nginx/<config name>.access.log` and `.error.log`,
  rotated by the system's `/var/log/nginx/*.log` rule. Nginx creates a log file but
  never its directory: on 2026-09-28 `/var/log/nginx` was deleted, and `nginx -t`
  and every reload failed while the running Nginx served on. The Nginx step stops
  before touching anything when the directory is missing, and `status` fails, both
  naming `sudo install -d -m 0755 -o root -g adm /var/log/nginx`.

What the other two have and this site deliberately does not:

- **No systemd unit**, and so no stray-unit or rogue-process cleanup and no
  start/stop/restart/maintenance commands. Their units keep a Node process alive;
  nothing of this site runs between deploys, since Nginx serves `dist/` itself.
- **No IndexNow timer.** The app submits hourly because its pages change with its
  database; these change only on deploy, which submits them.
- **No `[::1]` listener.** The app adds one for a connector that resolves
  `localhost` to it, but a listen on an address the host does not have fails
  `nginx -t` — and any restart — for *every* site. On `ubuntu` NordVPN turns
  IPv6 off on all interfaces while it is connected (its Linux client has no setting
  to keep it). On 2026-09-28 that left `ethnos-app.conf`'s `listen [::1]:1212`
  failing, and with it every deploy here, until the VPN was disconnected; the
  sockets Nginx bound before kept serving, so nothing looked wrong until a test. The
  site listens on `127.0.0.1` alone, and the gateway dials that.
- **No env file in `/etc`.** Settings stay in `config.ini`, in the checkout.

Nginx reads `dist/` as its own user (the `user` in `/etc/nginx/nginx.conf`), through a
home directory closed to it. `manage.sh` gives that user traverse (`x`) on each parent
that lacks it — root only for a parent the owner does not own — read on `dist/`, and a
default ACL on `dist/`, so whatever a later `npm run build` writes is readable without
another grant (Astro empties `dist/` but keeps the directory). ACLs only: a
`chmod o+rx` fallback would open the home directory to every account.

For Cloudflared, the tunnel's routes point at the gateway, `http://127.0.0.1:1200`,
never at `<port>` itself. The gateway forwards to `127.0.0.1:<port>`.

### Several sites from this template on one server

One machine can serve any number of these sites — `md2tufte`, `md2lfdd`, … — each
its own checkout on its own port. Nothing may be shared but Nginx itself:

- `[server] port` is what separates them. `default_server` is scoped to an
  `address:port` pair, so one per port is correct; two on the *same* port stop Nginx
  from loading at all and take down every site on the box. `manage.sh nginx` therefore
  scans `conf.d/`, `sites-enabled/` and every file they include, and refuses to
  install onto a port another config already listens on. The include walk matters
  because the gateway's server blocks are in `/etc/nginx/bot-help/`, pulled in by
  one `include`: a scan of `conf.d/` alone would not see 1200.
- Each site also needs an upstream and a server block in the gateway: `[ports]` in
  `~/bot-help/config.ini`, plus a block in its `nginx/sites/gateway.conf`. Deploy
  them on every connector host before the site's tunnel route moves to 1200. The
  gateway answers 421 to a host it has no block for.
- `nginx_conf` defaults to the project's directory name, so a second checkout never
  overwrites the first one's config, and the cache `map` variable is named after that
  file, so two configs never declare the same variable.
- A generated config that fails `nginx -t` is rolled back to the previous version (or
  removed, if there was none). Leaving a rejected config in `conf.d/` would break the
  next reload of every *other* site, not just this one.
- Nothing else touches shared state: no pm2 process, no shared cache directory, no
  fixed asset path outside the project. Keep it that way — a step that writes anywhere
  global belongs in `config.ini` as a per-site value, or nowhere.
- The dev server is the one shared default: Astro starts at port 4321 and steps to the
  next free one, so a second `npm run dev` does not fail, it just moves.
- Dependencies are per checkout. `manage.sh` installs them from the lockfile when
  they are missing or stale, so a new checkout builds with no `npm install` first.

The generated Nginx config is part of the site's correctness, not just its plumbing:

- `try_files $uri $uri.html =404` — an unknown URL must **not** fall back to
  `/index.html`. That fallback answers 200 with the home page for every address, which
  search engines read as an infinite set of real pages.
- 301s fold `/page/`, `/page.html`, `/index.html` and the `www` host onto the canonical
  form. `absolute_redirect off` keeps `Location` path-relative so redirects survive TLS
  terminating upstream at Cloudflare.
- A redirect must never be able to leave the site. `//host/page.html` is folded to
  `/host/page.html` by `merge_slashes`, but a **backslash** is not: browsers follow
  the WHATWG URL rules, where `\` counts as `/`, so a `Location` of `/\host/page`
  resolves to `https://host/page`. Both redirect patterns therefore exclude `\x5c`
  (written as a code point so it survives Nginx's own unescaping), and such a
  request falls through to the 404. Probe it before changing either pattern:
  `curl -sI --path-as-is "$ORIGIN/%5cevil.example/x.html"` must not answer 301.
- **Pages are sent with `no-transform`.** Without it Cloudflare rewrites the HTML on
  its way out: Email Address Obfuscation points `mailto:` links at `/cdn-cgi/`, and
  Bot Fight Mode and Web Analytics insert scripts. The CSP blocks every script they
  need, so contact links died and the console filled with errors. Cloudflare documents
  that it leaves a `no-transform` page alone, so no dashboard setting is involved, and
  `verify` fails if the header goes missing or a page comes back rewritten. The edge
  no longer compresses these pages either, so Nginx does (`gzip_proxied any`).
- Cache lifetimes come from a `map` keyed on `$uri`, so the server block carries a
  single `add_header` — an `add_header` inside a `location` would silently drop the
  inherited security headers. The map variable is named after the config file to avoid
  colliding with another site on the same server.
- HSTS belongs to Cloudflare, which is what terminates TLS. Everything else is the
  origin's, because the origin is what knows the pages: `X-Content-Type-Options`,
  `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and a
  **Content-Security-Policy** of `default-src 'none'` with `script-src 'none'` — the
  no-JavaScript rule above, made enforceable by the browser. A JSON-LD block is a
  data block, not a script, and is not covered by it. `style-src` must keep
  `'unsafe-inline'`: KaTeX sizes every glyph with a `style` attribute, and the
  author writes them in Markdown. `img-src` allows `https:` so a linked
  illustration still loads; an embed from another origin (an iframe, a web font,
  a script) is blocked and needs the policy widened first.
- `server_tokens off` keeps the version out of the `Server` header, and a dotfile at
  any depth — a `.DS_Store` copied out of `public/` — answers 404 rather than being
  served. `/.well-known/` stays reachable.
- This Nginx build ships no `.webmanifest` entry in `mime.types`, so
  `location = /site.webmanifest` sets `default_type`. That block declares no
  `add_header` for the reason above.

Run `npm run build` before publishing to validate the static output.

## Coding Style & Conventions

- ESM modules (`"type": "module"`); use `import`/`export`.
- Two-space indentation, double quotes, semicolons — match existing `src/` files.
- `camelCase` for variables/functions; `PascalCase` for Astro components
  (e.g. `BaseLayout.astro`).
- Keep content edits inside `content/` unless you are deliberately changing the
  rendering pipeline or layout.
- Do not add external runtime dependencies beyond `package.json` (no Python or
  system-level runtime scripts in the render path).
- Keep all project documentation and code in technical English; only `content/`
  Markdown may be non-English.

## Quality, Hygiene, and Security

- Before adding a setting anywhere, check whether it is already implied by something
  else. A value written twice is a value that will disagree with itself.
- Keep code clean, readable, and minimal; remove obsolete or redundant content.
- Do not commit generated artifacts (`dist/`), backups, logs, or temp files.
- Avoid `TODO`/`FIXME`/`HACK` markers and commented-out code; keep only essential
  comments — those that explain *why*, not *what*.
- Log output should be concise and must not expose sensitive information.
- `scripts/config.js` is `eval`'d by `manage.sh`, so it emits **shell**-quoted values.
  JSON quoting is not shell quoting: a `$`, a backtick or a backslash in `config.ini`
  survives it and runs as code. Anything else that crosses into the shell owes the
  same care.
- Preserve accessible HTML: keep the landmark structure and the skip link in
  `BaseLayout.astro`, and keep meaningful `alt` text on images.
- `README.md` documents the project for a reader; `content/md2tufte.md` is the syntax
  guide and the published example. Neither should copy the other.
- Keep `CLAUDE.md`, `README.md` and `content/md2tufte.md` current when behavior
  changes. `AGENTS.md` is a symlink to this file, so updating `CLAUDE.md` updates
  both.

## Testing

- There is **no** unit-test suite.
- `scripts/verify.js` is the standing check: it asserts the routing and metadata
  contract over HTTP against a running origin, and `./scripts/manage.sh deploy` runs it
  on both the origin and the public site. Run it alone with `./scripts/manage.sh verify`
  or `./scripts/manage.sh verify --origin http://127.0.0.1:<port>`.
- To exercise the generated Nginx config without touching the installed one, render it
  with `./scripts/manage.sh nginx --print`, change the port, point the two log paths
  from `/var/log/nginx/` into the prefix (an unprivileged instance cannot open them),
  and run a throwaway `nginx -p <prefix> -c <conf>` instance to verify against. This is
  the only way to test the redirect and header rules, and the right place to re-probe
  the open-redirect vectors after touching either `location ~` pattern. Reload retires
  the old workers asynchronously — stop and start the instance, or a probe may still be
  answered by the config you just replaced. `manage.sh`'s own install path (backup,
  rollback, rebind) can be exercised against the same instance by sourcing its
  functions with `PORT` and `NGINX_CONF` pointed there and a stand-in `sudo` on `PATH`
  that maps `nginx`/`systemctl` onto `-p <prefix>`.
- `./scripts/manage.sh status` is the read-only check of the running topology; run
  it after any change to Nginx, the port, the gateway or the tunnel.
- **Accessibility and layout are audited in a real browser** by `scripts/audit.js`,
  since contrast under hover, focus rings and reflow exist only once the page is laid
  out. Run it after touching the stylesheet, the pipeline or the guide:

  ```bash
  npm install --prefix <scratch dir> playwright-core axe-core
  node scripts/audit.js --tools <scratch dir> --origin http://127.0.0.1:<port>
  ```

  The two packages stay outside the project, and the browser is the newest Chromium
  already in `~/.cache/ms-playwright/`; never run `playwright install`, which evicts
  other projects' browsers from that shared cache. It covers every page and the 404,
  light and dark, at 1280px and 390px, at the top and halfway down (which sections are
  receded depends on the scroll): axe with the WCAG 2.2 AA and best-practice tags; the
  contrast of every table row under the pointer (axe does not hover); a Tab walk where
  each stop shows a ring and each toggle opens its note with Space; the toggles' names;
  reflow and open notes at 320px; text kept to its column, at 45–75 characters a line;
  images that load and declare their size; `<html lang>` against the words on the page;
  and the console, which is where a CSP violation shows. Serve `dist/` through the
  throwaway Nginx above, or the CSP is not exercised. `--shots <dir>` saves full-page
  screenshots to compare with the previous build's. WebKit cannot run on this machine,
  so the receding — scroll-driven animations, registered custom properties — is checked
  in Safari by hand after a change to it.
- Otherwise validate with `npm run dev` (local review) and `npm run build`
  (production-like check). If you add unit tests later, document the command here and
  keep test files near their modules.

## Commits & Pull Requests

- Keep commits concise and descriptive (git history uses short, single-line messages).
- `ubuntu` and `server` both commit to `main`, so run `git fetch` before committing.
  When a push is rejected because both have new commits, `git pull --rebase` puts the
  local ones on top; the history has no merge commits. Never force-push.
- PRs should summarize the change, mention affected paths (e.g. `src/lib/markdown.js`),
  and link related issues.
- Include screenshots for layout or CSS changes, especially when touching
  `public/static/` or `src/layouts/`.
