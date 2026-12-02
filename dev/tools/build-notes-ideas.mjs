// Builds dev/notes-ideas-10.html: 10 redesigns of the scent profile popup's Notes
// section ("How … unfolds on skin"), owner 2026-12-02. Stronger With You Intensely's
// listed notes by stage; the stage descriptions are the theme's existing generic ones
// (about the stage, not this perfume). Interactions: dev/notes-ideas.js.
// Run: node dev/tools/build-notes-ideas.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const U = (id) => `https://images.unsplash.com/photo-${id}?w=400&h=400&fit=crop&q=70&auto=format`;
const NAME = 'Stronger With You Intensely';
const BOTTLE = 'shop-images/samyo-armani-stronger-with-you-intensely.webp';
const S = [
  { label: 'Opening', tier: 'Top notes', when: 'First impression', desc: 'What you smell first: the brightest, lightest notes, quick to fade.', c: '#F3D9CF', d: '#D9826F', notes: [['Pink pepper', '../assets/sample-scent-pepper.webp'], ['Chestnut', U('1758107957614-67c266119a1d')]] },
  { label: 'Heart', tier: 'Middle notes', when: 'As it settles', desc: 'The character that comes through as the opening fades.', c: '#E4DDF0', d: '#9C86C9', notes: [['Lavender', '../assets/sample-scent-lavender.webp'], ['Sage', U('1726921300257-e42a9c4c5dc8')]] },
  { label: 'Dry-down', tier: 'Base notes', when: 'What stays', desc: 'The deeper notes that tend to stay on skin and clothes.', c: '#F2E3C9', d: '#C98F4E', notes: [['Vanilla', '../assets/sample-scent-vanilla.webp'], ['Amberwood', U('1631624406592-f599694e6b2c')]] },
];
const pad = (i) => String(i + 1).padStart(2, '0');
const x = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>';
const img = (src, s) => `<img class="nt-photo" src="${src}" alt="" width="${s}" height="${s}" loading="lazy">`;
const head = `<div class="nt-head"><p class="sd-kicker">The notes</p><h3 class="sd-h">How ${NAME} <em>unfolds on skin</em></h3></div>`;
const foot = '<p class="nt-foot">How long each stage lasts depends on the perfume, your skin and the weather.</p>';
const popup = (body) => `<div class="sd-pop-head"><div><p class="sd-pk">Scent profile</p><p class="sd-pt">${NAME}</p></div><span class="sd-tabs" aria-hidden="true"><i>Scent DNA</i><b>Notes</b><i>Performance</i><i>Best for</i><i>For you</i></span><span class="sd-x" aria-hidden="true">${x}</span></div><div class="sd-body nt-body">${body}</div>`;
const switcher = (cls = 'nt-switch') => `<div class="${cls}" role="tablist" aria-label="Stages">${S.map((s, i) => `<button type="button" role="tab" data-stage="${i}" aria-selected="${i === 0}"${i === 0 ? ' class="is-on"' : ''}>${s.label}</button>`).join('')}</div>`;

const ideas = [
  { name: 'Stage switcher', pick: true, note: 'Recommended for the popup. One stage at a time: a three-part switch (Opening · Heart · Dry-down), big ingredient photos and the stage in large serif, on the stage’s own soft colour. Compact, clear, and different from the Scent DNA bottle.',
    body: () => `<div class="n1" data-group>${head}${switcher()}<div class="n1-panels">${S.map((s, i) => `<div class="n1-panel${i === 0 ? ' is-on' : ''}" data-panel="${i}" style="--c:${s.c};--d:${s.d}"><div class="n1-copy"><p class="n1-tier">${pad(i)} · ${s.tier} · ${s.when}</p><p class="n1-stage">${s.label}</p><p class="n1-desc">${s.desc}</p></div><div class="n1-notes">${s.notes.map(([n, src]) => `<figure>${img(src, 150)}<figcaption>${n}</figcaption></figure>`).join('')}</div></div>`).join('')}</div>${foot}</div>` },
  { name: 'Swipe cards', note: 'Three tall tinted cards in a row you swipe through, one per stage, each with its photos stacked. Feels like flipping through scent strips.',
    body: () => `<div class="n2">${head}<div class="n2-row">${S.map((s, i) => `<article class="n2-card" style="--c:${s.c};--d:${s.d}"><p class="n2-num">${pad(i)}</p><p class="n2-stage">${s.label}</p><p class="n2-tier">${s.tier}</p><div class="n2-photos">${s.notes.map(([n, src]) => `<span>${img(src, 92)}<em>${n}</em></span>`).join('')}</div><p class="n2-desc">${s.desc}</p></article>`).join('')}</div>${foot}</div>` },
  { name: 'Accordion', note: 'Three large serif rows; open one to see its notes and description. Quick to scan, takes little height, and works perfectly on phones.',
    body: () => `<div class="n3" data-group>${head}<div class="n3-list">${S.map((s, i) => `<div class="n3-row${i === 0 ? ' is-on' : ''}" data-panel="${i}" style="--d:${s.d}"><button type="button" class="n3-btn" data-stage="${i}" aria-expanded="${i === 0}"><span class="n3-num">${pad(i)}</span><span class="n3-stage">${s.label}</span><span class="n3-names">${s.notes.map((n) => n[0]).join(' · ')}</span><span class="n3-plus" aria-hidden="true">+</span></button><div class="n3-open"><div class="n3-photos">${s.notes.map(([n, src]) => `<figure>${img(src, 110)}<figcaption>${n}</figcaption></figure>`).join('')}</div><p>${s.desc}</p></div></div>`).join('')}</div>${foot}</div>` },
  { name: 'Film strip', note: 'Each stage is a horizontal strip: label on the left, its ingredient photos running across like frames of film, a colour band underneath that warms from top to bottom.',
    body: () => `<div class="n4">${head}${S.map((s, i) => `<div class="n4-strip" style="--c:${s.c};--d:${s.d}"><div class="n4-label"><p>${pad(i)}</p><b>${s.label}</b><small>${s.tier}</small></div><div class="n4-frames">${s.notes.map(([n, src]) => `<figure>${img(src, 130)}<figcaption>${n}</figcaption></figure>`).join('')}<p class="n4-desc">${s.desc}</p></div></div>`).join('')}${foot}</div>` },
  { name: 'Scent dial', note: 'A half-moon dial from “first spray” to “what stays”; choose a stage and the needle swings to it while its notes appear beside it. A tactile, watch-like moment.',
    body: () => `<div class="n5" data-group>${head}<div class="n5-wrap"><div class="n5-dial" aria-hidden="true"><span class="n5-arc"></span><span class="n5-needle"></span><span class="n5-hub"></span><span class="n5-l n5-l--0">First spray</span><span class="n5-l n5-l--2">What stays</span></div><div class="n5-side">${switcher('nt-switch nt-switch--sm')}${S.map((s, i) => `<div class="n5-panel${i === 0 ? ' is-on' : ''}" data-panel="${i}"><p class="n1-stage">${s.label}</p><p class="n1-desc">${s.desc}</p><div class="n5-notes">${s.notes.map(([n, src]) => `<span>${img(src, 64)}<em>${n}</em></span>`).join('')}</div></div>`).join('')}</div></div>${foot}</div>` },
  { name: 'Polaroid collage', note: 'The notes as tilted instant photos pinned in three loose groups, captioned in the product page’s script handwriting. Warm and personal, like a scent diary.',
    body: () => `<div class="n6">${head}<div class="n6-board">${S.map((s, i) => `<div class="n6-group"><p class="n6-stage">${s.label}<small>${s.when}</small></p>${s.notes.map(([n, src], k) => `<figure class="n6-pol" style="--r:${[-5, 4, -2, 6, -4, 3][i * 2 + k]}deg">${img(src, 150)}<figcaption>${n}</figcaption></figure>`).join('')}</div>`).join('')}</div>${foot}</div>` },
  { name: 'Colour river', note: 'One wide band of colour flowing from the opening’s pink to the dry-down’s amber, with the ingredients floating along it where they belong. The whole journey in one picture.',
    body: () => `<div class="n7">${head}<div class="n7-river" style="--a:${S[0].d};--b:${S[1].d};--c:${S[2].d}"><span class="n7-band" aria-hidden="true"></span>${S.flatMap((s, i) => s.notes.map(([n, src], k) => `<span class="n7-note" style="--x:${8 + i * 33 + k * 16}%;--y:${k ? 64 : 22}%">${img(src, 74)}<em>${n}</em></span>`)).join('')}${S.map((s, i) => `<span class="n7-stage" style="--x:${8 + i * 33}%">${s.label}</span>`).join('')}</div>${foot}</div>` },
  { name: 'Bottle that drains', note: 'Pick a stage and a tall vial beside it shows how far along the wear you are: full at the opening, half in the heart, a little left at the dry-down. Ties back to the decants.',
    body: () => `<div class="n8" data-group>${head}<div class="n8-wrap"><div class="n8-vial" aria-hidden="true"><span class="n8-cap"></span><span class="n8-glass"><span class="n8-fill"></span></span></div><div class="n8-side">${switcher('nt-switch nt-switch--sm')}${S.map((s, i) => `<div class="n5-panel${i === 0 ? ' is-on' : ''}" data-panel="${i}"><p class="n1-tier">${pad(i)} · ${s.tier}</p><p class="n1-stage">${s.label}</p><p class="n1-desc">${s.desc}</p><div class="n5-notes">${s.notes.map(([n, src]) => `<span>${img(src, 76)}<em>${n}</em></span>`).join('')}</div></div>`).join('')}</div></div>${foot}</div>` },
  { name: 'Three columns, one glance', note: 'Everything at once, no clicking: three equal columns with a tinted header, two photos each and the description. The simplest and most scannable.',
    body: () => `<div class="n9">${head}<div class="n9-cols">${S.map((s, i) => `<div class="n9-col" style="--c:${s.c};--d:${s.d}"><div class="n9-top"><p>${pad(i)} · ${s.tier}</p><b>${s.label}</b></div><div class="n9-photos">${s.notes.map(([n, src]) => `<figure>${img(src, 96)}<figcaption>${n}</figcaption></figure>`).join('')}</div><p class="n9-desc">${s.desc}</p></div>`).join('')}</div>${foot}</div>` },
  { name: 'Editorial lines', note: 'Three huge serif lines with small round photos set inline between the words: “Opens with ⦿ pink pepper and ⦿ chestnut…”. Typographic, elegant, quick to read.',
    body: () => `<div class="n10">${head}${S.map((s, i) => `<div class="n10-line"><p class="n10-l">${pad(i)} · ${s.label}</p><p class="n10-text">${s.notes.map(([n, src]) => `${img(src, 52)}<em>${n}</em>`).join(' <span>and</span> ')}</p><p class="n10-desc">${s.desc}</p></div>`).join('')}${foot}</div>` },
];

const nav = ideas.map((d, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${d.name}${d.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((d, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${d.name}</h2>${d.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${d.note}</p></div>
  <div class="pframe2"><div class="sd" data-frame>${popup(d.body())}</div></div></section>`).join('\n');

writeFileSync(join(root, 'dev/notes-ideas-10.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Notes section, 10 designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Instrument+Sans:wght@400;500;600&family=Mrs+Saint+Delafield&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="product-page-ideas.css"><link rel="stylesheet" href="scent-dna-ideas.css"><link rel="stylesheet" href="notes-ideas.css">
</head>
<body>
<!-- Generated by dev/tools/build-notes-ideas.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Scent profile popup · Notes · 10 designs</span><a href="scent-nav-ideas-10.html">Navigation ideas</a></header>
<main>
  <div class="study-intro"><div><h1>The notes,<br><em>ten ways.</em></h1><p>The second section of the scent profile popup, redesigned. Each uses Stronger With You Intensely’s listed notes by stage and the theme’s existing photos. Several are interactive: try the switches and rows.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-device="desktop" aria-pressed="true">Desktop</button><button type="button" data-device="mobile" aria-pressed="false">Phone</button></div><button type="button" id="compare" aria-pressed="false">View all <span aria-hidden="true">↕</span></button><p>Local preview only. Nothing on the store changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Designs">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Stage descriptions are the theme’s existing, general ones; they describe what each stage is, not this perfume. No timings are claimed.</p>
</main>
<script src="product-page-ideas.js"></script><script src="notes-ideas.js"></script>
</body></html>
`);
console.log('Wrote dev/notes-ideas-10.html');
