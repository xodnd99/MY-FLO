import type { APIRoute } from 'astro';
import { withBase } from '../data/site';

// GitHub Pages serves this project site under a sub-path, where search engines do not read robots.txt;
// it starts to matter once the site moves to its own domain. The sitemap link works either way.
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL(withBase('sitemap.xml'), site).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
