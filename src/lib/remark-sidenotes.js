// The author's note syntax, turned into Tufte's margin:
//
//   - Text^[a note] and Text[^id] with [^id]: a note become numbered sidenotes;
//   - *text*{:.marginnote} and [text](url){:.marginnote} become margin notes;
//   - ![Alt](path "Caption") puts its caption in the margin, where a narrow
//     screen can open it. An image alone in its paragraph becomes a <figure>,
//     named by the caption; one inside a sentence stays in the line.
//
// Every note is a label, a checkbox and the note, in that order: the stylesheet
// opens the note beside a checked box, so a narrow screen needs no script.

import { visit, SKIP } from "unist-util-visit";
import { element } from "./mdast.js";

// The type of every node a note adds, so remark-sections.js can leave notes out
// of a heading's anchor and of the contents.
export const MARGIN = "margin";

const OPENER = "^[";
const MARGINNOTE = /^\s*\{:\s*\.marginnote\s*\}/;

const text = (value) => ({ type: "text", value });
const margin = (hName, hProperties, children) => element(MARGIN, hName, hProperties, children);

// A sidenote is numbered by CSS, so its label carries no glyph; a margin note is
// unnumbered and needs a visible ⊕ to open it on a narrow screen.
function sidenote(id, children) {
  return [
    margin("label", { htmlFor: id, className: ["margin-toggle", "sidenote-number"] }),
    margin("input", { type: "checkbox", id, className: ["margin-toggle"] }),
    margin("span", { className: ["sidenote"] }, children),
  ];
}

function marginnote(id, children, noteId) {
  return [
    margin("label", { htmlFor: id, className: ["margin-toggle"] }, [text("⊕")]),
    margin("input", { type: "checkbox", id, className: ["margin-toggle"] }),
    margin("span", { className: ["marginnote"], id: noteId }, children),
  ];
}

// A note sits inside its paragraph, where HTML allows no block: a second <p> or a
// list would close the paragraph and spill into the text. So a footnote's blocks
// are laid end to end, a blank line between them.
function inlineRuns(nodes) {
  return nodes.flatMap((node) => {
    if (node.type === "paragraph") return [node.children];
    if (node.type === "code") return [[{ type: "inlineCode", value: node.value }]];
    return node.children ? inlineRuns(node.children) : [[node]];
  });
}

function inline(nodes) {
  const gap = () => [{ type: "break" }, { type: "break" }];
  return inlineRuns(nodes).flatMap((run, index) => (index ? [...gap(), ...run] : run));
}

// The note runs from "^[" to the "]" that balances it, and remark has already
// split the paragraph at every inline construct in between — a link, emphasis,
// code or an autolinked address each end one text node and start another. So the
// note is collected across siblings rather than inside a single one.
function collectNote(children, start, offset) {
  const content = [];
  let depth = 1;

  for (let index = start; index < children.length; index += 1) {
    const child = children[index];

    if (child.type !== "text") {
      content.push(child);
      continue;
    }

    const value = index === start ? child.value.slice(offset) : child.value;
    for (let at = 0; at < value.length; at += 1) {
      if (value[at] === "[") depth += 1;
      if (value[at] === "]") depth -= 1;
      if (depth === 0) {
        if (at > 0) content.push(text(value.slice(0, at)));
        return { content, end: index, rest: value.slice(at + 1) };
      }
    }
    if (value) content.push(text(value));
  }

  // Unterminated: leave the text exactly as the author wrote it.
  return null;
}

export function remarkSidenotes() {
  const processor = this;

  return (tree) => {
    const footnotes = new Map();
    let sidenotes = 0;
    let marginnotes = 0;

    visit(tree, "footnoteDefinition", (node, index, parent) => {
      footnotes.set(node.identifier, inline(node.children));
      parent.children.splice(index, 1);
      return [SKIP, index];
    });

    visit(tree, (node) => {
      if (!node.children) return;

      for (let index = 0; index < node.children.length; index += 1) {
        const child = node.children[index];
        if (child.type !== "text") continue;

        const open = child.value.indexOf(OPENER);
        if (open === -1) continue;

        const note = collectNote(node.children, index, open + OPENER.length);
        if (!note) continue;

        sidenotes += 1;
        const before = open > 0 ? [text(child.value.slice(0, open))] : [];
        const after = note.rest ? [text(note.rest)] : [];
        const nodes = sidenote(`sn-${sidenotes}`, note.content);
        node.children.splice(index, note.end - index + 1, ...before, ...nodes, ...after);
        // Land on the note's last node, so the text after it is scanned next and a
        // second ^[…] on the same line is not missed.
        index += before.length + nodes.length - 1;
      }
    });

    const caption = ({ title }, noteId) => {
      marginnotes += 1;
      return marginnote(`mn-${marginnotes}`, inline(processor.parse(title).children), noteId);
    };
    const untitled = ({ url, alt }) => ({ type: "image", url, alt });

    visit(tree, "paragraph", (node, index, parent) => {
      const content = node.children.filter((child) => child.type !== "text" || child.value.trim());
      const [image] = content;
      if (content.length !== 1 || image.type !== "image" || !image.title) return;

      const noteId = `caption-${marginnotes + 1}`;
      parent.children[index] = element("figure", "figure", { ariaLabelledBy: [noteId] }, [
        ...caption(image, noteId),
        untitled(image),
      ]);
      return SKIP;
    });

    visit(tree, "image", (node, index, parent) => {
      if (!node.title) return;

      const nodes = [untitled(node), ...caption(node)];
      parent.children.splice(index, 1, ...nodes);
      return index + nodes.length;
    });

    // The trailing {:.marginnote} is a text sibling of the emphasis or link it
    // applies to.
    visit(tree, ["emphasis", "link"], (node, index, parent) => {
      const next = parent.children[index + 1];
      const match = next?.type === "text" && next.value.match(MARGINNOTE);
      if (!match) return;

      marginnotes += 1;
      const rest = next.value.slice(match[0].length);
      const nodes = [...marginnote(`mn-${marginnotes}`, [node]), ...(rest.trim() ? [text(rest)] : [])];
      parent.children.splice(index, 2, ...nodes);
      return index + nodes.length;
    });

    visit(tree, "footnoteReference", (node, index, parent) => {
      const note = footnotes.get(node.identifier);
      if (!note) return;

      sidenotes += 1;
      const nodes = sidenote(`sn-${sidenotes}`, structuredClone(note));
      parent.children.splice(index, 1, ...nodes);
      return index + nodes.length;
    });
  };
}
