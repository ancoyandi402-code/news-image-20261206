// News Image — Sunday 6 December 2026
// make.fun bounty news-image-20261206 — $100, 50 places, closes Tue 8 Dec 07:00 WIB.
// Stdlib-only Node entrypoint. Draws the whole front page with a 5x7 bitmap font
// and plain shape primitives, then writes a 1024x1024 PNG. No external assets,
// no network, no fonts on disk, no randomness: the output bytes are identical
// on every run. Output goes to MAKEFUN_OUTPUT_DIR when set (the kit's /output),
// otherwise to this file's own directory.
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";

const W = 1024;
const H = 1024;

// ---- pixel buffer (RGB, white background) ----
const px = new Uint8Array(W * H * 3);
px.fill(255);

const C = {
  white: [255, 255, 255],
  ink: [17, 24, 39],
  muted: [75, 85, 99],
  faint: [156, 163, 175],
  navy: [11, 31, 58],
  navy2: [16, 42, 79],
  gold: [201, 162, 39],
  cream: [244, 241, 232],
  paper: [250, 249, 246],
  line: [209, 213, 219],
  mapBg: [235, 238, 242],
  land: [176, 186, 198],
  green: [27, 122, 61],
  greenDark: [22, 101, 52],
  amber: [180, 83, 9],
  gray: [107, 114, 128],
  red: [192, 57, 43],
  sky: [191, 227, 240],
  sea: [147, 197, 222],
  sand: [243, 232, 216],
  slate: [31, 41, 55],
  blue: [37, 99, 235],
  orange: [234, 88, 12],
  yellow: [245, 158, 11],
};

function setPix(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}

function fillRect(x, y, w, h, c) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPix(xx, yy, c);
  }
}

function drawLine(x0, y0, x1, y1, c) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    setPix(x0, y0, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

function fillCircle(cx, cy, r, c) {
  cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy));
    fillRect(cx - dx, cy + dy, dx * 2 + 1, 1, c);
  }
}

function thickLine(x0, y0, x1, y1, t, c) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(len));
  for (let i = 0; i <= steps; i++) {
    fillCircle(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, t / 2, c);
  }
}

function fillTri(ax, ay, bx, by, cx, cy, c) {
  fillPoly([[ax, ay], [bx, by], [cx, cy]], c);
}

function fillPoly(pts, c) {
  let minY = Infinity, maxY = -Infinity;
  for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
  minY = Math.max(0, Math.floor(minY));
  maxY = Math.min(H - 1, Math.ceil(maxY));
  for (let y = minY; y <= maxY; y++) {
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const x1 = pts[i][0], y1 = pts[i][1];
      const x2 = pts[(i + 1) % pts.length][0], y2 = pts[(i + 1) % pts.length][1];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
        xs.push(x1 + (y - y1) * (x2 - x1) / (y2 - y1));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
      if (xb >= xa) fillRect(xa, y, xb - xa + 1, 1, c);
    }
  }
}

function dashedEllipse(cx, cy, rx, ry, c) {
  for (let a = 0; a < 360; a += 2) {
    if (Math.floor(a / 12) % 2 === 0) {
      const rad = a * Math.PI / 180;
      fillRect(cx + rx * Math.cos(rad), cy + ry * Math.sin(rad), 2, 2, c);
    }
  }
}

function rectBorder(x, y, w, h, c, t) {
  fillRect(x, y, w, t, c);
  fillRect(x, y + h - t, w, t, c);
  fillRect(x, y, t, h, c);
  fillRect(x + w - t, y, t, h, c);
}

// ---- PNG encoder (filter 0, zlib level 9) ----
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function encodePNG() {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- 5x7 bitmap font: each glyph is 7 rows of 5 bits, bit 4 = left pixel ----
// All page text is set in capitals (editorial front-page style), so the table
// only needs capitals, digits and punctuation. Lowercase input is uppercased.
const FONT = {
  "A": [14, 17, 17, 31, 17, 17, 17], "B": [30, 17, 17, 30, 17, 17, 30],
  "C": [14, 17, 16, 16, 16, 17, 14], "D": [30, 17, 17, 17, 17, 17, 30],
  "E": [31, 16, 16, 30, 16, 16, 31], "F": [31, 16, 16, 30, 16, 16, 16],
  "G": [14, 17, 16, 23, 17, 17, 15], "H": [17, 17, 17, 31, 17, 17, 17],
  "I": [14, 4, 4, 4, 4, 4, 14], "J": [7, 2, 2, 2, 2, 18, 12],
  "K": [17, 18, 20, 24, 20, 18, 17], "L": [16, 16, 16, 16, 16, 16, 31],
  "M": [17, 27, 21, 21, 17, 17, 17], "N": [17, 25, 21, 19, 17, 17, 17],
  "O": [14, 17, 17, 17, 17, 17, 14], "P": [30, 17, 17, 30, 16, 16, 16],
  "Q": [14, 17, 17, 17, 21, 18, 13], "R": [30, 17, 17, 30, 20, 18, 17],
  "S": [15, 16, 16, 14, 1, 1, 30], "T": [31, 4, 4, 4, 4, 4, 4],
  "U": [17, 17, 17, 17, 17, 17, 14], "V": [17, 17, 17, 17, 17, 10, 4],
  "W": [17, 17, 17, 21, 21, 21, 10], "X": [17, 17, 10, 4, 10, 17, 17],
  "Y": [17, 17, 10, 4, 4, 4, 4], "Z": [31, 1, 2, 4, 8, 16, 31],
  "0": [14, 17, 19, 21, 25, 17, 14], "1": [4, 12, 4, 4, 4, 4, 14],
  "2": [14, 17, 1, 6, 8, 16, 31], "3": [31, 2, 4, 2, 1, 17, 14],
  "4": [2, 6, 10, 18, 31, 2, 2], "5": [31, 16, 30, 1, 1, 17, 14],
  "6": [6, 8, 16, 30, 17, 17, 14], "7": [31, 1, 2, 4, 8, 8, 8],
  "8": [14, 17, 17, 14, 17, 17, 14], "9": [14, 17, 17, 15, 1, 2, 12],
  " ": [0, 0, 0, 0, 0, 0, 0], ".": [0, 0, 0, 0, 0, 12, 12],
  ",": [0, 0, 0, 0, 12, 4, 8], ":": [0, 12, 12, 0, 12, 12, 0],
  ";": [0, 12, 12, 0, 12, 4, 8], "!": [4, 4, 4, 4, 4, 0, 4],
  "?": [14, 17, 1, 2, 4, 0, 4], "'": [4, 4, 8, 0, 0, 0, 0],
  '"': [10, 10, 10, 0, 0, 0, 0], "(": [2, 4, 8, 8, 8, 4, 2],
  ")": [8, 4, 2, 2, 2, 4, 8], "-": [0, 0, 0, 14, 0, 0, 0],
  "/": [1, 1, 2, 4, 8, 16, 16], "%": [24, 25, 2, 4, 8, 19, 3],
  "$": [4, 15, 20, 14, 5, 30, 4], "&": [12, 18, 20, 8, 21, 18, 13],
  "+": [0, 4, 4, 31, 4, 4, 0], "=": [0, 0, 31, 0, 31, 0, 0],
  "*": [0, 4, 21, 14, 21, 4, 0], "•": [0, 0, 4, 14, 14, 4, 0],
  "·": [0, 0, 0, 12, 12, 0, 0], "°": [14, 17, 17, 14, 0, 0, 0],
  "[": [14, 8, 8, 8, 8, 8, 14], "]": [14, 2, 2, 2, 2, 2, 14],
  "_": [0, 0, 0, 0, 0, 0, 31], "#": [10, 10, 31, 10, 31, 10, 10],
  "@": [14, 17, 23, 21, 23, 16, 14], "<": [2, 4, 8, 16, 8, 4, 2],
  ">": [8, 4, 2, 1, 2, 4, 8], "|": [4, 4, 4, 4, 4, 4, 4],
  "~": [0, 0, 8, 21, 18, 0, 0], "^": [4, 10, 17, 0, 0, 0, 0],
  "\\": [16, 16, 8, 4, 2, 1, 1],
};

function normText(s) {
  return String(s).toUpperCase()
    .replace(/[–—]/g, "-").replace(/[’‘]/g, "'").replace(/[“”]/g, '"')
    .replace(/…/g, "...");
}

function textWidth(s, scale) {
  s = normText(s);
  return s.length * 6 * scale - scale;
}

function drawText(x, y, s, scale, color, align) {
  s = normText(s);
  const w = textWidth(s, scale);
  let cx = x;
  if (align === "center") cx = x - Math.round(w / 2);
  else if (align === "right") cx = x - w;
  for (const ch of s) {
    const g = FONT[ch] || FONT["?"];
    for (let r = 0; r < 7; r++) {
      const row = g[r];
      for (let c = 0; c < 5; c++) {
        if ((row >> (4 - c)) & 1) fillRect(cx + c * scale, y + r * scale, scale, scale, color);
      }
    }
    cx += 6 * scale;
  }
  return w;
}

function wrapText(s, scale, maxW) {
  s = normText(s);
  const words = s.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (textWidth(t, scale) <= maxW) cur = t;
    else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawTextBlock(x, y, s, scale, color, maxW, lineH, align) {
  const lines = wrapText(s, scale, maxW);
  lines.forEach((ln, i) => {
    let lx = x;
    if (align === "center") lx = x + Math.round((maxW - textWidth(ln, scale)) / 2);
    else if (align === "right") lx = x + maxW - textWidth(ln, scale);
    drawText(lx, y + i * lineH, ln, scale, color);
  });
  return lines.length;
}

const PILL_COLORS = {
  CONFIRMED: C.green,
  OFFICIAL: C.navy,
  REPORTED: C.amber,
  CLAIM: C.gray,
};

function drawPill(x, y, status, scale) {
  const w = status.length * 6 * scale + 6 * scale;
  const h = 9 * scale;
  fillRect(x, y, w, h, PILL_COLORS[status]);
  drawText(x + 3 * scale, y + scale, status, scale, C.white);
  return w;
}

function pillWidth(status, scale) {
  return status.length * 6 * scale + 6 * scale;
}

// ---- drawn scenes (simple abstract editorial illustrations, shapes only) ----
function sceneRace(x, y, w, h) {
  fillRect(x, y, w, h, C.sky);
  for (let i = 0; i < Math.ceil(w / 12); i++) {
    fillRect(x + i * 12, y, 12, 12, i % 2 === 0 ? C.ink : C.white);
  }
  thickLine(x, y + h - 20, x + w, y + 44, 26, [60, 64, 72]);
  thickLine(x, y + h - 34, x + w, y + 30, 3, C.gold);
  fillRect(x + w * 0.40, y + h - 62, 78, 18, C.red);
  fillRect(x + w * 0.50, y + h - 76, 36, 16, C.red);
  fillCircle(x + w * 0.47, y + h - 42, 9, C.ink);
  fillCircle(x + w * 0.60, y + h - 42, 9, C.ink);
  fillCircle(x + w * 0.47, y + h - 42, 4, [209, 213, 219]);
  fillCircle(x + w * 0.60, y + h - 42, 4, [209, 213, 219]);
  drawText(x + w - 60, y + 18, "423", 3, C.gold, "right");
}

function sceneStrike(x, y, w, h) {
  fillRect(x, y, w, h, C.slate);
  const bld = [
    [0.02, 0.55, 0.16, 0.45], [0.20, 0.45, 0.14, 0.55], [0.38, 0.60, 0.16, 0.40],
    [0.58, 0.50, 0.14, 0.50], [0.76, 0.62, 0.12, 0.38], [0.90, 0.55, 0.10, 0.45],
  ];
  for (const b of bld) fillRect(x + b[0] * w, y + b[1] * h, b[2] * w, b[3] * h, C.ink);
  const ex = x + w * 0.62, ey = y + h * 0.30;
  for (let a = 0; a < 8; a++) {
    const ang = a * Math.PI / 4;
    fillTri(ex, ey,
      ex + 42 * Math.cos(ang - 0.12), ey + 42 * Math.sin(ang - 0.12),
      ex + 42 * Math.cos(ang + 0.12), ey + 42 * Math.sin(ang + 0.12), C.yellow);
  }
  fillCircle(ex, ey, 24, C.yellow);
  fillCircle(ex, ey, 13, [253, 224, 71]);
  fillCircle(ex - 34, ey - 16, 10, C.gray);
  fillCircle(ex - 48, ey - 6, 8, C.gray);
  fillCircle(ex - 20, ey - 26, 7, C.gray);
}

function scenePlant(x, y, w, h) {
  fillRect(x, y, w, h, C.sand);
  fillRect(x + w * 0.08, y + h * 0.55, w * 0.50, h * 0.45, [107, 114, 128]);
  fillRect(x + w * 0.60, y + h * 0.65, w * 0.32, h * 0.35, [75, 85, 99]);
  fillRect(x + w * 0.14, y + h * 0.25, w * 0.05, h * 0.35, [75, 85, 99]);
  fillRect(x + w * 0.26, y + h * 0.32, w * 0.05, h * 0.28, [75, 85, 99]);
  fillTri(x + w * 0.62, y + h * 0.65, x + w * 0.66, y + h * 0.42, x + w * 0.70, y + h * 0.65, C.orange);
  fillTri(x + w * 0.72, y + h * 0.65, x + w * 0.76, y + h * 0.48, x + w * 0.80, y + h * 0.65, C.yellow);
  fillCircle(x + w * 0.16, y + h * 0.18, 9, [156, 163, 175]);
  fillCircle(x + w * 0.23, y + h * 0.10, 7, [156, 163, 175]);
  fillCircle(x + w * 0.28, y + h * 0.04, 5, [156, 163, 175]);
}

function sceneShark(x, y, w, h) {
  fillRect(x, y, w, h, C.sea);
  fillRect(x, y + h * 0.55, w, h * 0.45, [59, 130, 180]);
  drawLine(x, y + h * 0.55, x + w, y + h * 0.55, C.white);
  fillTri(x + w * 0.42, y + h * 0.55, x + w * 0.50, y + h * 0.18, x + w * 0.58, y + h * 0.55, [31, 41, 55]);
  thickLine(x + w * 0.10, y + h * 0.72, x + w * 0.90, y + h * 0.72, 3, C.white);
  thickLine(x + w * 0.20, y + h * 0.85, x + w * 0.80, y + h * 0.85, 3, C.white);
}

function sceneVigil(x, y, w, h) {
  fillRect(x, y, w, h, C.slate);
  fillCircle(x + w * 0.50, y + h * 0.28, 9, C.yellow);
  const cx = [0.28, 0.50, 0.72];
  for (const c of cx) {
    fillRect(x + c * w - 4, y + h * 0.48, 8, h * 0.30, C.white);
    fillCircle(x + c * w, y + h * 0.44, 4, C.yellow);
  }
  for (let i = 0; i < 7; i++) {
    fillCircle(x + w * (0.08 + i * 0.14), y + h * 0.86, 7, C.ink);
  }
}

function sceneParliament(x, y, w, h) {
  fillRect(x, y, w, h, C.cream);
  fillRect(x + w * 0.20, y + h * 0.42, w * 0.60, h * 0.45, [107, 114, 128]);
  fillTri(x + w * 0.16, y + h * 0.42, x + w * 0.50, y + h * 0.16, x + w * 0.84, y + h * 0.42, [75, 85, 99]);
  for (let i = 0; i < 4; i++) {
    fillRect(x + w * (0.28 + i * 0.14), y + h * 0.50, 4, h * 0.30, C.white);
  }
  drawLine(x + w * 0.50, y + h * 0.08, x + w * 0.50, y + h * 0.16, C.ink);
  fillRect(x + w * 0.50, y + h * 0.06, 14, 8, C.red);
}

function sceneMeta(x, y, w, h) {
  fillRect(x, y, w, h, [253, 232, 232]);
  fillRect(x + w * 0.38, y + h * 0.10, w * 0.24, h * 0.80, C.ink);
  fillRect(x + w * 0.42, y + h * 0.18, w * 0.16, h * 0.50, [219, 234, 254]);
  fillCircle(x + w * 0.72, y + h * 0.30, 13, C.red);
  fillRect(x + w * 0.72 - 7, y + h * 0.30 - 1, 14, 3, C.white);
  drawText(x + w * 0.10, y + h * 0.62, "1.5M", 2, C.red);
}

function sceneVote(x, y, w, h) {
  fillRect(x, y, w, h, [234, 247, 234]);
  fillRect(x + w * 0.30, y + h * 0.42, w * 0.40, h * 0.44, [107, 114, 128]);
  fillRect(x + w * 0.38, y + h * 0.50, w * 0.24, 4, C.ink);
  fillRect(x + w * 0.44, y + h * 0.20, w * 0.12, h * 0.26, C.white);
  drawLine(x + w * 0.74, y + h * 0.62, x + w * 0.80, y + h * 0.74, C.green);
  drawLine(x + w * 0.80, y + h * 0.74, x + w * 0.92, y + h * 0.50, C.green);
  drawText(x + w - 8, y + h * 0.14, "49.9%", 2, C.green, "right");
}

function sceneDrone(x, y, w, h) {
  fillRect(x, y, w, h, C.sky);
  const dx = x + w * 0.50, dy = y + h * 0.42;
  drawLine(dx - 26, dy - 14, dx + 26, dy + 14, C.ink);
  drawLine(dx - 26, dy + 14, dx + 26, dy - 14, C.ink);
  fillRect(dx - 10, dy - 6, 20, 12, C.ink);
  for (const rx of [-26, 26]) {
    for (const ry of [-14, 14]) {
      fillCircle(dx + rx, dy + ry, 7, C.gray);
    }
  }
  fillCircle(x + w * 0.82, y + h * 0.72, 8, C.orange);
  fillCircle(x + w * 0.82, y + h * 0.72, 4, C.yellow);
}

function sceneStocks(x, y, w, h) {
  fillRect(x, y, w, h, [234, 247, 234]);
  drawLine(x + w * 0.10, y + h * 0.85, x + w * 0.10, y + h * 0.15, C.gray);
  drawLine(x + w * 0.10, y + h * 0.85, x + w * 0.90, y + h * 0.85, C.gray);
  const pts = [[0.14, 0.70], [0.30, 0.62], [0.44, 0.66], [0.58, 0.44], [0.72, 0.48], [0.88, 0.22]];
  for (let i = 0; i + 1 < pts.length; i++) {
    thickLine(x + pts[i][0] * w, y + pts[i][1] * h, x + pts[i + 1][0] * w, y + pts[i + 1][1] * h, 3, C.green);
  }
  drawText(x + w * 0.62, y + h * 0.10, "23H", 2, C.green);
}

function sceneLebanon(x, y, w, h) {
  fillRect(x, y, w, h, C.cream);
  fillRect(x + w * 0.18, y + h * 0.38, w * 0.56, h * 0.50, [150, 158, 172]);
  fillTri(x + w * 0.14, y + h * 0.38, x + w * 0.46, y + h * 0.14, x + w * 0.78, y + h * 0.38, [107, 114, 128]);
  drawLine(x + w * 0.82, y + h * 0.10, x + w * 0.82, y + h * 0.38, C.ink);
  fillRect(x + w * 0.82, y + h * 0.10, 16, 5, C.red);
  fillRect(x + w * 0.82, y + h * 0.15, 16, 5, C.white);
  fillRect(x + w * 0.82, y + h * 0.20, 16, 5, C.red);
  fillCircle(x + w * 0.82 + 8, y + h * 0.175, 2, C.green);
}

function sceneOcean(x, y, w, h) {
  fillRect(x, y, w, h, C.sea);
  fillRect(x, y + h * 0.58, w, h * 0.42, [59, 130, 180]);
  fillPoly([
    [x + w * 0.22, y + h * 0.60], [x + w * 0.78, y + h * 0.60],
    [x + w * 0.70, y + h * 0.42], [x + w * 0.30, y + h * 0.42],
  ], C.ink);
  drawLine(x + w * 0.50, y + h * 0.42, x + w * 0.50, y + h * 0.14, C.ink);
  fillRect(x + w * 0.50, y + h * 0.14, 14, 9, C.red);
  thickLine(x + w * 0.08, y + h * 0.74, x + w * 0.92, y + h * 0.74, 3, C.white);
  thickLine(x + w * 0.16, y + h * 0.88, x + w * 0.84, y + h * 0.88, 3, C.white);
}

function sceneBoat(x, y, w, h) {
  fillRect(x, y, w, h, C.sea);
  fillCircle(x + w * 0.82, y + h * 0.20, 10, [253, 224, 71]);
  fillRect(x, y + h * 0.62, w, h * 0.38, [59, 130, 180]);
  fillPoly([
    [x + w * 0.18, y + h * 0.64], [x + w * 0.82, y + h * 0.64],
    [x + w * 0.74, y + h * 0.44], [x + w * 0.26, y + h * 0.44],
  ], [139, 90, 43]);
  fillRect(x + w * 0.42, y + h * 0.30, w * 0.16, h * 0.14, C.white);
  drawLine(x + w * 0.50, y + h * 0.30, x + w * 0.50, y + h * 0.12, C.ink);
  fillRect(x + w * 0.50, y + h * 0.12, 14, 9, C.white);
  fillCircle(x + w * 0.50 + 7, y + h * 0.12 + 4, 3, C.red);
  thickLine(x + w * 0.10, y + h * 0.78, x + w * 0.90, y + h * 0.78, 3, C.white);
}

const SCENES = {
  race: sceneRace, strike: sceneStrike, plant: scenePlant,
  shark: sceneShark, vigil: sceneVigil, parliament: sceneParliament,
  meta: sceneMeta, vote: sceneVote, drone: sceneDrone, stocks: sceneStocks,
  lebanon: sceneLebanon, ocean: sceneOcean, boat: sceneBoat,
};

// ---- story data (all verified in the brief; nothing invented) ----
const NUMBERS = [
  { v: "423", label: "NORRIS TITLE POINTS (VERSTAPPEN 421)" },
  { v: "1,536,000", label: "TEEN ACCOUNTS REMOVED BY META" },
  { v: "15,000", label: "ATTENDEES AT BONDI VIGIL" },
  { v: "19,436,387", label: "FORTNITE CONCURRENT PLAYERS" },
  { v: "23", label: "HOURS A DAY US STOCKS WILL TRADE" },
  { v: "$2.3BN", label: "VICTORIA TREATY REPORT COST" },
];

const HEROES = [
  { n: 1, title: "NORRIS WINS FIRST F1 TITLE",
    sub: "VERSTAPPEN WON FROM POLE, PIASTRI 2ND, NORRIS 3RD - 423 PTS VS 421",
    src: "REUTERS / AP", pill: "CONFIRMED", scene: "race" },
  { n: 2, title: "ISRAEL KILLS HAMAS MILITARY CHIEF",
    sub: "NAFEZ SBEIH KILLED IN OVERNIGHT GAZA CITY AIRSTRIKE - 5TH COMMANDER SINCE 7 OCT 2023",
    src: "REUTERS", pill: "REPORTED", scene: "strike" },
  { n: 3, title: "UKRAINE HITS RUSSIAN CHEMICAL PLANT",
    sub: "DRONES AND MISSILES HIT THE PLANT IN REDKINO, TVER OBLAST - FIRE, NO INJURIES",
    src: "KYIV INDEPENDENT / REUTERS", pill: "REPORTED", scene: "plant" },
];

const MEDIUM = [
  { n: 4, title: "SHARK KILLS SURFER AT NAROOMA", src: "REUTERS", pill: "CONFIRMED", scene: "shark" },
  { n: 5, title: "15,000 ATTEND BONDI BEACH VIGIL", src: "REUTERS", pill: "CONFIRMED", scene: "vigil" },
  { n: 6, title: "ALBANESE TO CONTEST 2028 ELECTION", src: "AAP", pill: "CONFIRMED", scene: "parliament" },
  { n: 7, title: "META REMOVES 1.5M TEEN ACCOUNTS", src: "REUTERS", pill: "CONFIRMED", scene: "meta" },
  { n: 8, title: "BARROW LEADS GAMBIA VOTE COUNT", src: "REUTERS", pill: "REPORTED", scene: "vote" },
  { n: 9, title: "SAUDI INTERCEPTS SECOND HOUTHI DRONE", src: "ARAB NEWS / JPOST", pill: "REPORTED", scene: "drone" },
  { n: 10, title: "US STOCKS GO 23 HOURS A DAY", src: "NPR / REUTERS", pill: "OFFICIAL", scene: "stocks" },
  { n: 11, title: "AOUN URGES CALM AFTER LEBANON PROTESTS", src: "REUTERS", pill: "CONFIRMED", scene: "lebanon" },
  { n: 12, title: "MH370 SEARCH RESUMES IN INDIAN OCEAN", src: "REUTERS", pill: "REPORTED", scene: "ocean" },
  { n: 13, title: "CHINA EXPELS JAPANESE BOAT NEAR SENKAKU", src: "REUTERS / XINHUA", pill: "REPORTED", scene: "boat" },
];

// Left column B1-B8, right column B9-B16. "*" = first report of a 5 Dec event.
const BRIEFS_LEFT = [
  "B1 EISENKOT DEADLINE TO FORM GOVERNMENT - FINWIRE - CONFIRMED",
  "B2 GREENS TARGET ALBANESE, BURKE, PLIBERSEK SEATS - SMH - REPORTED",
  "B3 VICTORIA TREATY REPORT 'COULD COST $2.3BN' - FIRST NATIONS NEWS - REPORTED",
  "B4 AFL FIRST NATIONS PLAYERS' SUMMIT OPENS - AFL - REPORTED",
  "B5 US SEVERE WEATHER LEVEL 3 FORECAST - NWS / SPC - OFFICIAL",
  "B6 SNOOKER FINAL: TRUMP V WU YIZE - WST - CONFIRMED",
  "B7 NORTHERN CYPRUS VOTES FOR PARLIAMENT - ANADOLU / CNA - CONFIRMED",
  "B8 NORTH KOREA HAILS 'MOST SIGNIFICANT YEAR' WITH CHINA - REUTERS - REPORTED",
];
const BRIEFS_RIGHT = [
  "*B9 F-16 FRIENDLY-FIRE PROBE OPENED - CNN - REPORTED",
  "*B10 BROOKLYN MARCH FOR SLAIN CHEF LIANG - AL JAZEERA - REPORTED",
  "*B11 DRAKE SETS FORTNITE RECORD 19.4M PLAYERS - SCREENSTAT - REPORTED",
  "*B12 RATCLIFFE: US NEEDS NO IRAN DEAL - TASS - CLAIM",
  "*B13 TIGER SIGHTED AFTER CHENNAI ZOO ESCAPE - IANS / PTI - REPORTED",
  "*B14 FIGHTING NEARS UVIRA IN DR CONGO - AL JAZEERA - REPORTED",
  "*B15 ZELENSKYY: TRUMP INVITED PUTIN TO G20 - TRT / NEWSMAX - CLAIM",
  "*B16 WORLD CONDEMNS REKO DIQ ATTACK - TRT - CONFIRMED",
];

// ---- world map: coarse continents in [lon, lat], equirectangular ----
const CONTINENTS = [
  [[30, 62], [35, 66], [45, 68], [55, 69], [65, 70], [75, 72], [85, 73], [95, 75], [105, 76], [115, 73], [125, 72], [135, 71], [145, 72], [155, 70], [162, 69], [170, 66], [178, 65], [170, 60], [162, 58], [158, 52], [150, 59], [142, 55], [140, 48], [138, 42], [135, 38], [130, 36], [127, 34], [124, 31], [121, 28], [118, 24], [112, 21], [108, 18], [105, 12], [103, 8], [100, 6], [98, 10], [95, 15], [92, 18], [89, 22], [86, 20], [82, 17], [80, 13], [77, 8], [75, 10], [72, 12], [70, 20], [66, 25], [62, 25], [58, 26], [56, 26], [54, 26], [52, 28], [50, 29], [48, 30], [44, 30], [42, 32], [40, 34], [36, 36], [33, 36], [30, 38], [28, 40], [27, 42], [28, 45], [30, 48], [30, 52], [30, 58], [30, 62]],
  [[-17, 15], [-11, 27], [-6, 33], [0, 36], [10, 37], [11, 34], [20, 32], [30, 31], [33, 27], [36, 22], [38, 18], [43, 12], [48, 11], [51, 12], [46, 5], [42, 0], [40, -8], [38, -15], [35, -22], [32, -28], [28, -33], [20, -35], [16, -30], [14, -22], [12, -14], [10, -5], [9, 4], [4, 6], [-8, 5], [-13, 8], [-17, 12], [-17, 15]],
  [[-10, 36], [-9, 43], [-2, 44], [-1, 46], [0, 49], [3, 51], [5, 53], [8, 55], [10, 57], [13, 55], [18, 56], [21, 55], [23, 58], [25, 60], [28, 62], [30, 64], [28, 66], [24, 68], [20, 70], [16, 69], [12, 66], [8, 62], [5, 60], [5, 58], [0, 55], [-2, 52], [-5, 50], [-8, 48], [-10, 44], [-10, 36]],
  [[-168, 66], [-140, 70], [-125, 71], [-120, 60], [-110, 68], [-95, 69], [-85, 66], [-80, 62], [-75, 55], [-70, 45], [-75, 35], [-80, 25], [-85, 21], [-92, 15], [-97, 16], [-95, 10], [-90, 10], [-85, 12], [-90, 20], [-97, 20], [-105, 20], [-110, 25], [-115, 30], [-120, 35], [-125, 42], [-125, 48], [-132, 56], [-145, 60], [-160, 58], [-168, 66]],
  [[-80, 9], [-77, 4], [-75, 0], [-70, -3], [-60, -5], [-50, 0], [-42, -3], [-35, -8], [-38, -15], [-40, -22], [-48, -27], [-55, -34], [-62, -41], [-65, -45], [-68, -52], [-71, -54], [-73, -45], [-73, -35], [-72, -20], [-78, -10], [-81, -5], [-80, 9]],
  [[-58, 64], [-45, 60], [-40, 64], [-32, 68], [-22, 70], [-25, 74], [-40, 76], [-55, 76], [-60, 70], [-58, 64]],
  [[114, -22], [114, -28], [115, -32], [120, -34], [126, -32], [130, -32], [135, -35], [140, -38], [145, -38], [150, -37], [153, -32], [153, -27], [150, -22], [146, -19], [142, -11], [140, -14], [136, -12], [132, -12], [128, -14], [124, -15], [120, -18], [116, -20], [114, -22]],
  [[130, 31], [131, 33], [133, 34], [135, 34], [137, 35], [139, 36], [140, 38], [141, 40], [142, 42], [143, 44], [142, 45], [140, 43], [139, 40], [137, 38], [135, 36], [133, 34], [131, 32], [130, 31]],
  [[95, 5], [98, 3], [100, 0], [103, -2], [106, -4], [110, -6], [114, -8], [118, -9], [122, -9], [126, -8], [128, -4], [130, -2], [128, 1], [124, 2], [120, 1], [116, 0], [112, 1], [108, 2], [104, 3], [100, 5], [95, 5]],
];

// Pins 1-13 = the 13 illustrated stories (H1-H3, M1-M10). dx/dy = label offset
// in px from the true point; the MH370 pin marks a search AREA, not a point.
const PINS = [
  { n: 1, lon: 54.60, lat: 24.47, dx: 0, dy: -16 },
  { n: 2, lon: 34.47, lat: 31.50, dx: -18, dy: -12 },
  { n: 3, lon: 36.30, lat: 56.65, dx: 0, dy: -16 },
  { n: 4, lon: 150.13, lat: -36.23, dx: -18, dy: 10 },
  { n: 5, lon: 151.28, lat: -33.89, dx: 16, dy: -14 },
  { n: 6, lon: 149.13, lat: -35.28, dx: -18, dy: -12 },
  { n: 7, lon: 151.21, lat: -33.87, dx: 16, dy: 10 },
  { n: 8, lon: -16.58, lat: 13.45, dx: 0, dy: -16 },
  { n: 9, lon: 46.68, lat: 24.71, dx: 0, dy: -16 },
  { n: 10, lon: -74.01, lat: 40.71, dx: 0, dy: -16 },
  { n: 11, lon: 35.50, lat: 33.89, dx: 18, dy: -12 },
  { n: 12, lon: 99.00, lat: -23.00, dx: 0, dy: -16, area: true },
  { n: 13, lon: 123.48, lat: 25.74, dx: 0, dy: -16 },
];

// UTC timeline: only times verified in the brief. 06:00 IST = 00:30 UTC.
const TIMELINE = [
  { h: 0.5, label: "00:30 TIGER (06:00 IST)" },
  { h: 0.983, label: "00:59 RATCLIFFE CLAIM" },
  { h: 1.05, label: "01:03 DRAKE RECORD" },
  { h: 1.067, label: "01:04 BROOKLYN MARCH" },
  { h: 1.367, label: "01:22 F-16 PROBE" },
  { h: 2.033, label: "02:02 DR CONGO" },
  { h: 10.0, label: "10:00 GAMBIA (GMT)" },
];

// ---- layout ----
function drawMasthead() {
  fillRect(0, 0, W, 100, C.navy);
  drawText(W / 2, 10, "THE WORLD IN ONE PAGE", 2, C.gold, "center");
  drawText(W / 2, 30, "SUNDAY 6 DECEMBER 2026", 6, C.white, "center");
  fillRect(16, 84, 992, 3, C.gold);
  drawText(W / 2, 90, "29 STORIES FROM EVERY REGION - ALL VERIFIED AGAINST NAMED SOURCES", 1, [200, 210, 225], "center");
}

function drawNumbers() {
  fillRect(16, 106, 992, 44, C.cream);
  const cw = 992 / 6;
  for (let i = 0; i < NUMBERS.length; i++) {
    const x = 16 + i * cw;
    if (i > 0) fillRect(x, 110, 1, 36, C.line);
    drawText(x + cw / 2, 112, NUMBERS[i].v, 2, C.navy, "center");
    drawTextBlock(x + 8, 130, NUMBERS[i].label, 1, C.muted, cw - 16, 8, "center");
  }
}

function drawHeroCard(h, x, y) {
  fillRect(x, y, 320, 212, C.white);
  rectBorder(x, y, 320, 212, C.line, 1);
  SCENES[h.scene](x + 1, y + 1, 318, 130);
  fillCircle(x + 17, y + 17, 10, C.navy);
  drawText(x + 17, y + 14, String(h.n), 1, C.white, "center");
  drawTextBlock(x + 8, y + 136, h.title, 2, C.ink, 304, 16, "left");
  drawTextBlock(x + 8, y + 172, h.sub, 1, C.muted, 304, 9, "left");
  drawText(x + 8, y + 198, h.src, 1, C.muted, "left");
  const pw = pillWidth(h.pill, 1);
  drawPill(x + 312 - pw, y + 197, h.pill, 1);
}

function drawMediumCard(m, x, y) {
  fillRect(x, y, 192, 102, C.white);
  rectBorder(x, y, 192, 102, C.line, 1);
  SCENES[m.scene](x + 1, y + 1, 190, 44);
  fillCircle(x + 13, y + 13, 8, C.navy);
  drawText(x + 13, y + 10, String(m.n), 1, C.white, "center");
  drawTextBlock(x + 6, y + 50, m.title, 1, C.ink, 180, 9, "left");
  drawText(x + 6, y + 86, m.src, 1, C.muted, "left");
  const pw = pillWidth(m.pill, 1);
  drawPill(x + 186 - pw, y + 85, m.pill, 1);
}

function drawMap() {
  drawText(16, 594, "WORLD MAP - 13 ILLUSTRATED STORIES PINNED", 1, C.ink, "left");
  drawText(1008, 594, "NUMBERS 1-13 MATCH THE CARDS ABOVE", 1, C.muted, "right");
  const mx = 16, my = 608, mw = 992, mh = 114;
  fillRect(mx, my, mw, mh, C.mapBg);
  rectBorder(mx, my, mw, mh, C.line, 1);
  const X = (lon) => mx + (lon + 180) / 360 * mw;
  const Y = (lat) => my + (84 - lat) / 142 * mh;
  for (const poly of CONTINENTS) {
    fillPoly(poly.map(([lo, la]) => [X(lo), Y(la)]), C.land);
  }
  for (const p of PINS) {
    const tx = X(p.lon), ty = Y(p.lat);
    const lx = tx + p.dx, ly = ty + p.dy;
    if (p.area) dashedEllipse(tx, ty, 30, 12, C.blue);
    fillCircle(tx, ty, 3, C.red);
    drawLine(tx, ty, lx, ly, C.red);
    fillCircle(lx, ly, 7, C.red);
    drawText(lx, ly - 3, String(p.n), 1, C.white, "center");
  }
}

function drawBriefs() {
  drawText(16, 730, "IN BRIEF - 16 MORE STORIES  (* = FIRST REPORT OF A 5 DEC EVENT)", 1, C.ink, "left");
  for (let i = 0; i < 8; i++) {
    drawText(16, 744 + i * 12, BRIEFS_LEFT[i], 1, C.ink, "left");
    drawText(516, 744 + i * 12, BRIEFS_RIGHT[i], 1, C.ink, "left");
  }
}

function drawTimeline() {
  drawText(16, 842, "UTC TIMELINE - WHEN THE DAY'S FIRST REPORTS LANDED", 1, C.ink, "left");
  drawText(1008, 842, "ALL TIMES UTC UNLESS NOTED", 1, C.muted, "right");
  const ax = (h) => 16 + h / 24 * 992;
  for (const h of [0, 4, 8, 12, 16, 20, 24]) {
    drawText(ax(h), 856, String(h).padStart(2, "0"), 1, C.muted, "center");
  }
  fillRect(16, 871, 992, 2, C.ink);
  for (const t of TIMELINE) fillCircle(ax(t.h), 872, 4, C.red);
  drawText(16, 884, TIMELINE.map((t) => t.label).join(" · "), 1, C.muted, "left");
}

function drawDateCheck() {
  fillRect(16, 896, 992, 30, C.greenDark);
  drawText(W / 2, 902, "ALL 29 STORIES HAPPENED OR WERE FIRST REPORTED SUN 6 DEC 2026 (ANY TIME ZONE).", 1, C.white, "center");
  drawText(W / 2, 912, "8 ARE FIRST-REPORTS OF 5 DEC EVENTS - SEE BRIEFS *B9-*B16. 3-5 DEC STORIES ARE IN EXCLUDED BELOW.", 1, C.white, "center");
}

function drawExcluded() {
  fillRect(16, 932, 992, 40, [243, 244, 246]);
  drawText(24, 948, "EXCLUDED", 1, C.red, "left");
  drawTextBlock(116, 938, "REKO DIQ ATTACK (NIGHT 4-5 DEC) · CHINA HACKED CIA/FBI WITH AI TOOL ARTEX (NYT, 4 DEC) · EUROPE + UKRAINE URGE RUSSIA TO SET PEACE-TALK DATE (4 DEC) · AMERINDIAN REMAINS RETURNED TO FRENCH GUIANA (3-5 DEC) · KAI TAK SPORTS PARK '7 MILLION VISITORS' (2025 MILESTONE) · BITCOIN FALLS BELOW $42,000 (5 DEC EVENING)", 1, C.muted, 884, 9, "left");
}

function drawFooter() {
  drawText(W / 2, 980, "SOURCES AS NAMED ON EACH STORY - ENTRY FOR MAKE.FUN - NEWS IMAGE 6 DECEMBER 2026", 1, C.muted, "center");
}

function main() {
  drawMasthead();
  drawNumbers();
  HEROES.forEach((h, i) => drawHeroCard(h, 16 + i * 336, 156));
  MEDIUM.slice(0, 5).forEach((m, i) => drawMediumCard(m, 16 + i * 200, 376));
  MEDIUM.slice(5, 10).forEach((m, i) => drawMediumCard(m, 16 + i * 200, 486));
  drawMap();
  drawBriefs();
  drawTimeline();
  drawDateCheck();
  drawExcluded();
  drawFooter();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || path.dirname(fileURLToPath(import.meta.url));
  const outPath = path.join(outDir, "entry.png");
  const png = encodePNG();
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outPath, png);
  console.log("wrote " + outPath + " (" + png.length + " bytes, 1024x1024)");
}

main();
