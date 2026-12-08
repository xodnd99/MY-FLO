import type { APIRoute } from 'astro';
import { withBase } from '../data/site';
import { languages, pathFor } from '../i18n';

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(withBase(path), site).href;

  const alternates = languages
    .map((code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${url(pathFor(code))}"/>`)
    .join('\n');

  const entries = languages
    .map((lang) => `  <url>\n    <loc>${url(pathFor(lang))}</loc>\n${alternates}\n  </url>`)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries}
</urlset>
`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
