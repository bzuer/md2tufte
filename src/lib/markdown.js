// The Markdown pipeline. Each plugin says what it adds in its own header; the
// order here is what makes them compose.

import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import { labelsFor } from "./labels.js";
import { remarkSidenotes } from "./remark-sidenotes.js";
import { remarkSections } from "./remark-sections.js";
import { rehypeContacts } from "./rehype-contacts.js";
import { rehypeTypography } from "./rehype-typography.js";
import { rehypeImages } from "./rehype-images.js";
import { rehypeWidths } from "./rehype-widths.js";
import { rehypeAccessibility } from "./rehype-accessibility.js";

// The id BaseLayout gives <main>, the skip link's target: no section may take it.
const LAYOUT_IDS = ["content"];

// title is the frontmatter's, when it has one (src/lib/remark-sections.js); lang
// is the page's, and picks the words the build writes itself (src/lib/labels.js).
export async function renderMarkdown(markdown, { title, lang }) {
  const labels = labelsFor(lang);

  const html = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkSidenotes)
    .use(remarkSections, { title, contentsLabel: labels.contents, reservedIds: LAYOUT_IDS })
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeKatex)
    // After rehypeRaw, so what the author wrote as raw HTML is real elements by now
    // and is covered like the rest.
    .use(rehypeContacts)
    .use(rehypeTypography)
    .use(rehypeImages)
    .use(rehypeWidths)
    .use(rehypeAccessibility, { labels })
    .use(rehypeStringify)
    .process(markdown);

  return String(html);
}
