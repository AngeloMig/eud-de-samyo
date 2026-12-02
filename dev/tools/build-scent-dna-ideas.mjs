// Builds dev/scent-dna-ideas-10.html: 10 redesigns of the scent profile popup's first
// section (Scent DNA, not scored yet), in the homepage / product page language
// (tint, crisp italic name, floating boxes, capsules, vial slots). Owner 2026-12-01.
// Notes are Stronger With You Intensely's listed notes by stage, as on the store;
// photos are the ones snippets/perfume-note-art.liquid already uses. No scores.
// Run: node dev/tools/build-scent-dna-ideas.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const U = (id) => `https://images.unsplash.com/photo-${id}?w=240&h=240&fit=crop&q=70&auto=format`;
const NAME = 'Stronger With You Intensely';
const BOTTLE = 'shop-images/samyo-armani-stronger-with-you-intensely.webp';
const T = { bg: '#F1D2C6', accent: '#E7B9A8', ink: '#3B1A14' }; // homepage showcase colours for this perfume
const STAGES = [
  { key: 'top', label: 'Opening', hint: 'First impression', notes: [{ n: 'Pink pepper', img: '../assets/sample-scent-pepper.webp', c: '#D9826F' }, { n: 'Chestnut', img: U('1758107957614-67c266119a1d'), c: '#8E674C' }] },
  { key: 'mid', label: 'Heart', hint: 'As it settles', notes: [{ n: 'Lavender', img: '../assets/sample-scent-lavender.webp', c: '#AE9BD8' }, { n: 'Sage', img: U('1726921300257-e42a9c4c5dc8'), c: '#A9B89A' }] },
  { key: 'base', label: 'Dry-down', hint: 'What stays', notes: [{ n: 'Vanilla', img: '../assets/sample-scent-vanilla.webp', c: '#F0CC92' }, { n: 'Amberwood', img: U('1631624406592-f599694e6b2c'), c: '#C98F4E' }] },
];
const ALL = STAGES.flatMap((s) => s.notes.map((n) => ({ ...n, stage: s.label })));
const pad = (i) => String(i + 1).padStart(2, '0');
const arrow = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const x = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>';
const pending = '<p class="sd-pending"><span aria-hidden="true"></span>Not scored yet: these are its listed notes, by stage.</p>';
const head = (h = `What ${NAME} <em>smells like</em>`) => `<div class="sd-head"><p class="sd-kicker">Scent DNA</p><h3 class="sd-h">${h}</h3><p class="sd-lede">Its notes, by stage. The character profile comes once we have assessed it.</p></div>`;
const photo = (n, size = 44) => `<img class="sd-photo" src="${n.img}" alt="" width="${size}" height="${size}" loading="lazy">`;
const chip = (n) => `<span class="sd-chip">${photo(n, 30)}${n.n}</span>`;
const popup = (body) => `<div class="sd-pop-head"><div><p class="sd-pk">Scent profile</p><p class="sd-pt">${NAME}</p></div><span class="sd-tabs" aria-hidden="true"><b>Scent DNA</b><i>Notes</i><i>Performance</i><i>Best for</i><i>For you</i></span><span class="sd-x" aria-hidden="true">${x}</span></div><div class="sd-body">${body}</div>`;

const ideas = [
  { name: 'Notes rising from the bottle', pick: true,
    note: 'Recommended. The product page’s bottle on its own tint, with the homepage’s crisp italic name behind it. The notes sit around the bottle at three heights: opening by the cap, heart mid-bottle, dry-down at the base. You see the scent the way it unfolds.',
    body: () => `<div class="d1">${head()}<div class="d1-stage" style="--bg:${T.bg};--accent:${T.accent};--ink:${T.ink}"><p class="d1-ghost" aria-hidden="true">Stronger</p><img class="d1-bottle" src="${BOTTLE}" alt="${NAME} bottle" width="300" height="300">${STAGES.map((s, i) => `<div class="d1-tier d1-tier--${s.key}"><p class="d1-label"><b>${s.label}</b> ${s.hint}</p><div class="d1-notes">${s.notes.map(chip).join('')}</div></div>`).join('')}</div>${pending}</div>` },
  { name: 'The pyramid', note: 'The classic perfumer’s pyramid, done in the brand’s fine lines and serif: narrow opening at the top, wider heart, broad dry-down at the base. Instantly familiar to perfume lovers.',
    body: () => `<div class="d2">${head()}<div class="d2-pyr">${STAGES.map((s, i) => `<div class="d2-tier" style="--w:${46 + i * 27}%;--c:${s.notes[0].c}"><p class="d2-l">${s.label}</p><p class="d2-n">${s.notes.map((n) => `<em>${n.n}</em>`).join('<span aria-hidden="true"> · </span>')}</p></div>`).join('')}</div>${pending}</div>` },
  { name: 'Three vials', note: 'The decant brand in a picture: three vials like the ones you sell, the liquid deepening from opening to dry-down, each label carrying its notes. Ties the scent profile to “try it in 1 ml”.',
    body: () => `<div class="d3">${head()}<div class="d3-vials">${STAGES.map((s, i) => `<div class="d3-vial" style="--fill:${['#F6E3DA', '#E7B9A8', '#B9776A'][i]};--h:${62 + i * 12}%"><span class="d3-cap" aria-hidden="true"></span><span class="d3-glass" aria-hidden="true"><span></span></span><div class="d3-label"><p>${pad(i)} · ${s.label}</p>${s.notes.map((n) => `<em>${n.n}</em>`).join('')}</div></div>`).join('')}</div>${pending}</div>` },
  { name: 'From spray to skin', note: 'A horizontal journey: a line that warms in colour from left to right, three moments on it (“when you spray”, “as it settles”, “what stays”), each with its note photos. No times promised.',
    body: () => `<div class="d4">${head()}<div class="d4-line" aria-hidden="true"></div><ol class="d4-steps">${STAGES.map((s) => `<li><span class="d4-dot" aria-hidden="true"></span><p class="d4-when">${s.hint}</p><p class="d4-stage">${s.label}</p><div class="d4-notes">${s.notes.map((n) => `<span>${photo(n, 64)}<em>${n.n}</em></span>`).join('')}</div></li>`).join('')}</ol>${pending}</div>` },
  { name: 'Note portraits', note: 'Big round photos of each ingredient, like the homepage’s note ribbon, grouped by stage. The most sensory version: you almost smell the pepper.',
    body: () => `<div class="d5">${head()}<div class="d5-groups">${STAGES.map((s) => `<div class="d5-group"><p class="d5-l">${s.label}</p><div class="d5-row">${s.notes.map((n) => `<figure>${photo(n, 120)}<figcaption>${n.n}</figcaption></figure>`).join('')}</div></div>`).join('')}</div>${pending}</div>` },
  { name: 'Editorial spread', note: 'Magazine style: large 01 / 02 / 03, the note names set big in italic serif, thin rules, and the crisp name across the back. Calm and premium; text only.',
    body: () => `<div class="d6" style="--accent:${T.accent};--ink:${T.ink}"><p class="d6-ghost" aria-hidden="true">Intensely</p>${head()}<div class="d6-cols">${STAGES.map((s, i) => `<div class="d6-col"><p class="d6-num">${pad(i)}</p><p class="d6-l">${s.label} <span>${s.hint}</span></p>${s.notes.map((n) => `<p class="d6-n">${n.n}</p>`).join('')}</div>`).join('')}</div>${pending}</div>` },
  { name: 'Scent wheel', note: 'A ring in three soft arcs, one per stage, with the bottle in the middle and the notes around it. Reads like the brand’s “scent aura”, but without implying any scores.',
    body: () => `<div class="d7">${head()}<div class="d7-wheel" style="--a:${STAGES[0].notes[0].c};--b:${STAGES[1].notes[0].c};--c:${STAGES[2].notes[0].c}"><span class="d7-ring" aria-hidden="true"></span><img class="d7-bottle" src="${BOTTLE}" alt="${NAME} bottle" width="160" height="160">${ALL.map((n, i) => { const a = (i / ALL.length) * 360 - 60; const r = 46; return `<span class="d7-note" style="--x:${50 + r * Math.cos((a * Math.PI) / 180)}%;--y:${50 + r * Math.sin((a * Math.PI) / 180)}%">${photo(n, 40)}<em>${n.n}</em><small>${n.stage}</small></span>`; }).join('')}${STAGES.map((s, i) => `<span class="d7-arc d7-arc--${i}" aria-hidden="true">${s.label}</span>`).join('')}</div>${pending}</div>` },
  { name: 'Frosted layers', note: 'Three frosted glass cards stacked and offset (the header’s glass), over soft colour clouds made from the notes. Each card is one stage. Dreamy and very on-brand.',
    body: () => `<div class="d8">${head()}<div class="d8-stack">${ALL.map((n, i) => `<span class="d8-cloud" style="--c:${n.c};--x:${[10, 70, 30, 85, 15, 60][i]}%;--y:${[15, 10, 50, 55, 85, 90][i]}%" aria-hidden="true"></span>`).join('')}${STAGES.map((s, i) => `<div class="d8-card" style="--i:${i}"><p class="d8-l">${s.label}<span>${s.hint}</span></p><div class="d8-notes">${s.notes.map(chip).join('')}</div></div>`).join('')}</div>${pending}</div>` },
  { name: 'Apothecary shelf', note: 'Each note as a small labelled jar on a shelf, one shelf per stage. Playful and tactile, like the perfumer’s workbench; tints come from the ingredients.',
    body: () => `<div class="d9">${head()}<div class="d9-shelves">${STAGES.map((s) => `<div class="d9-shelf"><p class="d9-l">${s.label}</p><div class="d9-jars">${s.notes.map((n) => `<span class="d9-jar" style="--c:${n.c}"><span class="d9-lid" aria-hidden="true"></span><span class="d9-body">${photo(n, 46)}</span><em>${n.n}</em></span>`).join('')}</div></div>`).join('')}</div>${pending}</div>` },
  { name: 'One-line story', note: 'The notes become one sentence, set large in serif with each note underlined in its colour, and a three-part colour strip under it. The fastest read; works beautifully on phones.',
    body: () => `<div class="d10"><p class="sd-kicker">Scent DNA</p><p class="d10-story">Opens with ${STAGES[0].notes.map((n) => `<em style="--c:${n.c}">${n.n.toLowerCase()}</em>`).join(' and ')}, settles into ${STAGES[1].notes.map((n) => `<em style="--c:${n.c}">${n.n.toLowerCase()}</em>`).join(' and ')}, and dries down to ${STAGES[2].notes.map((n) => `<em style="--c:${n.c}">${n.n.toLowerCase()}</em>`).join(' and ')}.</p><div class="d10-strip" aria-hidden="true">${STAGES.map((s) => `<span style="--a:${s.notes[0].c};--b:${s.notes[1].c}"><b>${s.label}</b></span>`).join('')}</div>${pending}</div>` },
];

const nav = ideas.map((d, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${d.name}${d.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((d, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${d.name}</h2>${d.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${d.note}</p></div>
  <div class="pframe2"><div class="sd">${popup(d.body())}</div></div></section>`).join('\n');

writeFileSync(join(root, 'dev/scent-dna-ideas-10.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Scent DNA, 10 designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="product-page-ideas.css"><link rel="stylesheet" href="scent-dna-ideas.css">
</head>
<body>
<!-- Generated by dev/tools/build-scent-dna-ideas.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Scent profile popup · Scent DNA · 10 designs</span><a href="product.html#scent-dna">Current popup ${arrow}</a></header>
<main>
  <div class="study-intro"><div><h1>Scent DNA,<br><em>ten ways.</em></h1><p>The first section of the scent profile popup, redesigned in the language of the homepage and product page. Each uses Stronger With You Intensely’s listed notes by stage, and keeps the honest “not scored yet” until it has been assessed.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-device="desktop" aria-pressed="true">Desktop</button><button type="button" data-device="mobile" aria-pressed="false">Phone</button></div><button type="button" id="compare" aria-pressed="false">View all <span aria-hidden="true">↕</span></button><p>Local preview only. Nothing on the store changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Designs">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Notes: Opening pink pepper, chestnut · Heart lavender, sage · Dry-down vanilla, amberwood (as listed on the store). Note photos are the ones the theme already uses. Stage hints (“first impression”, “as it settles”, “what stays”) describe the stages, not this perfume.</p>
</main>
<script src="product-page-ideas.js"></script>
</body></html>
`);
console.log('Wrote dev/scent-dna-ideas-10.html');
