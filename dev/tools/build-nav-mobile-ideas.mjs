// Builds dev/nav-mobile-ideas-10.html: 10 revamp ideas for the phone/tablet header
// (owner 2026-12-03: "be creative, maybe 3 of them perfume related" → four ✦ ideas).
// Each frame: a device with a scrollable screen, the header idea, then a fake product page
// (Dior Homme Intense on its lilac tint). Local study only; no theme files change.
// Interactions: dev/nav-mobile.js. Styles: dev/nav-mobile.css.
// Run: node dev/tools/build-nav-mobile-ideas.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LINKS = ['Shop all', 'Brands', 'Scent notes', 'Journal', 'About'];
const BRANDS = ['Armani', 'Chanel', 'Dior', 'Dolce & Gabbana', 'Hermès', 'Jo Malone', 'Tom Ford', 'Valentino', 'Versace', 'YSL'];
const ANN = ['Authentic designer fragrances', 'Free standard delivery on ₱10,000+ after discounts', 'Scent notes for every perfume, before you buy'];
const NOTES = ['Citrus', 'Floral', 'Woody', 'Sweet', 'Fresh herbs'];
const pad = (i) => String(i + 1).padStart(2, '0');
const esc = (s) => s.replace(/&/g, '&amp;');

const I = {
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  bag: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
  shop: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
  brands: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 20V8l7-4 7 4v12"/><path d="M9 20v-6h6v6"/></svg>',
  set: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="5" y="7" width="3.5" height="12" rx="1.5"/><rect x="10.25" y="7" width="3.5" height="12" rx="1.5"/><rect x="15.5" y="7" width="3.5" height="12" rx="1.5"/><path d="M5 10h14"/></svg>',
  // An atomizer: pump, collar and a round bottle.
  atomizer: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M10 3h4v3h-4z"/><path d="M14 4.5h3"/><path d="M9 6h6v2.5H9z"/><rect x="5.5" y="8.5" width="13" height="12" rx="4"/><path d="M8.5 13h7"/></svg>',
};

const mark = (cls = '') => `<a class="nm-mark ${cls}" href="#" aria-label="sangyó, home"><i>eau de</i><span>sangy<span class="nm-o">ó<span class="nm-mist" aria-hidden="true"></span></span></span></a>`;
const bagBtn = (cls = 'nm-box nm-bag') => `<a class="${cls}" href="#" aria-label="Bag, 2 items"><span>Bag</span><b class="nm-count">2</b></a>`;
const ann = (tint = false) => `<div class="nm-ann${tint ? ' nm-ann--tint' : ''}"><span>${ANN[1]}</span><button type="button" class="nm-ann-x" aria-label="Hide announcement">${I.close}</button></div>`;
const linkList = (cls = 'nm-links', numbered = false) => `<ul class="${cls}">${LINKS.map((l, i) => `<li style="--i:${i}"><a href="#">${numbered ? `<small>${pad(i)}</small>` : ''}${l}</a></li>`).join('')}</ul>`;
const brandList = (cls = 'nm-brands') => `<ul class="${cls}">${BRANDS.map((b, i) => `<li style="--i:${i}"><a href="#">${esc(b)}</a></li>`).join('')}</ul>`;
const panel = (id, inner, cls = '') => `<div class="nm-panel ${cls}" id="${id}" data-nm-panel inert>${inner}</div>`;
const toggle = (id, label, inner, cls, extra = '') => `<button type="button" class="${cls}" data-nm-toggle aria-expanded="false" aria-controls="${id}" aria-label="${label}"${extra}>${inner}</button>`;
const menuCard = (id) => panel(id, `<p class="nm-panel-k">Menu</p>${linkList()}<p class="nm-panel-k">Brands</p>${brandList()}<p class="nm-panel-foot"><a href="#">${I.search} Search</a><a href="#">Log in</a></p>`, 'nm-card');

const page = (opts = {}) => `<div class="nm-page">
  <p class="nm-crumbs"><a href="#">Shop all</a> › <a href="#">Dior</a> › <span>Dior Homme Intense</span></p>
  <div class="nm-hero"><span class="nm-ghost" aria-hidden="true">Homme</span><img src="shop-images/samyo-dior-homme-intense.webp" alt="Dior Homme Intense bottle" width="360" height="360"></div>
  <div class="nm-info"><p class="nm-brand">Dior</p><h3>Dior Homme Intense</h3><p class="nm-meta">Eau de Parfum · In stock</p><p class="nm-price">₱6,100.00</p>
  <p>Powdery and woody: iris and lavender over vetiver and cedar.</p>
  <div class="nm-sizes"><span class="is-on">50 ml</span><span>100 ml</span></div>
  ${opts.addVial ? '<button type="button" class="nm-add" data-add-vial>Add a 1 ml vial to bag <small>(demo)</small></button>' : '<span class="nm-add">Add to bag · ₱6,100.00</span>'}
  <h4>About this perfume</h4><p>An evening scent built around iris: soft and powdery at first, then warmer as the woods come through. These lines are filler so the page scrolls in the preview.</p>
  <h4>Notes</h4><p>Lavender · Iris · Ambrette · Pear · Virginia cedar</p>
  <h4>Delivery</h4><p>Free standard delivery on ₱10,000+ after discounts. More filler text so you can scroll and watch how the header behaves while you read the page.</p><p>Scroll back up to bring things back.</p></div>
</div>`;

const ideas = [
  { name: 'Floating glass capsule', pick: true,
    note: 'Recommended. Logo, Bag and menu in one frosted pill that floats over the page instead of three white boxes, so the perfume’s colour shows around it. It gets a little smaller as you scroll. The menu drops down as a rounded card.',
    attrs: '',
    header: (n) => `${ann()}<header class="nm-h nm-h1"><div class="nm-pill">${toggle(`m${n}`, 'Menu', I.menu, 'nm-icon')}${mark()}${bagBtn('nm-icon nm-bag-ic')}</div></header>`,
    panels: (n) => menuCard(`m${n}`) },
  { name: 'Clean corners',
    note: 'No boxes at all: the wordmark sits straight on the page at the left, and Bag and menu are two round buttons on the right, like the homepage hero. Once you scroll, the page behind the logo corner softly blurs under a light cream veil, exactly like the desktop header, so the logo stays readable over photos.',
    attrs: '',
    header: (n) => `${ann()}<header class="nm-h nm-h2">${mark()}<span class="nm-right">${`<a class="nm-round" href="#" aria-label="Bag, 2 items">${I.bag}<b class="nm-count nm-count--dot">2</b></a>`}${toggle(`m${n}`, 'Menu', I.menu, 'nm-round')}</span></header>`,
    panels: (n) => panel(`m${n}`, `<button type="button" class="nm-x" data-nm-close aria-label="Close menu">${I.close}</button><p class="nm-panel-k">Menu</p>${linkList()}<p class="nm-panel-k">Brands</p>${brandList()}`, 'nm-side') },
  { name: 'Thumb bar at the bottom',
    note: 'The top keeps only the wordmark. Shop, Brands, Build a set, Search and Bag move to a bar at the bottom of the screen, where your thumb already is. Shop, Brands and Search open sheets from the bottom.',
    attrs: ' data-bottom',
    header: (n) => `${ann()}<header class="nm-h nm-h3">${mark()}</header>`,
    panels: (n) => `${panel(`s${n}`, `<p class="nm-panel-k">Shop</p>${linkList()}`, 'nm-sheet')}${panel(`b${n}`, `<p class="nm-panel-k">Brands</p>${brandList('nm-brands nm-brands--grid')}`, 'nm-sheet')}${panel(`q${n}`, `<label class="nm-searchbox">${I.search}<input type="search" placeholder="Search a perfume or brand" aria-label="Search"></label>`, 'nm-sheet')}
      <nav class="nm-tabbar" aria-label="Shop">${toggle(`s${n}`, 'Shop', `${I.shop}<small>Shop</small>`, 'nm-tab')}${toggle(`b${n}`, 'Brands', `${I.brands}<small>Brands</small>`, 'nm-tab')}<a class="nm-tab" href="#">${I.set}<small>Build a set</small></a>${toggle(`q${n}`, 'Search', `${I.search}<small>Search</small>`, 'nm-tab')}<a class="nm-tab" href="#" aria-label="Bag, 2 items">${I.bag}<b class="nm-count nm-count--dot">2</b><small>Bag</small></a></nav>` },
  { name: '✦ Atomizer menu', perfume: true,
    note: 'Perfume idea. The menu button is a small atomizer. Tap it and a soft mist puffs out, then the menu links settle in one by one like droplets, each with a tiny drop beside it. No mist for shoppers who turn animations off.',
    attrs: '',
    header: (n) => `${ann()}<header class="nm-h nm-h4">${mark('nm-box')}${bagBtn()}${toggle(`m${n}`, 'Menu', I.atomizer, 'nm-box nm-atom', ' data-mist')}</header>`,
    panels: (n) => panel(`m${n}`, `${linkList('nm-links nm-links--drops')}<p class="nm-panel-k">Brands</p>${brandList()}`, 'nm-card nm-card--drops') },
  { name: '✦ Vial bag', perfume: true,
    note: 'Perfume idea. Instead of a number, the bag shows one tiny amber vial per item. Add something and a new vial fills up next to the others; past five it shows “+2”. Try the demo button on the page.',
    attrs: '',
    header: (n) => `${ann()}<header class="nm-h nm-h5">${mark('nm-box')}<a class="nm-box nm-bag nm-vialbag" href="#" aria-label="Bag, 2 items" data-vialbag><span>Bag</span><span class="nm-vials" aria-hidden="true"><i class="on"></i><i class="on"></i></span><b class="nm-more" hidden></b></a>${toggle(`m${n}`, 'Menu', I.menu, 'nm-box nm-burger')}</header>`,
    panels: (n) => menuCard(`m${n}`), addVial: true },
  { name: '✦ Scent-strip search', perfume: true,
    note: 'Perfume idea. Under the logo sits a long paper scent strip, the kind you test perfume on, that is also the search box. Tap it and it opens with note chips (Citrus, Floral, Woody…) and brands to start from.',
    attrs: '',
    header: (n) => `${ann()}<header class="nm-h nm-h6"><div class="nm-row">${mark('nm-box')}${bagBtn()}${toggle(`m${n}`, 'Menu', I.menu, 'nm-box nm-burger')}</div><label class="nm-strip"><span class="nm-strip-dip" aria-hidden="true"></span>${I.search}<input type="search" placeholder="Search a perfume, brand or note" aria-label="Search" data-strip></label></header>`,
    panels: (n) => `${menuCard(`m${n}`)}<div class="nm-panel nm-strip-panel" data-strip-panel inert><p class="nm-panel-k">Start from a note</p><div class="nm-chips">${NOTES.map((c) => `<button type="button" data-chip>${c}</button>`).join('')}</div><p class="nm-panel-k">Or a brand</p><div class="nm-chips">${BRANDS.slice(0, 6).map((c) => `<button type="button" data-chip>${esc(c)}</button>`).join('')}</div></div>` },
  { name: 'Message line in the header',
    note: 'The black announcement bar goes; its messages move into one thin line under the wordmark that changes every few seconds. It pauses while you touch or focus it and stays still for shoppers who turn animations off. Saves about 36 px.',
    attrs: ' data-cycle',
    header: (n) => `<header class="nm-h nm-h7">${toggle(`m${n}`, 'Menu', I.menu, 'nm-icon')}<div class="nm-center">${mark()}<p class="nm-cycle" aria-live="off">${ANN.map((a, i) => `<span${i === 0 ? ' class="is-on"' : ''}>${a}</span>`).join('')}</p></div>${bagBtn('nm-icon nm-bag-ic')}</header>`,
    panels: (n) => menuCard(`m${n}`) },
  { name: 'Editorial menu sheet',
    note: 'The header stays simple (wordmark, Bag, “Menu”), but the menu opens as a full-screen page in the brand’s italic serif: big numbered links, the brands A–Z in small capitals and a soft ghost wordmark, like a magazine contents page.',
    attrs: '',
    header: (n) => `${ann()}<header class="nm-h nm-h8">${mark()}<span class="nm-right">${bagBtn('nm-text')}${toggle(`m${n}`, 'Menu', 'Menu', 'nm-text nm-text--menu')}</span></header>`,
    panels: (n) => panel(`m${n}`, `<div class="nm-ed-top">${mark()}<button type="button" class="nm-x" data-nm-close aria-label="Close menu">${I.close}</button></div>${linkList('nm-ed-links', true)}<p class="nm-panel-k">Brands A–Z</p>${brandList('nm-ed-brands')}<p class="nm-ed-foot"><a href="#">Search</a><a href="#">Log in</a></p><span class="nm-ed-ghost" aria-hidden="true">sangyó</span>`, 'nm-ed') },
  { name: 'Big wordmark, then slim',
    note: 'At the top of the page the wordmark is large and centred, like a perfume label. Scroll and it moves away, a slim bar with a small wordmark takes over, and that bar hides while you scroll down and comes back as soon as you scroll up.',
    attrs: ' data-hide',
    header: (n) => `${ann()}<div class="nm-bigmark" aria-hidden="true"><span class="nm-bigmark-in"><i>eau de</i> sangyó</span></div><header class="nm-h nm-h9">${toggle(`m${n}`, 'Menu', I.menu, 'nm-icon')}<span class="nm-slimmark">${mark()}</span>${bagBtn('nm-icon nm-bag-ic')}</header>`,
    panels: (n) => menuCard(`m${n}`) },
  { name: '✦ Perfume-colour header', perfume: true,
    note: 'Perfume idea. On a product page the header takes on that perfume’s own tint (lilac here, from the bottle’s colour) with a fine line in its accent colour, so the header and the bottle feel like one picture. The bag count uses the accent too. Other pages keep the paper colour.',
    attrs: ' data-tint',
    header: (n) => `${ann(true)}<header class="nm-h nm-h10">${mark()}<span class="nm-right">${bagBtn('nm-icon nm-bag-ic')}${toggle(`m${n}`, 'Menu', I.menu, 'nm-icon')}</span></header>`,
    panels: (n) => menuCard(`m${n}`) },
];

const frame = (d, i) => `<div class="nm-device"${d.attrs} data-idea="${i + 1}"><div class="nm-screen" data-nm-screen>${d.header(i + 1)}${page({ addVial: d.addVial })}</div>${d.panels(i + 1)}</div>`;
const nav = ideas.map((d, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${d.name}${d.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((d, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${d.name}</h2>${d.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${d.note}</p></div>
  <div class="nm-stage">${frame(d, i)}</div></section>`).join('\n');

writeFileSync(join(root, 'dev/nav-mobile-ideas-10.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Phone & tablet header, 10 ideas</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="nav-mobile.css">
</head>
<body>
<!-- Generated by dev/tools/build-nav-mobile-ideas.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Header · phones and tablets · 10 ideas</span><a href="product.html">Product preview</a></header>
<main>
  <div class="study-intro"><div><h1>The header,<br><em>ten new ways.</em></h1><p>Ten ideas for the phone and tablet header, each over a Dior Homme Intense product page like today’s. Four are perfume ideas (✦). Tap the menu, Bag and search, and scroll inside each screen to see how the header behaves.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-nm-dev="phone" aria-pressed="true">Phone</button><button type="button" data-nm-dev="tablet" aria-pressed="false">Tablet</button></div><button type="button" id="compare" aria-pressed="false">View all <span aria-hidden="true">↕</span></button><p>Local preview only. Nothing on the store changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Ideas">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Menu labels, brands and announcement messages are the store’s current ones. Bag count 2 is a demo. ✦ = perfume idea.</p>
</main>
<script src="product-page-ideas.js"></script><script src="nav-mobile.js"></script>
</body></html>
`);
console.log('Wrote dev/nav-mobile-ideas-10.html');
