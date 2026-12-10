// Records the video's screen shots (docs/video/spray-to-discover.html, S1–S5) as phone-size
// videos: a 390 × 844 touch browser at 3×, slow eased scrolling and real taps.
//   Local draft (demo data):  node dev/tools/record-screens.mjs s4
//   Live store (after push):  BASE=https://eau-de-s-a-m-y-o.myshopify.com node dev/tools/record-screens.mjs all --live
// With --live a visible window opens on the store's password page: the owner types the
// password there (this script never does), then recording starts. Videos: .webm in
// docs/video/recordings/. Uses the Playwright already installed in another local project.
import { createRequire } from 'node:module';
import { mkdirSync, existsSync, unlinkSync, writeFileSync, readFileSync, rmSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('/Users/angelomiguel/GitHub/Shopify-Leads/node_modules/playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(root, 'docs/video/recordings');
// MP4 without ffmpeg: see mov.mjs (hand-written QuickTime "Photo JPEG" movie, then avconvert).
import { writeMov } from './mov.mjs';
const jpegSize = (b) => { for (let i = 2; i < b.length;) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } return [0, 0]; };
mkdirSync(OUT, { recursive: true });
const LIVE = process.argv.includes('--live');
const BASE = process.env.BASE || 'http://localhost:4320';
const url = {
  home: LIVE ? `${BASE}/` : `${BASE}/dev/home.html`,
  product: LIVE ? `${BASE}/products/dior-homme-intense` : `${BASE}/dev/product.html`,
  builder: LIVE ? `${BASE}/pages/build-your-set` : `${BASE}/dev/vial-picker.html`,
};
// Recorded in slow motion and played back at normal speed: the page's animations and
// these waits and scrolls run SLOW times slower, so ~14 sharp frames a second become 30.
const SLOW = 2;
const wait = (ms) => new Promise((r) => setTimeout(r, ms * SLOW));
const go = async (page, u) => { await page.goto(u); await page.__cdp.send('Animation.enable').catch(() => {}); await page.__cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / SLOW }).catch(() => {}); };
// Eased scroll by dy pixels over ms (feels like a slow thumb, not a jump).
const glide = (page, dy, ms = 1600) => page.evaluate(([dy, ms]) => new Promise((done) => {
  const y0 = scrollY, t0 = performance.now();
  const step = (t) => { const f = Math.min(1, (t - t0) / ms); scrollTo(0, y0 + dy * (1 - (1 - f) ** 3)); f < 1 ? requestAnimationFrame(step) : done(); };
  requestAnimationFrame(step);
}), [dy, ms * SLOW]);
const typeSlow = async (page, sel, text) => { for (const ch of text) { await page.type(sel, ch); await wait(140); } };

const flows = {
  // S1 Homepage: the intro, then a slow scroll through the brand ribbons.
  s1: async (page) => { await go(page, url.home); await wait(4200); await glide(page, 520, 2600); await wait(1200); await glide(page, 600, 2600); await wait(1200); },
  // S3 Product page: scroll, open the scent profile, drag the Notes dial.
  s3: async (page) => {
    await go(page, url.product); await wait(2500); await glide(page, 420, 2000); await wait(800);
    await page.locator('a:has-text("Explore the full scent profile")').first().tap(); await wait(1500);
    await page.locator('.ppm__tab:has-text("Notes")').first().tap().catch(() => {}); await wait(4500);
    const knob = page.locator('.pnd__knob').first();
    const box = await knob.boundingBox().catch(() => null);
    if (box) { const svg = await page.locator('.pnd__svg').first().boundingBox();
      const cx = svg.x + svg.width / 2, cy = svg.y + svg.height * 206 / 236, r = svg.width * 140 / 400;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
      for (let a = 150; a >= 30; a -= 3) { await page.mouse.move(cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)); await wait(28); }
      await page.mouse.up(); }
    await wait(2000);
  },
  // S4 Build your set: Try trio, three perfumes from the tap card, review.
  s4: async (page) => {
    await go(page, url.builder); await wait(2200);
    await page.locator('[data-steps-next]').first().tap(); await wait(1400);
    for (const name of ['Light Blue', 'Eros', 'Sauvage']) {
      const tile = page.locator(`.pvp__scent[data-scent*="${name}"] [data-add]`).first();
      await tile.scrollIntoViewIfNeeded(); await wait(500); await tile.tap(); await wait(1300);
      await page.locator('.pvp__pop.is-on [data-pop-act]').tap(); await wait(1500);
    }
    await page.locator('[data-steps-next]').first().tap(); await wait(2500);
  },
  // S5 Menu search: open the menu, type "dior", show the results.
  s5: async (page) => {
    await go(page, url.product); await wait(2500);
    await page.locator('.ph__burger').tap(); await wait(1600);
    await page.locator('[data-ph-find-input]').tap(); await wait(400);
    await typeSlow(page, '[data-ph-find-input]', 'dior'); await wait(3000);
  },
};

const pick = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const todo = !pick.length || pick.includes('all') ? Object.keys(flows) : pick;
const browser = await chromium.launch({ headless: !LIVE });
const device = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' };
let state;
if (LIVE) {
  // The owner signs in once; the recordings reuse that visit's cookie (kept in memory only).
  const ctx = await browser.newContext(device);
  const page = await ctx.newPage();
  await page.goto(url.home);
  console.log('Type the store password in the open window. Recording starts once the shop loads.');
  await page.waitForURL((u) => !String(u).includes('/password'), { timeout: 10 * 60 * 1000 });
  state = await ctx.storageState();
  await ctx.close();
}
// Records a flow from full-sharpness frames (390 x 844 at 3x = 1170 x 2532), each stamped
// with its time; the MP4 is then laid out at 30 fps on the slowed-down clock.
async function record(ctx, name) {
  const page = await ctx.newPage();
  const file = join(OUT, `${name}${LIVE ? '' : '-draft'}.mp4`);
  const dir = mkdtempSync(join(tmpdir(), `sangyo-${name}-`));
  const cdp = await ctx.newCDPSession(page);
  page.__cdp = cdp;
  const shots = [];
  let rec = true;
  let t0 = Date.now();
  const loop = (async () => {
    const timeout = (ms) => new Promise((_, no) => setTimeout(() => no(new Error('slow frame')), ms));
    while (rec) {
      if (page.url() === 'about:blank') { await new Promise((r) => setTimeout(r, 30)); continue; }
      try {
        const v = (await Promise.race([cdp.send('Page.getLayoutMetrics'), timeout(1500)])).cssVisualViewport;
        const r = await Promise.race([cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90, optimizeForSpeed: true, clip: { x: v.pageX, y: v.pageY, width: 390, height: 844, scale: 3 } }), timeout(1500)]);
        const path = join(dir, `f${String(shots.length).padStart(5, '0')}.jpg`);
        writeFileSync(path, Buffer.from(r.data, 'base64'));
        shots.push({ t: Date.now() - t0, path });
      } catch (e) { await new Promise((r) => setTimeout(r, 30)); }
    }
  })();
  try { await flows[name](page); console.log(`${name}: recorded`); } catch (e) { console.log(`${name}: stopped (${e.message.split('\n')[0]})`); }
  rec = false;
  await loop;
  await page.close();
  const step = (1000 / 30) * SLOW;
  const end = shots[shots.length - 1].t;
  const order = [];
  for (let k = 0, i = 0; k * step <= end; k++) { while (i + 1 < shots.length && shots[i + 1].t <= k * step) i++; order.push(shots[i].path); }
  // Collapse the 1/30 s ticks into frames held for N ticks.
  const frames = [];
  for (const path of order) { const lastF = frames[frames.length - 1]; if (lastF && lastF.path === path) lastF.ticks += 1; else frames.push({ path, ticks: 1 }); }
  frames.forEach((f) => { f.data = readFileSync(f.path); });
  const [w, h] = jpegSize(frames[0].data);
  const mov = join(dir, `${name}.mov`);
  writeMov(mov, frames, w, h);
  execFileSync('avconvert', ['--preset', 'PresetHighestQuality', '--source', mov, '--output', file, '--replace']);
  console.log(`${name}: ${w}x${h}, ${(order.length / 30).toFixed(1)} s -> ${file}`);
  rmSync(dir, { recursive: true, force: true });
}
for (const name of todo) {
  const ctx = await browser.newContext({ ...device, storageState: state });
  // Recording only: hide the local preview's "demo" badge.
  await ctx.addInitScript(() => addEventListener('DOMContentLoaded', () => document.querySelectorAll('body > div[style*="position:fixed"]').forEach((d) => { if (/Preview: demo/.test(d.textContent)) d.remove(); })));
  await record(ctx, name);
  await ctx.close();
}
await browser.close();
console.log(`Saved in ${OUT}`);
