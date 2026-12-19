// Markup with no Markdown of its own, as a node remark-rehype turns into the
// element named.

export function element(type, hName, hProperties, children = []) {
  return { type, data: { hName, hProperties }, children };
}
