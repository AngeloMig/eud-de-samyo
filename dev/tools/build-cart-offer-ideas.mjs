// Builds dev/cart-set-offer-10.html: ten redesign studies for the cart drawer's
// "Build a set & save" panel. Local design preview only (no Shopify, no cart).
// Prices: Sauvage 1 ml solo ₱515 → ₱381.10 in a trio (26%) / ₱360.50 in a six (30%).
// Run: node dev/tools/build-cart-offer-ideas.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SAUVAGE = 'shop-images/samyo-dior-sauvage-edp.webp';
const VIALS = ['../assets/sample-decant-square.webp', '../assets/sample-decant-clear.webp', '../assets/sample-decant-amber.webp'];
const BUILD = 'vial-picker.html?set=3x1&amp;scent=dior-sauvage-eau-de-parfum';
const BUILD6 = 'vial-picker.html?set=6x1&amp;scent=dior-sauvage-eau-de-parfum';
const arrow = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const cross = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>';
const chevron = '<svg class="chev" viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>';
const dismiss = '<button type="button" class="o-dismiss" data-dismiss aria-label="Dismiss set offer">' + cross + '</button>';
const vial = (i, cls = '') => `<img class="${cls}" src="${VIALS[i % 3]}" alt="" width="40" height="120" loading="lazy">`;

// A trio / six choice as real radio inputs (name unique per idea).
const radios = (n, cls = 'seg', six = '30% off', trio = '26% off') => `<fieldset class="${cls}"><legend class="sr">Choose your set</legend>
  <label><input type="radio" name="set-${n}" value="3" checked><span>Try trio <b>${trio}</b></span></label>
  <label><input type="radio" name="set-${n}" value="6"><span>Discovery six <b>${six}</b></span></label></fieldset>`;
const cta = (label = 'Build my set &amp; save', cls = 'o-cta') => `<a class="${cls}" data-build href="${BUILD}"><span>${label}</span>${arrow}</a>`;
const fine = '<p class="o-fine">Sauvage is preselected. Your set total depends on the scents you pick.</p>';

const ideas = [
  {
    name: 'Refined card', why: 'The approved panel, tidied: price first, solid button.',
    note: 'Closest to what is built. Bigger per-vial price, the saving in green beside it, and a filled ink button so the next step is obvious.',
    offer: (n) => `<section class="offer o1" data-offer aria-labelledby="t${n}">${dismiss}
      <p class="o-eyebrow">Set pricing</p>
      <h3 id="t${n}">Build a set &amp; <em>save.</em></h3>
      ${radios(n, 'cards1')}
      <div class="o1-price" aria-live="polite"><p>Your Sauvage 1 ml in a <span data-t="set">trio</span></p>
        <p><s>₱515.00</s> <strong data-t="paid">₱381.10</strong> <span class="o-save">Save <span data-t="save">₱133.90</span></span></p></div>
      ${cta()}${fine}</section>`,
  },
  {
    name: 'Price ladder', why: 'Single, trio and six per-vial prices in one list.',
    note: 'Puts the three prices side by side so the saving reads at a glance. The row already in the bag is marked; picking a set row changes the button.',
    offer: (n) => `<section class="offer o2" data-offer aria-labelledby="t${n}">${dismiss}
      <h3 id="t${n}">Less per vial, <em>the more you try.</em></h3>
      <fieldset class="ladder"><legend class="sr">Choose your set</legend>
        <div class="rung is-now"><span class="rung-name">Single vial <small>In your bag</small></span><span class="rung-price">₱515.00<small>/ vial</small></span></div>
        <label class="rung"><input type="radio" name="set-${n}" value="3" checked><span class="rung-name">Try trio <small>3 scents · 26% off</small></span><span class="rung-price">₱381.10<small>/ vial</small></span></label>
        <label class="rung"><input type="radio" name="set-${n}" value="6"><span class="rung-name">Discovery six <small>6 scents · 30% off</small></span><span class="rung-price">₱360.50<small>/ vial</small></span></label>
      </fieldset>
      <p class="o-note">Prices shown for Sauvage 1 ml. Each scent you add gets the same discount.</p>
      ${cta('Build my <span data-t="set">trio</span>')}</section>`,
  },
  {
    name: 'Vial slots', why: 'Shows Sauvage in slot one and the empty slots to fill.', pick: true,
    note: 'Recommended. The empty slots explain the offer without words: Sauvage is already in, you choose the rest. Switching to six adds three more slots.',
    offer: (n) => `<section class="offer o3" data-offer aria-labelledby="t${n}">${dismiss}
      <h3 id="t${n}">Your Sauvage, <em>plus <span data-t="more">2 more</span>.</em></h3>
      <ol class="slots" aria-label="Your set">
        <li class="slot is-filled"><img src="${SAUVAGE}" alt="" width="40" height="40"><span>Sauvage</span></li>
        ${[2, 3, 4, 5, 6].map((i) => `<li class="slot" aria-label="Empty slot ${i}"><span aria-hidden="true">+</span></li>`).join('')}
      </ol>
      ${radios(n, 'seg')}
      <p class="o3-price" aria-live="polite"><span>Sauvage in a <span data-t="set">trio</span></span><span><s>₱515.00</s> <strong data-t="paid">₱381.10</strong></span></p>
      <p class="o-save o3-save">You save <span data-t="save">₱133.90</span> on this vial, and the same <span data-t="pct">26%</span> on every scent you add.</p>
      ${cta('Choose <span data-t="more">2 more</span> scents')}${fine}</section>`,
  },
  {
    name: 'Line upgrade', why: 'A quiet upgrade line attached to the vial itself.', inline: true,
    note: 'Smallest footprint. The offer lives under the Sauvage line it applies to, so it never pushes the bag down. Two direct links skip the choice step.',
    offer: (n) => `<div class="offer o4" data-offer role="group" aria-labelledby="t${n}">
      <p id="t${n}" class="o4-head"><span class="spark" aria-hidden="true">✦</span> Make this a set: <strong>₱381.10</strong> per vial in a trio</p>
      <p class="o4-links"><a data-fixed data-build href="${BUILD}">Try trio · 26% off ${arrow}</a><a data-fixed data-build href="${BUILD6}">Discovery six · 30% off ${arrow}</a></p>
      ${dismiss}</div>`,
  },
  {
    name: 'Set progress', why: 'A milestone bar, like the free-delivery bar above it.',
    note: 'Reuses the free-delivery bar pattern customers already read. One scent is in; milestones at 3 and 6 show what each unlocks.',
    offer: (n) => `<section class="offer o5" data-offer aria-labelledby="t${n}">${dismiss}
      <h3 id="t${n}">1 scent in. <em>2 more for 26% off.</em></h3>
      <div class="meter" role="img" aria-label="1 of 6 scents chosen. 3 scents unlock 26% off, 6 unlock 30% off.">
        <div class="meter-track"><span class="meter-fill"></span></div>
        <ol class="meter-dots" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map((i) => `<li class="${i === 1 ? 'on' : ''} ${i === 3 || i === 6 ? 'goal' : ''}">${i === 3 ? '<b>26%</b>' : i === 6 ? '<b>30%</b>' : ''}</li>`).join('')}</ol>
      </div>
      <p class="o5-line">Sauvage drops from <s>₱515.00</s> to <strong>₱381.10</strong> in a trio, or <strong>₱360.50</strong> in a six.</p>
      <div class="o5-actions">${cta('Add 2 scents · trio')}<a class="o-link" data-fixed data-build href="${BUILD6}">or build a six</a></div></section>`,
  },
  {
    name: 'Ink panel', why: 'Dark, high-contrast card with a large gold figure.',
    note: 'The boldest version: an ink card with the percentage as the hero. Stands out against the white bag. Gold button; text kept above 4.5:1.',
    offer: (n) => `<section class="offer o6" data-offer aria-labelledby="t${n}">${dismiss}
      <div class="o6-top"><p class="o6-pct" aria-hidden="true"><span data-t="pct">26%</span></p>
      <div><h3 id="t${n}">Build a set &amp; <em>save.</em></h3><p>Off Sauvage and every scent you add.</p></div></div>
      ${radios(n, 'seg seg-dark')}
      <p class="o6-price" aria-live="polite"><span>Sauvage 1 ml</span><span><s>₱515.00</s> <strong data-t="paid">₱381.10</strong></span></p>
      ${cta('Build my <span data-t="set">trio</span>', 'o-cta o-cta-gold')}
      <p class="o-fine">Total depends on your picks.</p></section>`,
  },
  {
    name: 'Editorial note', why: 'No card, just a serif note between two rules.',
    note: 'The most restrained: reads like a note from the house rather than a promo. Two text links instead of a selector. Suits the editorial homepage.',
    offer: (n) => `<section class="offer o7" data-offer aria-labelledby="t${n}">${dismiss}
      <p class="o-eyebrow" id="t${n}">A note on sets</p>
      <p class="o7-body">Sauvage is lovely on its own. In a trio it’s <strong>₱381.10</strong> a vial, and you get two more scents to discover.</p>
      <p class="o7-links"><a data-fixed data-build href="${BUILD}">Build a trio <span>26% off</span> ${arrow}</a><a data-fixed data-build href="${BUILD6}">Build a six <span>30% off</span> ${arrow}</a></p></section>`,
  },
  {
    name: 'Receipt', why: 'A small receipt that spells out what changes.',
    note: 'For the careful shopper: line by line, what Sauvage costs now, what the others get, and that the total is set by their picks. Nothing implied.',
    offer: (n) => `<section class="offer o8" data-offer aria-labelledby="t${n}">${dismiss}
      <h3 id="t${n}">Build a set &amp; <em>save.</em></h3>
      ${radios(n, 'seg')}
      <dl class="receipt" aria-live="polite">
        <div><dt>Sauvage 1 ml</dt><dd><s>₱515.00</s> <strong data-t="paid">₱381.10</strong></dd></div>
        <div><dt><span data-t="more">2 more</span> scents, your choice</dt><dd><span data-t="pct">26%</span> off each</dd></div>
        <div class="receipt-total"><dt>Set total</dt><dd>Set by your picks</dd></div>
      </dl>
      <p class="o-save">You save <span data-t="save">₱133.90</span> on Sauvage alone.</p>
      ${cta('Build my <span data-t="set">trio</span>')}</section>`,
  },
  {
    name: 'Footer strip', why: 'One line pinned beside Checkout; opens on tap.', footer: true,
    note: 'Always visible next to the subtotal, even in a long bag. Collapsed by default so Checkout stays the main action; opens to two set options.',
    offer: (n) => `<div class="offer o9" data-offer>
      <div class="o9-bar"><button type="button" class="o9-toggle" data-toggle aria-expanded="false" aria-controls="p${n}"><span class="dot" aria-hidden="true"></span><span>Save up to 30% with a set <small>Sauvage from ₱360.50 / vial</small></span>${chevron}</button>${dismiss}</div>
      <div class="o9-panel" id="p${n}" hidden>
        <a class="o9-opt" data-fixed data-build href="${BUILD}"><span>Try trio <b>26% off</b></span><span>₱381.10 <small>/ vial</small></span>${arrow}</a>
        <a class="o9-opt" data-fixed data-build href="${BUILD6}"><span>Discovery six <b>30% off</b></span><span>₱360.50 <small>/ vial</small></span>${arrow}</a>
        <p class="o-fine">Sauvage is preselected. Total depends on your picks.</p>
      </div></div>`,
  },
  {
    name: 'Set cards', why: 'Two picture cards, one tap straight into the builder.',
    note: 'The most visual: vial pictures make trio vs six tangible. Each card is a direct link, so there is no select-then-confirm step.',
    offer: (n) => `<section class="offer o10" data-offer aria-labelledby="t${n}">${dismiss}
      <h3 id="t${n}">Turn this vial <em>into a set.</em></h3>
      <div class="o10-cards">
        <a class="o10-card" data-fixed data-build href="${BUILD}"><span class="o10-vials n3">${[0, 1, 2].map((i) => vial(i)).join('')}</span><span class="badge">26% off</span><span class="o10-name">Try trio</span><span class="o10-sub">3 × 1 ml</span><span class="o10-price"><strong>₱381.10</strong> Sauvage / vial</span></a>
        <a class="o10-card" data-fixed data-build href="${BUILD6}"><span class="o10-vials n6">${[0, 1, 2, 0, 1, 2].map((i) => vial(i)).join('')}</span><span class="badge">30% off</span><span class="o10-name">Discovery six</span><span class="o10-sub">6 × 1 ml</span><span class="o10-price"><strong>₱360.50</strong> Sauvage / vial</span></a>
      </div>${fine}</section>`,
  },
];

const item = (extra = '') => `<li class="line"><img class="line-img" src="${SAUVAGE}" alt="Dior Sauvage Eau de Parfum" width="72" height="72"><div class="line-info"><p class="line-brand">Dior</p><p class="line-name">Sauvage Eau de Parfum</p><p class="line-variant">1 ml</p><div class="qty" role="group" aria-label="Quantity of Sauvage"><button type="button" aria-label="One fewer">−</button><output>2</output><button type="button" aria-label="One more">+</button></div></div><p class="line-price">₱1,030.00</p>${extra}</li>`;

const drawer = (idea, n) => {
  const offer = idea.offer(n);
  return `<div class="frame"><div class="ghost" aria-hidden="true"><p class="ghost-brand">Dior</p><p class="ghost-title">Sauvage<br><em>Eau de Parfum</em></p><img src="${SAUVAGE}" alt=""></div>
  <div class="drawer" role="region" aria-label="Bag preview, design ${n}">
    <div class="d-head"><p class="d-title">Your bag <span class="d-count">2</span></p><button type="button" class="d-close" aria-label="Close bag (preview)">${cross}</button></div>
    <div class="d-ship"><p><strong>₱8,970.00</strong> away from free standard delivery after discounts</p><span class="d-track"><span></span></span></div>
    <div class="d-body">
      <ul class="lines" role="list">${item(idea.inline ? offer : '')}</ul>
      ${idea.inline || idea.footer ? '' : offer}
      <button type="button" class="restore" data-restore hidden>Offer dismissed. Show it again (preview only)</button>
    </div>
    <div class="d-foot">${idea.footer ? offer : ''}<p class="d-sub"><span>Subtotal</span><strong>₱1,030.00</strong></p><p class="d-note">Shipping and taxes are worked out at checkout.</p>
      <div class="d-actions"><button type="button" class="d-checkout" data-preview-only>Checkout</button><button type="button" class="d-view" data-preview-only>View bag</button></div>
      <p class="d-status" role="status"></p></div>
  </div></div>`;
};

const nav = ideas.map((idea, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${String(i + 1).padStart(2, '0')}</span>${idea.name}${idea.pick ? '<small>Recommended</small>' : ''}</a>`).join('');
const sections = ideas.map((idea, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${String(i + 1).padStart(2, '0')} / 10</span><h2 id="h-${i + 1}">${idea.name}</h2>${idea.pick ? '<span class="pick">Recommended</span>' : ''}</div><p>${idea.note}</p></div>
  ${drawer(idea, i + 1)}</section>`).join('\n');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Set offer, 10 ideas</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css">
</head>
<body>
<!-- Generated by dev/tools/build-cart-offer-ideas.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Cart drawer · Build a set &amp; save · 10 redesign studies</span><a href="cart-set-offer-check.html">Built version ${arrow}</a></header>
<main>
  <div class="study-intro"><div><h1>Build a set &amp; <em>save</em>,<br>ten ways.</h1><p>Each study shows the same bag: two Sauvage 1 ml vials, ₱1,030. Sauvage costs ₱515 a vial alone, ₱381.10 in a trio (26% off) and ₱360.50 in a six (30% off). Set totals depend on the scents picked, so none is shown.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-device="desktop" aria-pressed="true">Desktop</button><button type="button" data-device="mobile" aria-pressed="false">Phone</button></div><button type="button" id="compare" aria-pressed="false">View all 10 <span aria-hidden="true">↕</span></button><p>Local preview only. No cart, store or checkout changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Designs">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Prices from the current decant policy: solo variant price, 26% for 1 ml/2 ml trios and 30% for sixes, applied once. 2 ml sets would read Wear trio / Wardrobe six. Builder links open the local picker with Sauvage preselected. The built panel is unchanged until a design is chosen.</p>
</main>
<script src="cart-set-offer-10.js"></script>
</body></html>
`;
writeFileSync(join(root, 'dev/cart-set-offer-10.html'), html);
console.log('Wrote dev/cart-set-offer-10.html (10 ideas)');
