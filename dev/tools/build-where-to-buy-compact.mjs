// Builds dev/where-to-buy-compact-10.html: 10 compact / floating ways to show Where to
// buy on an affiliate product page (owner 2026-12-01). Mock Sauvage page; the offers are
// the PREVIEW ONLY examples from dev/render-preview.mjs (FragranceX $95 checked 21 Nov
// 2026, example links) plus the Sangyó 1 ml solo price. Shops shown as text monograms
// (no shop logos are copied). Run: node dev/tools/build-where-to-buy-compact.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const pricing = JSON.parse(readFileSync(join(root, 'dev/pricing/decant-preview.json'), 'utf8'));
const sv = pricing.products.find((p) => p.title.startsWith('Sauvage'));
const ONE = `₱${(sv.soloPrices || sv.prices)[0].toLocaleString('en-PH')}`;
const arrow = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const ext = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>';
const bag = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg>';
const x = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>';
const pad = (i) => String(i + 1).padStart(2, '0');

const SHOPS = [
  { mono: 'FX', name: 'FragranceX', line: '60 ml · $95.00 · checked 21 Nov 2026', price: '$95', aff: true, cta: 'Buy', href: '#' },
  { mono: 'D', name: 'Dior official', line: 'The brand’s own website', price: 'Visit', aff: false, cta: 'Visit', href: '#' },
  { mono: 'S', name: 'Sangyó · try it first', line: `1 ml decant from ${ONE}, in a set of 3`, price: `1 ml ${ONE}`, aff: false, cta: 'Build a set', href: 'vial-picker.html?set=3x1&amp;scent=dior-sauvage-eau-de-parfum', own: true },
];
const shopList = (cls = '') => `<ul class="wc-shops ${cls}" role="list">${SHOPS.map((s) => `<li><span class="wc-mono${s.own ? ' is-own' : ''}" aria-hidden="true">${s.mono}</span><span class="wc-who"><b>${s.name}</b><small>${s.line}</small></span><a class="wc-go" href="${s.href}"${s.aff ? ' rel="sponsored nofollow"' : ''}>${s.cta} ${s.own ? arrow : ext}</a>${s.aff ? '<span class="wc-aff">Affiliate</span>' : ''}</li>`).join('')}</ul><p class="wc-disc">Affiliate links may earn us a commission at no extra cost to you. Prices on other sites can change.</p>`;
const panel = (id, title, cls) => `<div class="wc-panel ${cls}" id="${id}" role="dialog" aria-label="${title}" hidden><div class="wc-panel-head"><b>${title}</b><button type="button" class="wc-x" data-close aria-label="Close">${x}</button></div>${shopList()}</div>`;

const info = (s = {}) => `<div class="mp-info">
  <div class="mp-top"><p class="mp-brand">Dior</p><p class="mp-stars"><span aria-hidden="true">★★★★★</span> No reviews yet</p></div>
  <h3 class="mp-name">Sauvage Eau de Parfum</h3>
  <p class="mp-stock"><span aria-hidden="true">●</span> In stock at FragranceX</p><hr>
  <p class="mp-price">$95.00${s.priceExtra || ''}</p><p class="mp-ship">at FragranceX · price checked 21 Nov 2026</p>
  ${s.underPrice || ''}
  <p class="mp-label">Smells like</p>
  <ul class="mp-notes" role="list"><li><span class="dot" style="--c:#F2D95B"></span>Bergamot</li><li><span class="dot" style="--c:#DE8358"></span>Sichuan pepper</li><li><span class="dot" style="--c:#AE9BD8"></span>Lavender</li></ul>
  <a class="mp-link mp-link--profile" href="product.html#scent-dna">Explore the full scent profile <span aria-hidden="true">↗</span></a>
  ${s.afterProfile || ''}
  <p class="mp-label">Size</p><div class="mp-sizes"><span class="is-on">60 ml</span><span>100 ml</span><span>200 ml</span></div>
  <div class="wc-buy"><a class="wc-buybtn" href="#" rel="sponsored nofollow">Buy at FragranceX · $95.00 ${ext}</a><span class="wc-aff">Affiliate link</span></div>
  ${s.underButton || ''}
  <p class="mp-trust">Authentic designer fragrances · Prices checked by date</p>
</div>`;
const photo = `<div class="mp-photo"><p class="mp-ghost" aria-hidden="true">Sauvage</p><img src="shop-images/samyo-dior-sauvage-edp.webp" alt="Dior Sauvage Eau de Parfum bottle" width="420" height="420"></div>`;

const ideas = [
  { name: 'Floating shop pill', pick: true, note: 'Recommended. A small “3 places to buy” pill floats bottom right and opens a mini list. Takes no room in the page and follows you as you scroll.',
    body: (n) => info() + photo + `<button type="button" class="wc-fab" data-open="p${n}" aria-expanded="false" aria-controls="p${n}">${bag} 3 places to buy</button>${panel(`p${n}`, 'Where to buy', 'wc-panel--fab')}` },
  { name: 'Price pills in a row', note: 'One line under the price with a tappable chip per shop. Everything visible at a glance, no extra clicks.',
    body: () => info({ underPrice: `<div class="wc-pills" role="list">${SHOPS.map((s) => `<a role="listitem" class="wc-pill${s.own ? ' is-own' : ''}" href="${s.href}"${s.aff ? ' rel="sponsored nofollow"' : ''}><b>${s.name.split(' ·')[0]}</b> ${s.price}</a>`).join('')}</div>` }) + photo },
  { name: '“Compare prices” link', note: 'One quiet line under the buy button; a small popover lists the shops. Good for shoppers who care about price, invisible to the rest.',
    body: (n) => info({ underButton: `<div class="wc-anchor"><button type="button" class="wc-textbtn" data-open="p${n}" aria-expanded="false" aria-controls="p${n}">Compare prices · 3 shops ${arrow}</button>${panel(`p${n}`, 'Compare prices', 'wc-panel--pop')}</div>` }) + photo },
  { name: 'Side panel / bottom sheet', note: 'A “Where to buy (3)” button slides a panel in from the right on desktop and a sheet up on phones. Room for details (dates, sizes) without touching the page.',
    body: (n) => info({ underButton: `<button type="button" class="wc-outline" data-open="p${n}" aria-expanded="false" aria-controls="p${n}">Where to buy (3) ${arrow}</button>` }) + photo + panel(`p${n}`, 'Where to buy', 'wc-panel--side') },
  { name: 'In the sticky Add to bag bar', note: 'The bar that already follows you down the page gets a “More shops ▾” option. Zero space in the product info.',
    body: (n) => info() + photo + `<div class="wc-bar"><img src="shop-images/samyo-dior-sauvage-edp.webp" alt="" width="34" height="34"><span class="wc-bar-name">Sauvage Eau de Parfum <small>60 ml · $95.00</small></span><button type="button" class="wc-bar-more" data-open="p${n}" aria-expanded="false" aria-controls="p${n}">More shops ▾</button><a class="wc-bar-buy" href="#" rel="sponsored nofollow">Buy at FragranceX</a></div>${panel(`p${n}`, 'More shops', 'wc-panel--bar')}` },
  { name: 'Logo row', note: 'Small round shop marks under the button; hover or tap one for its price. Very compact; needs a tap to read details.',
    body: () => info({ underButton: `<div class="wc-logos"><span class="wc-label">Also at</span>${SHOPS.map((s) => `<a class="wc-logo${s.own ? ' is-own' : ''}" href="${s.href}" aria-label="${s.name}: ${s.price}"${s.aff ? ' rel="sponsored nofollow"' : ''}><span aria-hidden="true">${s.mono}</span><span class="wc-tip" aria-hidden="true">${s.name} · ${s.price}</span></a>`).join('')}</div>` }) + photo },
  { name: 'One rotating line', note: 'A single line that changes shop every few seconds; it pauses on hover and focus and stays still for reduced motion. The full list is there for screen readers.',
    body: () => info({ underButton: `<div class="wc-rotate" tabindex="0" aria-label="Other places to buy"><span class="wc-rotate-track" aria-hidden="true">${SHOPS.map((s) => `<a href="${s.href}" tabindex="-1">Also at ${s.name.split(' ·')[0]} · ${s.price} ${arrow}</a>`).join('')}</span><ul class="pf-visually-hidden">${SHOPS.map((s) => `<li><a href="${s.href}">${s.name}: ${s.price}</a></li>`).join('')}</ul></div>` }) + photo },
  { name: 'Tooltip on the price', note: 'A small ⓘ beside the price opens the other shops and when each price was checked. Lives right where price-conscious shoppers look.',
    body: (n) => info({ priceExtra: `<span class="wc-anchor wc-anchor--inline"><button type="button" class="wc-info" data-open="p${n}" aria-expanded="false" aria-controls="p${n}" aria-label="Other shops and prices">i</button>${panel(`p${n}`, 'Prices elsewhere', 'wc-panel--tip')}</span>` }) + photo },
  { name: 'Link beside the scent profile', note: 'A second line under “Explore the full scent profile”: “Where to buy ↗ · 3 shops”, opening the same style of popup. Consistent and tidy.',
    body: (n) => info({ afterProfile: `<button type="button" class="wc-textbtn wc-textbtn--caps" data-open="p${n}" aria-expanded="false" aria-controls="p${n}">Where to buy <span aria-hidden="true">↗</span></button><p class="mp-link-sub">FragranceX · Dior official · Sangyó 1 ml</p>` }) + photo + `<div class="wc-scrim" data-scrim="p${n}" hidden></div>${panel(`p${n}`, 'Where to buy', 'wc-panel--modal')}` },
  { name: 'Drawer handle on the edge', note: 'A thin “Shops” tab on the right edge slides out a narrow panel. Always there, never in the way; less obvious for first-time visitors.',
    body: (n) => info() + photo + `<button type="button" class="wc-handle" data-open="p${n}" aria-expanded="false" aria-controls="p${n}"><span>Shops</span> ${bag}</button>${panel(`p${n}`, 'Where to buy', 'wc-panel--drawer')}` },
];

const nav = ideas.map((d, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${d.name}${d.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((d, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${d.name}</h2>${d.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${d.note}</p></div>
  <div class="pframe2 wc-frame"><div class="mp">${d.body(i + 1)}</div><p class="wb-example">Example offers (preview data)</p></div></section>`).join('\n');

writeFileSync(join(root, 'dev/where-to-buy-compact-10.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Compact Where to buy, 10 ideas</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="product-page-ideas.css"><link rel="stylesheet" href="where-to-buy-compact.css">
</head>
<body>
<!-- Generated by dev/tools/build-where-to-buy-compact.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Affiliate product page · compact Where to buy · 10 ideas</span><a href="where-to-buy-ideas.html">The 3 full options ${arrow}</a></header>
<main>
  <div class="study-intro"><div><h1>Where to buy,<br><em>small and floating.</em></h1><p>Ten ways to offer the other shops without taking room in the product info. Same affiliate Sauvage page in each; click or tap to open them.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-device="desktop" aria-pressed="true">Desktop</button><button type="button" data-device="mobile" aria-pressed="false">Phone</button></div><button type="button" id="compare" aria-pressed="false">View all <span aria-hidden="true">↕</span></button><p>Local preview only. Nothing on the store changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Ideas">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Offers are the preview's example data. Live they come from the CJ feed and retailer offers, each with the date its price was checked. Shops appear as text monograms; no shop logos are used.</p>
</main>
<script src="product-page-ideas.js"></script>
</body></html>
`);
console.log('Wrote dev/where-to-buy-compact-10.html');
