// The one place that knows how content/*.md maps to routes. The [slug] route and
// the sitemap both read from here, so a new Markdown file appears in both at once.

import { existsSync } from "node:fs";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { contentDir } from "./paths.js";
import { splitFrontmatter } from "./frontmatter.js";

const HOME_FILE = "index.md";

function pathnameFor(filename) {
  return filename === HOME_FILE ? "/" : `/${filename.slice(0, -3)}`;
}

export async function loadContentPage(filename) {
  const filePath = path.join(contentDir, filename);
  const [source, stats] = await Promise.all([readFile(filePath, "utf8"), stat(filePath)]);
  const { data, body } = splitFrontmatter(source);

  return {
    filename,
    pathname: pathnameFor(filename),
    slug: filename === HOME_FILE ? null : filename.slice(0, -3),
    data,
    body,
    modified: stats.mtime.toISOString(),
  };
}

// Every Markdown file in content/, home first, then alphabetical — a stable order
// so the generated sitemap does not churn between builds.
export async function listContentFiles() {
  // content/ is git-ignored: a fresh checkout has none until its author writes one.
  if (!existsSync(path.join(contentDir, HOME_FILE))) {
    throw new Error("content/index.md not found: content/ is not in git, so each checkout writes its own");
  }

  const entries = await readdir(contentDir, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort();

  return [
    ...files.filter((name) => name === HOME_FILE),
    ...files.filter((name) => name !== HOME_FILE),
  ];
}

export async function listContentPages() {
  const files = await listContentFiles();
  return Promise.all(files.map((filename) => loadContentPage(filename)));
}
