// Builds dev/nav-dropdown-ideas-10.html: 10 ideas for the phone/tablet menu (owner
// 2026-12-04: "improve the mobile navigation dropdown, 10 creative ideas"). Each frame
// is a device with the new "clean corners" header (built 2026-12-03) and its menu
// open; tap × to close and the menu button to reopen. Reuses dev/nav-mobile.css/.js
// (device, header #2, fake product page, open/close) plus dev/nav-dropdown.css/.js.
// Store's current menu labels, brands and cards; perfumes per note group come from
// their listed notes (live builder data, 2026-12-03). Local study only.
// Run: node dev/tools/build-nav-dropdown-ideas.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LINKS = ['Shop all', 'Brands', 'Scent notes', 'Journal', 'About'];
const BRANDS = [['Armani', 'armani'], ['Chanel', 'chanel'], ['Dior', 'dior'], ['Dolce & Gabbana', 'dolce-gabbana'], ['Hermès', 'hermes'], ['Jo Malone', 'jo-malone'], ['Tom Ford', 'tom-ford'], ['Valentino', 'valentino'], ['Versace', 'versace'], ['YSL', 'ysl']];
const bimg = (slug, n = 1) => `shop-images/samyo-brand-${slug}-${n}.webp`;
const CARDS = [['New arrivals', 'shop-images/samyo-dior-sauvage-edp.webp'], ['Best sellers', 'shop-images/samyo-armani-stronger-with-you-intensely.webp'], ['Build your set', 'shop-images/samyo-dior-homme-intense.webp']];
// Note groups from words in listed notes (as the builder study): photo, perfumes.
const NOTES = [
  ['Citrus', '../assets/sample-scent-lemon.webp', ['Light Blue', 'Eros', 'The One', 'Terre d’Hermès', 'Y', 'Sauvage']],
  ['Floral', '../assets/sample-scent-rose.webp', ['Light Blue', 'Bright Crystal', 'The One', 'Stronger With You Intensely', 'Dior Homme Intense']],
  ['Woody', '../assets/sample-scent-cedar.webp', ['Terre d’Hermès', 'Sauvage', 'Dior Homme Intense', 'Oud Wood']],
  ['Sweet', '../assets/sample-scent-vanilla.webp', ['Eros', 'Stronger With You Intensely', 'Sauvage']],
  ['Aromatic', '../assets/sample-scent-lavender.webp', ['Eros', 'The One', 'Uomo Born in Roma', 'Stronger With You Intensely', 'Wood Sage & Sea Salt', 'Y']],
];
const POPULAR = [['Sauvage', 'Dior', 'shop-images/samyo-dior-sauvage-edp.webp'], ['Stronger With You Intensely', 'Emporio Armani', 'shop-images/samyo-armani-stronger-with-you-intensely.webp'], ['Dior Homme Intense', 'Dior', 'shop-images/samyo-dior-homme-intense.webp'], ['The One for Men', 'Dolce & Gabbana', 'shop-images/samyo-dg-the-one.webp']];
const pad = (i) => String(i + 1).padStart(2, '0');
const esc = (s) => s.replace(/&/g, '&amp;');
const I = {
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  bag: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>',
  back: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M19 12H5m5-5-5 5 5 5"/></svg>',
  user: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  set: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="5" y="7" width="3.5" height="12" rx="1.5"/><rect x="10.25" y="7" width="3.5" height="12" rx="1.5"/><rect x="15.5" y="7" width="3.5" height="12" rx="1.5"/></svg>',
  spark: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/></svg>',
};
const mark = '<a class="nm-mark" href="#" aria-label="sangyó, home"><i>eau de</i><span>sangy<span class="nm-o">ó<span class="nm-mist" aria-hidden="true"></span></span></span></a>';
const header = (id) => `<div class="nm-ann"><span>Authentic designer fragrances</span><button type="button" class="nm-ann-x" aria-label="Hide announcement">${I.close}</button></div><header class="nm-h nm-h2 dd-h">${mark}<span class="nm-right"><a class="nm-round dd-solid" href="#" aria-label="Bag, 2 items">${I.bag}<b class="nm-count nm-count--dot">2</b></a><button type="button" class="nm-round dd-solid dd-burger" data-nm-toggle aria-expanded="true" aria-controls="${id}" aria-label="Menu"><span class="dd-ic-menu">${I.menu}</span><span class="dd-ic-x">${I.close}</span></button></span></header>`;
const page = `<div class="nm-page"><p class="nm-crumbs"><a href="#">Shop all</a> › <a href="#">Dior</a> › <span>Dior Homme Intense</span></p><div class="nm-hero"><span class="nm-ghost" aria-hidden="true">Homme</span><img src="shop-images/samyo-dior-homme-intense.webp" alt="" width="360" height="360"></div><div class="nm-info"><p class="nm-brand">Dior</p><h3>Dior Homme Intense</h3><p class="nm-price">₱6,100.00</p><p>Powdery and woody: iris and lavender over vetiver and cedar.</p></div></div>`;
const searchPill = (ph = 'Search a perfume, brand or note') => `<label class="dd-search">${I.search}<input type="search" placeholder="${ph}" aria-label="Search"></label>`;
const login = `<a class="dd-login" href="#">${I.user} Log in</a>`;
const panel = (id, inner, cls = '') => `<div class="nm-panel dd-panel is-open ${cls}" id="${id}" data-nm-panel>${inner}</div>`;
const arrowLinks = (links = LINKS, brandsToggle = '') => `<ul class="dd-list">${links.map((l, i) => `<li style="--i:${i}">${l === 'Brands' && brandsToggle ? brandsToggle : `<a href="#">${l}<span class="dd-arrow">${I.arrow}</span></a>`}</li>`).join('')}</ul>`;

const ideas = [
  { name: 'Refined list, swipe cards', pick: true,
    note: 'Recommended. Today’s menu, tidied: the search pill on top, the five links in large serif, and Brands opening into a row of brand chips with tiny bottle photos right where you tapped. The picture cards become a swipeable row (New arrivals, Best sellers, Build your set), and Log in sits at the bottom with an icon.',
    body: (id) => panel(id, `${searchPill()}${arrowLinks(LINKS, `<button type="button" class="dd-acc" aria-expanded="false" data-acc>Brands<span class="dd-caret" aria-hidden="true"></span></button><div class="dd-acc-body" hidden><ul class="dd-chips">${BRANDS.map(([b, s]) => `<li><a href="#"><img src="${bimg(s)}" alt="" width="28" height="28" loading="lazy">${esc(b)}</a></li>`).join('')}</ul></div>`)}<div class="dd-rail" aria-label="Featured">${CARDS.map(([t, src]) => `<a class="dd-card" href="#"><span>${t}</span><img src="${src}" alt="" loading="lazy"></a>`).join('')}</div>${login}`) },
  { name: 'Pages that slide in',
    note: 'One clean list. Tap Brands or Scent notes and a second page slides in from the right, with a “‹ Menu” back button: Brands A–Z with letter headings, Scent notes with note photos. Each screen stays short and simple.',
    body: (id) => panel(id, `<div class="dd-pages" data-pages><div class="dd-page is-on" data-page="main">${searchPill()}<ul class="dd-list">${LINKS.map((l, i) => `<li style="--i:${i}">${l === 'Brands' || l === 'Scent notes' ? `<button type="button" class="dd-go" data-go="${l === 'Brands' ? 'brands' : 'notes'}">${l}<span class="dd-arrow">${I.arrow}</span></button>` : `<a href="#">${l}<span class="dd-arrow">${I.arrow}</span></a>`}</li>`).join('')}</ul>${login}</div>
      <div class="dd-page" data-page="brands"><button type="button" class="dd-backbtn" data-go="main">${I.back} Menu</button><p class="dd-k">Brands A–Z</p>${[...new Set(BRANDS.map(([b]) => b[0]))].map((L) => `<p class="dd-letter">${L}</p><ul class="dd-az">${BRANDS.filter(([b]) => b[0] === L).map(([b]) => `<li><a href="#">${esc(b)}</a></li>`).join('')}</ul>`).join('')}</div>
      <div class="dd-page" data-page="notes"><button type="button" class="dd-backbtn" data-go="main">${I.back} Menu</button><p class="dd-k">Shop by note</p><ul class="dd-notelist">${NOTES.map(([n, src, list]) => `<li><a href="#"><img src="${src}" alt="" width="44" height="44" loading="lazy"><span><b>${n}</b><small>${list.length} perfumes</small></span><span class="dd-arrow">${I.arrow}</span></a></li>`).join('')}</ul></div></div>`) },
  { name: '✦ Start from a note', perfume: true,
    note: 'Perfume idea. The first thing in the menu is a row of round note photos (Citrus, Floral, Woody, Sweet, Aromatic), the way people often think about perfume, then the usual links underneath. Each note opens the perfumes whose listed notes include it.',
    body: (id) => panel(id, `<p class="dd-k">Start from a note</p><ul class="dd-notes">${NOTES.map(([n, src], i) => `<li style="--i:${i}"><a href="#"><img src="${src}" alt="" width="64" height="64" loading="lazy"><span>${n}</span></a></li>`).join('')}</ul>${searchPill()}${arrowLinks()}${login}`) },
  { name: '✦ The bottle shelf', perfume: true,
    note: 'Perfume idea. Brands are shown as bottles standing on a thin shelf that you swipe along, like a perfume counter, each with its name underneath. Tap a bottle for that brand. The links sit above in a compact row of pills.',
    body: (id) => panel(id, `${searchPill()}<ul class="dd-pills">${LINKS.filter((l) => l !== 'Brands').map((l) => `<li><a href="#">${l}</a></li>`).join('')}</ul><p class="dd-k">Brands</p><div class="dd-shelf"><ul>${BRANDS.map(([b, s], i) => `<li style="--i:${i}"><a href="#"><img src="${bimg(s)}" alt="" loading="lazy"><span>${esc(b)}</span></a></li>`).join('')}</ul><span class="dd-shelf-line" aria-hidden="true"></span></div><div class="dd-rail dd-rail--two">${CARDS.slice(0, 2).map(([t, src]) => `<a class="dd-card" href="#"><span>${t}</span><img src="${src}" alt="" loading="lazy"></a>`).join('')}</div>${login}`) },
  { name: '✦ Note dial', perfume: true,
    note: 'Perfume idea, the same family as the new Notes dial. A small half-moon dial with five note groups: tap one and the needle swings to it, and the perfumes with that note appear below. Then the usual links.',
    body: (id) => panel(id, `<p class="dd-k">Find by note</p><div class="dd-dial" data-dial><svg viewBox="0 0 300 160" aria-hidden="true"><g class="dd-arc">${NOTES.map((n, i) => { const a0 = 180 - i * 36, a1 = a0 - 36; const p = (a, r) => [150 + r * Math.cos(a * Math.PI / 180), 150 - r * Math.sin(a * Math.PI / 180)].map((v) => v.toFixed(1)).join(' '); return `<path class="dd-seg${i === 0 ? ' is-on' : ''}" data-seg="${i}" d="M${p(a0 + -0.8, 140)}A140 140 0 0 1 ${p(a1 + 0.8, 140)}L${p(a1 + 0.8, 92)}A92 92 0 0 0 ${p(a0 - 0.8, 92)}Z" style="--c:${['#F2E9B8', '#F3D2DA', '#E2D2BF', '#F2E3C9', '#E2DCF0'][i]};--d:${['#C9AA2E', '#C96F87', '#8E6E4E', '#C98F4E', '#8F7CC0'][i]}"/>`; }).join('')}</g><g class="dd-needle" style="--a:-162"><rect x="150" y="148.5" width="84" height="3" rx="1.5"/><circle cx="150" cy="150" r="7"/></g></svg>${NOTES.map(([n], i) => { const a = (180 - i * 36 - 18) * Math.PI / 180; return `<button type="button" class="dd-dialbtn${i === 0 ? ' is-on' : ''}" data-note="${i}" aria-pressed="${i === 0}" style="left:${(50 + 38.7 * Math.cos(a)).toFixed(1)}%;top:${((150 - 116 * Math.sin(a)) / 160 * 100).toFixed(1)}%">${n}</button>`; }).join('')}</div>${NOTES.map(([n, , list], i) => `<p class="dd-dial-list${i === 0 ? ' is-on' : ''}" data-list="${i}"><b>${n}:</b> ${list.map(esc).join(' · ')}</p>`).join('')}${arrowLinks()}${login}`) },
  { name: 'Sheet from the bottom',
    note: 'The menu rises from the bottom of the screen with a grab handle, so everything is within reach of your thumb. A row of four round shortcuts first (Search, Build a set, Find your scent, Bag), then the links. Swipe the handle down to close.',
    body: (id) => panel(id, `<span class="dd-handle" data-handle aria-hidden="true"></span><ul class="dd-quick">${[['Search', I.search], ['Build a set', I.set], ['Find your scent', I.spark], ['Bag · 2', I.bag]].map(([t, ic]) => `<li><a href="#"><span>${ic}</span><small>${t}</small></a></li>`).join('')}</ul>${arrowLinks()}<p class="dd-k">Brands</p><ul class="dd-chips dd-chips--plain">${BRANDS.map(([b]) => `<li><a href="#">${esc(b)}</a></li>`).join('')}</ul>${login}`, 'dd-bottom') },
  { name: 'Magazine index',
    note: 'The menu as a magazine contents page: a featured perfume at the top (“In the spotlight”), then big numbered italic links, the brands A–Z in small capitals in two columns, and a soft ghost wordmark at the bottom.',
    body: (id) => panel(id, `<a class="dd-feature" href="#"><img src="shop-images/samyo-dior-homme-intense.webp" alt="" loading="lazy"><span><small>In the spotlight</small><b>Dior Homme Intense</b><em>iris, lavender, cedar</em></span></a><ul class="dd-index">${LINKS.map((l, i) => `<li style="--i:${i}"><a href="#"><small>${pad(i)}</small>${l}</a></li>`).join('')}</ul><p class="dd-k">Brands A–Z</p><ul class="dd-cols">${BRANDS.map(([b]) => `<li><a href="#">${esc(b)}</a></li>`).join('')}</ul>${login}<span class="dd-ghost" aria-hidden="true">sangyó</span>`) },
  { name: 'Photo tiles',
    note: 'Six photo tiles in two columns (Shop all, Brands, Build your set, Find your scent, Scent notes, Journal), each with its name on a soft fade, so the menu feels like the shop itself. About and Log in stay as small text links below.',
    body: (id) => panel(id, `${searchPill()}<ul class="dd-tiles">${[['Shop all', bimg('dior', 2)], ['Brands', bimg('chanel')], ['Build your set', 'shop-images/samyo-dior-homme-intense.webp'], ['Find your scent', '../assets/sample-scent-lavender.webp'], ['Scent notes', '../assets/sample-scent-lemon.webp'], ['Journal', '../assets/sample-scent-rose.webp']].map(([t, src], i) => `<li style="--i:${i}"><a href="#"><img src="${src}" alt="" loading="lazy"><span>${t}</span></a></li>`).join('')}</ul><p class="dd-small"><a href="#">About</a><a href="#">${I.user} Log in</a></p>`) },
  { name: '✦ Scent-strip tabs', perfume: true,
    note: 'Perfume idea. Four paper scent strips, the kind you test perfume on, line up at the top as tabs: Shop, Brands, Notes, Help. Tap one and it slides down a little, “dipped” in colour at the tip, and its links appear underneath.',
    body: (id) => panel(id, `<div class="dd-strips" role="tablist" aria-label="Menu">${[['Shop', '#E7DFC9'], ['Brands', '#E2DCF0'], ['Notes', '#F3D9CF'], ['Help', '#DDE7E3']].map(([t, c], i) => `<button type="button" role="tab" class="dd-strip${i === 0 ? ' is-on' : ''}" data-strip="${i}" aria-selected="${i === 0}" style="--c:${c}"><span>${t}</span></button>`).join('')}</div>
      <div class="dd-strip-panel is-on" data-strip-panel="0">${arrowLinks(['Shop all', 'New arrivals', 'Best sellers', 'Build your set'])}</div>
      <div class="dd-strip-panel" data-strip-panel="1"><ul class="dd-chips">${BRANDS.map(([b, s]) => `<li><a href="#"><img src="${bimg(s)}" alt="" width="28" height="28" loading="lazy">${esc(b)}</a></li>`).join('')}</ul></div>
      <div class="dd-strip-panel" data-strip-panel="2"><ul class="dd-notelist">${NOTES.map(([n, src, list]) => `<li><a href="#"><img src="${src}" alt="" width="44" height="44" loading="lazy"><span><b>${n}</b><small>${list.length} perfumes</small></span><span class="dd-arrow">${I.arrow}</span></a></li>`).join('')}</ul></div>
      <div class="dd-strip-panel" data-strip-panel="3">${arrowLinks(['Scent notes', 'Journal', 'About', 'Log in'])}</div>`) },
  { name: 'Search first',
    note: 'The menu opens on a big search box with suggestions to tap (Dior, Vanilla, Fresh, Build a set) and four popular perfumes with their bottles. Start typing and the list narrows as you type. The links follow as a compact row of pills.',
    body: (id) => panel(id, `<label class="dd-search dd-search--big">${I.search}<input type="search" placeholder="What are you looking for?" aria-label="Search" data-q></label><ul class="dd-suggest">${['Dior', 'Vanilla', 'Fresh', 'Build a set'].map((t) => `<li><button type="button" data-sug>${t}</button></li>`).join('')}</ul><p class="dd-k">Popular right now</p><ul class="dd-popular" data-popular>${POPULAR.map(([n, b, src]) => `<li data-text="${esc(`${n} ${b}`).toLowerCase()}"><a href="#"><img src="${src}" alt="" width="44" height="44" loading="lazy"><span><b>${esc(n)}</b><small>${esc(b)}</small></span></a></li>`).join('')}</ul><p class="dd-none" hidden data-none>No match yet. Try a brand or a note.</p><ul class="dd-pills">${LINKS.map((l) => `<li><a href="#">${l}</a></li>`).join('')}</ul>${login}`) },
];

const frame = (d, i) => `<div class="nm-device dd-device" data-idea="${i + 1}"><div class="nm-screen" data-nm-screen>${header(`dd${i + 1}`)}${page}</div>${d.body(`dd${i + 1}`)}</div>`;
const nav = ideas.map((d, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${d.name}${d.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((d, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${d.name}</h2>${d.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${d.note}</p></div>
  <div class="nm-stage">${frame(d, i)}</div></section>`).join('\n');

writeFileSync(join(root, 'dev/nav-dropdown-ideas-10.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Phone menu, 10 ideas</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="nav-mobile.css"><link rel="stylesheet" href="nav-dropdown.css">
</head>
<body>
<!-- Generated by dev/tools/build-nav-dropdown-ideas.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Menu · phones and tablets · 10 ideas</span><a href="nav-mobile-ideas-10.html#idea-2">The header</a></header>
<main>
  <div class="study-intro"><div><h1>The menu,<br><em>ten new ways.</em></h1><p>Ten ideas for the phone and tablet menu, each under the new clean-corners header and already open. Tap × to close it and the menu button to open it again. Four are perfume ideas (✦). Try Brands, the dial, the strips and the search.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-nm-dev="phone" aria-pressed="true">Phone</button><button type="button" data-nm-dev="tablet" aria-pressed="false">Tablet</button></div><button type="button" id="compare" aria-pressed="false">View all <span aria-hidden="true">↕</span></button><p>Local preview only. Nothing on the store changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Ideas">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Menu links, brands and the two cards are the store’s current ones. Note groups use words in each perfume’s listed notes (e.g. bergamot → Citrus). ✦ = perfume idea.</p>
</main>
<script src="product-page-ideas.js"></script><script src="nav-mobile.js"></script><script src="nav-dropdown.js"></script>
</body></html>
`);
console.log('Wrote dev/nav-dropdown-ideas-10.html');
