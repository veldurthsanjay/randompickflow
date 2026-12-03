import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = String(process.env.VITE_SITE_URL || 'https://randompickflow.online').replace(/\/+$/, '');
const HOST = new URL(SITE_URL).host;
const INDEXNOW_KEY = 'a7f3c9e24b814d6fa90e5c1b7d3e2841';
const KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;
const MANIFEST_PATH = path.join(import.meta.dirname, 'sitemap-manifest.json');
const STATE_PATH = path.join(import.meta.dirname, '.indexnow-state.json');
const MIN_COOLDOWN_MS = 60_000;
const MAX_BATCH_SIZE = 10_000;

async function main() {
  const dryRun = process.argv.includes('--dry-run');

  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error(`Missing ${MANIFEST_PATH}. Run npm run build first.`);
  }

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  let prevState = { lastSubmittedAt: 0, hashes: {} };
  if (fs.existsSync(STATE_PATH)) {
    try {
      prevState = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
    } catch {
      prevState = { lastSubmittedAt: 0, hashes: {} };
    }
  }

  const now = Date.now();
  if (!dryRun && prevState.lastSubmittedAt && now - prevState.lastSubmittedAt < MIN_COOLDOWN_MS) {
    console.log('[indexnow] Skipping submission: cooldown active (< 60s since last submission).');
    return;
  }

  const changedUrls = Array.from(
    new Set(
      Object.entries(manifest)
        .filter(([url, meta]) => prevState.hashes?.[url] !== meta.hash)
        .map(([url]) => url)
    )
  ).slice(0, MAX_BATCH_SIZE);

  if (changedUrls.length === 0) {
    console.log('[indexnow] No changed URLs to submit.');
    return;
  }

  const payload = {
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList: changedUrls,
  };

  if (dryRun) {
    console.log(`[indexnow] Dry run: ${changedUrls.length} changed URL(s) queued for ${HOST}.`);
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const res = await fetch('https://api.indexnow.org/IndexNow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  if (res.status !== 200 && res.status !== 202) {
    const body = await res.text().catch(() => '');
    throw new Error(`[indexnow] Submission failed (${res.status}): ${body}`);
  }

  const nextHashes = { ...(prevState.hashes || {}) };
  for (const url of changedUrls) {
    if (manifest[url]) nextHashes[url] = manifest[url].hash;
  }
  fs.writeFileSync(STATE_PATH, JSON.stringify({ lastSubmittedAt: now, hashes: nextHashes }, null, 2) + '\n', 'utf8');
  console.log(`[indexnow] Submitted ${changedUrls.length} changed URL(s) (HTTP ${res.status}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
