// Builds dev/cart-set-popup-10.html: ten layouts for the add-to-bag set popup
// (built version: snippets/perfume-cart-set-offer.liquid, context 'popup').
// Mock popups are role=group (not aria-modal) because ten sit on one study page.
// Uses the chosen Vial slots offer with vial outlines, clickable slots and the price pill.
// Local design preview only. Run: node dev/tools/build-cart-popup-ideas.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SAUVAGE = 'shop-images/samyo-dior-sauvage-edp.webp';
const VIAL = ['../assets/sample-decant-square.webp', '../assets/sample-decant-clear.webp'];
const BUILD = 'vial-picker.html?set=3x1&amp;scent=dior-sauvage-eau-de-parfum';
const arrow = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const cross = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>';
const tick = '<svg viewBox="0 0 18 18" width="14" height="14" aria-hidden="true"><path d="m4 9 3 3 7-7"/></svg>';
const sil = '<svg class="sil" viewBox="0 0 24 56" width="18" height="42" aria-hidden="true"><rect x="8.5" y="2" width="7" height="8" rx="1.5"/><rect x="5" y="10" width="14" height="43" rx="3"/></svg>';
const close = (label = 'Close and view your bag') => `<button type="button" class="o-dismiss" aria-label="${label}">${cross}</button>`;
const added = '<p class="pop-added">' + tick + ' Added to your bag · Sauvage 1 ml</p>';

const slots = (n) => `<ol class="slots" aria-label="Your set">
  <li class="slot is-filled"><img src="${SAUVAGE}" alt="" width="40" height="40"><span>Sauvage</span></li>
  ${[2, 3, 4, 5, 6].map((i) => `<li class="slot" style="--i:${i - 3}"><a data-build href="${BUILD}" aria-label="Choose scent ${i}">${sil}<span class="plus" aria-hidden="true">+</span></a></li>`).join('')}</ol>`;
const seg = (n, dark = false) => `<fieldset class="seg${dark ? ' seg-dark' : ''}"><legend class="sr">Choose your set</legend>
  <label><input type="radio" name="set-${n}" value="3" checked><span><span data-t="trioName">Try trio</span> <b>26% off</b></span></label>
  <label><input type="radio" name="set-${n}" value="6"><span><span data-t="sixName">Discovery six</span> <b>30% off</b></span></label></fieldset>`;
const price = `<div class="pill-row" aria-live="polite"><p><span>Sauvage <span data-t="size">1 ml</span> in a <span data-t="set">trio</span></span><span><s data-t="solo">₱515.00</s> <strong data-t="paid">₱381.10</strong></span></p>
  <p class="pill"><span class="pill-save">Save <span data-t="save">₱133.90</span></span> <span>Every vial in your set is <span data-t="pct">26%</span> off.</span></p></div>`;
const cta = `<a class="o-cta" data-build href="${BUILD}"><span>Choose <span data-t="more">2 more</span> scents</span>${arrow}</a>`;
const skip = '<button type="button" class="pop-skip">No thanks, view my bag</button>';
const fine = '<p class="o-fine">Sauvage is preselected. Your set total depends on the scents you pick.</p>';
const heading = (n, tag = 'h3') => `<${tag} id="t${n}">Your Sauvage, <em>plus <span data-t="more">2 more</span>.</em></${tag}>`;
// The full chosen offer (as built).
const offer = (n, cls = '', { dark = false, head = true } = {}) => `<section class="offer o3 sv ${cls}" data-offer aria-labelledby="t${n}">${close()}
  ${head ? heading(n) : ''}${slots(n)}${seg(n, dark)}${price}${cta}${skip}${fine}</section>`;

const ideas = [
  { name: 'Centred card', why: 'What is built now: one card in the middle.', built: true,
    note: 'The version now in the theme. Calm, familiar modal; on phones it becomes a bottom sheet.',
    body: (n) => `<div class="scrim"></div><div class="p p-center" role="group" aria-labelledby="t${n}">${added}${offer(n)}</div>` },
  { name: 'Split with photo', why: 'Big bottle photo beside the offer.', note: 'A wider popup: the product photo confirms what was added, the offer sits beside it. Feels like a boutique moment. Phones stack photo above.',
    body: (n) => `<div class="scrim"></div><div class="p p-split" role="group" aria-labelledby="t${n}"><div class="split-photo"><img src="${SAUVAGE}" alt="Dior Sauvage Eau de Parfum" width="300" height="300">${added}<p class="split-meta">Sauvage Eau de Parfum · 1 ml · ₱515.00</p></div>${offer(n)}</div>` },
  { name: 'Added first', why: 'A clear “it worked” moment, then the offer.', pick: true,
    note: 'Recommended. Shoppers first need to know the add worked: a large confirmation with the vial, then a slightly smaller offer underneath. Less like an ad.',
    body: (n) => `<div class="scrim"></div><div class="p p-center p-first" role="group" aria-labelledby="t${n}"><div class="first-top"><img src="${SAUVAGE}" alt="" width="64" height="64"><div><p class="first-big">Added to your bag</p><p class="first-meta">Sauvage Eau de Parfum · 1 ml · ₱515.00</p></div></div>${offer(n, 'offer-tight')}</div>` },
  { name: 'Wide bottom sheet', why: 'A sheet on desktop too; slots left, price right.', note: 'Rises from the bottom on every screen. On desktop the content runs in two columns so it stays short and the product stays visible above.',
    body: (n) => `<div class="scrim"></div><div class="p p-sheet" role="group" aria-labelledby="t${n}">${close()}<div class="sheet-grid offer o3 sv" data-offer><div>${added}${heading(n)}${slots(n)}</div><div>${seg(n)}${price}${cta}${skip}</div></div></div>` },
  { name: 'Corner card', why: 'Small and non-blocking, bottom right.', note: 'No dark backdrop: the page stays usable and the card waits in the corner. Least pushy; easiest to ignore. Close opens the bag.',
    body: (n) => `<div class="p p-corner" role="region" aria-labelledby="t${n}">${added}<section class="offer o3 sv offer-tight" data-offer>${close()}${heading(n)}${slots(n)}${price}${cta}</section></div>` },
  { name: 'Night', why: 'Dark ink card, gold button.', note: 'The centred card in ink with gold. The most premium-looking; very visible after the white page.',
    body: (n) => `<div class="scrim"></div><div class="p p-center p-night" role="group" aria-labelledby="t${n}">${added}${offer(n, 's-night', { dark: true })}</div>` },
  { name: 'Mini picker', why: 'Fill the trio without leaving the page.', note: 'Shows the two lowest-priced 1 ml scents with their set price, so a trio total is real: ₱703.00. One tap adds the trio; “choose my own” opens the builder. Needs extra cart work.',
    body: (n) => `<div class="scrim"></div><div class="p p-center" role="group" aria-labelledby="t${n}">${added}<section class="offer o3 sv" data-offer>${close()}<h3 id="t${n}">Make it a trio <em>for ₱703.00.</em></h3>
      <ul class="mini" role="list">
        <li class="mini-row is-in"><img src="${SAUVAGE}" alt="" width="36" height="36"><span>Sauvage <small>Your vial</small></span><span><s>₱515.00</s> ₱381.10</span></li>
        <li class="mini-row"><img src="${VIAL[0]}" alt="" width="36" height="36"><span>Light Blue <small>Dolce &amp; Gabbana · lowest price</small></span><span><s>₱190.00</s> ₱140.60</span></li>
        <li class="mini-row"><img src="${VIAL[1]}" alt="" width="36" height="36"><span>Bright Crystal <small>Versace · next lowest</small></span><span><s>₱245.00</s> ₱181.30</span></li>
      </ul>
      <p class="pill"><span class="pill-save">Save ₱247.00</span> <span>Every vial in your trio is 26% off.</span></p>
      <a class="o-cta" href="${BUILD}"><span>Add this trio · ₱703.00</span>${arrow}</a>
      <a class="o-link mini-own" href="${BUILD}">Choose my own scents</a>${skip}</section></div>` },
  { name: 'Docked to the bag', why: 'Bag opens at once; the offer docks beside it.', note: 'Skips the extra step: the bag slides in and the offer card sits to its left. Closing the card leaves the bag open. Phones show the card above the bag.',
    body: (n) => `<div class="scrim"></div><div class="p p-dock" role="region" aria-labelledby="t${n}">${added}${offer(n, 'offer-tight')}</div><div class="mini-bag" aria-hidden="true"><p class="mini-bag-title">Your bag <span>3</span></p><div class="mini-bag-line"><img src="${SAUVAGE}" alt=""><span>Sauvage Eau de Parfum<small>1 ml · 3</small></span><span>₱1,545.00</span></div><div class="mini-bag-foot"><span>Subtotal</span><strong>₱1,545.00</strong><i>Checkout</i></div></div>` },
  { name: 'Top banner', why: 'A slim bar under the header.', note: 'The lightest touch: one line with the per-vial price and a button. No slots; the full offer waits in the bag. Good if the popup feels like too much.',
    body: (n) => `<div class="p p-banner" role="region" aria-labelledby="t${n}"><p class="banner-added">${tick} Added · Sauvage 1 ml</p><p id="t${n}" class="banner-text">Make it a trio: <strong>₱381.10</strong> per vial, every vial 26% off.</p><a class="o-cta" href="${BUILD}"><span>Build my set</span>${arrow}</a>${close('Close and view your bag')}</div>` },
  { name: 'Full-screen editorial', why: 'Takes the whole screen, big serif.', note: 'A magazine-style moment: cream full screen, a very large headline and large slots. Most dramatic; best kept for once per visit.',
    body: (n) => `<div class="p p-full" role="group" aria-labelledby="t${n}">${close()}<div class="full-inner">${added}${offer(n, 'offer-plain', { head: true })}</div></div>` },
];

const ghost = `<div class="page-ghost" aria-hidden="true"><div class="pg-head"><span class="pg-word">sangyó</span><span>Bag</span></div><div class="pg-body"><img src="${SAUVAGE}" alt=""><div><p class="pg-brand">Dior</p><p class="pg-title">Sauvage<br><em>Eau de Parfum</em></p><p class="pg-price">₱515.00</p><p class="pg-add">Added ✓</p></div></div></div>`;
const pad = (i) => String(i + 1).padStart(2, '0');
const nav = ideas.map((idea, i) => `<a href="#idea-${i + 1}" data-idea="${i + 1}"><span>${pad(i)}</span>${idea.name}${idea.pick ? '<small>Recommended</small>' : idea.built ? '<small>Built</small>' : ''}</a>`).join('');
const sections = ideas.map((idea, i) => `<section class="idea" id="idea-${i + 1}" aria-labelledby="h-${i + 1}">
  <div class="idea-caption"><div><span class="idea-index">${pad(i)} / 10</span><h2 id="h-${i + 1}">${idea.name}</h2>${idea.pick ? '<span class="pick">Recommended</span>' : idea.built ? '<span class="pick built">Built</span>' : ''}</div><p>${idea.note}</p></div>
  <div class="pframe pf-${i + 1}">${ghost}${idea.body(i + 1)}</div></section>`).join('\n');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangyó · Set popup, 10 ideas</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="cart-set-offer-10.css"><link rel="stylesheet" href="cart-set-offer-slots.css"><link rel="stylesheet" href="cart-set-popup-10.css">
</head>
<body>
<!-- Generated by dev/tools/build-cart-popup-ideas.mjs. Edit the builder, not this file. -->
<header class="study-header"><a class="wordmark" href="home.html">sangyó</a><span>Add to bag · set popup · 10 layout ideas</span><a href="cart-set-offer-check.html">Built version ${arrow}</a></header>
<main>
  <div class="study-intro"><div><h1>The set popup,<br><em>ten ways.</em></h1><p>Each idea is the moment right after adding Sauvage 1 ml. All use the offer you chose: vial outlines you can tap, the price pill and “Every vial in your set is 26% off”. Closing any of them opens the bag.</p></div>
    <div class="study-controls"><div class="device-controls" role="group" aria-label="Preview size"><button type="button" data-device="desktop" aria-pressed="true">Desktop</button><button type="button" data-device="mobile" aria-pressed="false">Phone</button></div><button type="button" id="compare" aria-pressed="false">View all 10 <span aria-hidden="true">↕</span></button><p>Local preview only. No cart, store or checkout changes.</p></div></div>
  <div class="study-layout"><nav class="idea-nav" aria-label="Popup ideas">${nav}</nav><div class="previews">${sections}</div></div>
  <p class="study-footnote">Prices: Sauvage 1 ml ₱515 → ₱381.10 in a trio / ₱360.50 in a six. Idea 7 uses the two lowest-priced 1 ml vials in the current catalogue (Light Blue ₱190, Bright Crystal ₱245), shown with generic vial images because no product photo is supplied for them. Slots and buttons open the local builder with Sauvage preselected.</p>
</main>
<script src="cart-set-offer-slots.js"></script>
</body></html>
`;
writeFileSync(join(root, 'dev/cart-set-popup-10.html'), html);
console.log('Wrote dev/cart-set-popup-10.html (10 ideas)');
