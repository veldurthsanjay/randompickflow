import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PUBLIC = path.join(ROOT, 'public');
const SITE_URL = 'https://randompickflow.online';
const INDEXNOW_KEY = 'a7f3c9e24b814d6fa90e5c1b7d3e2841';

let errors = 0;
function fail(msg) {
  console.error('FAIL:', msg);
  errors++;
}

// 1. Verify required static files in dist/
for (const rel of ['robots.txt', 'sitemap.xml', 'favicon.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'og-image.jpg', 'ads.txt', '404.html', 'manifest.webmanifest', 'sw.js', `${INDEXNOW_KEY}.txt`]) {
  const p = path.join(DIST, rel);
  if (!fs.existsSync(p)) fail(`Missing dist/${rel}`);
}

// Verify IndexNow key file exact contents (no whitespace)
const keyPath = path.join(DIST, `${INDEXNOW_KEY}.txt`);
if (fs.existsSync(keyPath)) {
  const keyVal = fs.readFileSync(keyPath, 'utf8');
  if (keyVal !== INDEXNOW_KEY) fail(`IndexNow key file mismatch: expected "${INDEXNOW_KEY}", got "${keyVal}"`);
}

// 2. Verify robots.txt allows search crawlers and protects private routes
const robots = fs.readFileSync(path.join(PUBLIC, 'robots.txt'), 'utf8');
if (!robots.includes('Allow: /')) fail('robots.txt missing Allow: /');
if (!robots.includes('Disallow: /saved-wheels')) fail('robots.txt missing Disallow: /saved-wheels');
if (!robots.includes('Disallow: /live/')) fail('robots.txt missing Disallow: /live/');
if (!robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) fail('robots.txt missing Sitemap directive');
for (const bot of ['OAI-SearchBot', 'Googlebot', 'Bingbot', 'PerplexityBot']) {
  if (new RegExp(`User-agent:\\s*${bot}[\\s\\S]*?Disallow:\\s*/\\s*$`, 'mi').test(robots)) {
    fail(`robots.txt blocks ${bot}`);
  }
}

// 3. Parse sitemap.xml and validate every URL's prerendered HTML
const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const lastmods = [...sitemap.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)].map((m) => m[1]);

if (locs.length !== 36) fail(`Expected 36 sitemap URLs, found ${locs.length}`);
if (lastmods.length !== locs.length) fail(`Expected ${locs.length} <lastmod> tags, found ${lastmods.length}`);

const knownPaths = new Set(locs.map((u) => new URL(u).pathname));
knownPaths.add('/saved-wheels');

for (const loc of locs) {
  const pathname = new URL(loc).pathname;
  const htmlPath = pathname === '/' ? path.join(DIST, 'index.html') : path.join(DIST, pathname.slice(1), 'index.html');
  if (!fs.existsSync(htmlPath)) {
    fail(`Missing prerendered HTML for ${pathname} at ${htmlPath}`);
    continue;
  }

  const html = fs.readFileSync(htmlPath, 'utf8');
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  if (!titleMatch) {
    fail(`Missing <title> on ${pathname}`);
  } else if (titleMatch[1].length > 68) {
    fail(`Title too long (${titleMatch[1].length} > 68) on ${pathname}: ${titleMatch[1]}`);
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/>/);
  if (!descMatch) {
    fail(`Missing meta description on ${pathname}`);
  } else if (descMatch[1].length > 160 || descMatch[1].length < 50) {
    fail(`Meta description length out of range (${descMatch[1].length}) on ${pathname}`);
  }

  const expectedCanonical = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"\s*\/>/);
  if (!canonMatch || canonMatch[1] !== expectedCanonical) {
    fail(`Canonical mismatch on ${pathname}: expected ${expectedCanonical}, got ${canonMatch?.[1]}`);
  }

  const jsonLdMatch = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!jsonLdMatch) {
    fail(`Missing JSON-LD on ${pathname}`);
  } else {
    try {
      JSON.parse(jsonLdMatch[1]);
    } catch {
      fail(`Invalid JSON-LD on ${pathname}`);
    }
  }

  // Check internal <a href="/..."> links inside #root
  const hrefs = [...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
  for (const href of hrefs) {
    if (href.startsWith('/assets/') || href === '/favicon.png' || href === '/icon-192.png' || href === '/icon-512.png' || href === '/apple-touch-icon.png' || href === '/og-image.jpg' || href === '/manifest.webmanifest') continue;
    const clean = href.split('#')[0].split('?')[0];
    if (!knownPaths.has(clean)) {
      fail(`Broken internal link "${href}" found on ${pathname}`);
    }
  }
}

// 4. Verify all 6 production embed routes exist with noindex and are excluded from sitemap
for (const slug of ['spin-the-wheel', 'random-name-picker', 'random-number-generator', 'yes-or-no-wheel', 'coin-flip', 'dice-roller']) {
  const embedHtmlPath = path.join(DIST, 'embed', slug, 'index.html');
  if (!fs.existsSync(embedHtmlPath)) {
    fail(`Missing prerendered embed HTML at ${embedHtmlPath}`);
    continue;
  }
  const embedHtml = fs.readFileSync(embedHtmlPath, 'utf8');
  if (!/<meta\s+name="robots"\s+content="noindex,\s*nofollow"\s*\/>/i.test(embedHtml)) {
    fail(`Embed route /embed/${slug} is missing noindex, nofollow directive`);
  }
  if (sitemap.includes(`/embed/${slug}`)) {
    fail(`Embed route /embed/${slug} must not appear in sitemap.xml`);
  }
}

console.log(`SEO Verification complete: ${locs.length} sitemap URLs checked, ${errors} error(s).`);
if (errors > 0) process.exit(1);
