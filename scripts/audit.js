// Accessibility and layout audit in a real browser: contrast under the pointer,
// focus rings, reflow and note placement exist only once a page is laid out, so
// neither the build nor scripts/verify.js can see them.
//
//   node scripts/audit.js --tools <dir> [--origin <url>] [--browser <path>] [--shots <dir>]
//
// --tools is any directory outside the project holding the two test packages,
// which are never dependencies of the site:
//
//   npm install --prefix <dir> playwright-core axe-core
//
// The browser is the newest Chromium already in Playwright's cache. Nothing is
// downloaded: that cache is shared, and installing into it evicts the browsers
// other projects use. Every page of content/ is checked, and the 404, in light
// and dark, at 1280px and 390px, at the top and halfway down, since which
// sections are receded depends on the scroll. Exits non-zero on any failure.

import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import path from "node:path";
import { site } from "../src/lib/config.js";
import { listContentPages } from "../src/lib/content.js";

const WIDE = { width: 1280, height: 900 };
const NARROW = { width: 390, height: 844 };
const REFLOW = { width: 320, height: 800 };
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const MIN_CONTRAST = 4.5;
const MEASURE = { min: 45, max: 75 };
const NOT_FOUND = "/audit-404-probe";

function option(name, fallback = null) {
  const index = process.argv.indexOf(`--${name}`);
  return index === -1 ? fallback : process.argv[index + 1];
}

function newestBrowser() {
  const cache = path.join(homedir(), ".cache", "ms-playwright");
  if (!existsSync(cache)) return null;
  const revision = (name) => Number(name.split("-").at(-1));
  const candidates = readdirSync(cache)
    .filter((name) => /^chromium(_headless_shell)?-\d+$/.test(name))
    .sort((a, b) => revision(b) - revision(a))
    .flatMap((name) =>
      readdirSync(path.join(cache, name)).flatMap((folder) =>
        ["headless_shell", "chrome-headless-shell", "chrome"].map((binary) => path.join(cache, name, folder, binary))
      )
    );
  return candidates.find((file) => existsSync(file)) ?? null;
}

const tools = option("tools");
const origin = option("origin", `http://127.0.0.1:${site.server.port}`).replace(/\/$/, "");
const executablePath = option("browser") ?? newestBrowser();
const shots = option("shots");

if (!tools || !existsSync(path.join(tools, "node_modules", "axe-core"))) {
  console.error("--tools needs a directory holding the test packages: npm install --prefix <dir> playwright-core axe-core");
  process.exit(1);
}
if (!executablePath) {
  console.error("No Chromium in ~/.cache/ms-playwright; name one with --browser");
  process.exit(1);
}

const require = createRequire(path.resolve(tools, "package.json"));
const { chromium } = require("playwright-core");
const axeSource = require("axe-core").source;

// ─── In the page ─────────────────────────────────────────────────────────────

// Shared by the checks below, which run inside the page.
function installHelpers() {
  const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  // Painted and read back, so any colour syntax the browser computes is understood.
  const rgb = (color) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    return [...canvas.getImageData(0, 0, 1, 1).data];
  };
  const luminance = ([r, g, b]) =>
    [r, g, b]
      .map((channel) => channel / 255)
      .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
      .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
  const backdrop = (element) => {
    for (let node = element; node; node = node.parentElement) {
      const color = rgb(getComputedStyle(node).backgroundColor);
      if (color[3] === 255) return color;
    }
    return [255, 255, 255, 255];
  };

  window.audit = {
    contrast(element) {
      const [a, b] = [luminance(rgb(getComputedStyle(element).color)), luminance(backdrop(element))];
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    },
    describe(element) {
      const name = element.className && typeof element.className === "string" ? `.${element.className.split(" ")[0]}` : "";
      return `${element.tagName.toLowerCase()}${name} "${(element.textContent ?? "").trim().slice(0, 30)}"`;
    },
    ring(element) {
      const drawn = (node) => node && getComputedStyle(node).outlineStyle !== "none";
      return Boolean(
        drawn(element) ||
          (element.matches(".table-scroll") && drawn(element.querySelector("table"))) ||
          (element.matches("input.margin-toggle") && drawn(element.previousElementSibling))
      );
    },
  };
}

// ─── Checks ──────────────────────────────────────────────────────────────────

async function checkAxe(page) {
  const problems = [];
  for (const position of [0, 0.5]) {
    await page.evaluate((share) => window.scrollTo(0, document.body.scrollHeight * share), position);
    await page.waitForTimeout(100);
    const { violations } = await page.evaluate((tags) => window.axe.run(document, { runOnly: tags }), AXE_TAGS);
    for (const { id, nodes } of violations) {
      problems.push(`axe ${id} ×${nodes.length} at ${position * 100}%: ${nodes[0].html.slice(0, 90)}`);
    }
  }
  return problems;
}

async function checkHover(page) {
  const problems = [];
  for (const row of await page.locator("tbody tr").all()) {
    await row.hover();
    const low = await row.evaluate((element, minimum) => {
      const cells = [...element.children, ...element.closest("table").querySelectorAll("thead th, thead td")];
      return cells.map((cell) => window.audit.contrast(cell)).filter((ratio) => ratio < minimum);
    }, MIN_CONTRAST);
    if (low.length) problems.push(`table row under the pointer at ${Math.min(...low).toFixed(2)}:1`);
  }
  return problems;
}

// Widths hang on section > X in the stylesheet, so text inside a wrapper it does
// not list runs on across the margin.
async function checkColumn(page) {
  return page.evaluate(() => {
    const column = document.querySelector("section > p")?.getBoundingClientRect().right;
    const outside = ".fullwidth, table, figure, .sidenote, .marginnote";
    return [...document.querySelectorAll("article :is(p, li, dd, summary)")]
      .filter((element) => !element.closest(outside) && element.getBoundingClientRect().right > column + 1)
      .map((element) => `text runs past the column: ${window.audit.describe(element)}`);
  });
}

// 45–75 characters a line is the readable range the page width is set for.
async function checkMeasure(page) {
  const average = await page.evaluate(() => {
    const paragraph = [...document.querySelectorAll("section > p")].find(
      (p) => p.textContent.length > 250 && !p.querySelector("span, label, br")
    );
    if (!paragraph) return null;
    const range = document.createRange();
    range.selectNodeContents(paragraph);
    const lines = new Set([...range.getClientRects()].map((box) => Math.round(box.bottom / 10))).size;
    return paragraph.textContent.trim().length / (lines - 0.5);
  });
  const outside = average !== null && (average < MEASURE.min || average > MEASURE.max);
  return outside ? [`${average.toFixed(0)} characters a line, outside ${MEASURE.min}–${MEASURE.max}`] : [];
}

async function checkImages(page) {
  return page.evaluate(() =>
    [...document.images].flatMap((image) => {
      const source = image.getAttribute("src");
      const problems = [];
      if (!image.naturalWidth) problems.push(`image does not load: ${source}`);
      if (source.startsWith("/") && !(image.hasAttribute("width") && image.hasAttribute("height"))) {
        problems.push(`image without width and height: ${source}`);
      }
      return problems;
    })
  );
}

// Enough to tell the languages this site is written in apart; a page in another
// one is not judged.
async function checkLanguage(page) {
  return page.evaluate(() => {
    const text = ` ${document.querySelector("article").textContent.toLowerCase().replace(/[^\p{L}]+/gu, " ")} `;
    const count = (words) => words.reduce((sum, word) => sum + text.split(` ${word} `).length - 1, 0);
    const scores = {
      en: count(["the", "and", "of", "is", "that", "with"]),
      pt: count(["que", "uma", "do", "da", "em", "para"]),
    };
    const declared = document.documentElement.lang.split("-")[0];
    const [written, score] = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
    return score >= 5 && declared in scores && declared !== written
      ? [`<html lang="${document.documentElement.lang}"> on a page written in "${written}"`]
      : [];
  });
}

async function checkKeyboard(page, { toggles }) {
  await page.evaluate(() => window.scrollTo(0, 0));
  const problems = [];
  const limit = await page.evaluate(() => document.querySelectorAll("a, input, summary, [tabindex]").length + 5);

  for (let stop = 0; stop < limit; stop += 1) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const element = document.activeElement;
      if (!element || element === document.body) return null;
      return {
        name: window.audit.describe(element),
        skip: element.matches(".skip-link"),
        ring: window.audit.ring(element),
        toggle: element.matches("input.margin-toggle"),
      };
    });
    if (!focused) break;
    if (stop === 0 && !focused.skip) problems.push(`first Tab stop is ${focused.name}, not the skip link`);
    if (!focused.ring) problems.push(`no focus ring on ${focused.name}`);
    if (toggles && focused.toggle) {
      await page.keyboard.press("Space");
      const open = await page.evaluate(() => document.activeElement.nextElementSibling.getClientRects().length > 0);
      if (!open) problems.push("a margin toggle does not open its note with Space");
    }
  }
  return problems;
}

// Every margin toggle must be announced in words, not as a symbol or a number.
async function checkNames(page) {
  const client = await page.context().newCDPSession(page);
  const { nodes } = await client.send("Accessibility.getFullAXTree");
  await client.detach();
  return nodes
    .filter((node) => !node.ignored && node.role?.value === "checkbox")
    .map((node) => node.name?.value ?? "")
    .filter((name) => !/\p{L}{3}/u.test(name) || name.includes("⊕"))
    .map((name) => `checkbox announced as "${name}"`);
}

async function checkReflow(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const problems = [];
    if (root.scrollWidth > root.clientWidth) {
      problems.push(`page scrolls sideways at 320px: ${root.scrollWidth}px wide`);
    }
    for (const toggle of document.querySelectorAll("input.margin-toggle")) toggle.checked = true;

    const SCROLLERS = ".table-scroll *, pre *, .katex-display *, .visually-hidden, .skip-link, .katex-mathml *";
    for (const element of document.querySelectorAll("article *")) {
      if (element.matches(SCROLLERS)) continue;
      const box = element.getBoundingClientRect();
      if (box.width && box.right > root.clientWidth + 1) {
        problems.push(`passes the edge at 320px: ${window.audit.describe(element)}`);
      }
    }

    const column = document.querySelector("section > p, section > h1")?.getBoundingClientRect().right;
    for (const note of document.querySelectorAll(".sidenote, .marginnote")) {
      const { right } = note.getBoundingClientRect();
      if (right > column + 1) problems.push(`open note ${Math.round(right - column)}px past the column at 320px`);
    }
    return problems;
  });
}

// ─── Run ─────────────────────────────────────────────────────────────────────

const pages = [...(await listContentPages()).map((page) => page.pathname), NOT_FOUND];
const browser = await chromium.launch({ executablePath });
const found = new Map();
let runs = 0;

async function audit(pathname, { scheme, viewport, label }, checks) {
  const context = await browser.newContext({ colorScheme: scheme, viewport, reducedMotion: "reduce", bypassCSP: false });
  const page = await context.newPage();
  const problems = [];

  page.on("console", (message) => {
    const expected = pathname === NOT_FOUND && /404/.test(message.text());
    if (message.type() === "error" && !expected) problems.push(`console: ${message.text().slice(0, 160)}`);
  });

  await page.goto(`${origin}${pathname}`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  if ((await page.content()).includes("/cdn-cgi/")) problems.push("the edge rewrites the page: /cdn-cgi/ in the HTML");
  await page.evaluate(`(${installHelpers})()`);
  // Through the debugger, not a <script>: the site's own policy blocks scripts.
  await page.evaluate(axeSource);

  if (shots && label) {
    mkdirSync(shots, { recursive: true });
    const name = pathname === "/" ? "index" : pathname.slice(1);
    await page.screenshot({ path: path.join(shots, `${name}.${label}.png`), fullPage: true });
  }
  for (const check of checks) problems.push(...(await check(page)));
  runs += 1;

  for (const problem of problems) {
    const key = `${pathname}  ${problem}`;
    found.set(key, [...(found.get(key) ?? []), label]);
  }
  await context.close();
}

console.log(`Auditing ${pages.length} pages at ${origin}\n`);

for (const pathname of pages) {
  for (const scheme of ["light", "dark"]) {
    await audit(pathname, { scheme, viewport: WIDE, label: `${scheme}-1280` }, [
      checkAxe,
      checkHover,
      checkColumn,
      checkMeasure,
      checkImages,
      checkLanguage,
      (page) => checkKeyboard(page, { toggles: false }),
    ]);
    await audit(pathname, { scheme, viewport: NARROW, label: `${scheme}-390` }, [
      checkNames,
      checkAxe,
      (page) => checkKeyboard(page, { toggles: true }),
    ]);
  }
  await audit(pathname, { scheme: "light", viewport: REFLOW, label: "light-320" }, [checkReflow]);
}

await browser.close();

for (const [problem, labels] of found) {
  console.log(`  FAIL  ${problem}  [${[...new Set(labels)].join(", ")}]`);
}
console.log(`\n${found.size === 0 ? `All checks passed in ${runs} runs.` : `${found.size} problem(s) in ${runs} runs.`}`);
process.exit(found.size === 0 ? 0 : 1);
