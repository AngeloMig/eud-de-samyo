// Builds dev/search-first-ideas-10.html: 10 improvements for the "Search first" phone
// menu (owner 2026-12-04, menu study #10, now built). Each frame is a phone with the
// clean-corners header and the menu open; type to try each idea. The searchable data
// is the live store's 12 builder perfumes (dev/pricing/builder-live-2026-12-03.json:
// name, brand, for, 1 ml "from" price, image, listed notes). Local study only.
// Reuses dev/nav-mobile.css/.js and dev/nav-dropdown.css; own dev/search-first.css/.js.
// Run: node dev/tools/build-search-first-ideas.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const data = readFileSync(join(root, 'dev/pricing/builder-live-2026-12-03.json'), 'utf8').trim();
const pad = (i) => String(i + 1).padStart(2, '0');
const I = {
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  bag: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
  user: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  mic: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  grid: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
  list: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
};
const mark = '<a class="nm-mark" href="#" aria-label="sangyó, home"><i>eau de</i><span>sangy<span class="nm-o">ó<span class="nm-mist" aria-hidden="true"></span></span></span></a>';
const header = (id) => `<div class="nm-ann"><span>Authentic designer fragrances</span><button type="button" class="nm-ann-x" aria-label="Hide announcement">${I.close}</button></div><header class="nm-h nm-h2 dd-h">${mark}<span class="nm-right"><a class="nm-round dd-solid sf-bagbtn" href="#" aria-label="Bag, 2 items">${I.bag}<b class="nm-count nm-count--dot" data-sf-bag>2</b></a><button type="button" class="nm-round dd-solid dd-burger" data-nm-toggle aria-expanded="true" aria-controls="${id}" aria-label="Menu"><span class="dd-ic-menu">${I.menu}</span><span class="dd-ic-x">${I.close}</span></button></span></header>`;
const page = '<div class="nm-page"><p class="nm-crumbs"><a href="#">Shop all</a> › <a href="#">Dior</a> › <span>Dior Homme Intense</span></p><div class="nm-hero"><img src="shop-images/samyo-dior-homme-intense.webp" alt="" width="360" height="360"></div></div>';
const NOTES = [['Citrus', '../assets/sample-scent-lemon.webp'], ['Floral', '../assets/sample-scent-rose.webp'], ['Woody', '../assets/sample-scent-cedar.webp'], ['Sweet', '../assets/sample-scent-vanilla.webp'], ['Aromatic', '../assets/sample-scent-lavender.webp']];

const ideas = [
  { name: 'Finds notes too', pick: true, o: { notes: true, why: true },
    note: 'Recommended. Shopify’s search can’t see the notes saved on each perfume, so “vanilla” misses Sauvage. This version also searches the listed notes and says why each perfume matched (“Note: Vanilla”, “Brand”, “Name”), with the matching letters in bold.' },
  { name: 'Remembers your searches', o: { recent: true },
    note: 'Your last searches come back as chips at the top (“Recent”), with × to clear them. Saved only on your own phone. Try a search, press Enter or tap a result, then reload the page.' },
  { name: 'Brands, perfumes and notes', o: { notes: true, group: true },
    note: 'Results arrive in small groups: matching brands first (with how many perfumes), then perfumes, then notes. Type “d” or “dio” and Dior shows as a brand you can open, with its perfumes below.' },
  { name: 'Forgives typos', o: { typo: true },
    note: 'Spelling is hard with French names. “suavage”, “hermes”, “dolce gabana” or “stronger with u” still find the right perfume, with a small “Showing results for …” line so it’s clear what happened.' },
  { name: '✦ Note photos to start', perfume: true, o: { notes: true, notechips: true },
    note: 'Perfume idea. The plain suggestion chips become five round note photos (Citrus, Floral, Woody, Sweet, Aromatic). Tap one to see the perfumes whose listed notes include it.' },
  { name: 'For whom: tabs', o: { gender: true },
    note: 'A small switch under the box (All · Men · Women · Unisex) narrows both the results and the popular list, using each perfume’s “for” tag that the builder already shows.' },
  { name: 'Try a vial right away', o: { vial: true },
    note: 'Every result has a small “+ 1 ml” button: add a 1 ml vial to the bag straight from the search, with the price rising from the button like in the builder. The bag count goes up. (Demo: nothing is really added.)' },
  { name: 'Placeholder that shows examples', o: { typewriter: true },
    note: 'Before you type, the box quietly writes examples (“Try Dior…”, “Try vanilla…”, “Try a gift for him…”) so people know they can search brands, notes and more. It stops while you focus the box and stays still for shoppers who turn animations off.' },
  { name: 'Voice search', o: { voice: true },
    note: 'A microphone button in the box: say “Dior Sauvage” and it searches. It only appears where the phone’s browser supports voice input; elsewhere the box works as usual. (Your phone asks for microphone permission the first time.)' },
  { name: 'Bottle grid results', o: { grid: true },
    note: 'A small switch turns the results into a two-column grid of bottle cards (photo, name, “from” price), more like browsing a shelf. The list view stays one tap away.' },
];

const panel = (d, id) => `<div class="nm-panel dd-panel is-open sf-panel" id="${id}" data-nm-panel><div class="sf" data-sf='${JSON.stringify(d.o)}'>
  <form class="sf-form" role="search" data-sf-form>${I.search}<input type="search" placeholder="What are you looking for?" aria-label="Search" autocomplete="off" enterkeyhint="search" data-sf-input>${d.o.voice ? `<button type="button" class="sf-mic" data-sf-mic aria-label="Search by voice" hidden>${I.mic}</button>` : ''}<button type="button" class="sf-clear" data-sf-clear aria-label="Clear search" hidden>×</button></form>
  ${d.o.recent ? '<div class="sf-recent" data-sf-recent hidden><p class="sf-k">Recent <button type="button" data-sf-recent-clear>Clear</button></p><ul class="sf-chips" data-sf-recent-list></ul></div>' : ''}
  ${d.o.gender ? '<div class="sf-tabs" role="group" aria-label="For whom"><button type="button" data-sf-for="" aria-pressed="true">All</button><button type="button" data-sf-for="men" aria-pressed="false">Men</button><button type="button" data-sf-for="women" aria-pressed="false">Women</button><button type="button" data-sf-for="unisex" aria-pressed="false">Unisex</button></div>' : ''}
  ${d.o.notechips ? `<ul class="sf-notechips">${NOTES.map(([n, src]) => `<li><button type="button" data-sf-chip="${n.toLowerCase()}"><img src="${src}" alt="" width="52" height="52" loading="lazy"><span>${n}</span></button></li>`).join('')}</ul>` : `<ul class="sf-chips">${['Dior', 'Vanilla', 'Citrus', 'Oud', 'Lavender'].map((c) => `<li><button type="button" data-sf-chip="${c.toLowerCase()}">${c}</button></li>`).join('')}</ul>`}
  ${d.o.grid ? `<div class="sf-view" role="group" aria-label="Show results as"><button type="button" data-sf-view="list" aria-pressed="true" aria-label="List">${I.list}</button><button type="button" data-sf-view="grid" aria-pressed="false" aria-label="Grid">${I.grid}</button></div>` : ''}
  <p class="sf-status" aria-live="polite" data-sf-status></p>
  <div class="sf-results" data-sf-results hidden></div>
  <div data-sf-popular><p class="sf-k">Popular right now</p><ul class="sf-list" data-sf-popular-list></ul></div>
  <ul class="dd-pills">${['Shop all', 'Brands', 'Scent notes', 'Journal', 'About'].map((l) => `<li><a href="#">${l}</a></li>`).join('')}</ul>
  <a class="dd-login" href="#">${I.user} Log in</a></div></div>`;

const frame = (d, i) => `<div class="nm-device dd-device sf-device" data-idea="${i + 1}"><div class="nm-screen" data-nm-screen>${header(`sf${i + 1}`)}${page}</div>${panel(d, `sf${i + 1}`)}<div class="sf-layer" data-sf-layer></div></div>`;
const nav = ideas.map((d, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${d.name}${d.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((d, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${d.name}</h2>${d.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${d.note}</p></div>
  <div class="nm-stage">${frame(d, i)}</div></section>`).join('\n');

writeFileSync(join(root, 'dev/search-first-ideas-10.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Search first, 10 improvements</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="nav-mobile.css"><link rel="stylesheet" href="nav-dropdown.css"><link rel="stylesheet" href="search-first.css">
</head>
<body>
<!-- Generated by dev/tools/build-search-first-ideas.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Menu · Search first · 10 improvements</span><a href="product.html">Product preview (built version)</a></header>
<main>
  <div class="study-intro"><div><h1>Search first,<br><em>made smarter.</em></h1><p>Ten improvements for the new phone menu search. Each phone searches the store’s real 12 perfumes, their brands and listed notes. Type in any box: try “vanilla”, “dior”, “suavage”, or a chip.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-nm-dev="phone" aria-pressed="true">Phone</button><button type="button" data-nm-dev="tablet" aria-pressed="false">Tablet</button></div><button type="button" id="compare" aria-pressed="false">View all <span aria-hidden="true">↕</span></button><p>Local preview only. Nothing is added to a real bag.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Improvements">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Perfumes, brands, genders, 1 ml “from” prices, images and listed notes: the live Build your set page, read 3 Dec 2026. Note groups (Citrus, Floral…) use words in the listed notes. ✦ = perfume idea.</p>
</main>
<script type="application/json" id="sf-data">${data}</script>
<script src="product-page-ideas.js"></script><script src="nav-mobile.js"></script><script src="search-first.js"></script>
</body></html>
`);
console.log('Wrote dev/search-first-ideas-10.html');
