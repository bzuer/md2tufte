// What an image needs beyond its path, read off the files in content/img/ so the
// author never writes it:
//
//   - width and height, from the file's header, so the browser reserves the
//     image's space and the text does not jump while it loads;
//   - a hash of the file in its URL, so a replaced image is never shown from a cache;
//   - its dark-mode version. plan-dark.png beside plan.png is shown in its place
//     when the reader's system is dark, through a <picture>. Artwork in dark ink
//     on transparency fades on the dark page without one.
//
// An image that is not there is reported by the build, and stops a deploy
// (scripts/verify.js) instead of being published broken.

import { readFile } from "node:fs/promises";
import { imageMetadata } from "astro/assets/utils";
import { visit } from "unist-util-visit";
import { versioned } from "./assets.js";
import { element } from "./hast.js";
import { IMAGE_PREFIX, publicPath } from "./paths.js";

// Null when there is no such file.
async function inspect(src) {
  let bytes;
  try {
    bytes = await readFile(publicPath(decodeURI(src)));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  const { width, height } = await imageMetadata(bytes, src);
  return { url: versioned(src, bytes), size: { width, height } };
}

async function describe(node, parent) {
  const { properties } = node;
  const { src } = properties;
  const image = await inspect(src);
  if (!image) {
    console.warn(`[images] ${src} is not in content/img/`);
    return;
  }
  properties.src = image.url;
  if (properties.width === undefined && properties.height === undefined) {
    Object.assign(properties, image.size);
  }

  // The author's own <picture> already says which file goes where.
  if (parent.tagName === "picture") return;

  const dark = await inspect(src.replace(/(\.\w+)$/, "-dark$1"));
  if (!dark) return;

  const source = element("source", { srcSet: dark.url, media: "(prefers-color-scheme: dark)", ...dark.size });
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
