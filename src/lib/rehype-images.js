// What an image needs beyond its path, read off the files in content/img/ so the
// author never writes it:
//
//   - width and height, from the file's header, so the browser reserves the
//     image's space and the text does not jump while it loads;
//   - its dark-mode version. plan-dark.png beside plan.png is shown in its place
//     when the reader's system is dark, through a <picture>. Artwork in dark ink
//     on transparency fades on the dark page without one.
//
// An image that is not there is reported by the build, and stops a deploy
// (scripts/verify.js) instead of being published broken.

import { readFile } from "node:fs/promises";
import { imageMetadata } from "astro/assets/utils";
import { visit } from "unist-util-visit";
import { element } from "./hast.js";
import { IMAGE_PREFIX, publicPath } from "./paths.js";

// Null when there is no such file.
async function sizeOf(src) {
  let bytes;
  try {
    bytes = await readFile(publicPath(decodeURI(src)));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  const { width, height } = await imageMetadata(bytes, src);
  return { width, height };
}

async function describe(node, parent) {
  const { properties } = node;
  const size = await sizeOf(properties.src);
  if (!size) {
    console.warn(`[images] ${properties.src} is not in content/img/`);
    return;
  }
  if (properties.width === undefined && properties.height === undefined) {
    Object.assign(properties, size);
  }

  // The author's own <picture> already says which file goes where.
  if (parent.tagName === "picture") return;

  const dark = properties.src.replace(/(\.\w+)$/, "-dark$1");
  const darkSize = await sizeOf(dark);
  if (!darkSize) return;

  const source = element("source", { srcSet: dark, media: "(prefers-color-scheme: dark)", ...darkSize });
  parent.children[parent.children.indexOf(node)] = element("picture", {}, [source, node]);
}

export function rehypeImages() {
  return async (tree) => {
    const images = [];
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName === "img" && node.properties.src?.startsWith(IMAGE_PREFIX)) {
        images.push([node, parent]);
      }
    });
    for (const [node, parent] of images) await describe(node, parent);
  };
}
