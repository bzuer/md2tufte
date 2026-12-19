// Regenerates the social card from the artwork named by card_source in
// config.ini. Run on demand, not as part of `npm run build`: the output only
// changes when the source artwork does, and keeping sharp out of the render path
// leaves the build free of image dependencies.
//
// The icon set in public/static/icons/ is authored artwork, not generated — this
// script must never write to it.
//
//   npm run assets

import path from "node:path";
import sharp from "sharp";
import { site } from "../src/lib/config.js";
import { publicPath, rootDir } from "../src/lib/paths.js";

const target = publicPath(site.image.path);
const CARD = { width: 1200, height: 630 };
const INK = { width: 1080, height: 510 };
const BACKGROUND = "#ffffff";

const source = sharp(site.image.source);
const { width, height } = await source.metadata();

// Artwork drawn as a card, its proportions within 1% of one, fills it edge to
// edge. Anything else is a drawing with margins of its own: it is trimmed to its
// ink and centred, since cropping it to fill would cut it in half.
const drawnAsCard = Math.abs((width / height) * (CARD.height / CARD.width) - 1) < 0.01;
const artwork = drawnAsCard
  ? source.resize(CARD.width, CARD.height, { fit: "cover" })
  : source.trim().resize(INK.width, INK.height, { fit: "inside" });

const card = await sharp({ create: { ...CARD, channels: 3, background: BACKGROUND } })
  .composite([{ input: await artwork.toBuffer(), gravity: "centre" }])
  .png({ compressionLevel: 9, palette: true })
  .toFile(target);

console.log(`${path.relative(rootDir, target)} (${card.width}x${card.height})`);
