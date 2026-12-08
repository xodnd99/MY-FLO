// Checks the built site (dist/) for broken internal links: every href/src/srcset that points inside
// the site must exist as a file, and every #anchor must exist on its page. Run after `npm run build`.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const BASE = '/MY-FLO/'; // keep in sync with `base` in astro.config.mjs

const htmlFiles = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (name.endsWith('.html')) htmlFiles.push(path);
  }
})(DIST);

const idsOf = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

function targetFile(urlPath) {
  const inside = decodeURIComponent(urlPath.slice(BASE.length));
  const file = join(DIST, inside);
  if (inside === '' || inside.endsWith('/')) return join(file, 'index.html');
  return file;
}

const errors = [];

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const ids = idsOf(html);
  const page = relative(DIST, file);

  const urls = [
    ...[...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((m) =>
      m[1].split(',').map((part) => part.trim().split(/\s+/)[0]),
    ),
  ];

  for (const url of urls) {
    if (/^(https?:|mailto:|tel:|data:)/.test(url)) continue;

    if (url.startsWith('#')) {
      if (url.length > 1 && !ids.has(url.slice(1))) errors.push(`${page}: no element with id for ${url}`);
      continue;
    }

    if (!url.startsWith(BASE)) {
      errors.push(`${page}: link outside the site base ${BASE}: ${url}`);
      continue;
    }

    const [withoutHash, hash = ''] = url.split('#');
    const target = targetFile(withoutHash.split('?')[0]);

    if (!existsSync(target)) {
      errors.push(`${page}: missing file for ${url}`);
    } else if (hash && target.endsWith('.html') && !idsOf(readFileSync(target, 'utf8')).has(hash)) {
      errors.push(`${page}: no element with id for ${url}`);
    }
  }
}

if (errors.length) {
  console.error(`Broken links (${errors.length}):\n  ${errors.join('\n  ')}`);
  process.exit(1);
}

console.log(`Links OK in ${htmlFiles.length} page(s).`);
