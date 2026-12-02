// Builds dev/performance-cards-10.html: 10 improvements to the Performance "flip cards"
// (Performance study #8, owner 2026-12-02). Each frame is the scent profile popup with
// the icon tabs. Three views, switched at the top (study only):
//   - Not yet evaluated: the real state of the preview product today;
//   - Community scores: Dior Homme Intense's REAL Parfumo figures, copied as shown
//     (docs/research/performance-dior-homme-intense-2026-12-02.json); no projection;
//   - Sample values: invented, badged on every frame, design preview only.
// Interactions: dev/performance-cards.js. Run: node dev/tools/build-performance-cards.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const NAME = 'Dior Homme Intense';
const C = { l: ['#ECE3C9', '#C98F4E'], p: ['#DDE7E3', '#5E9C93'], s: ['#E4DDF0', '#9C86C9'] };
const LEVELS = {
  l: [['Weak', 'Under 2 h'], ['Moderate', '2–4 h'], ['Long', '4–8 h'], ['Very long', '8 h +']],
  p: [['Intimate', 'In a hug'], ['Moderate', 'Arm’s length'], ['Strong', 'Across a room']],
  s: [['Soft', 'Fades almost at once'], ['Moderate', 'Noticed as you pass'], ['Heavy', 'Lingers after you leave']],
};
const TITLE = { l: 'Longevity', p: 'Projection', s: 'Sillage' };
const ASK = { l: 'How long it lasts', p: 'How far it carries', s: 'The trail it leaves' };
const EXPLAIN = {
  l: 'From the first spray until you can no longer smell it on skin.',
  p: 'The bubble of scent around you while you stand still.',
  s: 'What lingers in the air after you walk past, like the wake of a boat.',
};
// The three views. Community = Parfumo, checked 2026-12-02 (real, as shown on the page).
const STATES = {
  na: { l: { kind: 'na' }, p: { kind: 'na' }, s: { kind: 'na' } },
  community: {
    l: { kind: 'score', score: 8.2, sub: 'Above average', basis: 'Parfumo · 8,450 ratings' },
    p: { kind: 'na', why: 'Parfumo doesn’t rate projection' },
    s: { kind: 'score', score: 7.9, sub: 'Community average', basis: 'Parfumo · 8,376 ratings' },
  },
  sample: {
    l: { kind: 'level', v: '6–8 h', lv: 3, sub: 'Usually', basis: 'Sample value' },
    p: { kind: 'level', v: 'Arm’s length', lv: 2, sub: 'Moderate', basis: 'Sample value' },
    s: { kind: 'level', v: 'Noticed as you pass', lv: 2, sub: 'Moderate', basis: 'Sample value' },
  },
};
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
const f = (n) => Math.round(n * 100) / 100;
const x = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>';
const ico = (k, s = 18) => `<svg class="pf-ico" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${PICTO[k]}</svg>`;
const NA = '<span class="pf-na"><i aria-hidden="true"></i>Not yet evaluated</span>';
const head = `<div class="pf-head"><p class="sd-kicker">How it wears</p><h3 class="pf-h">How long ${NAME} lasts, <em>and how far it carries</em></h3></div>`;
const foot = '<p class="pf-foot">An estimate, not a promise: skin, how much you spray, heat and humidity all change it.</p>';

// Pieces each idea can use
const value = (m) => (m.kind === 'na' ? '<em>Not yet</em>' : m.kind === 'score' ? `${m.score}<small>/10</small>` : m.v);
const sub = (m) => (m.kind === 'na' ? (m.why ? `<span class="pc-why">${m.why}</span>${NA}` : NA) : `<span class="pc-sub">${m.sub}</span>`);
const fraction = (k, m) => (m.kind === 'score' ? m.score / 10 : m.kind === 'level' ? m.lv / LEVELS[k].length : 0);
const strip = (k, m) => {
  if (m.kind === 'score') return `<span class="pc-strip pc-strip--10" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i style="--f:${f(Math.max(0, Math.min(1, m.score - i)))}"></i>`).join('')}</span>`;
  const n = LEVELS[k].length;
  return `<span class="pc-strip" style="--n:${n}" aria-hidden="true">${LEVELS[k].map((_, i) => `<i style="--f:${m.kind === 'level' && i < m.lv ? 1 : 0}"></i>`).join('')}</span><span class="pc-strip-l" aria-hidden="true"><span>${LEVELS[k][0][0]}</span><span>${LEVELS[k][n - 1][0]}</span></span>`;
};
const picture = (k, m, id) => {
  const fr = fraction(k, m);
  const na = m.kind === 'na';
  if (k === 'l') {
    const a = fr * 2 * Math.PI, r = 26, cx = 32, cy = 32;
    const ex = f(cx + r * Math.sin(a)), ey = f(cy - r * Math.cos(a));
    return `<svg class="pc-pic" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" class="pc-pic-track${na ? ' na' : ''}"/>${na ? '' : `<path class="pc-pic-arc" d="M32 6A26 26 0 ${fr > 0.5 ? 1 : 0} 1 ${ex} ${ey}"/><line class="pc-pic-hand" x1="32" y1="32" x2="${ex}" y2="${ey}"/>`}<circle cx="32" cy="32" r="3" class="pc-pic-hub"/></svg>`;
  }
  if (k === 'p') {
    const lv = m.kind === 'level' ? m.lv : 0;
    return `<svg class="pc-pic" viewBox="0 0 64 64" aria-hidden="true">${[3, 2, 1].map((i) => `<circle cx="32" cy="32" r="${8 + i * 7.5}" class="pc-pic-ring${lv >= i ? ' on' : ''}"/>`).join('')}<circle cx="32" cy="32" r="5" class="pc-pic-hub"/></svg>`;
  }
  const n = m.kind === 'level' ? m.lv : m.kind === 'score' ? Math.max(1, Math.round(m.score / 3.4)) : 0;
  return `<svg class="pc-pic" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${C.s[1]}"/><stop offset="1" stop-color="${C.s[1]}" stop-opacity="0"/></linearGradient></defs><circle cx="12" cy="32" r="5" class="pc-pic-hub"/>${na ? '<path class="pc-pic-trail na" d="M20 32c8-6 14 6 22 0s12 6 18 0"/>' : Array.from({ length: n }, (_, i) => `<path class="pc-pic-trail" stroke="url(#${id})" d="M20 ${26 + i * 6 - (n - 1) * 3}c8-5 14 5 22 0s12 5 ${10 + fr * 10} 0"/>`).join('')}</svg>`;
};
const basis = (m) => (m.kind === 'na' ? '' : `<span class="pc-basis">${m.kind === 'score' ? '<i aria-hidden="true">●</i>Community' : '<i aria-hidden="true">●</i>'} ${m.basis}</span>`);
const back = (k, m) => {
  if (m.kind === 'score') return `<span class="pc-t">${TITLE[k]}, explained</span><span class="pc-explain">${EXPLAIN[k]}</span><span class="pc-score-l">Parfumo members rate it 0–10:</span>${strip(k, m)}<span class="pc-score-n"><b>${m.score}</b> average · ${m.basis.replace('Parfumo · ', '')}</span>`;
  return `<span class="pc-t">${TITLE[k]}, explained</span><span class="pc-explain">${EXPLAIN[k]}</span><span class="pc-levels">${LEVELS[k].map(([n, s], i) => `<span class="pc-lv${m.kind === 'level' && i === m.lv - 1 ? ' on' : ''}"><b>${n}</b>${s}${m.kind === 'level' && i === m.lv - 1 ? '<i>This one</i>' : ''}</span>`).join('')}</span>${m.kind === 'na' ? NA : ''}`;
};
const card = (k, m, o, id) => {
  const front = `<span class="pc-front">${o.ghost && m.kind !== 'na' ? `<span class="pc-ghost" aria-hidden="true">${m.kind === 'score' ? m.score : m.v.split(' ')[0]}</span>` : ''}<span class="pc-t">${ico(k, 18)}${TITLE[k]}</span><span class="pc-v">${value(m)}</span>${sub(m)}${o.strip ? strip(k, m) : ''}${o.pic ? picture(k, m, `${id}-${k}`) : ''}${o.basis ? basis(m) : ''}<span class="pc-hint">${o.hint || 'Tap for the scale'}</span></span>`;
  return `<button type="button" class="pc-card" data-card aria-expanded="false" aria-label="${TITLE[k]}: ${m.kind === 'na' ? 'not yet evaluated' : m.kind === 'score' ? `${m.score} out of 10` : m.v}. Show the scale" style="--c:${C[k][0]};--d:${C[k][1]}"><span class="pc-inner">${front}<span class="pc-back">${back(k, m)}<span class="pc-hint">Tap to turn back</span></span></span></button>`;
};
const cards = (st, o, id, cls = '') => `<div class="pc-cards ${cls}"${o.expand ? ' data-expand' : ''}${o.deck ? ' data-deck' : ''}>${['l', 'p', 's'].map((k) => card(k, STATES[st][k], o, id)).join('')}</div>${o.deck ? '<div class="pc-dots" aria-hidden="true"><i class="on"></i><i></i><i></i></div>' : ''}`;
const compactBar = (st, id) => `<div class="pc-bar">${['l', 'p', 's'].map((k) => { const m = STATES[st][k]; return `<button type="button" class="pc-seg" data-card aria-expanded="false" style="--c:${C[k][0]};--d:${C[k][1]}"><span class="pc-inner"><span class="pc-front"><span class="pc-t">${ico(k, 16)}${TITLE[k]}</span><span class="pc-v">${value(m)}</span>${m.kind === 'na' ? NA : `<span class="pc-sub">${m.sub}</span>`}</span><span class="pc-back">${back(k, m)}</span></span></button>`; }).join('')}</div>`;

const ideas = [
  { name: 'Real 3D flip', o: { flip3d: true }, note: 'The card turns over in 3D, like turning a real scent card, to show the scale on its back. Under reduced motion it simply cross-fades.' },
  { name: 'Little picture on each card', o: { pic: true, flip3d: true }, note: 'Each card gets its own small drawing in its colour: a clock arc for longevity, rings for projection, a trail for sillage. They fill to the answer and stay pale when it isn’t evaluated.' },
  { name: 'Scale strip on the front', o: { strip: true, flip3d: true }, note: 'A slim strip along the bottom shows the level without flipping: four steps for longevity, three for the others, ten ticks for a community score out of 10.' },
  { name: 'Hover peek', o: { peek: true }, note: 'On a computer the card lifts and the scale peeks up from the bottom when you hover; a tap still turns it fully. On phones the tap does it all.' },
  { name: 'Open in place', o: { expand: true, hint: 'Tap to open' }, note: 'Tap a card and it widens to show the explanation and the whole scale beside the answer; the other two shrink. Only one is open at a time.' },
  { name: 'Source on every card', o: { basis: true, flip3d: true }, note: 'Every answer says where it comes from: “Community · Parfumo, 8,450 ratings”, “Editorial wear test” or “Brand information”, in small print at the foot of the card. Builds trust.' },
  { name: 'Big ghost number', o: { ghost: true, flip3d: true }, note: 'The answer also sits behind the card as a big soft italic number or word, like the ghost names on the homepage and product page.' },
  { name: 'Swipe deck on phones', o: { deck: true, flip3d: true }, note: 'On phones the three cards become a swipeable deck with dots (one card at a time, big and readable). On a computer they stay side by side.' },
  { name: 'One compact band', o: {}, compact: true, note: 'The three cards joined into one slim tinted band, about half the height. Tap a part to turn it over.' },
  { name: 'Everything together', pick: true, o: { flip3d: true, pic: true, strip: true, basis: true, deck: true }, note: 'Recommended. 3D flip, the little picture, the scale strip on the front, the source on every card, and the swipe deck on phones.' },
];

const popup = (body) => `<div class="sn-head">
  <div class="sn-title"><p class="sd-pk">Scent profile</p><p class="sd-pt">${NAME}</p></div>
  <nav class="sn-icons" aria-label="Scent profile sections">${TABS.map((t, i) => `<span class="sn-tab${i === 2 ? ' is-current' : ''}"><span class="sn-ico"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">${ICON[t]}</svg></span><small>${t}</small></span>`).join('')}</nav>
  <span class="sn-x" aria-hidden="true">${x}</span></div><div class="sd-body pf-body">${body}</div>`;
const BADGE = {
  na: '',
  community: '<p class="pc-badge pc-badge--real">Real community scores · Parfumo, checked 2 Dec 2026 · no projection rating there</p>',
  sample: '<p class="pf-badge">Sample values · design preview only, not this perfume’s data</p>',
};
const frameBody = (d, i) => Object.keys(STATES).map((st) => `<div class="pc-state pc-state--${st}">${BADGE[st]}<div class="pc ${d.o.flip3d ? 'pc--3d' : ''} ${d.o.peek ? 'pc--peek' : ''} ${d.o.expand ? 'pc--expand' : ''} ${d.o.deck ? 'pc--deck' : ''} ${d.o.ghost ? 'pc--ghost' : ''}">${head}${d.compact ? compactBar(st, `i${i}${st}`) : cards(st, d.o, `i${i}${st}`)}${foot}</div></div>`).join('');

const nav = ideas.map((d, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${d.name}${d.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((d, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${d.name}</h2>${d.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${d.note}</p></div>
  <div class="pframe2"><div class="sd sn" data-frame>${popup(frameBody(d, i))}</div></div></section>`).join('\n');

writeFileSync(join(root, 'dev/performance-cards-10.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Performance cards, 10 improvements</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="product-page-ideas.css"><link rel="stylesheet" href="scent-dna-ideas.css"><link rel="stylesheet" href="scent-nav-ideas.css"><link rel="stylesheet" href="performance-ideas.css"><link rel="stylesheet" href="performance-cards.css">
</head>
<body data-view="community">
<!-- Generated by dev/tools/build-performance-cards.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Scent profile popup · Performance · flip cards, 10 improvements</span><a href="performance-ideas-10.html#idea-8">The original cards</a></header>
<main>
  <div class="study-intro"><div><h1>The flip cards,<br><em>made richer.</em></h1><p>Ten ways to improve the Performance cards. Every card turns: tap it. Switch the view at the top: Dior Homme Intense’s real community scores from Parfumo, the real “not yet evaluated” state, or sample values (made up, labelled).</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-device="desktop" aria-pressed="true">Desktop</button><button type="button" data-device="mobile" aria-pressed="false">Phone</button></div><div class="device-controls" role="group" aria-label="Data shown"><button type="button" data-view="community" aria-pressed="true">Community scores</button><button type="button" data-view="na" aria-pressed="false">Not yet</button><button type="button" data-view="sample" aria-pressed="false">Sample</button></div><button type="button" id="compare" aria-pressed="false">View all <span aria-hidden="true">↕</span></button><p>Local preview only. Nothing on the store changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Improvements">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Community scores: <a href="https://www.parfumo.com/Perfumes/Dior/Dior_Homme_Intense_2011">Parfumo, Dior Homme Intense (2011)</a>, checked 2 Dec 2026: longevity 8.2/10 (8,450 ratings), sillage 7.9/10 (8,376 ratings); Parfumo has no projection rating. Sample values are invented for the design only.</p>
</main>
<script src="product-page-ideas.js"></script><script src="performance-cards.js"></script>
</body></html>
`);
console.log('Wrote dev/performance-cards-10.html');
