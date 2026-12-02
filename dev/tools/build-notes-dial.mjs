// Builds dev/notes-dial-10.html: 10 improvements to the Notes "scent dial" (Notes study
// #5, owner 2026-12-02: "more interaction and design improvement"). Each frame is the
// scent profile popup with the chosen icon-tab navigation. Stronger With You Intensely's
// listed notes; the theme's generic stage descriptions; no timings claimed.
// Interactions: dev/notes-dial.js. Run: node dev/tools/build-notes-dial.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const U = (id) => `https://images.unsplash.com/photo-${id}?w=200&h=200&fit=crop&q=70&auto=format`;
const NAME = 'Stronger With You Intensely';
const S = [
  { label: 'Opening', tier: 'Top notes', when: 'First impression', desc: 'What you smell first: the brightest, lightest notes, quick to fade.', c: '#F3D9CF', d: '#D9826F', notes: [['Pink pepper', '../assets/sample-scent-pepper.webp'], ['Chestnut', U('1758107957614-67c266119a1d')]] },
  { label: 'Heart', tier: 'Middle notes', when: 'As it settles', desc: 'The character that comes through as the opening fades.', c: '#E4DDF0', d: '#9C86C9', notes: [['Lavender', '../assets/sample-scent-lavender.webp'], ['Sage', U('1726921300257-e42a9c4c5dc8')]] },
  { label: 'Dry-down', tier: 'Base notes', when: 'What stays', desc: 'The deeper notes that tend to stay on skin and clothes.', c: '#F2E3C9', d: '#C98F4E', notes: [['Vanilla', '../assets/sample-scent-vanilla.webp'], ['Amberwood', U('1631624406592-f599694e6b2c')]] },
];
const TABS = ['Scent DNA', 'Notes', 'Performance', 'Best for', 'For you'];
const ICON = {
  'Scent DNA': '<path d="M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9M9 6.5h6M9 17.5h6"/>',
  Notes: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11Z"/>',
  Performance: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  'Best for': '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"/>',
  'For you': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
};
const pad = (i) => String(i + 1).padStart(2, '0');
const x = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>';

// Dial geometry (SVG user units). Keep in step with dev/notes-dial.js and the CSS origin.
const W = 400, H = 236, CX = 200, CY = 206, R = 186, r = 124, M = 155;
const f = (n) => Math.round(n * 100) / 100;
const pt = (deg, rad) => [f(CX + rad * Math.cos((deg * Math.PI) / 180)), f(CY - rad * Math.sin((deg * Math.PI) / 180))];
const pct = ([px, py]) => `--x:${f((px / W) * 100)}%;--y:${f((py / H) * 100)}%`;
const centre = (i) => 150 - 60 * i;
const sector = (a0, a1) => {
  const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R), [x2, y2] = pt(a1, r), [x3, y3] = pt(a0, r);
  return `M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r} ${r} 0 0 0 ${x3} ${y3}Z`;
};

const svg = (o, id) => {
  const gap = 0.9;
  const both = o.drag && o.curved; // knob and curved labels share the band: label outside, knob inside
  const L = both ? r + 16 : 150, LR = both ? R - 15 : M;
  const segs = S.map((s, i) => `<path class="nd-seg nd-seg--${i}" data-seg="${i}" style="--c:${s.c};--d:${s.d}" d="${sector(180 - 60 * i - (i ? gap : 0), 120 - 60 * i + (i < 2 ? gap : 0))}"/>`).join('');
  const labels = o.curved ? `<defs>${S.map((s, i) => { const [a, b] = [pt(180 - 60 * i - 4, LR), pt(120 - 60 * i + 4, LR)]; return `<path id="${id}-l${i}" d="M${a[0]} ${a[1]}A${LR} ${LR} 0 0 1 ${b[0]} ${b[1]}"/>`; }).join('')}</defs>${S.map((s, i) => `<text class="nd-arcl nd-arcl--${i}" style="--d:${s.d}" dy="3.5"><textPath href="#${id}-l${i}" startOffset="50%" text-anchor="middle">${s.label.toUpperCase()}</textPath></text>`).join('')}` : '';
  const ticks = o.watch ? `<g class="nd-ticks" aria-hidden="true">${Array.from({ length: 31 }, (_, k) => { const deg = k * 6; const long = deg % 30 === 0; const [a, b] = [pt(deg, r - 7), pt(deg, r - (long ? 19 : 13))]; return `<line class="nd-tick${long ? ' nd-tick--l' : ''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; }).join('')}${S.map((s, i) => { const [a, b] = pt(centre(i), R + 13); return `<text class="nd-num nd-num--${i}" x="${a}" y="${b + 4}">${pad(i)}</text>`; }).join('')}</g>` : '';
  const hand = o.watch
    ? `<circle class="nd-hand nd-hand--gold" cx="${CX - 22}" cy="${CY}" r="6"/><polygon class="nd-hand nd-hand--gold" points="${CX - 22},${CY - 2.4} ${CX + L},${CY - 0.7} ${CX + L},${CY + 0.7} ${CX - 22},${CY + 2.4}"/><circle class="nd-cap" cx="${CX}" cy="${CY}" r="9"/><circle class="nd-pearl" cx="${CX}" cy="${CY}" r="3.2"/>`
    : `<rect class="nd-hand" x="${CX}" y="${CY - 1.6}" width="${L}" height="3.2" rx="1.6"/><circle class="nd-hub" cx="${CX}" cy="${CY}" r="9"/>`;
  const knob = o.drag ? `<g class="nd-knob" tabindex="0" role="slider" aria-label="Stage" aria-valuemin="1" aria-valuemax="3" aria-valuenow="1" aria-valuetext="Opening"><circle class="nd-knob-hit" cx="${CX + L}" cy="${CY}" r="26"/><circle class="nd-knob-halo" cx="${CX + L}" cy="${CY}" r="16"/><circle class="nd-knob-ring" cx="${CX + L}" cy="${CY}" r="11"/></g>` : '';
  return `<svg class="nd-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"${o.drag ? '' : ' aria-hidden="true"'}><g aria-hidden="true">${segs}${labels}${ticks}<text class="nd-ends" x="${CX - R}" y="${H - 2}">FIRST SPRAY</text><text class="nd-ends" x="${CX + R}" y="${H - 2}" text-anchor="end">WHAT STAYS</text></g><g class="nd-needle"><g aria-hidden="true">${hand}</g>${knob}</g></svg>`;
};

const dialbox = (o, id) => `<div class="nd-dialbox">${o.ghost ? `<div class="nd-ghosts" aria-hidden="true">${S.map((s, i) => `<span class="nd-ghost${i === 0 ? ' is-on' : ''}" data-ghost="${i}" style="--d:${s.d}">${s.label}</span>`).join('')}</div>` : ''}${svg(o, id)}${o.arc ? S.map((s, i) => { const [px, py] = pt(centre(i), M); return `<button type="button" class="nd-segbtn${i === 0 ? ' is-on' : ''}" data-stage="${i}" aria-pressed="${i === 0}" style="${pct([px, py])};--r:${90 - centre(i)}deg"><span class="vh">${s.label}</span></button>`; }).join('') : ''}${o.onDial ? S.flatMap((s, i) => s.notes.map(([n, src], k) => `<button type="button" class="nd-on${i === 0 ? ' is-on' : ''}" data-stage="${i}" aria-label="${n}, ${s.label.toLowerCase()}" style="${pct(pt(centre(i) + (k ? -15 : 15), M))}"><img src="${src}" alt="" width="46" height="46" loading="lazy"><em>${n}</em></button>`)).join('') : ''}</div>`;

const switcher = `<div class="nd-switch" role="tablist" aria-label="Stages">${S.map((s, i) => `<button type="button" role="tab" data-stage="${i}" aria-selected="${i === 0}"${i === 0 ? ' class="is-on"' : ''}><i style="--d:${s.d}"></i>${s.label}</button>`).join('')}</div>`;
const arrows = '<div class="nd-step"><button type="button" data-step="-1" aria-label="Previous stage"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg></button><span class="nd-count" data-count aria-live="polite">01 / 03</span><button type="button" data-step="1" aria-label="Next stage"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5"/></svg></button></div>';
const panels = (o) => S.map((s, i) => `<div class="nd-panel${i === 0 ? ' is-on' : ''}" data-panel="${i}" style="--d:${s.d}"><p class="nd-tier">${pad(i)} · ${s.tier} · ${s.when}</p><p class="nd-stage">${s.label}</p><p class="nd-desc">${s.desc}</p>${o.onDial ? `<p class="nd-names">${s.notes.map((n) => n[0]).join(' · ')}</p>` : `<div class="nd-notes">${s.notes.map(([n, src]) => `<span><img class="nd-photo" src="${src}" alt="" width="${o.compact ? 46 : 60}" height="${o.compact ? 46 : 60}" loading="lazy"><em>${n}</em></span>`).join('')}</div>`}</div>`).join('');
const head = `<div class="nd-head"><p class="sd-kicker">The notes</p><h3 class="nd-h">How ${NAME} <em>unfolds on skin</em></h3></div>`;
const foot = '<p class="nd-foot">How long each stage lasts depends on the perfume, your skin and the weather.</p>';

const dial = (o, id) => {
  const nav = o.arrows ? arrows : o.arc ? '' : switcher;
  const side = `<div class="nd-side"${o.swipe ? ' data-swipe' : ''}>${o.compact ? head : ''}${nav}${panels(o)}</div>`;
  const attrs = `${o.drag ? ' data-drag' : ''}${o.sweep ? ' data-sweep' : ''}`;
  const cls = ['nd', o.tint && 'nd--tint', o.compact && 'nd--compact', o.watch && 'nd--watch', o.ghost && 'nd--ghost'].filter(Boolean).join(' ');
  return `<div class="${cls}" data-dial data-on="0"${attrs}>${o.compact ? '' : head}<div class="nd-wrap">${o.compact ? side + dialbox(o, id) : dialbox(o, id) + side}</div>${foot}</div>`;
};

const ideas = [
  { name: 'Drag the needle', o: { drag: true }, note: 'Grab the round knob at the tip and turn it around the dial (or focus it and use the arrow keys). The notes change as you pass each stage, and it snaps neatly onto the stage when you let go. Tapping anywhere on the dial jumps there.' },
  { name: 'Tap the arc itself', o: { arc: true, curved: true }, note: 'The three parts of the arc become the buttons, with the stage names written along the curve. Hovering lifts a part, and tapping swings the needle to it. The switch pill goes, so the section is cleaner.' },
  { name: 'Notes sit on the dial', o: { onDial: true }, note: 'The six little photos sit on the arc inside their stage. The current stage’s photos grow and the others soften. Hover a photo to see its name; tap one to jump to its stage.' },
  { name: 'Watch-face details', o: { watch: true }, note: 'Fine tick marks, small serif numbers 01–03 and a slim gold hand with a pearl cap, like a luxury watch. Same interaction, more crafted, and it matches the gold accents of the store.' },
  { name: 'Sweep when it opens', o: { sweep: true }, note: 'When the Notes section comes into view, the needle sweeps once through Opening, Heart and Dry-down, then settles back on Opening. It stops as soon as you hover or tap, and it doesn’t move at all with reduced motion.' },
  { name: 'Colour follows the stage', o: { tint: true }, note: 'The whole section softly warms to the stage’s colour (blush, lilac, then amber) while the current part of the arc deepens. A gentle mood change every time you switch.' },
  { name: 'Big ghost stage word', o: { ghost: true }, note: 'The stage name drifts in as a big, soft italic word behind the dial, like the “Stronger” ghost text on the homepage and product page.' },
  { name: 'Arrows, swipe and counter', o: { arrows: true, swipe: true }, note: 'Round ‹ › buttons and a 01 / 03 counter replace the pill. On phones you can also swipe the notes left or right. It feels like turning pages.' },
  { name: 'Compact, side by side', o: { compact: true }, note: 'Title, switch and notes on the left, a smaller dial on the right. About a third shorter, closer to the compact look you asked for.' },
  { name: 'Everything together', pick: true, o: { drag: true, arc: true, curved: true, watch: true, tint: true, arrows: true, swipe: true }, note: 'Recommended. The best mix: tap the arc or drag the knob, watch-face ticks and the gold hand, colour that follows the stage, arrows with a counter, and swipe on phones.' },
];

const popup = (body) => `<div class="sn-head">
  <div class="sn-title"><p class="sd-pk">Scent profile</p><p class="sd-pt">${NAME}</p></div>
  <nav class="sn-icons" aria-label="Scent profile sections">${TABS.map((t, i) => `<span class="sn-tab${i === 1 ? ' is-current' : ''}"><span class="sn-ico"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">${ICON[t]}</svg></span><small>${t}</small></span>`).join('')}</nav>
  <span class="sn-x" aria-hidden="true">${x}</span></div><div class="sd-body nd-body">${body}</div>`;

const nav = ideas.map((d, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${d.name}${d.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((d, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${d.name}</h2>${d.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${d.note}</p></div>
  <div class="pframe2"><div class="sd sn" data-frame>${popup(dial(d.o, `d${i + 1}`))}</div></div></section>`).join('\n');

writeFileSync(join(root, 'dev/notes-dial-10.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Scent dial, 10 improvements</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="product-page-ideas.css"><link rel="stylesheet" href="scent-dna-ideas.css"><link rel="stylesheet" href="scent-nav-ideas.css"><link rel="stylesheet" href="notes-dial.css">
</head>
<body>
<!-- Generated by dev/tools/build-notes-dial.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Scent profile popup · Notes · scent dial, 10 improvements</span><a href="notes-ideas-10.html#idea-5">The original dial</a></header>
<main>
  <div class="study-intro"><div><h1>The scent dial,<br><em>more to play with.</em></h1><p>Ten ways to make the dial more interactive and more polished. Every one is clickable: try the arc, the knob, the arrows. All ten also light up the current part of the arc and pop the note photos in. Mix and match: tell me the numbers you like.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-device="desktop" aria-pressed="true">Desktop</button><button type="button" data-device="mobile" aria-pressed="false">Phone</button></div><button type="button" id="compare" aria-pressed="false">View all <span aria-hidden="true">↕</span></button><p>Local preview only. Nothing on the store changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Improvements">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Notes: Opening pink pepper, chestnut · Heart lavender, sage · Dry-down vanilla, amberwood (as listed). Stage descriptions are the theme’s general ones; no timings claimed.</p>
</main>
<script src="product-page-ideas.js"></script><script src="notes-dial.js"></script>
</body></html>
`);
console.log('Wrote dev/notes-dial-10.html');
