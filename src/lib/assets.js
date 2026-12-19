// Facts read off the files in public/static/ instead of being written down a
// second time: image dimensions, the icon set, and the hash in an asset's URL.

import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { publicPath } from "./paths.js";

const ICONS = "/static/icons/";
const STYLESHEET = "/static/css/styles.min.css";

// PNG dimensions live in the IHDR chunk, at a fixed offset in the header. A file
// that is missing or is not a PNG has none.
export function imageSize(urlPath) {
  try {
    const bytes = readFileSync(publicPath(urlPath));
    if (bytes.toString("latin1", 12, 16) !== "IHDR") throw new Error("not a PNG");
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  } catch {
    return { width: null, height: null };
  }
}

// An .ico holds several images; each directory entry starts with its own
// dimensions, where a stored 0 means 256.
function icoSizes(urlPath) {
  const bytes = readFileSync(publicPath(urlPath));
  const count = bytes.readUInt16LE(4);
  return Array.from({ length: count }, (entry, index) => {
    const offset = 6 + index * 16;
    return `${bytes[offset] || 256}x${bytes[offset + 1] || 256}`;
  }).join(" ");
}

function pngIcon(name) {
  const iconPath = `${ICONS}${name}`;
  const { width, height } = imageSize(iconPath);
  return { path: iconPath, sizes: `${width}x${height}`, width };
}

// The set is whatever public/static/icons/ holds, classified by filename:
// favicon.ico and favicon-*.png for the browser, apple-touch-icon.png for iOS,
// android-chrome-*.png for the install manifest.
export function icons() {
  let files = [];
  try {
    files = readdirSync(publicPath(ICONS));
  } catch {
    files = [];
  }

  const png = files.filter((name) => name.endsWith(".png")).map(pngIcon);
  const bySize = (a, b) => a.width - b.width;
  const named = (prefix) => png.filter((icon) => icon.path.startsWith(`${ICONS}${prefix}`));

  return {
    ico: files.includes("favicon.ico")
      ? { path: `${ICONS}favicon.ico`, sizes: icoSizes(`${ICONS}favicon.ico`) }
      : null,
    png: named("favicon-").sort(bySize),
    appleTouch: named("apple-touch-icon")[0] ?? null,
    app: named("android-chrome-").sort(bySize),
  };
}

// Assets are cached for a month, by the reader's browser and by Cloudflare. A hash
// of the bytes in the URL makes a changed file a new address, so the page never
// shows an old copy and nothing has to be purged.
export function versioned(urlPath, bytes) {
  return `${urlPath}?v=${createHash("sha256").update(bytes).digest("hex").slice(0, 8)}`;
}

// The same for a file named in a setting, which may be elsewhere or not there.
export function versionedFile(urlPath) {
  try {
    return versioned(urlPath, readFileSync(publicPath(urlPath)));
  } catch {
    return urlPath;
  }
}

// The unminified source, uncached, in dev.
export function stylesheetHref({ dev = false } = {}) {
  return dev
    ? `/static/css/styles.dev.css?v=${Date.now()}`
    : versioned(STYLESHEET, readFileSync(publicPath(STYLESHEET)));
}
