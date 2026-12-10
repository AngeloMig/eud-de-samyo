// Sample cut of the "Spray to discover" video (docs/video/spray-to-discover.html) from what
// exists today: the draft screen recordings, the free Pexels clips and drawn cards for the
// shots only the owner can film. A sample to judge timing, not the final ad (no music; the
// recordings show demo data).
//   1. Preview server on :4320 from the repo root (python3 -m http.server 4320 --bind 127.0.0.1)
//   2. node dev/tools/make-sample-cut.mjs
// Output: docs/video/sample/spray-to-discover-sample.mp4 (1080×1920, 30 fps, H.264).
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, rmSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeMov } from './mov.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('/Users/angelomiguel/GitHub/Shopify-Leads/node_modules/playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WORK = join(root, 'docs/video/.work/cut');
const OUT = join(root, 'docs/video/sample');
const REC = 'docs/video/recordings', STOCK = 'docs/video/stock';

// Recordings were captured at half speed, so speed 2 = real time.
const SEGS = [
  { from: 0, to: 2, kind: 'full', src: `${STOCK}/7815883-hd_1080_1920_25fps.mp4`, at: 2, speed: 1, say: 'Don’t blind-buy a full bottle.' },
  { from: 2, to: 5, kind: 'phone', tint: 'peach', src: `${REC}/s1-draft.mp4`, at: 1.5, speed: 2, say: 'Find the perfume that smells like you' },
  { from: 5, to: 7, kind: 'full', src: `${STOCK}/5944940-hd_1080_1920_25fps.mp4`, at: 3, speed: 1, say: 'See every note before you buy' },
  { from: 7, to: 9, kind: 'full', src: `${STOCK}/12438540-hd_1080_1920_30fps.mp4`, at: 5, speed: 1, say: 'See every note before you buy' },
  { from: 9, to: 14, kind: 'phone', tint: 'lilac', src: `${REC}/s3-draft.mp4`, at: 12.5, speed: 2, say: 'Opening · Heart · Dry-down' },
  { from: 14, to: 20, kind: 'phone', tint: 'peach', src: `${REC}/s4-draft.mp4`, at: 4, speed: 2.4, say: '3 vials from ₱518' },
  { from: 20, to: 24, kind: 'card', tint: 'cream', card: 'pour', say: 'Poured by hand from authentic full bottles' },
  { from: 24, to: 28, kind: 'phone', tint: 'lilac', src: `${REC}/s5-draft.mp4`, at: 4, speed: 1.3, say: 'Find your signature' },
  { from: 28, to: 30, kind: 'card', tint: 'paper', card: 'logo', say: '' },
];

rmSync(WORK, { recursive: true, force: true });
SEGS.forEach((s, i) => {
  if (!s.src) return;
  s.dir = `/docs/video/.work/cut/${i}`;
  const dur = s.to - s.from, width = s.kind === 'full' ? 1080 : 720;
  // Frames 1/30 s apart on the output timeline = speed/30 s apart in the source.
  execFileSync('osascript', ['-l', 'JavaScript', join(root, 'dev/tools/extract-frames.js'), join(root, s.src), join(WORK, String(i)),
    String(s.at), String(s.at + dur * s.speed), String(30 / s.speed), String(width)]);
  s.count = readdirSync(join(WORK, String(i))).length;
  console.log(`segment ${i}: ${s.count} frames from ${s.src}`);
});

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 400, height: 600 } });
await page.addInitScript((segs) => { window.SEGS = segs; }, SEGS);
await page.goto('http://localhost:4320/dev/tools/sample-cut.html');
if (!(await page.evaluate(() => window.ready()))) console.warn('Fonts did not load: captions use fallbacks.');
const total = SEGS[SEGS.length - 1].to * 30, frames = [];
for (let i = 0; i < total; i++) {
  const url = await page.evaluate((i) => window.frame(i), i);
  frames.push({ data: Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'), ticks: 1 });
  if (i % 150 === 0) console.log(`frame ${i}/${total}`);
}
await browser.close();

mkdirSync(OUT, { recursive: true });
const mov = join(WORK, 'cut.mov'), mp4 = join(OUT, 'spray-to-discover-sample.mp4');
writeMov(mov, frames, 1080, 1920);
execFileSync('avconvert', ['--preset', 'PresetHighestQuality', '--source', mov, '--output', mp4, '--replace']);
rmSync(WORK, { recursive: true, force: true });
console.log(`${mp4} (${(readFileSync(mp4).length / 1e6).toFixed(1)} MB)`);
