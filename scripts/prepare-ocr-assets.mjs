import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const OCR_OUT_DIR = path.join(ROOT_DIR, 'public', 'ocr');

const ASSET_MAP = [
  {
    src: path.join(ROOT_DIR, 'node_modules', 'tesseract.js', 'dist', 'worker.min.js'),
    dest: path.join(OCR_OUT_DIR, 'worker.min.js'),
  },
  {
    src: path.join(ROOT_DIR, 'node_modules', 'tesseract.js-core', 'tesseract-core-simd-lstm.wasm.js'),
    dest: path.join(OCR_OUT_DIR, 'tesseract-core-simd-lstm.wasm.js'),
  },
  {
    src: path.join(ROOT_DIR, 'node_modules', 'tesseract.js-core', 'tesseract-core-simd-lstm.wasm'),
    dest: path.join(OCR_OUT_DIR, 'tesseract-core-simd-lstm.wasm'),
  },
  {
    src: path.join(ROOT_DIR, 'node_modules', 'tesseract.js-core', 'tesseract-core-lstm.wasm.js'),
    dest: path.join(OCR_OUT_DIR, 'tesseract-core-lstm.wasm.js'),
  },
  {
    src: path.join(ROOT_DIR, 'node_modules', 'tesseract.js-core', 'tesseract-core-lstm.wasm'),
    dest: path.join(OCR_OUT_DIR, 'tesseract-core-lstm.wasm'),
  },
];

function main() {
  fs.mkdirSync(OCR_OUT_DIR, { recursive: true });
  let copied = 0;

  for (const item of ASSET_MAP) {
    if (!fs.existsSync(item.src)) {
      throw new Error(`[prepare-ocr-assets] Missing source OCR asset: ${item.src}`);
    }
    fs.copyFileSync(item.src, item.dest);
    copied++;
  }

  console.log(`[prepare-ocr-assets] Synced ${copied} local Tesseract OCR worker/WASM assets to public/ocr/`);
}

main();
