// Builds dev/performance-ideas-10.html: 10 redesigns of the scent profile popup's
// Performance section ("How it wears": longevity, projection, sillage), owner 2026-12-02.
// Each frame is the popup with the icon-tab navigation (Performance current).
// The perfume is NOT evaluated yet: every frame opens in that real state. The study-only
// switch "Show it assessed" swaps in SAMPLE values (labelled on every frame) so the
// design can be judged; they are not this perfume's data and never go to the store.
// Interactions: dev/performance-ideas.js. Run: node dev/tools/build-performance-ideas.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const NAME = 'Dior Homme Intense';
const SAMPLE = { ev: true, lmin: 6, lmax: 8, proj: 2, sill: 2 };
const EMPTY = { ev: false };
const PROJ = [['Intimate', 'In a hug'], ['Moderate', 'Arm’s length'], ['Strong', 'Across a room']];
const SILL = [['Soft', 'Fades almost at once'], ['Moderate', 'Noticed as you pass'], ['Heavy', 'Lingers after you leave']];
const LONG = [['Weak', 'Under 2 h'], ['Moderate', '2–4 h'], ['Long', '4–8 h'], ['Very long', '8 h +']];
const C = { l: ['#F2E3C9', '#C98F4E'], p: ['#D7E9E5', '#5E9C93'], s: ['#E4DDF0', '#9C86C9'] };
const TABS = ['Scent DNA', 'Notes', 'Performance', 'Best for', 'For you'];
const ICON = {
  'Scent DNA': '<path d="M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9M9 6.5h6M9 17.5h6"/>',
  Notes: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11Z"/>',
  Performance: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  'Best for': '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"/>',
  'For you': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
};
const PICTO = {
  l: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  p: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5" stroke-dasharray="2 2"/><circle cx="12" cy="12" r="10" stroke-dasharray="2 2"/>',
  s: '<circle cx="6" cy="12" r="2.4"/><path d="M9 10c4-3 7 3 13 0M9 14c4 3 7-3 13 0"/>',
};
const pad = (i) => String(i + 1).padStart(2, '0');
const x = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>';
const ico = (k, s = 18) => `<svg class="pf-ico" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${PICTO[k]}</svg>`;
const f = (n) => Math.round(n * 100) / 100;
const hrs = (d) => (d.lmin === d.lmax ? `${d.lmin} h` : `${d.lmin}–${d.lmax} h`);
const NA = '<span class="pf-na"><i aria-hidden="true"></i>Not yet evaluated</span>';
const SAMPLE_BADGE = '<p class="pf-badge">Sample values · design preview only, not this perfume’s data</p>';
const head = `<div class="pf-head"><p class="sd-kicker">How it wears</p><h3 class="pf-h">How long ${NAME} lasts, <em>and how far it carries</em></h3></div>`;
const foot = '<p class="pf-foot">An estimate, not a promise: skin, how much you spray, heat and humidity all change it.</p>';
const person = (cx, cy, k = 1) => `<g class="pf-person" transform="translate(${cx} ${cy}) scale(${k})"><circle cx="0" cy="-34" r="9"/><path d="M-14 40V-10q0-12 12-12h4q12 0 12 12v50Z"/></g>`;

// Half-moon gauge (ideas 1): centre 100/108, radii 68–88. f0..f1 are 0–1 along the arc.
const G = { cx: 100, cy: 108, R: 88, r: 68 };
const gp = (deg, rad) => [f(G.cx + rad * Math.cos((deg * Math.PI) / 180)), f(G.cy - rad * Math.sin((deg * Math.PI) / 180))];
const band = (f0, f1) => {
  const a0 = 180 - 180 * f0, a1 = 180 - 180 * f1;
  const [x0, y0] = gp(a0, G.R), [x1, y1] = gp(a1, G.R), [x2, y2] = gp(a1, G.r), [x3, y3] = gp(a0, G.r);
  const big = a0 - a1 > 180 ? 1 : 0;
  return `M${x0} ${y0}A${G.R} ${G.R} 0 ${big} 1 ${x1} ${y1}L${x2} ${y2}A${G.r} ${G.r} 0 ${big} 0 ${x3} ${y3}Z`;
};
const gauge = (key, d, steps) => {
  const [c, dk] = C[key];
  let fill = '', needle = '';
  if (!d.ev) fill = `<path class="g-track g-track--na" d="${band(0, 1)}"/>`;
  else if (steps) {
    const lv = key === 'p' ? d.proj : d.sill;
    fill = Array.from({ length: 3 }, (_, k) => `<path d="${band(k / 3 + (k ? 0.006 : 0), (k + 1) / 3 - (k < 2 ? 0.006 : 0))}" fill="${k < lv ? (k === lv - 1 ? dk : c) : '#ece8e0'}"/>`).join('');
    const fv = (lv - 0.5) / 3;
    const [nx, ny] = gp(180 - 180 * fv, G.r - 10);
    needle = `<line class="g-needle" x1="${G.cx}" y1="${G.cy}" x2="${nx}" y2="${ny}"/><circle class="g-hub" cx="${G.cx}" cy="${G.cy}" r="5"/>`;
  } else {
    fill = `<path d="${band(0, 1)}" fill="#ece8e0"/><path d="${band(0, d.lmin / 12)}" fill="${c}"/><path d="${band(d.lmin / 12, d.lmax / 12)}" fill="${dk}"/>`;
    const [nx, ny] = gp(180 - 180 * (d.lmax / 12), G.r - 10);
    needle = `<line class="g-needle" x1="${G.cx}" y1="${G.cy}" x2="${nx}" y2="${ny}"/><circle class="g-hub" cx="${G.cx}" cy="${G.cy}" r="5"/>`;
  }
  return `<svg class="g-svg" viewBox="0 0 200 118" aria-hidden="true">${fill}${needle}</svg>`;
};
const dots = (lv, key) => `<span class="pf-dots" style="--d:${C[key][1]}">${[1, 2, 3].map((k) => `<i class="${lv && k <= lv ? 'on' : ''}"></i>`).join('')}</span>`;

const ideas = [
  { name: 'Three small dials', pick: true, note: 'Recommended. Three little half-moon gauges side by side, the same family as the new Notes dial: longevity on a 0–12 h arc, projection and sillage in three steps. Not evaluated yet, the arcs stay pale with “Not yet” in the middle.',
    body: (d) => `<div class="p1">${head}<div class="p1-row">${[['l', 'Longevity', d.ev ? hrs(d) : null, d.ev ? 'Usually' : ''], ['p', 'Projection', d.ev ? PROJ[d.proj - 1][0] : null, d.ev ? PROJ[d.proj - 1][1] : ''], ['s', 'Sillage', d.ev ? SILL[d.sill - 1][0] : null, d.ev ? SILL[d.sill - 1][1] : '']].map(([k, t, v, sub]) => `<div class="p1-card" style="--c:${C[k][0]};--d:${C[k][1]}"><p class="p1-t">${ico(k, 16)}${t}</p><div class="p1-g">${gauge(k, d, k !== 'l')}${d.ev ? '' : '<span class="p1-not">Not yet</span>'}</div>${v ? `<p class="p1-v">${v}</p><p class="p1-sub">${sub}</p>` : `<p class="p1-v p1-v--na">—</p>${NA}`}${k === 'l' ? '<p class="p1-ends"><span>0 h</span><span>12 h +</span></p>' : ''}</div>`).join('')}</div>${foot}</div>` },
  { name: 'One day on skin', note: 'A single strip from the first spray to 12 hours later: the lasting part glows and fades out at the end of the range. Projection and sillage sit below as two lines of three dots. Reads like a day, very compact.',
    body: (d) => `<div class="p2">${head}<div class="p2-day"><div class="p2-strip">${d.ev ? `<span class="p2-glow" style="--a:${f((d.lmin / 12) * 100)}%;--b:${f((d.lmax / 12) * 100)}%"></span><span class="p2-tag" style="--b:${f((d.lmax / 12) * 100)}%">About ${hrs(d)}</span>` : '<span class="p2-empty">Not yet wear-tested</span>'}</div><div class="p2-hours">${[0, 2, 4, 6, 8, 10, 12].map((h) => `<span>${h === 0 ? 'Spray' : `${h} h${h === 12 ? ' +' : ''}`}</span>`).join('')}</div></div><div class="p2-lines">${[['p', 'Projection', d.proj, PROJ], ['s', 'Sillage', d.sill, SILL]].map(([k, t, lv, L]) => `<p class="p2-line"><b>${ico(k, 16)}${t}</b>${dots(d.ev ? lv : 0, k)}${d.ev ? `<span>${L[lv - 1][0]} · <em>${L[lv - 1][1].toLowerCase()}</em></span>` : NA}</p>`).join('')}</div>${foot}</div>` },
  { name: 'Three tidy rows', note: 'The most compact: one row each with the name, a slim meter (twelve hour-ticks for longevity, three steps for the others) and the answer in serif on the right. About 200 px for all three.',
    body: (d) => `<div class="p3">${head}<div class="p3-rows">${[['l', 'Longevity', 'How long it lasts', 12, d.ev ? d.lmax : 0, d.ev ? d.lmin : 0, d.ev ? hrs(d) : null], ['p', 'Projection', 'How far it carries', 3, d.ev ? d.proj : 0, 0, d.ev ? PROJ[d.proj - 1][1] : null], ['s', 'Sillage', 'The trail it leaves', 3, d.ev ? d.sill : 0, 0, d.ev ? SILL[d.sill - 1][1] : null]].map(([k, t, sub, n, lv, solid, v]) => `<div class="p3-row" style="--c:${C[k][0]};--d:${C[k][1]}"><p class="p3-l">${ico(k, 16)}<span>${t}<small>${sub}</small></span></p><span class="p3-meter p3-meter--${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < lv ? (n === 12 && i >= solid ? 'half' : 'on') : ''}"></i>`).join('')}</span><p class="p3-v">${v ? `<em>${v}</em>` : NA}</p></div>`).join('')}</div>${foot}</div>` },
  { name: 'One picture of you', note: 'A single drawing: you in the middle, the projection rings around you (filled up to its level) and the sillage trail flowing behind, with longevity as a fine line underneath. Everything in one image, labels beside it.',
    body: (d, id) => `<div class="p4">${head}<div class="p4-wrap"><svg class="p4-svg" viewBox="0 0 420 210" aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="${C.s[1]}" stop-opacity=".75"/><stop offset="1" stop-color="${C.s[1]}" stop-opacity="0"/></linearGradient></defs>${[3, 2, 1].map((k) => `<circle class="p4-ring${d.ev && k <= d.proj ? ' on' : ''}" cx="130" cy="110" r="${28 + k * 26}" style="--o:${f(0.16 + (3 - k) * 0.08)}"/>`).join('')}${d.ev ? Array.from({ length: d.sill }, (_, k) => `<path class="p4-trail" d="M150 ${96 + k * 14}c40 -14 70 14 110 0s70 14 ${80 + d.sill * 40} 0" stroke="url(#${id}g)"/>`).join('') : '<path class="p4-trail p4-trail--na" d="M150 110c40 -14 70 14 110 0s70 14 120 0"/>'}${person(130, 110, 0.95)}</svg><ul class="p4-legend">${[['p', 'Projection', d.ev ? `${PROJ[d.proj - 1][0]} · ${PROJ[d.proj - 1][1].toLowerCase()}` : null], ['s', 'Sillage', d.ev ? `${SILL[d.sill - 1][0]} · ${SILL[d.sill - 1][1].toLowerCase()}` : null], ['l', 'Longevity', d.ev ? `About ${hrs(d)}` : null]].map(([k, t, v]) => `<li style="--d:${C[k][1]}"><b><i></i>${t}</b>${v ? `<em>${v}</em>` : NA}</li>`).join('')}</ul></div>${d.ev ? `<div class="p4-life"><span style="--w:${f((d.lmax / 12) * 100)}%"></span></div><p class="p4-life-l"><span>Spray</span><span>12 h +</span></p>` : ''}${foot}</div>` },
  { name: 'Vial that empties', note: 'A tall glass vial marked in hours, like the vials in the shop: it stays full for as long as the scent usually lasts, then thins out. Projection and sillage as small chips beside it.',
    body: (d) => `<div class="p5">${head}<div class="p5-wrap"><div class="p5-vial" aria-hidden="true"><span class="p5-cap"></span><span class="p5-glass">${d.ev ? `<span class="p5-fill" style="--a:${f((d.lmin / 12) * 100)}%;--b:${f((d.lmax / 12) * 100)}%"></span>` : ''}${[0, 4, 8, 12].map((h) => `<i style="--y:${f((h / 12) * 100)}%">${h}h</i>`).join('')}</span></div><div class="p5-side"><p class="p5-big">${d.ev ? `<span>About</span> ${hrs(d)}` : '<em>Not yet wear-tested</em>'}</p><p class="p5-cap-l">${d.ev ? 'Usually lasts, from the first spray' : 'We’ll mark how long it lasts once we have worn it.'}</p><div class="p5-chips">${[['p', 'Projection', d.ev ? PROJ[d.proj - 1][1] : null], ['s', 'Sillage', d.ev ? SILL[d.sill - 1][1] : null]].map(([k, t, v]) => `<span class="p5-chip" style="--c:${C[k][0]};--d:${C[k][1]}">${ico(k, 16)}<b>${t}</b>${v ? `<em>${v}</em>` : '<em class="na">not yet</em>'}</span>`).join('')}</div></div></div>${foot}</div>` },
  { name: 'Watch face', note: 'Longevity drawn on a 12-hour watch face with a slim gold hand, like the Notes dial’s watch details. Projection and sillage as two three-step scales on the right, with this perfume’s step lit.',
    body: (d) => `<div class="p6">${head}<div class="p6-wrap"><div class="p6-clock" style="--a:${d.ev ? f((d.lmin / 12) * 360) : 0}deg;--b:${d.ev ? f((d.lmax / 12) * 360) : 0}deg" aria-hidden="true"><span class="p6-ring"></span>${Array.from({ length: 12 }, (_, i) => `<i style="--r:${i * 30}deg"></i>`).join('')}${d.ev ? '<span class="p6-hand"></span>' : ''}<span class="p6-cap"></span><p class="p6-mid">${d.ev ? `${hrs(d)}<small>usually</small>` : '<em>Not yet</em>'}</p></div><div class="p6-scales">${[['p', 'Projection', d.proj, PROJ], ['s', 'Sillage', d.sill, SILL]].map(([k, t, lv, L]) => `<div class="p6-scale" style="--c:${C[k][0]};--d:${C[k][1]}"><p class="p6-t">${ico(k, 16)}${t}${d.ev ? '' : NA}</p><ol>${L.map(([n, s], i) => `<li class="${d.ev && i === lv - 1 ? 'on' : ''}"><b>${n}</b><small>${s}</small></li>`).join('')}</ol></div>`).join('')}</div></div>${foot}</div>` },
  { name: 'Room map', note: 'A playful top-down room: you are the dot, the rings show how far it carries, and the dotted footsteps behind you show how long a trail you leave. Longevity as a bar under the room.',
    body: (d) => `<div class="p7">${head}<div class="p7-room"><svg viewBox="0 0 520 200" aria-hidden="true"><rect class="p7-floor" x="4" y="4" width="512" height="192" rx="18"/><rect class="p7-sofa" x="380" y="24" width="110" height="40" rx="10"/><rect class="p7-table" x="40" y="140" width="90" height="34" rx="8"/>${d.ev ? Array.from({ length: d.sill * 4 }, (_, k) => `<circle class="p7-step" cx="${236 - k * 16}" cy="${100 + (k % 2 ? 6 : -6)}" r="3" style="opacity:${f(0.85 - k * (0.7 / (d.sill * 4)))}"/>`).join('') : ''}${[1, 2, 3].map((k) => `<circle class="p7-ring${d.ev && k <= d.proj ? ' on' : ''}" cx="270" cy="100" r="${k * 26}"/>`).join('')}<circle class="p7-you" cx="270" cy="100" r="8"/><text class="p7-l" x="270" y="128" text-anchor="middle">YOU</text></svg></div><div class="p7-keys">${[['p', 'Projection', d.ev ? PROJ[d.proj - 1][1] : null], ['s', 'Sillage', d.ev ? SILL[d.sill - 1][1] : null], ['l', 'Longevity', d.ev ? `About ${hrs(d)}` : null]].map(([k, t, v]) => `<p style="--d:${C[k][1]}">${ico(k, 16)}<b>${t}</b>${v ? `<em>${v}</em>` : NA}</p>`).join('')}</div>${foot}</div>` },
  { name: 'Flip cards', note: 'Three tinted cards with the answer in big serif (“6–8 h”, “Arm’s length”, “Noticed as you pass”). Tap a card and it turns to explain the whole scale with this perfume’s level marked.',
    body: (d) => `<div class="p8">${head}<div class="p8-cards">${[['l', 'Longevity', d.ev ? hrs(d) : null, LONG, d.ev ? 3 : 0], ['p', 'Projection', d.ev ? PROJ[d.proj - 1][1] : null, PROJ, d.ev ? d.proj : 0], ['s', 'Sillage', d.ev ? SILL[d.sill - 1][1] : null, SILL, d.ev ? d.sill : 0]].map(([k, t, v, L, lv]) => `<button type="button" class="p8-card" data-flip aria-expanded="false" style="--c:${C[k][0]};--d:${C[k][1]}"><span class="p8-front"><span class="p8-t">${ico(k, 18)}${t}</span><span class="p8-v">${v || '<em>Not yet</em>'}</span><span class="p8-hint">${v ? 'Tap for the scale' : 'Not yet evaluated · tap for the scale'}</span></span><span class="p8-back"><span class="p8-t">${t} scale</span>${L.map(([n, s], i) => `<span class="p8-lv${i === lv - 1 ? ' on' : ''}"><b>${n}</b> ${s}</span>`).join('')}</span></button>`).join('')}</div>${foot}</div>` },
  { name: 'In one sentence', note: 'The whole answer as one line of serif: “Lasts about 6–8 hours, is noticed at arm’s length and leaves a trail people notice as you pass.” Not evaluated yet, it says so plainly and shows what will be measured.',
    body: (d) => `<div class="p9">${head}${d.ev ? `<p class="p9-text">Lasts about <mark style="--c:${C.l[0]}">${d.lmin}–${d.lmax} hours</mark>, is noticed <mark style="--c:${C.p[0]}">at arm’s length</mark> and leaves <mark style="--c:${C.s[0]}">a trail people notice as you pass</mark>.</p>` : `<p class="p9-text p9-text--na">We haven’t wear-tested ${NAME} yet. <em>When we do, you’ll see:</em></p>`}<div class="p9-chips">${[['l', 'How long it lasts'], ['p', 'How far it carries'], ['s', 'The trail it leaves']].map(([k, t]) => `<span style="--c:${C[k][0]};--d:${C[k][1]}">${ico(k, 16)}${t}</span>`).join('')}</div>${foot}</div>` },
  { name: 'Explore the scales', note: 'Interactive and educational: a small switch (Longevity · Projection · Sillage) shows each scale as picture stops with what each level means, and marks this perfume’s level. Not evaluated yet, the scale still teaches, with nothing marked.',
    body: (d, id) => `<div class="p10" data-tabs>${head}<div class="p10-switch" role="tablist" aria-label="Scales">${[['l', 'Longevity'], ['p', 'Projection'], ['s', 'Sillage']].map(([k, t], i) => `<button type="button" role="tab" data-tab="${i}" aria-selected="${i === 0}"${i === 0 ? ' class="is-on"' : ''}>${ico(k, 15)}${t}</button>`).join('')}</div>${[['l', LONG, d.ev ? 3 : 0], ['p', PROJ, d.ev ? d.proj : 0], ['s', SILL, d.ev ? d.sill : 0]].map(([k, L, lv], i) => `<div class="p10-panel${i === 0 ? ' is-on' : ''}" data-tpanel="${i}" role="tabpanel" style="--c:${C[k][0]};--d:${C[k][1]}"><ol class="p10-stops p10-stops--${L.length}">${L.map(([n, s], j) => `<li class="${j === lv - 1 ? 'on' : ''}"><span class="p10-bub" style="--k:${j + 1}">${ico(k, 20)}</span><b>${n}</b><small>${s}</small>${j === lv - 1 ? '<span class="p10-this">This perfume</span>' : ''}</li>`).join('')}</ol>${lv ? '' : `<p class="p10-na">${NA}</p>`}</div>`).join('')}${foot}</div>` },
];

const popup = (body) => `<div class="sn-head">
  <div class="sn-title"><p class="sd-pk">Scent profile</p><p class="sd-pt">${NAME}</p></div>
  <nav class="sn-icons" aria-label="Scent profile sections">${TABS.map((t, i) => `<span class="sn-tab${i === 2 ? ' is-current' : ''}"><span class="sn-ico"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">${ICON[t]}</svg></span><small>${t}</small></span>`).join('')}</nav>
  <span class="sn-x" aria-hidden="true">${x}</span></div><div class="sd-body pf-body">${body}</div>`;

const nav = ideas.map((d, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${d.name}${d.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((d, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${d.name}</h2>${d.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${d.note}</p></div>
  <div class="pframe2"><div class="sd sn" data-frame>${popup(`<div class="pf-state pf-state--na">${d.body(EMPTY, `i${i}a`)}</div><div class="pf-state pf-state--sample">${SAMPLE_BADGE}${d.body(SAMPLE, `i${i}b`)}</div>`)}</div></div></section>`).join('\n');

writeFileSync(join(root, 'dev/performance-ideas-10.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Performance, 10 ideas</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="product-page-ideas.css"><link rel="stylesheet" href="scent-dna-ideas.css"><link rel="stylesheet" href="scent-nav-ideas.css"><link rel="stylesheet" href="performance-ideas.css">
</head>
<body>
<!-- Generated by dev/tools/build-performance-ideas.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Scent profile popup · Performance · 10 ideas</span><a href="product.html">Product preview</a></header>
<main>
  <div class="study-intro"><div><h1>How it wears,<br><em>ten ways.</em></h1><p>The Performance section (longevity, projection, sillage), redesigned to match the popup. ${NAME} isn’t evaluated yet, so every design opens in that real state. Use “Show it assessed” to see each one with sample values; they are labelled and never go to the store.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-device="desktop" aria-pressed="true">Desktop</button><button type="button" data-device="mobile" aria-pressed="false">Phone</button></div><button type="button" id="sample" aria-pressed="false">Show it assessed (sample values)</button><button type="button" id="compare" aria-pressed="false">View all <span aria-hidden="true">↕</span></button><p>Local preview only. Nothing on the store changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Ideas">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Scales and wording are the theme’s existing ones (docs/METAFIELDS.md). Sample values (6–8 h, moderate, moderate) are invented for the design preview only and are not ${NAME}’s performance.</p>
</main>
<script src="product-page-ideas.js"></script><script src="performance-ideas.js"></script>
</body></html>
`);
console.log('Wrote dev/performance-ideas-10.html');
