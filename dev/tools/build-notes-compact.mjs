// Builds dev/notes-compact-10.html: 10 COMPACT Notes section ideas with small circle
// photos (owner 2026-12-02), inside the scent profile popup with the chosen navigation
// (nav study #5, icon tabs; Notes current). Stronger With You Intensely's listed notes;
// generic stage descriptions only. Run: node dev/tools/build-notes-compact.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const U = (id) => `https://images.unsplash.com/photo-${id}?w=160&h=160&fit=crop&q=70&auto=format`;
const NAME = 'Stronger With You Intensely';
const S = [
  { label: 'Opening', tier: 'Top', when: 'First impression', c: '#F3D9CF', d: '#D9826F', notes: [['Pink pepper', '../assets/sample-scent-pepper.webp'], ['Chestnut', U('1758107957614-67c266119a1d')]] },
  { label: 'Heart', tier: 'Middle', when: 'As it settles', c: '#E4DDF0', d: '#9C86C9', notes: [['Lavender', '../assets/sample-scent-lavender.webp'], ['Sage', U('1726921300257-e42a9c4c5dc8')]] },
  { label: 'Dry-down', tier: 'Base', when: 'What stays', c: '#F2E3C9', d: '#C98F4E', notes: [['Vanilla', '../assets/sample-scent-vanilla.webp'], ['Amberwood', U('1631624406592-f599694e6b2c')]] },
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
const dot = (src, s = 36, cls = 'nc-dot') => `<img class="${cls}" src="${src}" alt="" width="${s}" height="${s}" loading="lazy">`;
const nchip = ([n, src], s = 30) => `<span class="nc-chip">${dot(src, s)}${n}</span>`;
const head = `<div class="nc-head"><p class="sd-kicker">The notes</p><h3 class="nc-h">How ${NAME} <em>unfolds on skin</em></h3></div>`;
const foot = '<p class="nc-foot">How long each stage lasts depends on the perfume, your skin and the weather.</p>';
const popup = (body) => `<div class="sn-head">
  <div class="sn-title"><p class="sd-pk">Scent profile</p><p class="sd-pt">${NAME}</p></div>
  <nav class="sn-icons" aria-label="Scent profile sections">${TABS.map((t, i) => `<span class="sn-tab${i === 1 ? ' is-current' : ''}"><span class="sn-ico"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">${ICON[t]}</svg></span><small>${t}</small></span>`).join('')}</nav>
  <span class="sn-x" aria-hidden="true">${x}</span></div><div class="sd-body nc-body">${body}</div>`;
const switcher = `<div class="nc-switch" role="tablist" aria-label="Stages">${S.map((s, i) => `<button type="button" role="tab" data-stage="${i}" aria-selected="${i === 0}"${i === 0 ? ' class="is-on"' : ''}><i style="--d:${s.d}"></i>${s.label}</button>`).join('')}</div>`;

const ideas = [
  { name: 'Three tidy rows', pick: true, note: 'Recommended. One row per stage: the stage in small capitals on a soft colour dot, then the notes as little photo chips. Everything in about 150px, easy to scan, nothing to click.',
    body: () => `<div class="c1">${head}<div class="c1-rows">${S.map((s) => `<div class="c1-row"><p class="c1-l"><i style="--d:${s.d}"></i>${s.label}<small>${s.when}</small></p><div class="c1-notes">${s.notes.map((n) => nchip(n)).join('')}</div></div>`).join('')}</div>${foot}</div>` },
  { name: 'Timeline with stops', note: 'A thin line with three stops; under each stop, its notes as small circles with names. The journey reads left to right in one band.',
    body: () => `<div class="c2">${head}<div class="c2-line" aria-hidden="true"></div><ol class="c2-stops">${S.map((s) => `<li style="--d:${s.d}"><span class="c2-stop" aria-hidden="true"></span><p class="c2-l">${s.label}</p><div class="c2-notes">${s.notes.map(([n, src]) => `<span>${dot(src, 40)}<em>${n}</em></span>`).join('')}</div></li>`).join('')}</ol>${foot}</div>` },
  { name: 'Overlapping circles', note: 'Each stage shows its two notes as overlapping circles (like an avatar group) with the names beside them. Three neat columns, very compact.',
    body: () => `<div class="c3">${head}<div class="c3-cols">${S.map((s) => `<div class="c3-col" style="--c:${s.c}"><div class="c3-stack">${s.notes.map(([, src]) => dot(src, 48)).join('')}</div><div><p class="c3-l">${s.label}</p><p class="c3-n">${s.notes.map((n) => n[0]).join(' · ')}</p></div></div>`).join('')}</div>${foot}</div>` },
  { name: 'Mini switch + chips', note: 'A small three-part switch, and one line of note chips under it. The smallest footprint; one stage at a time.',
    body: () => `<div class="c4" data-group>${head}${switcher}${S.map((s, i) => `<div class="c4-panel${i === 0 ? ' is-on' : ''}" data-panel="${i}"><div class="c1-notes">${s.notes.map((n) => nchip(n, 34)).join('')}</div><p class="c4-when">${s.when}</p></div>`).join('')}${foot}</div>` },
  { name: 'Notes on a colour bar', note: 'A slim gradient bar from pink to amber with the six notes sitting on it as small circles, names underneath, stages marked below. One picture of the whole wear.',
    body: () => `<div class="c5">${head}<div class="c5-bar" style="--a:${S[0].d};--b:${S[1].d};--c:${S[2].d}"><span class="c5-grad" aria-hidden="true"></span>${S.flatMap((s, i) => s.notes.map(([n, src], k) => `<span class="c5-note" style="--x:${8 + i * 33 + k * 17}%">${dot(src, 38)}<em>${n}</em></span>`)).join('')}</div><div class="c5-stages">${S.map((s) => `<span>${s.label}</span>`).join('')}</div>${foot}</div>` },
  { name: 'Three small tinted cards', note: 'Three short cards side by side in each stage’s tint, two circles and the names in each. Feels like the product page’s set cards, scaled down.',
    body: () => `<div class="c6">${head}<div class="c6-cards">${S.map((s, i) => `<div class="c6-card" style="--c:${s.c};--d:${s.d}"><p class="c6-l">${pad(i)} · ${s.label}</p>${s.notes.map(([n, src]) => `<p class="c6-n">${dot(src, 30)}${n}</p>`).join('')}</div>`).join('')}</div>${foot}</div>` },
  { name: 'One sentence, tiny photos', note: 'The whole story in one line of serif, with tiny round photos before each note: “Opens with ⦿ pink pepper and ⦿ chestnut, …”. The most compact of all.',
    body: () => `<div class="c7">${head}<p class="c7-text">Opens with ${S[0].notes.map(([n, src]) => `<span>${dot(src, 26)}<em>${n.toLowerCase()}</em></span>`).join(' and ')}, settles into ${S[1].notes.map(([n, src]) => `<span>${dot(src, 26)}<em>${n.toLowerCase()}</em></span>`).join(' and ')}, and dries down to ${S[2].notes.map(([n, src]) => `<span>${dot(src, 26)}<em>${n.toLowerCase()}</em></span>`).join(' and ')}.</p>${foot}</div>` },
  { name: 'Slim vertical timeline', note: 'Today’s timeline idea, made compact: a thin line with three dots down the left, each stage on one line with its little photo chips beside it.',
    body: () => `<div class="c8">${head}<ol class="c8-list">${S.map((s) => `<li style="--d:${s.d}"><span class="c8-dot" aria-hidden="true"></span><p class="c8-l">${s.label} <small>${s.tier} notes</small></p><div class="c1-notes">${s.notes.map((n) => nchip(n, 28)).join('')}</div></li>`).join('')}</ol>${foot}</div>` },
  { name: 'Constellations', note: 'Each stage is a small cluster: its two photos joined by a fine line around the stage name, like a tiny star map. Playful but still compact.',
    body: () => `<div class="c9">${head}<div class="c9-row">${S.map((s) => `<div class="c9-cluster" style="--d:${s.d}"><svg class="c9-lines" viewBox="0 0 160 110" aria-hidden="true"><path d="M34 30 L80 62 L126 34"/></svg>${s.notes.map(([n, src], k) => `<span class="c9-n c9-n--${k}">${dot(src, 44)}<em>${n}</em></span>`).join('')}<p class="c9-l">${s.label}</p></div>`).join('')}</div>${foot}</div>` },
  { name: 'Little tile grid', note: 'Six small tiles, one per note: circle photo, name and a coloured stage tag. A legend on top says which colour is which stage.',
    body: () => `<div class="c10">${head}<p class="c10-legend">${S.map((s) => `<span><i style="--d:${s.d}"></i>${s.label}</span>`).join('')}</p><div class="c10-grid">${S.flatMap((s) => s.notes.map(([n, src]) => `<div class="c10-tile" style="--c:${s.c};--d:${s.d}">${dot(src, 40)}<span><em>${n}</em><small>${s.label}</small></span></div>`)).join('')}</div>${foot}</div>` },
];

const nav = ideas.map((d, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${d.name}${d.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((d, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${d.name}</h2>${d.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${d.note}</p></div>
  <div class="pframe2"><div class="sd sn" data-frame>${popup(d.body())}</div></div></section>`).join('\n');

writeFileSync(join(root, 'dev/notes-compact-10.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Notes, 10 compact ideas</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="product-page-ideas.css"><link rel="stylesheet" href="scent-dna-ideas.css"><link rel="stylesheet" href="scent-nav-ideas.css"><link rel="stylesheet" href="notes-compact.css">
</head>
<body>
<!-- Generated by dev/tools/build-notes-compact.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Scent profile popup · Notes · 10 compact ideas</span><a href="notes-ideas-10.html">First 10 Notes ideas</a></header>
<main>
  <div class="study-intro"><div><h1>The notes,<br><em>small and neat.</em></h1><p>Ten compact ways to show the notes by stage, with little circle photos, in the brand’s serif, small capitals and soft tints. Each sits under your chosen icon-tab navigation.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-device="desktop" aria-pressed="true">Desktop</button><button type="button" data-device="mobile" aria-pressed="false">Phone</button></div><button type="button" id="compare" aria-pressed="false">View all <span aria-hidden="true">↕</span></button><p>Local preview only. Nothing on the store changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Ideas">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Notes: Opening pink pepper, chestnut · Heart lavender, sage · Dry-down vanilla, amberwood (as listed). Stage hints describe the stages, not this perfume; no timings claimed.</p>
</main>
<script src="product-page-ideas.js"></script><script src="notes-ideas.js"></script>
</body></html>
`);
console.log('Wrote dev/notes-compact-10.html');
