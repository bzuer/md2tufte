// Post-deploy check against a running origin: every routing and metadata rule the
// site depends on, asserted over HTTP rather than assumed from the build output.
// Run from the project root, or through scripts/manage.sh, which cds there.
//
//   node scripts/verify.js                                    # the public origin
//   node scripts/verify.js --origin http://127.0.0.1:<port>   # behind the edge
//
// Exits non-zero on the first failing expectation, so `manage.sh deploy` stops
// with a reason instead of reporting success it has not confirmed.

import { site } from "../src/lib/config.js";
import { listContentPages } from "../src/lib/content.js";
import { buildPageMetadata } from "../src/lib/metadata.js";
import { IMAGE_PREFIX } from "../src/lib/paths.js";

const USER_AGENT = "md2tufte-verify";
const SECURITY_HEADERS = [
  "x-content-type-options",
  "referrer-policy",
  "x-frame-options",
  "permissions-policy",
  "content-security-policy",
];

// What a harvester greps for. The build percent-encodes every mailto:/tel: address
// and breaks a written-out one with a hidden decoy, so neither form may survive to
// the published page — this is the assertion that keeps that true.
const CLEAR_TEXT_CONTACT = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+|href="(mailto|tel):[^"%]/;

// Cloudflare can rewrite a page on its way out: Email Address Obfuscation points
// contact links at /cdn-cgi/, and Web Analytics and Bot Fight Mode insert scripts.
// The Content-Security-Policy blocks every script they need, so the links die. It
// leaves alone a page whose Cache-Control says no-transform (scripts/nginx.js).
const EDGE_REWRITE = /\/cdn-cgi\/[\w/-]+/;

// site.url goes into patterns as a literal: unescaped, its dots match anything.
function quote(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const args = process.argv.slice(2);
const originIndex = args.indexOf("--origin");
if (originIndex !== -1 && !args[originIndex + 1]) {
  console.error(`--origin needs a URL, e.g. --origin http://127.0.0.1:${site.server.port}`);
  process.exit(1);
}
const origin = (originIndex === -1 ? site.url : args[originIndex + 1]).replace(/\/$/, "");
const url = quote(site.url);

// Whichever pages the author happens to have written: the checks below are about
// the contract they share, not about one file. The redirects are Nginx's, the same
// for every page, so one page stands for all of them.
const pages = await listContentPages();
const article = pages.find((page) => page.slug !== null)?.pathname ?? null;

const pageChecks = pages.map((page) => {
  const { lang, noindex, type } = buildPageMetadata(page);
  return {
    label: page.pathname,
    path: page.pathname,
    status: 200,
    headers: { "content-type": /^text\/html/, "cache-control": /no-transform/ },
    body: [
      new RegExp(`<html lang="${quote(lang)}">`),
      /<meta name="description" content=".+"/,
      new RegExp(`<meta property="og:type" content="${type}">`),
      ...(noindex
        ? []
        : [new RegExp(`<link rel="canonical" href="${url}${quote(page.pathname)}">`), /<script type="application\/ld\+json">/]),
    ],
    absent: { "exposes a contact address": CLEAR_TEXT_CONTACT, "was rewritten by Cloudflare": EDGE_REWRITE },
    images: true,
  };
});

const checks = [
  ...pageChecks,
  {
    label: "link preview",
    path: "/",
    status: 200,
    body: [
      /<meta property="og:image" content="https?:.+"/,
      /<meta name="twitter:card" content="summary_large_image">/,
    ],
  },
  ...(article
    ? [
        { label: "trailing slash", path: `${article}/`, status: 301, location: article },
        { label: ".html suffix", path: `${article}.html`, status: 301, location: article },
      ]
    : []),
  { label: "index.html", path: "/index.html", status: 301, location: "/" },
  { label: "unknown URL", path: "/verify-404-probe", status: 404 },
  {
    label: "robots.txt",
    path: "/robots.txt",
    status: 200,
    headers: { "content-type": /^text\/plain/ },
    body: [new RegExp(`^Sitemap: ${url}/sitemap\\.xml$`, "m")],
  },
  {
    label: "sitemap.xml",
    path: "/sitemap.xml",
    status: 200,
    headers: { "content-type": /xml/ },
    body: [/<urlset /, new RegExp(`<loc>${url}/</loc>`), /<lastmod>/],
  },
  {
    label: "manifest",
    path: "/site.webmanifest",
    status: 200,
    body: [/"icons"/, new RegExp(`"theme_color": "${quote(site.themeColor.light)}"`)],
  },
  {
    label: "social card",
    path: site.image.path,
    status: 200,
    headers: { "content-type": /^image\/png/ },
  },
  ...(site.icons.ico
    ? [{ label: "favicon.ico", path: "/favicon.ico", status: 200, headers: { "content-type": /^image\// } }]
    : []),
  ...[...site.icons.png, ...site.icons.app, site.icons.appleTouch].filter(Boolean).map((icon) => ({
    label: `icon ${icon.sizes}`,
    path: icon.path,
    status: 200,
    headers: { "content-type": /^image\/png/ },
  })),
];

if (site.search.indexNowKey) {
  checks.push({
    label: "indexnow key",
    path: `/${site.search.indexNowKey}.txt`,
    status: 200,
    body: [new RegExp(`^${quote(site.search.indexNowKey)}$`, "m")],
  });
}

// The www host is folded onto the apex by Nginx, but only the public origin can
// exercise it: a local probe never carries that Host header.
if (new URL(origin).host === site.host && article) {
  checks.push({
    label: "www redirect",
    url: `https://www.${site.host}${article}`,
    status: 301,
    location: article,
  });
}

// Every image of the author's a page asks for, its dark version included.
async function missingImages(html) {
  const tags = html.match(/<(?:img|source)\b[^>]*>/g) ?? [];
  const paths = tags.flatMap((tag) => tag.match(/(?<=\s(?:src|srcset)=")[^"\s]+/) ?? []);
  const local = [...new Set(paths)].filter((path) => path.startsWith(IMAGE_PREFIX));
  const answers = await Promise.all(
    local.map((path) => fetch(`${origin}${path}`, { method: "HEAD", headers: { "user-agent": USER_AGENT } }))
  );
  return local.filter((path, index) => answers[index].status !== 200);
}

async function runCheck(check) {
  const url = check.url || `${origin}${check.path}`;
  const response = await fetch(url, { redirect: "manual", headers: { "user-agent": USER_AGENT } });
  const problems = [];

  if (response.status !== check.status) {
    problems.push(`status ${response.status}, expected ${check.status}`);
  }

  if (check.location) {
    const location = response.headers.get("location");
    // Cloudflare may rewrite a path-relative Location into an absolute URL, so the
    // comparison is on the resolved pathname rather than the raw header.
    const resolved = location ? new URL(location, url).pathname : null;
    if (resolved !== check.location) {
      problems.push(`redirects to ${location ?? "nothing"}, expected ${check.location}`);
    }
  }

  for (const [header, pattern] of Object.entries(check.headers ?? {})) {
    const value = response.headers.get(header);
    if (!value || !pattern.test(value)) problems.push(`${header}: ${value ?? "absent"}`);
  }

  if (check.body || check.absent) {
    const text = await response.text();
    for (const pattern of check.body ?? []) {
      if (!pattern.test(text)) problems.push(`body missing ${pattern}`);
    }
    for (const [problem, pattern] of Object.entries(check.absent ?? {})) {
      const found = text.match(pattern);
      if (found) problems.push(`page ${problem}: ${JSON.stringify(found[0])}`);
    }
    if (check.images) {
      for (const path of await missingImages(text)) problems.push(`image missing: ${path}`);
    }
  }

  return problems;
}

async function runSecurityHeaders() {
  const response = await fetch(`${origin}/`, { headers: { "user-agent": USER_AGENT } });
  const missing = SECURITY_HEADERS.filter((header) => !response.headers.get(header));
  if (!response.headers.get("cache-control")) missing.push("cache-control");
  return missing.map((header) => `${header}: absent`);
}

console.log(`Verifying ${origin}\n`);

let failed = 0;
for (const check of [...checks, { label: "headers", run: runSecurityHeaders }]) {
  let problems;
  try {
    problems = check.run ? await check.run() : await runCheck(check);
  } catch (error) {
    problems = [error.message];
  }

  if (problems.length === 0) {
    console.log(`  ok    ${check.label}`);
  } else {
    failed += 1;
    console.log(`  FAIL  ${check.label} — ${problems.join("; ")}`);
  }
}

console.log(`\n${failed === 0 ? "All checks passed." : `${failed} check(s) failed.`}`);
process.exit(failed === 0 ? 0 : 1);
