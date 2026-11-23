import fs from 'node:fs';
import path from 'node:path';

const distFavicon = path.resolve('dist/favicon.png');
const publicFavicon = path.resolve('public/favicon.png');

if (!fs.existsSync(publicFavicon)) {
  console.error('FAIL: public/favicon.png does not exist');
  process.exit(1);
}

if (!fs.existsSync(distFavicon)) {
  console.error('FAIL: dist/favicon.png does not exist');
  process.exit(1);
}

const pubBuf = fs.readFileSync(publicFavicon);
// PNG Signature: 89 50 4E 47 0D 0A 1A 0A
const isPng = pubBuf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]));
// IHDR width and height: bytes 16-23
const width = pubBuf.readUInt32BE(16);
const height = pubBuf.readUInt32BE(20);

console.log(`public/favicon.png: validPNG=${isPng}, width=${width}, height=${height}, square=${width === height}`);

if (!isPng || width !== 96 || height !== 96) {
  console.error(`FAIL: expected 96x96 PNG, got ${width}x${height}`);
  process.exit(1);
}

// Check dist/index.html
const indexHtml = fs.readFileSync(path.resolve('dist/index.html'), 'utf8');
const iconTags = indexHtml.match(/<link[^>]*rel=["'][^"']*icon[^"']*["'][^>]*>/gi) || [];
console.log('Icon tags in dist/index.html:', iconTags);

if (iconTags.length !== 1) {
  console.error(`FAIL: expected exactly 1 icon tag, found ${iconTags.length}`);
  process.exit(1);
}

if (!iconTags[0].includes('href="/favicon.png"') || !iconTags[0].includes('sizes="96x96"')) {
  console.error(`FAIL: icon tag does not match expected format: ${iconTags[0]}`);
  process.exit(1);
}

console.log('ALL FAVICON CHECKS PASSED.');
