// The few tree operations the rehype plugins share.

export function element(tagName, properties = {}, children = []) {
  return { type: "element", tagName, properties, children };
}

export function hasClass(node, name) {
  const value = node.properties?.className;
  return Array.isArray(value) && value.includes(name);
}

export function addClass(node, name) {
  if (!hasClass(node, name)) {
    node.properties.className = [...(node.properties.className ?? []), name];
  }
}

export function textOf(node) {
  if (node.type === "text") return node.value;
  return (node.children ?? []).map(textOf).join("");
}
