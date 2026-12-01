// Builds dev/where-to-buy-ideas.html: Where to buy inside the product info (owner
// 2026-12-01). Three options on a mock Sauvage page. Offers are the PREVIEW ONLY
// examples already used in dev/render-preview.mjs (FragranceX $95/$120/$165 checked
// 21 Nov 2026, example.com links); Sangyó 1 ml price from dev/pricing/decant-preview.json.
// Run: node dev/tools/build-where-to-buy-ideas.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const pricing = JSON.parse(readFileSync(join(root, 'dev/pricing/decant-preview.json'), 'utf8'));
const sauvage = pricing.products.find((p) => p.title.startsWith('Sauvage'));
const one = `₱${(sauvage.soloPrices || sauvage.prices)[0].toLocaleString('en-PH')}.00`;
const arrow = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const ext = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>';
const pad = (i) => String(i + 1).padStart(2, '0');
const AFF = '<span class="wb-aff">Affiliate link</span>';
const disclosure = '<p class="wb-disclose">Some links are affiliate links: if you buy through them we may earn a commission, at no extra cost to you. Prices and stock on other sites can change.</p>';

const head = (stock) => `<div class="mp-top"><p class="mp-brand">Dior</p><p class="mp-stars"><span aria-hidden="true">★★★★★</span> No reviews yet</p></div>
  <h3 class="mp-name">Sauvage Eau de Parfum</h3>
  <p class="mp-stock"><span aria-hidden="true">●</span> ${stock}</p><hr>`;
const notes = `<p class="mp-label">Smells like</p>
  <ul class="mp-notes" role="list"><li><span class="dot" style="--c:#F2D95B"></span>Bergamot</li><li><span class="dot" style="--c:#DE8358"></span>Sichuan pepper</li><li><span class="dot" style="--c:#AE9BD8"></span>Lavender</li></ul>
  <a class="mp-link mp-link--profile" href="product.html#scent-dna">Explore the full scent profile <span aria-hidden="true">↗</span></a>`;
const sizes = (list, on = 0) => `<p class="mp-label">Size</p><div class="mp-sizes">${list.map((s, i) => `<span${i === on ? ' class="is-on"' : ''}>${s}</span>`).join('')}</div>`;
const photo = `<div class="mp-photo"><p class="mp-ghost" aria-hidden="true">Sauvage</p><img src="shop-images/samyo-dior-sauvage-edp.webp" alt="Dior Sauvage Eau de Parfum bottle" width="420" height="420"></div>`;

const ideas = [
  {
    name: 'Shops list in the info', pick: true,
    note: 'Recommended for affiliate perfumes. The buy area becomes a short “Where to buy” list: the best offer first with its own button, then the brand’s site, then a Sangyó 1 ml decant to try it first. Affiliate links are labelled and the disclosure sits right under them.',
    info: () => `${head('In stock at FragranceX')}
      <p class="mp-price">$95.00</p><p class="mp-ship">at FragranceX · price checked 21 Nov 2026. Their price and currency may change.</p>
      ${notes}${sizes(['60 ml', '100 ml', '200 ml'])}
      <div class="wb-list" role="list" aria-label="Where to buy">
        <p class="mp-label">Where to buy</p>
        <div class="wb-row is-best" role="listitem"><span class="wb-who"><b>FragranceX</b><small>60 ml · $95.00 · checked 21 Nov 2026</small></span>${AFF}<a class="wb-btn wb-btn--dark" href="#" rel="sponsored nofollow">Buy at FragranceX ${ext}</a></div>
        <div class="wb-row" role="listitem"><span class="wb-who"><b>Dior official</b><small>The brand’s own website</small></span><a class="wb-btn" href="#">Visit ${ext}</a></div>
        <div class="wb-row is-sangyo" role="listitem"><span class="wb-who"><b>Try it first at Sangyó</b><small>1 ml decant from ${one}, in a set of 3</small></span><a class="wb-btn" href="vial-picker.html?set=3x1&amp;scent=dior-sauvage-eau-de-parfum">Build a set ${arrow}</a></div>
      </div>${disclosure}`,
  },
  {
    name: 'One button + “more shops” fold-out',
    note: 'The cleanest buy area: one clear “Buy at FragranceX” button, and a small fold-out under it for the other places. This is how the built Where to buy fold-out works today, applied to affiliate perfumes.',
    info: () => `${head('In stock at FragranceX')}
      <p class="mp-price">$95.00</p><p class="mp-ship">at FragranceX · price checked 21 Nov 2026. Their price and currency may change.</p>
      ${notes}${sizes(['60 ml', '100 ml', '200 ml'])}
      <div class="wb-main"><a class="wb-btn wb-btn--dark wb-btn--big" href="#" rel="sponsored nofollow">Buy at FragranceX · $95.00 ${ext}</a>${AFF}</div>
      <details class="wb-fold"><summary><span><b>More places to buy</b><small>Dior official · Sangyó decants</small></span><svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg></summary>
        <div class="wb-row"><span class="wb-who"><b>Dior official</b><small>The brand’s own website</small></span><a class="wb-btn" href="#">Visit ${ext}</a></div>
        <div class="wb-row is-sangyo"><span class="wb-who"><b>Try it first at Sangyó</b><small>1 ml decant from ${one}, in a set of 3</small></span><a class="wb-btn" href="vial-picker.html?set=3x1&amp;scent=dior-sauvage-eau-de-parfum">Build a set ${arrow}</a></div>
      </details>${disclosure}`,
  },
  {
    name: 'Sold only by Sangyó (your screenshot)',
    note: 'When Sangyó is the only place, the separate Where to buy section repeats the buy box above it, so it is hidden. Its one useful line, the decant sets, moves under Add to bag.',
    info: () => `${head('In stock')}
      <p class="mp-price">₱2,545.00</p><p class="mp-ship">Shipping worked out at checkout.</p>
      ${notes}${sizes(['10 ml'])}
      <div class="mp-buy"><span class="mp-qty">− 1 +</span><span class="mp-add">Add to bag · ₱2,545.00</span></div>
      <p class="wb-sets"><span aria-hidden="true">✦</span> Smaller sizes, from ₱440.00 a vial, come in decant sets. <a href="vial-picker.html?set=3x1">Build a set →</a></p>
      <p class="mp-trust">100% authentic designer fragrances · Secure checkout</p>
      <p class="wb-gone">The “Where to buy” section further down is hidden: it would only repeat this.</p>`,
  },
];

const nav = ideas.map((d, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${d.name}${d.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((d, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / ${ideas.length}</span><h2 id="h-${i + 1}">${d.name}</h2>${d.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${d.note}</p></div>
  <div class="pframe2"><div class="mp"><div class="mp-info">${d.info()}</div>${photo}</div><p class="wb-example">Example offers (preview data), not real prices</p></div></section>`).join('\n');

writeFileSync(join(root, 'dev/where-to-buy-ideas.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Where to buy in the product info</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="product-page-ideas.css">
</head>
<body>
<!-- Generated by dev/tools/build-where-to-buy-ideas.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Product page · Where to buy in the product info · 3 options</span><a href="product-affiliate.html">Affiliate product preview ${arrow}</a></header>
<main>
  <div class="study-intro"><div><h1>Where to buy,<br><em>in the product info.</em></h1><p>For perfumes sold through affiliate shops, the places to buy can live right in the product info instead of a section far down the page. Three ways, plus what to do when Sangyó is the only seller.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-device="desktop" aria-pressed="true">Desktop</button><button type="button" data-device="mobile" aria-pressed="false">Phone</button></div><button type="button" id="compare" aria-pressed="false">View all <span aria-hidden="true">↕</span></button><p>Local preview only. Nothing on the store changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Options">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Offers here are the preview's example data (FragranceX example prices and links). Live, they come from the CJ feed and retailer offers, with the date each price was checked; nothing unverified is shown.</p>
</main>
<script src="product-page-ideas.js"></script>
</body></html>
`);
console.log('Wrote dev/where-to-buy-ideas.html');
