// Builds dev/cart-set-offer-slots-10.html: ten improvements to the owner's chosen
// "Vial slots" set offer (study #3 in dev/cart-set-offer-10.html). Local preview only.
// Prices: solo 1 ml ₱515 / 2 ml ₱960; 26% trio, 30% six, applied once (cart-set-offer-slots.js).
// Run: node dev/tools/build-cart-offer-slots.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SAUVAGE = 'shop-images/samyo-dior-sauvage-edp.webp';
const BUILD = 'vial-picker.html?set=3x1&amp;scent=dior-sauvage-eau-de-parfum';
const arrow = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const cross = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>';
const silhouette = '<svg class="sil" viewBox="0 0 24 56" width="18" height="42" aria-hidden="true"><rect x="8.5" y="2" width="7" height="8" rx="1.5"/><rect x="5" y="10" width="14" height="43" rx="3"/></svg>';

const radios = (n) => `<fieldset class="seg${n === 4 ? ' seg-dark' : ''}"><legend class="sr">Choose your set</legend>
  <label><input type="radio" name="set-${n}" value="3" checked><span><span data-t="trioName">Try trio</span> <b>26% off</b></span></label>
  <label><input type="radio" name="set-${n}" value="6"><span><span data-t="sixName">Discovery six</span> <b>30% off</b></span></label></fieldset>`;
const sizes = (n) => `<fieldset class="sizes"><legend>Vial size</legend>
  <label><input type="radio" name="size-${n}" value="1" checked><span>1 ml</span></label>
  <label><input type="radio" name="size-${n}" value="2"><span>2 ml</span></label></fieldset>`;

function offer(n, o) {
  const empty = (i) => {
    const inner = `${o.sil ? silhouette : ''}<span class="plus" aria-hidden="true">+</span>${o.tags ? '<b class="tag">−<span data-t="pct">26%</span></b>' : ''}`;
    return o.tap
      ? `<li class="slot" style="--i:${i - 3}"><a data-build href="${BUILD}" aria-label="Choose scent ${i}">${inner}</a></li>`
      : `<li class="slot" style="--i:${i - 3}" aria-label="Empty slot ${i}">${inner}</li>`;
  };
  const price = o.pill
    ? `<div class="pill-row" aria-live="polite"><p><span>Sauvage <span data-t="size">1 ml</span> in a <span data-t="set">trio</span></span><span><s data-t="solo">₱515.00</s> <strong data-t="paid">₱381.10</strong></span></p>
       <p class="pill"><span class="pill-save">Save <span data-t="save">₱133.90</span></span> <span>Every vial in your set is <span data-t="pct">26%</span> off.</span></p></div>`
    : `<p class="o3-price" aria-live="polite"><span>Sauvage <span data-t="size">1 ml</span> in a <span data-t="set">trio</span></span><span><s data-t="solo">₱515.00</s> <strong data-t="paid">₱381.10</strong></span></p>
       <p class="o-save o3-save">You save <span data-t="save">₱133.90</span> on this vial, and the same <span data-t="pct">26%</span> on every scent you add.</p>`;
  return `<section class="offer o3 sv ${o.cls || ''}" data-offer aria-labelledby="t${n}">
    <button type="button" class="o-dismiss" data-dismiss aria-label="Dismiss set offer">${cross}</button>
    ${o.eyebrow ? `<p class="o-eyebrow">${o.eyebrow}</p>` : ''}
    <h3 id="t${n}">Your Sauvage, <em>plus <span data-t="more">2 more</span>.</em></h3>
    ${o.size ? sizes(n) : ''}
    <ol class="slots" aria-label="Your set">
      <li class="slot is-filled"><img src="${SAUVAGE}" alt="" width="40" height="40"><span>Sauvage</span>${o.tags ? '<b class="tag tag-paid" data-t="paid">₱381.10</b>' : ''}</li>
      ${[2, 3, 4, 5, 6].map(empty).join('')}
    </ol>
    ${o.tap ? '<p class="slot-hint">Tap a slot to choose a scent.</p>' : ''}
    ${radios(n)}
    ${price}
    ${o.quick ? `<div class="quick"><p>Need ideas? Start the builder with</p><div><a data-build href="${BUILD}">Lowest price</a><a data-build href="${BUILD}">One of each brand</a><a data-build href="${BUILD}">Surprise me</a></div></div>` : ''}
    <a class="o-cta" data-build href="${BUILD}"><span>Choose <span data-t="more">2 more</span> scents</span>${arrow}</a>
    ${o.trust ? '<ul class="trust" role="list"><li>Hand-poured from authentic bottles</li><li>Same discount on every vial</li></ul>' : ''}
    <p class="o-fine">Sauvage is preselected. Your set total depends on the scents you pick.</p>
  </section>`;
}

const ideas = [
  { name: 'Tappable slots', why: 'Each empty slot opens the builder.', o: { tap: true },
    note: 'The “+” boxes look clickable, so make them clickable. Each one opens the builder with Sauvage already in. A small hint says so; hover lifts the slot.' },
  { name: 'Champagne', why: 'Warm gold tint instead of grey cream.', o: { cls: 's-champagne', eyebrow: 'Set pricing' },
    note: 'Colour only. A champagne panel with gold borders on the slots ties the offer to the gold 26% / 30% badges and reads warmer and more premium.' },
  { name: 'Sage', why: 'A soft green that means “saving”.', o: { cls: 's-sage' },
    note: 'Colour only. Pale sage with deep green controls. Green already marks savings in the bag, so the whole panel says “this saves you money”.' },
  { name: 'Night', why: 'Dark ink panel, gold slots and button.', o: { cls: 's-night' },
    note: 'Colour only. The strongest contrast against the white drawer: ink background, gold dashed slots and a gold button. Text checked for 4.5:1.' },
  { name: 'Vial silhouettes', why: 'Empty slots show a vial outline, not a box.', o: { sil: true },
    note: 'The empty slots become dashed vial outlines with a small “+”, so it is obvious each slot is one more vial, not an abstract box.' },
  { name: 'Slot price tags', why: 'Every slot shows its price or discount.', o: { tags: true },
    note: 'Sauvage’s slot shows its new price, ₱381.10; each empty slot shows −26%. The discount is visible on every vial without reading the copy.' },
  { name: 'Price pill', why: 'Shorter copy; saving in a green pill.', o: { pill: true },
    note: 'Cleans up the price area: one line for the price, then a green “Save ₱133.90” pill and “Every vial in your set is 26% off.” Less to read, same facts.' },
  { name: 'Size switch', why: 'Adds a 1 ml / 2 ml choice.', o: { size: true },
    note: 'Lets shoppers build a 2 ml set from here (Wear trio / Wardrobe six, ₱960 → ₱710.40 / ₱672.00). Note: choosing 2 ml keeps the 1 ml vial in the bag.' },
  { name: 'Quick-fill ideas', why: 'Shortcuts to the builder’s quick fills.', o: { quick: true },
    note: 'For shoppers who do not know what to add: the builder’s existing Lowest price / One of each brand / Surprise me fills. Needs a small builder hook to auto-run them.' },
  { name: 'All combined', why: 'Tappable silhouettes, tags, pill, champagne, motion.', pick: true, o: { cls: 's-champagne s-motion', tap: true, sil: true, tags: true, pill: true, trust: true },
    note: 'Recommended. Champagne colour, tappable vial silhouettes with price tags, the price pill and a trust line. Switching to six slides the new slots in (off under reduced motion).' },
];

const line = `<li class="line"><img class="line-img" src="${SAUVAGE}" alt="Dior Sauvage Eau de Parfum" width="72" height="72"><div class="line-info"><p class="line-brand">Dior</p><p class="line-name">Sauvage Eau de Parfum</p><p class="line-variant">1 ml</p><div class="qty" role="group" aria-label="Quantity of Sauvage"><button type="button" aria-label="One fewer">−</button><output>2</output><button type="button" aria-label="One more">+</button></div></div><p class="line-price">₱1,030.00</p></li>`;
const drawer = (idea, n) => `<div class="frame"><div class="ghost" aria-hidden="true"><p class="ghost-brand">Dior</p><p class="ghost-title">Sauvage<br><em>Eau de Parfum</em></p><img src="${SAUVAGE}" alt=""></div>
  <div class="drawer" role="region" aria-label="Bag preview, improvement ${n}">
    <div class="d-head"><p class="d-title">Your bag <span class="d-count">2</span></p><button type="button" class="d-close" aria-label="Close bag (preview)">${cross}</button></div>
    <div class="d-ship"><p><strong>₱8,970.00</strong> away from free standard delivery after discounts</p><span class="d-track"><span></span></span></div>
    <div class="d-body"><ul class="lines" role="list">${line}</ul>${offer(n, idea.o)}
      <button type="button" class="restore" data-restore hidden>Offer dismissed. Show it again (preview only)</button></div>
    <div class="d-foot"><p class="d-sub"><span>Subtotal</span><strong>₱1,030.00</strong></p><p class="d-note">Shipping and taxes are worked out at checkout.</p>
      <div class="d-actions"><button type="button" class="d-checkout" data-preview-only>Checkout</button><button type="button" class="d-view" data-preview-only>View bag</button></div><p class="d-status" role="status"></p></div>
  </div></div>`;

const pad = (i) => String(i + 1).padStart(2, '0');
const nav = ideas.map((idea, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${idea.name}${idea.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((idea, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${idea.name}</h2>${idea.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${idea.note}</p></div>
  ${drawer(idea, i + 1)}</section>`).join('\n');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Vial slots, 10 improvements</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="cart-set-offer-slots.css">
</head>
<body>
<!-- Generated by dev/tools/build-cart-offer-slots.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Cart drawer · Vial slots · 10 improvements</span><a href="cart-set-offer-10.html#idea-3">Original Vial slots ${arrow}</a></header>
<main>
  <div class="study-intro"><div><h1>Vial slots,<br><em>ten improvements.</em></h1><p>Your chosen design, improved one idea at a time: three colour options, five feature additions, a cleaner price area, and one version that combines the best of them. Same bag in each: two Sauvage 1 ml vials, ₱1,030.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-device="desktop" aria-pressed="true">Desktop</button><button type="button" data-device="mobile" aria-pressed="false">Phone</button></div><button type="button" id="compare" aria-pressed="false">View all 10 <span aria-hidden="true">↕</span></button><p>Local preview only. No cart, store or checkout changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Improvements">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Prices: solo variant price, 26% for trios and 30% for sixes, applied once (1 ml ₱515 → ₱381.10 / ₱360.50; 2 ml ₱960 → ₱710.40 / ₱672.00). Set totals depend on the scents picked, so none is shown. Builder links open the local picker with Sauvage preselected. The built panel is unchanged until an improvement is chosen.</p>
</main>
<script src="cart-set-offer-slots.js"></script>
</body></html>
`;
writeFileSync(join(root, 'dev/cart-set-offer-slots-10.html'), html);
console.log('Wrote dev/cart-set-offer-slots-10.html (10 improvements)');
