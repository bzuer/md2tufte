// Every path in the project resolves from the working directory: Astro and the
// scripts all run from the project root, and this module is bundled into
// dist/.prerender/chunks/ at build time, where a module-relative path would
// point outside the project.

import path from "node:path";

export const rootDir = process.cwd();
export const configFile = path.join(rootDir, "config.ini");
export const contentDir = path.join(rootDir, "content");
export const imageDir = path.join(contentDir, "img");
export const publicDir = path.join(rootDir, "public");
export const distDir = path.join(rootDir, "dist");

// Where content/img/ is published (src/lib/content-images.js).
export const IMAGE_PREFIX = "/static/img/";

// The file behind a site-root URL path. public/ mirrors the site root, and the
// author's images are the one part of the site kept elsewhere.
export function publicPath(urlPath) {
  return urlPath.startsWith(IMAGE_PREFIX)
    ? path.join(imageDir, urlPath.slice(IMAGE_PREFIX.length))
    : path.join(publicDir, urlPath.replace(/^\//, ""));
}
