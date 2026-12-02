// Builds dev/scent-nav-ideas-10.html: 10 navigation designs for the scent profile
// popup (owner 2026-12-02). Each frame = the popup with the chosen Scent DNA design
// (study #1, "notes rising from the bottle") underneath. Tabs are clickable
// (dev/scent-nav-ideas.js). Notes: Stronger With You Intensely, as listed on the store.
// Run: node dev/tools/build-scent-nav-ideas.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const U = (id) => `https://images.unsplash.com/photo-${id}?w=240&h=240&fit=crop&q=70&auto=format`;
const NAME = 'Stronger With You Intensely';
const BOTTLE = 'shop-images/samyo-armani-stronger-with-you-intensely.webp';
const STAGES = [
  { key: 'top', label: 'Opening', hint: 'First impression', notes: [['Pink pepper', '../assets/sample-scent-pepper.webp'], ['Chestnut', U('1758107957614-67c266119a1d')]] },
  { key: 'mid', label: 'Heart', hint: 'As it settles', notes: [['Lavender', '../assets/sample-scent-lavender.webp'], ['Sage', U('1726921300257-e42a9c4c5dc8')]] },
  { key: 'base', label: 'Dry-down', hint: 'What stays', notes: [['Vanilla', '../assets/sample-scent-vanilla.webp'], ['Amberwood', U('1631624406592-f599694e6b2c')]] },
];
const TABS = ['Scent DNA', 'Notes', 'Performance', 'Best for', 'For you'];
const ICON = {
  'Scent DNA': '<path d="M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9M9 6.5h6M9 17.5h6"/>',
  Notes: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11Z"/>',
  Performance: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  'Best for': '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"/>',
  'For you': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
};
const ico = (t, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${ICON[t]}</svg>`;
const x = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>';
const chev = (d) => `<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="${d === 'l' ? 'm12 5-5 5 5 5' : d === 'd' ? 'm5 8 5 5 5-5' : 'm8 5 5 5-5 5'}"/></svg>`;
const pad = (i) => String(i + 1).padStart(2, '0');
const close = `<span class="sn-x" aria-hidden="true">${x}</span>`;
const title = `<div class="sn-title"><p class="sd-pk">Scent profile</p><p class="sd-pt">${NAME}</p></div>`;
const tab = (t, i, inner = t, cls = 'sn-tab') => `<button type="button" class="${cls}${i === 0 ? ' is-current' : ''}" data-tab="${i}"${i === 0 ? ' aria-current="true"' : ''}>${inner}</button>`;
const tabs = (cls, inner = (t) => t, btn = 'sn-tab') => `<nav class="${cls}" aria-label="Scent profile sections" data-nav>${TABS.map((t, i) => tab(t, i, inner(t, i), btn)).join('')}</nav>`;
const chip = ([n, img]) => `<span class="sd-chip"><img class="sd-photo" src="${img}" alt="" width="30" height="30" loading="lazy">${n}</span>`;
const dna = `<div class="d1"><div class="sd-head"><p class="sd-kicker">Scent DNA</p><h3 class="sd-h">What ${NAME} <em>smells like</em></h3><p class="sd-lede">Its notes, by stage. The character profile comes once we have assessed it.</p></div><div class="d1-stage" style="--bg:#F1D2C6;--accent:#E7B9A8;--ink:#3B1A14"><p class="d1-ghost" aria-hidden="true">Stronger</p><img class="d1-bottle" src="${BOTTLE}" alt="${NAME} bottle" width="300" height="300">${STAGES.map((s) => `<div class="d1-tier d1-tier--${s.key}"><p class="d1-label"><b>${s.label}</b> ${s.hint}</p><div class="d1-notes">${s.notes.map(chip).join('')}</div></div>`).join('')}</div></div>`;
const body = (extra = '') => `<div class="sd-body sn-body">${extra}${dna}</div>`;

const ideas = [
  { name: 'Refined capsule + sliding pill', note: 'Today’s capsule, polished: the ink pill slides between tabs, and a small “1 / 5” tells you how much there is. Familiar and calm.',
    frame: () => `<div class="sn-head">${title}<div class="sn-cap-wrap">${tabs('sn-cap', (t) => t)}<span class="sn-count" data-count>1 / 5</span></div>${close}</div>${body()}` },
  { name: 'Side rail (table of contents)', note: 'A slim column on the left lists the five chapters with numbers and a progress line, like a book’s contents. The content gets the full width on its right.',
    frame: () => `<div class="sn-head sn-head--plain">${title}${close}</div><div class="sn-rail-wrap">${tabs('sn-rail', (t, i) => `<span>${pad(i)}</span>${t}`)}${body()}</div>` },
  { name: 'Floating dock at the bottom', note: 'The tabs float in a frosted dock at the bottom of the popup, like the header’s boxes. Thumbs reach it easily on phones; the top stays clean.',
    frame: () => `<div class="sn-head sn-head--plain">${title}${close}</div>${body()}${tabs('sn-dock', (t) => `${ico(t, 16)}<small>${t}</small>`)}` },
  { name: 'Stepper with progress', pick: true, note: 'Recommended. Five numbered steps joined by a line that fills in gold as you go. Shows at once that there are five parts and where you are, and invites you to keep going.',
    frame: () => `<div class="sn-head sn-head--stack">${title}${close}${tabs('sn-step', (t, i) => `<span class="sn-step-dot">${i + 1}</span><small>${t}</small>`)}</div>${body()}` },
  { name: 'Icon tabs', note: 'Five round icons with short labels; the current one fills in ink. Visual and compact, matching the icons used elsewhere in the shop.',
    frame: () => `<div class="sn-head">${title}${tabs('sn-icons', (t) => `<span class="sn-ico">${ico(t)}</span><small>${t}</small>`)}${close}</div>${body()}` },
  { name: 'Big serif tabs', note: 'The tabs become words in the brand’s italic serif, set like an editorial contents line; the current one gets a fine gold underline. The most “Sangyó”.',
    frame: () => `<div class="sn-head sn-head--stack">${title}${close}${tabs('sn-serif', (t) => t)}</div>${body()}` },
  { name: 'Chapter switcher', note: 'One compact control: “01 · Scent DNA ▾” opens the list, with previous / next arrows beside it. Takes almost no room, perfect for phones.',
    frame: () => `<div class="sn-head">${title}<div class="sn-chapter"><button type="button" class="sn-arrow" data-step="-1" aria-label="Previous section">${chev('l')}</button><button type="button" class="sn-chapter-btn" data-menu aria-expanded="false"><span data-nav-label>01 · Scent DNA</span>${chev('d')}</button><button type="button" class="sn-arrow" data-step="1" aria-label="Next section">${chev('r')}</button>${tabs('sn-menu', (t, i) => `<span>${pad(i)}</span>${t}`)}</div>${close}</div>${body()}` },
  { name: 'Dots on the edge', note: 'Five small dots down the right edge of the popup; hover shows each name, and the current name sits beside its dot. Quiet, like a slideshow.',
    frame: () => `<div class="sn-head sn-head--plain">${title}${close}</div>${body()}${tabs('sn-dots', (t) => `<i aria-hidden="true"></i><small>${t}</small>`)}` },
  { name: 'Story bars', note: 'Five thin bars across the top fill in as you read, with the current section’s name under them, like stories on social apps. Instantly understood on phones.',
    frame: () => `<div class="sn-head sn-head--stack">${tabs('sn-bars', (t) => `<span class="sn-bar" aria-hidden="true"></span><small>${t}</small>`)}${title}${close}</div>${body()}` },
  { name: 'Vial tabs', note: 'Each tab is a tiny vial; the current one fills with the perfume’s tint and the ones you have seen stay half full. A playful nod to the decants.',
    frame: () => `<div class="sn-head">${title}${tabs('sn-vials', (t) => `<span class="sn-vial" aria-hidden="true"><i></i></span><small>${t}</small>`)}${close}</div>${body()}` },
];

const nav = ideas.map((d, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${d.name}${d.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((d, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${d.name}</h2>${d.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${d.note}</p></div>
  <div class="pframe2"><div class="sd sn sn--${i + 1}" data-frame>${d.frame()}</div></div></section>`).join('\n');

writeFileSync(join(root, 'dev/scent-nav-ideas-10.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Scent profile navigation, 10 ideas</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="product-page-ideas.css"><link rel="stylesheet" href="scent-dna-ideas.css"><link rel="stylesheet" href="scent-nav-ideas.css">
</head>
<body>
<!-- Generated by dev/tools/build-scent-nav-ideas.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Scent profile popup · navigation · 10 ideas</span><a href="scent-dna-ideas-10.html">Scent DNA designs</a></header>
<main>
  <div class="study-intro"><div><h1>Finding your way,<br><em>ten ways.</em></h1><p>Ten ways to move between Scent DNA, Notes, Performance, Best for and For you inside the scent profile popup. Each shows your chosen Scent DNA design underneath. Click the tabs to try them.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-device="desktop" aria-pressed="true">Desktop</button><button type="button" data-device="mobile" aria-pressed="false">Phone</button></div><button type="button" id="compare" aria-pressed="false">View all <span aria-hidden="true">↕</span></button><p>Local preview only. Nothing on the store changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Ideas">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Clicking a tab here only moves the highlight; in the real popup it scrolls to that section. Notes are Stronger With You Intensely’s, as listed on the store.</p>
</main>
<script src="product-page-ideas.js"></script><script src="scent-nav-ideas.js"></script>
</body></html>
`);
console.log('Wrote dev/scent-nav-ideas-10.html');
