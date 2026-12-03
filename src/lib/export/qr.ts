/**
 * Lightweight, zero-dependency QR Code matrix generator (Byte mode, EC Level L, Versions 1-6).
 * Generates standard scannable QR codes for public tool URLs up to 134 UTF-8 bytes offline.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: number[], ecLen: number): number[] {
  const gen = rsGeneratorPoly(ecLen);
  const res = [...data, ...new Array<number>(ecLen).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const factor = res[i];
    if (factor !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], factor);
      }
    }
  }
  return res.slice(data.length);
}

// Version specs for EC Level L (single block for v1-v5, 2 blocks for v6)
const VERSION_SPECS = [
  { version: 1, size: 21, dataBytes: 19, ecBytes: 7, align: [] as number[] },
  { version: 2, size: 25, dataBytes: 34, ecBytes: 10, align: [6, 18] },
  { version: 3, size: 29, dataBytes: 55, ecBytes: 15, align: [6, 22] },
  { version: 4, size: 33, dataBytes: 80, ecBytes: 20, align: [6, 26] },
  { version: 5, size: 37, dataBytes: 108, ecBytes: 26, align: [6, 30] },
  { version: 6, size: 41, dataBytes: 136, ecBytes: 36, align: [6, 34] },
];

export function generateQrMatrix(text: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(text));
  const spec = VERSION_SPECS.find((s) => bytes.length + 2 <= s.dataBytes) ?? VERSION_SPECS[VERSION_SPECS.length - 1];
  const maxBytes = spec.dataBytes - 2;
  const payload = bytes.slice(0, maxBytes);

  // Bit stream: Mode 0100 (4 bits) + Length (8 bits) + data + terminator + padding
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(payload.length, 8);
  for (const b of payload) pushBits(b, 8);
  for (let i = 0; i < 4 && bits.length < spec.dataBytes * 8; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    codewords.push(v);
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (codewords.length < spec.dataBytes) {
    codewords.push(padBytes[padIdx % 2]);
    padIdx++;
  }

  let finalBytes: number[];
  if (spec.version === 6) {
    // Version 6-L uses 2 blocks of 68 data + 18 EC each
    const b1 = codewords.slice(0, 68);
    const b2 = codewords.slice(68, 136);
    const ec1 = rsRemainder(b1, 18);
    const ec2 = rsRemainder(b2, 18);
    finalBytes = [];
    for (let i = 0; i < 68; i++) finalBytes.push(b1[i], b2[i]);
    for (let i = 0; i < 18; i++) finalBytes.push(ec1[i], ec2[i]);
  } else {
    const ec = rsRemainder(codewords, spec.ecBytes);
    finalBytes = [...codewords, ...ec];
  }

  const size = spec.size;
  const grid: Array<Array<boolean | null>> = Array.from({ length: size }, () =>
    Array<boolean | null>(size).fill(null)
  );
  const reserved: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false));

  const setModule = (r: number, c: number, val: boolean, lock = true) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    grid[r][c] = val;
    if (lock) reserved[r][c] = true;
  };

  const drawFinder = (r0: number, c0: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || c < 0 || r >= size || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setModule(r, c, inOuter && (onBorder || inCenter), true);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment pattern (bottom-right for v2-v6)
  if (spec.align.length === 2) {
    const ar = spec.align[1];
    const ac = spec.align[1];
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
        setModule(ar + dr, ac + dc, dark, true);
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    if (!reserved[6][i]) setModule(6, i, i % 2 === 0, true);
    if (!reserved[i][6]) setModule(i, 6, i % 2 === 0, true);
  }

  // Dark module & reserve format info areas
  setModule(size - 8, 8, true, true);
  for (let i = 0; i < 9; i++) {
    if (!reserved[8][i]) reserved[8][i] = true;
    if (!reserved[i][8]) reserved[i][8] = true;
  }
  for (let i = 0; i < 8; i++) {
    if (!reserved[8][size - 1 - i]) reserved[8][size - 1 - i] = true;
    if (!reserved[size - 1 - i][8]) reserved[size - 1 - i][8] = true;
  }

  // Place data bits in zigzag
  const bitStream: number[] = [];
  for (const b of finalBytes) {
    for (let i = 7; i >= 0; i--) bitStream.push((b >> i) & 1);
  }
  let bitIdx = 0;
  let up = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let rowOffset = 0; rowOffset < size; rowOffset++) {
      const r = up ? size - 1 - rowOffset : rowOffset;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!reserved[r][c]) {
          const bit = bitIdx < bitStream.length ? bitStream[bitIdx++] === 1 : false;
          // Mask 0: (r + c) % 2 === 0
          const masked = (r + c) % 2 === 0 ? !bit : bit;
          grid[r][c] = masked;
        }
      }
    }
    up = !up;
  }

  // Format info for EC Level L (01) + Mask 0 (000) -> 15-bit BCH + mask 101010000010010 = 0x77C4
  const formatBits = 0x77c4;
  for (let i = 0; i < 6; i++) setModule(8, i, Boolean((formatBits >> (14 - i)) & 1), true);
  setModule(8, 7, Boolean((formatBits >> 8) & 1), true);
  setModule(8, 8, Boolean((formatBits >> 7) & 1), true);
  setModule(7, 8, Boolean((formatBits >> 6) & 1), true);
  for (let i = 9; i < 15; i++) setModule(14 - i, 8, Boolean((formatBits >> (14 - i)) & 1), true);

  for (let i = 0; i < 8; i++) setModule(8, size - 1 - i, Boolean((formatBits >> i) & 1), true);
  for (let i = 0; i < 7; i++) setModule(size - 7 + i, 8, Boolean((formatBits >> (14 - i)) & 1), true);

  return grid.map((row) => row.map((cell) => Boolean(cell)));
}
