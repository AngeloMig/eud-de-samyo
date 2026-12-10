# Handoff: Sangyo perfume theme

## Store video "Spray to discover": storyboard + screen recordings (2026-12-08)

- Storyboard, shot list and on-screen words: `docs/video/spray-to-discover.html`
  (also a private artifact). Shots c1, c2 and c7 can be free stock (Pexels, no logos or
  faces); c3–c6 must be the owner's own iPhone shots (real bottles, real vials).
- Screen recordings are made by `dev/tools/record-screens.mjs` (Playwright, iPhone 390×844
  at 3×, half-speed animations, CDP screenshots → hand-written QuickTime → `avconvert`
  H.264). Flows: s1 home, s3 product + Notes dial, s4 Build your set, s5 menu search.
  `node dev/tools/record-screens.mjs all` records the local preview (demo data: drafts
  only, don't post). Final ones: push the theme, then
  `BASE=https://eau-de-s-a-m-y-o.myshopify.com node dev/tools/record-screens.mjs all --live`
  and the owner types the store password in the window that opens. Output:
  `docs/video/recordings/<name>-draft.mp4`.
- Sample cut (2026-12-08): `node dev/tools/make-sample-cut.mjs` (preview server on :4320)
  → `docs/video/sample/spray-to-discover-sample.mp4`, 30 s 1080×1920, no music. It is
  built from the draft recordings, the Pexels clips and drawn cards (frame 6 is a marked
  placeholder for the owner's filling shot; frame 7 uses the menu search instead of the
  unboxing). Timeline: `SEGS` in the script; drawing: `dev/tools/sample-cut.html`. Frames
  come from `dev/tools/extract-frames.js` (AVFoundation via osascript: headless Chrome won't
  paint seeked video frames). The movie writer is shared in `dev/tools/mov.mjs`.
- Fix in `assets/perfume-vial-picker.js` `countTo()`: the price count-up timed itself
  from `performance.now()` but ran on frame timestamps. On some frames that went negative
  (a "−₱350,964" flash), and under a slowed clock it froze on the old total. It now times
  from the first frame's own timestamp.

## Same floating header on every page (2026-12-04)

- Owner: "use the same logic as the homepage navigation on all pages; Build your set
  uses a different nav". All pages already render the same header group; the
  difference was behaviour: home + product float (`ph--overlay`, transparent, corner
  blur on scroll), every other page used `ph--sticky` with a full-width band in the
  page colour (`data-blend`).
- New setting `overlay_pages` "Float over all other pages too" (default on; password
  page excluded) in `sections/perfume-header.liquid` → those pages get `ph--overlay
  ph--overlay-page`. `assets/perfume-header.css` (end): the first child of
  `#MainContent` gets `padding-top: var(--ph-h)` and `background: var(--ph-first-bg)`;
  `assets/perfume-header.js` sets `--ph-first-bg` from the first section's colour.
  Off = the previous sticky band.
- Preview: `dev/render-preview.mjs` now wraps inner-page template sections like Shopify
  (`wrapSec`), as home/product already were. Checked desktop + phone: Build your set,
  collection, scent guide, quiz, journal start below the header; header transparent
  when scrolled. The Build your set desktop tray doesn't stick on scroll, live too
  (its parent is exactly as tall as the tray): pre-existing, unchanged.

## Phone/tablet menu (dropdown): 10 ideas (2026-12-04)

- Owner asked for 10 creative ideas for the mobile menu. Study
  `dev/nav-dropdown-ideas-10.html` (`node dev/tools/build-nav-dropdown-ideas.mjs`,
  `dev/nav-dropdown.css/.js`; reuses `dev/nav-mobile.css/.js` for the device, the new
  clean-corners header and open/close). Each menu starts open under that header:
  1 refined list + Brands chip accordion + swipe cards (recommended) · 2 pages that
  slide in (Brands A–Z, Shop by note) · 3 ✦ start from a note (5 round note photos) ·
  4 ✦ bottle shelf of brands · 5 ✦ note dial (needle + perfumes per note) · 6 sheet
  from the bottom with handle + 4 shortcuts · 7 magazine index · 8 photo tiles ·
  9 ✦ scent-strip tabs (Shop/Brands/Notes/Help) · 10 search first (suggestions,
  popular perfumes, live filter). Store's current links, brands and cards; note
  groups from words in listed notes (live builder data).
- Checked phone + tablet (panel 440px on tablet): no sideways scroll, open/close
  (aria-expanded, inert), accordion, pages, dial, strips, search filter, no console
  errors.
- **Owner picked #10 "Search first" and asked for it live with a working search.**
  Built: `sections/perfume-header.liquid` setting **Menu on phones and tablets**
  (`menu_style`: "Search first" default / "List" = previous rows + cards), class
  `ph--menu-search`, block `.ph__find` inside `.ph__panel` (form to /search, chips from
  `search_suggestions`, "Popular right now" = first 4 of `find_collection` (blank →
  all products), link pills from the menu, Log in), new settings `find_placeholder`,
  `find_collection`, `find_popular_label`, `find_count`, `find_empty`,
  `find_all_label`. Rows: `snippets/perfume-header-find-item.liquid`. Live search:
  `assets/perfume-header-find.js` → `/search/suggest.json` (products, 6, fields
  title,product_type,variants.title,vendor,tag,body; 180ms debounce; abortable; "from"
  price when sizes vary; aria-live count; "See all results for “q”"; ↓ moves into the
  list; falls back to filtering the menu's own perfumes if the request fails). Styles
  at the end of `assets/perfume-header.css` (<990px only). Desktop unchanged.
- Verified the live endpoint on the store (read-only GET): "dior" → Dior Homme Intense,
  Sauvage with image/price/url. Caveat: Shopify search doesn't index the notes
  metafields, so "vanilla" only finds products mentioning it in title/description/tags
  (live: Y EDP). Adding note names as product tags would make note searches complete.
- Preview: `dev/render-preview.mjs` sets `routes.predictive_search_url` to
  `search-suggest` and writes `dev/search-suggest.json` (`"local": true`, demo
  products + their notes); the script filters it itself. Checked 375/768/1400.
- Then 10 improvement ideas for the built menu: `dev/search-first-ideas-10.html`
  (`node dev/tools/build-search-first-ideas.mjs`, `dev/search-first.css/.js`; searches
  the live builder's 12 perfumes + notes): 1 finds notes too + why it matched + bold
  match (recommended; fixes the notes caveat above) · 2 recent searches (localStorage)
  · 3 grouped Brands / Perfumes / Notes · 4 typo-friendly ("dolce gabana", "suavage",
  "hermes") · 5 ✦ note photo chips · 6 For whom tabs · 7 "+ 1 ml" quick add with
  rising price · 8 placeholder that types examples (still on focus / reduced motion) ·
  9 voice search (only where supported) · 10 bottle grid view. Waiting for picks.

## Mobile/tablet nav: 10 ideas (2026-12-03)

- Owner asked for 10 creative revamps of the phone/tablet header, some perfume-related.
  Study `dev/nav-mobile-ideas-10.html` (`node dev/tools/build-nav-mobile-ideas.mjs`,
  `dev/nav-mobile.css/.js`): each idea in a phone (390) or tablet (768) frame with a
  scrollable fake Dior Homme Intense product page. 1 floating glass capsule
  (recommended) · 2 clean corners · 3 thumb bar at the bottom · 4 ✦ atomizer menu (mist
  puff, links drop in) · 5 ✦ vial bag (one amber vial per item, "+n" past five) ·
  6 ✦ scent-strip search (note + brand chips) · 7 announcement as a cycling line in the
  header (pauses on hover/focus, still under reduced motion) · 8 editorial full-screen
  menu · 9 big wordmark then slim bar that hides on scroll down · 10 ✦ header in the
  perfume's tint with an accent line. Current menu labels, brands and announcement
  messages; bag count 2 is a demo.
- Checked phone + tablet: no overflow, menus open/close (aria-expanded, inert, Escape,
  focus moves in), scroll states, cycle, vial demo, strip panel, no console errors.
  Theme files untouched; nothing committed.
- **Owner loves #2 (clean corners)** and asked for the desktop logo's blur behind the
  logo. #2 now uses the same backdrop as the desktop header's `logo_backdrop: blur`
  (`.ph--logo-blur::before` in `assets/perfume-header.css`): once scrolled, blur(14px)
  saturate(1.2) under a 35% paper veil, masked to the curved top-left corner
  (radial ellipse at 0 0), 300px wide on phones / 480px on tablets, fading in over
  0.5s. Replaces #2's former full paper bar.
- **Built into the theme (owner: "build it, but no transparent on the cart and nav
  circles").** `sections/perfume-header.liquid`: new setting **Phones and tablets**
  (`mobile_style`: "Clean corners" default / "White boxes" = previous layout), class
  `ph--m-corners`, and a bag icon `.ph__bag-ic` inside the Bag link (hidden unless
  corners on <990px). `assets/perfume-header.css` (end): under 990px the logo has no
  box; Bag and menu are 46px solid paper-coloured round buttons with a soft shadow,
  the word "Bag" kept visually hidden for screen readers, count badge on the corner.
  The logo-corner veil is the existing `.ph::before` (`logo_backdrop: blur` in
  header-group.json), which already runs at all sizes after 40px of scroll. Desktop
  unchanged (checked 1400px). Checked `dev/product.html` at 375px (logo on the tint,
  buttons at the right, blur after scroll, menu opens, × shows) and 768px. Lint
  unchanged.
- Homepage 1,500px wide on phones (owner: "fix it"): the live store was fine (375px;
  Shopify's `.section-perfume-brands` wrapper has `overflow-x: clip`). The local
  `dev/home.html` didn't wrap template sections, so the ribbon tracks (up to 2,379px)
  widened the page. Fixed `dev/render-preview.mjs` to wrap index sections like Shopify
  (`shopify-section <schema class>`, as product.html already did), and added
  `overflow: hidden` to `.pb__viewport` in `assets/perfume-brands.css` so the marquee
  is clipped to its own band even where `overflow: clip` isn't supported (Safari < 16).
  Checked 375 (375 wide, header buttons back at the right), 768 and 1400 (ribbons
  unchanged, marquee running). Lint unchanged.

## Decant builder alignment check across pages (2026-12-03)

- Owner: "check all the pages if our builder is aligned on everything related to the
  decant builder". Checked: builder sets (page.decant-builder.json: Try trio 3×1 26%,
  Discovery six 6×1 30%, Wear trio 3×2 26%, Wardrobe six 6×2 30%, Signature duo 2×5,
  Travel ten 1×10), homepage Decants cards (same names, sizes, badges and price ranges
  as the live builder, e.g. ₱518 – ₱1,420.80; these are typed text, update them if
  prices change), product page Try trio (26%), product info set line (26/30), decant
  pop-up (26%), header promo (26/30), bag offer (26/30). Builder links all use the
  builder's set codes (3x1, 6x1, 3x2, 6x2, 2x5, 1x10) and `scent=` handles.
- Fixed: product page size picker text (theme settings `pf_vial_sold_1/2` defaults and
  the snippet fallback) said six-vial sets were "10% off" → now "Try trio (3 vials,
  26% off) or Discovery six (6 vials, 30% off)" / Wear-Wardrobe likewise. No saved
  value in settings_data, so the new defaults show.
- Aligned product page Try trio with Build your set: card image box white (was
  #f7f5f1; live builder card is #FFFFFF), and the same rising price / counting total
  (`assets/perfume-try-trio.js` priceFx, `.ptt__float` in its CSS; rises from the
  guide's vial row on phones, the slots on desktop). Checked 375px (+₱140.60 from
  vial 2, ₱381.10 → ₱521.70) and 1400px (+₱196.10, → ₱577.20). Lint unchanged.
- Left as designed: decant pop-up and bag add-to-bag popup use the sand backdrop for
  vial photos (cut-outs). Preview-only gaps: demo products without handles give empty
  `?scent=` links in dev/home.html (real products always have handles).

## Build your set: price rises from the vial, everywhere (2026-12-03)

- Owner liked only #4 of `dev/builder-improve-10.html` and asked for it on all sizes.
  `assets/perfume-vial-picker.js` `priceFx()` (called at the end of `draw()`): compares
  picks with the previous draw (as multisets); for each scent in/out a fixed
  `.pvp__float` chip "+₱196.10"/"−₱…" rises from its vial (phone steps row
  `[data-steps-vials]`, else the tray slot, else the bar/total) and the totals
  (`[data-total]`, `[data-bar-total]`, `[data-steps-total]`) count to the new amount in
  450ms. One change uses the exact total delta; several use per-vial discounted prices.
  A set/size change only records state. Off under reduced motion. Styles at the end of
  `assets/perfume-vial-picker.css`. Totals aren't live regions (no announcement spam).
- Checked: 1400px (−₱140.60, ₱518 → ₱377.40; +₱381.10 → ₱758.50) and 375px steps
  (+₱196.10 from vial 1, dock ₱0 → ₱196.10). Lint unchanged. Not pushed.

## Testimonials: swipe on iPhone fixed (2026-12-03)

- Owner: can't drag the testimonials left/right on mobile (homepage and product page).
  Cause: `.pvo__row` had only `touch-action: pan-y pinch-zoom`; Safari doesn't know
  `pinch-zoom`, drops the declaration, falls back to `auto` and cancels the sideways
  swipe (pointercancel). Fix in `assets/perfume-voices.css`: `touch-action: pan-y`
  first, then `pan-y pinch-zoom`; plus `-webkit-user-select` and
  `-webkit-touch-callout: none`. `assets/perfume-testimonial-drag.js` unchanged: a
  simulated touch swipe moves both rows on `dev/home.html` and `dev/product.html` and
  the drift resumes. Not tested on a physical iPhone (owner to confirm after push).

## Build your set: 10 phone improvements preview (2026-12-03)

- Owner asked for a preview of my 10 suggestions: `dev/builder-improve-10.html`
  (`node dev/tools/build-builder-improve.mjs`, `dev/builder-improve.css/.js`). One
  working phone mock of "Pick your scents" (Try trio 3 × 1 ml, 26%), mounted 10 times:
  1 quick picks back · 2 names under bottles · 3 tap a vial to change/remove ·
  4 "+₱" rises from the vial, total counts up · 5 note filters (Citrus/Floral/Woody/
  Sweet/Fresh herbs, from listed note words only) · 6 packed-box review · 7 "Your set
  is ready" + bag · 8 How we decant (placeholder photo/words for the owner) · 9 bar
  stays clear + slims on scroll (small phone) · 10 search + brand chips.
- Data: the live builder's 12 perfumes (name, brand, for, 1 ml price, image, listed
  notes) read 2026-12-03 → `dev/pricing/builder-live-2026-12-03.json`. Lowest price =
  ₱518 (matches live "from"). Nothing builds into the theme yet; awaiting picks.

## Phone/tablet perfume details: live card details restored (2026-12-03)

- Owner compared the live builder (old tap card `.pvp__pop`, 260px) with the local
  phone/tablet wizard's details dialog (`.pvs__details`, about 80% of a phone screen,
  kept). The dialog had lost: the brand + For tag line above the name (brand had
  moved into the top bar beside the close button), the white bottle backdrop (beige
  box showed behind white-backed photos like Light Blue), the note photos' staggered
  pop-in (`animation: none`, no `--i`), and the bottle lifted clear of the notes.
- Restored in `assets/perfume-vial-steps.js` (dialog markup: close button floats on the
  image corner, `has-notes`, `--i` per note, `.pvs__detail-brand`) and
  `assets/perfume-vial-steps.css` (white image, `pvp-pn` stagger 120ms + 55ms each,
  `pvs-in` entrance + backdrop fade, all off under reduced motion). Desktop's
  `.pvp__pop` untouched. Checked at 375px and 768px in `dev/vial-picker.html`;
  lint unchanged (15, Schemas OK). Live store not changed (owner pushes).
- Then (same day) owner: "I much prefer the popup beside the perfume, like live".
  New setting `steps_details` (Tapping a perfume on mobile/tablet opens: **Small card
  beside the perfume** default / Large popup in the middle). Beside = the live tap card
  (`.pvp__pop.is-touch`, placed below the tile or above it, clear of the steps dock)
  for every tap or click in the steps flow; keyboard activation (click detail 0) still
  opens the `.pvs__details` dialog (reachable/closable by keyboard; the tap card is
  aria-hidden). `perfume-vial-steps.js` ignores untrusted clicks (the card's own Add).
  Fixed in `perfume-vial-picker.js`: pointerleave/blur no longer close the tap card
  (only the hover card), so mouse taps on tablets keep it open. Desktop hover card
  unchanged (checked). Checked at 375px: card beside The One, Add to set picks it and
  closes; Enter opens the dialog with focus on Close.

## Builder bottle / note image QA before owner's push (2026-12-03)

- Read the password-protected storefront's existing builder without changing
  store data. All 12 live tiles have a bottle image and 3–5 recorded notes.
  Checked the new local wizard against those actual 12 tiles, including Oud Wood
  still present on the live page. All bottle and note image requests loaded;
  all 12 detail cards fit at 390px phone and 1024px tablet. Five circles also fit
  at 320px without horizontal overflow or cut-off prices/buttons. Bottle images
  use `object-fit: contain`. These are browser viewport checks, not physical-device
  Safari tests.
- Fixed Yuzu's pre-existing mismatch: the Unsplash photo showed a bottle. It now
  uses Kujiro's actual yuzu-fruit photograph; source/licence/crop credit is linked
  from the image and recorded in `docs/CREDITS.md`. Mobile circles are 44px so the
  credit link is touch accessible; reduced-motion behaviour remains unchanged.
- `dev/pricing/builder-assets-2026-12-03.json` records read-only live image URLs
  and note names. The normal renderer uses them for the calculator's existing
  11-product local rotation; it no longer leaves ten perfumes' notes empty.
  `dev/builder-image-check.html` is a local-only check of all 12 storefront tiles.
  No prices, Shopify products or live theme changed. Owner will push in GitHub
  Desktop; no commit or push performed here.
- Final checks: updated 11-product preview passed every image/detail card at 768px;
  corrected Yuzu image and five 44px circles fit at 320px. Syntax, schema and
  whitespace checks pass. Theme check stays at its 15 pre-existing findings.

## Flow 1 applied to actual builder: mobile / tablet (2026-12-03)

- Owner approved implementation and requested a working preview. Actual
  `perfume-vial-picker` now uses Choose set → Pick scents → Review below 1200px;
  desktop retains its original simultaneous panels, suggested set and interactions.
  Editable `mobile_steps` checkbox defaults on; disabling it restores the prior
  builder. All new labels are section settings.
- New `perfume-vial-steps` snippet, CSS and JS reuse the existing picker state,
  discount calculations and cart submission. Phones/tablets start with URL-seeded
  picks only. Small bottle tiles open a native details dialog with actual note
  circles from the existing note template, gender, paid price and savings.
  All/Men/Women/Unisex filters use existing product metadata and retain selections.
  Unknown note data shows the editable empty message; no invented fragrance data.
- Preview: `dev/build-your-set-mobile.html` provides Phone / Tablet frames of the
  actual rendered `dev/vial-picker.html`. Fixture images use approved existing
  sources; gender tags are preview fixtures. Dior Homme Intense reuses its existing
  verified note fixture to demonstrate four circles. Other fixture notes stay empty.
- Browser checks: 430px phone details show four circles and ₱388.50 after 26%;
  Women filter preserves other picks; Back preserves the trio; Light Blue / Bright
  Crystal / DHI total ₱710.40. 1024px tablet has eight compact perfume columns;
  1400px desktop keeps all three panels and suggested picks. Safe local cart test:
  Eros / Terre / Sauvage total ₱780.70, cart subtotal ₱1,810.70 including the fixture's
  existing ₱1,030 loose vials. No real cart/order submitted.
- JS syntax, schema and whitespace checks pass. Theme check remains the existing
  15 findings; no new findings. Local changes only, no commit/push/Shopify upload.

## Owner selected flow 1; MOBILE / TABLET ONLY (2026-12-03)

- Explicit scope from owner: the chosen three-step Next / Back flow and compact
  perfume tile + tap details interaction apply ONLY to phones and tablets.
  Preserve the existing desktop builder. Do not replace the desktop experience
  when implementing the approved design in the theme.
- Flow #1 local prototype now has compact five-column bottle tiles at 390px,
  accessible tap-details dialog with selected-size price, solo price/savings and
  Add/Remove action; selected-vial strip is fixed to equal compact cells.
  Other four flow prototypes keep their large selection cards for comparison.
- Prototype images now reuse existing owner/CJ-approved art, including the exact
  Light Blue EDT / Bright Crystal EDT URLs in docs/CREDITS.md and local Jo Malone
  / YSL supplier photos. No invented notes or performance claims.
- These remain isolated dev previews. No production Next/Back flow or live
  Shopify changes made. Existing prior wayfinding work is separate.


## Five separate Next / Back flow previews (2026-12-03)

- Owner clarified: FIVE SEPARATE prototypes, not one combined production flow.
  No new production wizard was integrated. The short-lived unreferenced draft
  wizard files were removed. Previous ten-wayfinding work is left as it was.
- Compare at `dev/builder-flows-5.html`; switch 1–5 or Open at full size for tablet.
  Generator: `node dev/tools/build-builder-flow-previews.mjs` (catalogue data from
  `dev/pricing/decant-preview.json`), files `dev/builder-flow-{1..5}.html`, shared
  `dev/builder-flows.css/.js`, comparison script `builder-flows-comparison.js`.
- 1 three-step wizard · 2 one perfume/vial at a time · 3 expandable steps with
  editable summaries · 4 native full-screen dialog for scents (focus trap and
  Escape/Back keep picks) · 5 choose own scents or a lowest-price suggested set.
- Every prototype supports set size changes, distinct scents, back/edit, review,
  26% trios and 30% sixes, real local solo-price snapshot, and a preview-only bag
  confirmation. There are NO cart requests / checkout. Missing approved bottle
  art uses a brand-name placeholder. No invented fragrance data.
- Browser checks: flow 1 Eros/Terre/Sauvage base ₱1,055 −26%=₱780.70, preserved on
  Back; flow 2 Back restores vial 1's Eros after Next to vial 2; flow 3 only its
  current accordion expands; flow 4 Back/reopen preserves its Eros pick; flow 5
  suggested trio ₱700 −26%=₱518. 320px phone no overflow, controls ≥44px; 768px tablet
  no overflow, three perfume columns. All work stays under ignored `dev/`.
  No commit, push or Shopify upload.


## Mobile builder wayfinding + ten separate previews (2026-12-03)

- Owner requested all ten proposed mobile guidance ideas and then clarified they
  want TEN SEPARATE previews. `dev/builder-guide-10.html` is the comparison page:
  ten buttons switch an interactive 390px phone frame, one enhancement at a time.
  Generator: `node dev/tools/build-builder-guide-previews.mjs` AFTER the normal
  renderer. `dev/builder-guide-ideas.css/.js` + `builder-guide-idea-frame.js` are
  preview-only. `dev/builder-mobile-preview.html` shows both combined builders.
- Shared theme enhancement: `snippets/perfume-builder-guide.liquid`,
  `assets/perfume-builder-guide.css/.js`; included by both `perfume-try-trio` and
  `perfume-vial-picker`. New editable Mobile guidance checkbox and all guidance
  labels. Mobile only; desktop and JS-free fallbacks retain original controls.
- Numbered shortcut steps; browse/empty-slot scrolls with sticky-header offset;
  compact selected bottle/name tray; progress and inline add feedback; first-row
  more-scents hint hides once next row is seen; short one-time arrow cue (no motion
  under reduced motion). Product trio gets one bottom choose-more/add bar that
  appears only while section is in view and suppresses the product sticky CTA.
  Full picker reuses its EXISTING drawer bar, so it never gains a second dock.
  Incomplete button browses; complete button uses existing cart handler / total.
  Product review step reveals its existing price summary; full picker review opens
  the drawer. Empty drawer slots return to the grid. No pricing or prefill changes.
- Phone checks: 390px and 320px, no page overflow. Product trio selected
  Sauvage/Eros/Terre: progress 1→2→3, total ₱780.70, ready CTA; review opens summary.
  Full picker starts with original suggested trio ₱518; remove a vial gives
  Choose 1 more, empty-slot click closes drawer and browses. Existing tests pass
  all 1320 decant set combinations. Syntax/schema/whitespace checks pass.
  Theme check remains 15 pre-existing findings (hero dimensions + Dawn filters,
  warnings); no new findings. Local only; no commit/push/Shopify upload performed.


## Performance section ("How it wears"): 10 redesign studies (2026-12-02)

- Owner asked for 10 ideas for the popup's Performance section. Study
  `dev/performance-ideas-10.html` (`node dev/tools/build-performance-ideas.mjs`,
  `dev/performance-ideas.css/.js`), each frame inside the popup with the icon tabs:
  1 three small dials (recommended, same family as the Notes dial) · 2 one day on skin
  · 3 three tidy rows · 4 one picture of you · 5 vial that empties · 6 watch face ·
  7 room map · 8 flip cards · 9 in one sentence · 10 explore the scales.
- Every frame opens in the real "Not yet evaluated" state (preview product has no
  data). The study-only switch "Show it assessed (sample values)" shows invented
  sample values (6–8 h, moderate, moderate) with a "Sample values" badge on each
  frame; they must never reach the store. Scales and wording are the existing
  section's (`docs/METAFIELDS.md`).
- Owner asked to "evaluate 1 perfume": researched Dior Homme Intense (2011) →
  `docs/research/performance-dior-homme-intense-2026-12-02.json`. Parfumo community:
  longevity 8.2/10 (8,450 ratings), sillage 7.9/10 (8,376); no projection, no hours.
  Fragrantica's page no longer shows aggregate longevity/sillage votes. These /10
  scores don't fit `longevity_min_h/max_h` or the level fields; converting them would
  be invented. Open decision: add community-score fields (score, count, source) or
  the owner wear-tests (basis "Editorial wear test").
- **Owner picked the flip cards (#8)** and asked for 10 improvements: study
  `dev/performance-cards-10.html` (`node dev/tools/build-performance-cards.mjs`,
  `dev/performance-cards.css/.js`). Views: Community scores (real Parfumo figures,
  badged), Not yet, Sample (invented, badged). 1 real 3D flip · 2 little picture ·
  3 scale strip on the front · 4 hover peek · 5 open in place · 6 source on every card ·
  7 big ghost number · 8 swipe deck on phones · 9 one compact band · 10 everything
  together (recommended: 1+2+3+6+8). Waiting for the owner's mix.

## Notes section is now the scent dial (2026-12-02)

- Owner picked dial improvements 1 (drag), 2 (tap the arc), 5 (sweep), 6 (colour
  follows) and 7 (ghost word) from `dev/notes-dial-10.html` and asked for it live in
  place of the current Notes. Built in `sections/perfume-journey.liquid` (Dawn-free
  Sangyo file) as a new **Layout** setting: "Scent dial" (default) or "Scroll timeline"
  (the old version, unchanged). New files `assets/perfume-notes-dial.css/.js`
  (`<perfume-notes-dial>`). `templates/product.json` needs no change (defaults).
- Editor settings (header "Scent dial"): start/end labels, tint on/off, sweep on/off,
  ghost on/off, dial background, colour + accent per stage. Stage names, sub-labels,
  lines, empty text, footnote and "Show all" limit are shared with the scroll layout.
- Accessibility: arc parts are real buttons (`aria-pressed`, `aria-controls`), the knob
  is `role="slider"` (arrow keys/Home/End), visible focus, 44px+ targets. Sweep runs
  once when the dial is 80% in view; never under reduced motion; stops on hover,
  focus or tap. Without JS all three stages stay listed (`.is-ready` gates hiding).
- Checked in `dev/product.html` (Dior Homme Intense, inside the scent profile popup)
  on desktop and phone; `bash dev/check.sh` unchanged (15 findings, Schemas OK).
- Then built (same day): **icon tabs** in the popup header
  (`sections/perfume-profile-popup.liquid` setting **Tabs**: "Round icons with labels"
  default, or the old "Text capsule"; icons keyed by anchor in
  `assets/perfume-profile.js`, styles `.ppm__tabs--icons` in `assets/perfume-profile.css`)
  and **Scent DNA “Notes around the bottle”** for perfumes not scored yet
  (`sections/perfume-scent-dna.liquid` setting **Layout when not scored yet**: bottle
  default, or the old card; product's featured image on `fragrance.tile_color`, ghost
  name tinted by `fragrance.accent_color` like the product page; new stage hint
  settings and a backdrop colour; styles `.pdna__rise/.pdna__stage` in
  `assets/perfume-discovery.css`). Scored perfumes keep the scent aura.
  Checked in `dev/product.html` desktop + phone; lint unchanged.

## Scent profile popup: DNA choice + navigation and Notes studies (2026-12-02)

- **Owner chose Scent DNA study #1 “Notes rising from the bottle”**
  (`dev/scent-dna-ideas-10.html`). Not built yet: to be built together with the
  chosen popup navigation and Notes design.
- Navigation study `dev/scent-nav-ideas-10.html` (`node dev/tools/build-scent-nav-ideas.mjs`,
  `dev/scent-nav-ideas.css/.js`): 1 refined capsule + sliding pill · 2 side rail ·
  3 floating dock · 4 stepper with progress (recommended) · 5 icon tabs · 6 big
  serif tabs · 7 chapter switcher · 8 dots on the edge · 9 story bars · 10 vial tabs.
  Each frame shows the chosen DNA design; tabs are clickable (highlight only).
- Notes study `dev/notes-ideas-10.html` (`node dev/tools/build-notes-ideas.mjs`,
  `dev/notes-ideas.css/.js`): 1 stage switcher (recommended) · 2 swipe cards ·
  3 accordion · 4 film strip · 5 scent dial · 6 polaroid collage · 7 colour river ·
  8 bottle that drains · 9 three columns · 10 editorial lines. Uses the theme's
  existing generic stage descriptions; no timings claimed.
- **Owner chose navigation #5 “Icon tabs”.** Owner asked for a more compact,
  on-brand Notes design with little circle images: compact study
  `dev/notes-compact-10.html` (`node dev/tools/build-notes-compact.mjs`,
  `dev/notes-compact.css`, reuses `dev/notes-ideas.js` for #4). Each frame is the
  popup with the icon-tab nav. 1 three tidy rows (recommended) · 2 timeline with
  stops · 3 overlapping circles · 4 mini switch + chips · 5 notes on a colour bar ·
  6 three small tinted cards · 7 one sentence, tiny photos · 8 slim vertical
  timeline · 9 constellations · 10 little tile grid. Desktop 270–375px tall
  (heading included); phone 300–610px. Waiting for the owner's pick, then build
  DNA #1 + nav #5 + that Notes design into `sections/perfume-profile-popup.liquid`.
- **Owner then picked the Notes “scent dial” (first study #5)** and asked for more
  interaction and design polish: study `dev/notes-dial-10.html`
  (`node dev/tools/build-notes-dial.mjs`, `dev/notes-dial.css/.js`; SVG dial, viewBox
  400×236, centre 200/206). 1 drag the needle (knob is a `role="slider"`, arrow keys,
  snaps to the stage) · 2 tap the arc (segments are buttons, curved stage names) ·
  3 note photos on the dial · 4 watch-face ticks, numbers and gold hand · 5 one-time
  sweep when it comes into view (stops on hover/tap/focus, none under reduced motion) ·
  6 section colour follows the stage · 7 big ghost stage word · 8 arrows, counter and
  phone swipe · 9 compact side by side · 10 everything together (recommended: 1+2+4+6+8).
  All light up the current arc segment and pop the note photos in. Waiting for the
  owner's mix before building.

## Scent DNA (popup section 1): 10 redesign studies (2026-12-02)

- Owner: improve the scent profile, first section first, 10 creative ideas aligned
  with the homepage and product page. Local study `dev/scent-dna-ideas-10.html`
  (`node dev/tools/build-scent-dna-ideas.mjs`, `dev/scent-dna-ideas.css`; study JS
  `dev/product-page-ideas.js`). Each frame is the popup (header + tabs) with the
  unscored Scent DNA section for Stronger With You Intensely, using its listed notes
  (Opening pink pepper, chestnut · Heart lavender, sage · Dry-down vanilla,
  amberwood), the theme's existing note photos, and the homepage showcase colours
  for this perfume (#F1D2C6 / #E7B9A8 / #3B1A14). “Not scored yet” kept; no scores.
- Ideas: 1 notes rising from the bottle (recommended) · 2 pyramid · 3 three vials ·
  4 from spray to skin · 5 note portraits · 6 editorial spread · 7 scent wheel ·
  8 frosted layers · 9 apothecary shelf · 10 one-line story. No theme files changed.

## Added Taglish examples to Claude's homepage section (2026-12-01)

- Owner asked to add Taglish to the new homepage voices section. Preserved its
  12 genuine quoted English cards, settings, position after Why Sangyó, and source
  links/disclosure. Copied the existing 15 fictional `demo_review` examples from
  the product section, with their bottle picks, stable scores and Luzon locations.
- `templates/index.json` now has 27 cards mixed in BOTH draggable rows (6 genuine
  +8 demo, 6 genuine +7 demo). `private_preview: true` gives one section notice
  instead of repeated labels on cards. Section toggle off now excludes fictional
  examples on BOTH index and product pages; turn off before public launch.
- Local homepage preview rebuilt. Browser 390px: rows fit 375px content width,
  no oversized bottle images, vertical touch scrolling retained, sideways drag
  works and pauses the track. Schema/sourced-data/home-mix/drag checks pass.
- Local changes only, ready for owner's GitHub Desktop push. No live update yet.


## Customer voices on the homepage (2026-12-01)

- Owner asked for the testimonials on the homepage. `templates/index.json`: new
  `voices` (perfume-voices) after `why`, with ONLY the sourced `external_review`
  blocks copied from the product template that have a quote (12; the rating-only
  Dior block is left out). No `demo_review` blocks; `private_preview: false`.
- `sections/perfume-voices.liquid`: the `external_disclosure` setting was defined
  but never shown; it now renders under the heading whenever external reviews are
  present, and each external card shows “via <source>” linking to `source_url`
  (new tab, rel noopener). Styles appended to `assets/perfume-voices.css`.
- Open: the PRODUCT template's voices still holds 15 `demo_review` (fictional)
  blocks with `private_preview: true` (added by another session); they show on the
  product page with one “Design preview” notice. Owner decision (2026-12-01): keep
  them for now; turn them off before the store is public. Homepage horizontal overflow comes from the hero grid (`phh__grid`), not
  this section.

## Product page big name = homepage “Crisp” style (2026-12-01)

- Owner: the big text behind the product bottle should look like the homepage
  showcase. `main-product-perfume`: new setting `big_name_style` (crisp [default] /
  blur); `.pp__big--crisp` copies `.ps--name-crisp .ps-name__big`: thin (300) sharp
  italic, no blur, opacity .75, colour = accent mixed 70% + 12% ink, mask fading
  downward, size `min(16vw*1.3, 220vw/--len)` (phones 30vw*1.3), top 30% (18% on
  phones). Accent = `fragrance.accent_color` metafield if set, else the tint made
  deeper (`color-mix(--pp-bg 84%, ink 16%)`, like the homepage bg/accent pairs).
  Entrance animation now opacity/transform only (no filter).

## Fixed missing Taglish on Shopify after push (2026-12-01)

- Previous automatic password guard was WRONG: `shop.password_enabled` is an
  Admin API field, not a documented Liquid shop property. Local mock hid the
  problem. Owner's commit 676c9fa reached GitHub, but Shopify omitted demos.
- Replaced it with the section's explicit `private_preview` toggle (already on
  in product.json). One preview notice, 28 mixed cards, no per-card Demo pills.
  Turn this setting OFF before public launch to hide fictional product cards.
  This is MANUAL; no claim of automatic password-removal detection remains valid.
  Dedicated labelled demo-page cards keep their labels as before.
- Removed the fake password field from local mocks. Regression assertion rejects
  reintroducing the unavailable property; preview-off rendering must contain only
  13 genuine cards. No commit/push performed; owner handles GitHub Desktop.


## Password-protected combined product preview (2026-12-01)

- Owner clarified store is password protected and requested seeing the combined
  layout on actual product pages. `templates/product.json` now includes the 13
  genuine source cards + 15 `demo_review` examples in the same two rows.
- New `private_preview` setting is on for that section. While
  `shop.password_enabled` or `request.design_mode` is true, show one small
  design-preview notice, with no repeated labels on cards. If the password is
  removed, fictional blocks automatically skip rendering; genuine cards remain.
  Source data / review-app ratings are unchanged. The separate labelled demo
  page still keeps its per-card labels.
- Renderer mocks password protection for local product previews and also writes
  `dev/product-public-review-check.html` with the password off to verify the
  automatic exclusion. Assertions pass: 28 private cards, 13 public genuine cards,
  both rows mixed, notice present, no repeated demo labels. Phone 390px: no page
  overflow or oversized bottle art. Schema and dragging checks pass.
- Changes are LOCAL and ready for owner's next GitHub Desktop push. No new push
  or Shopify upload performed. Preview: `/dev/product.html#PerfumeVoices-voices`.


## Combined English + Taglish demo, ready for owner push (2026-12-01)

- Owner clarified both languages must share the SAME two draggable rows. New
  `templates/page.reviews-demo.json` now contains one combined voices section:
  13 sourced English cards and 15 fictional demo testimonials. Both rows mix
  types (7+7 and 6+8). The renderer preserves block order instead of grouping
  review types, so they stay mixed after Shopify upload.
- New `demo_review` block type always renders a visible “Demo · fictional
  testimonial” pill. Page notice explicitly explains fictional names, locations
  and ratings; demos remain isolated from `templates/product.json` and real
  review metafields. Original English source data is unchanged.
- Matching previews: `dev/reviews-combined-preview.html` and
  `dev/reviews-publish-preview.html`. Phone 390px: no page overflow, broken images
  or oversized bottles; pan-y/pinch-zoom retained. Schema, sourced data/mixed-row
  assertions, dragging checks and diff whitespace checks pass.
- Owner chose to push through GitHub Desktop. No commit, push or Shopify publish
  performed. This is a PAGE TEMPLATE: after syncing, create/select a Shopify page
  and assign the `reviews-demo` template. Git alone does not create that page.
  Shopify CLI access was denied; browser admin was awaiting passkey verification.
  No need to resume authentication unless owner asks us to perform store setup.


## Original-language cards, aligned photos, demo 15 and dragging (2026-12-01)

- Owner reversed the translation request: actual sourced reviews now default to
  ORIGINAL English (`review_language: original` in schema/template/generator).
  Optional translations stay in data/editor; no “Salin” label shown by default.
- Owner requested removal of all per-card origin text and then the footer block,
  stating permission to use the reviews. Removed those display elements. Kept a
  small “Fragrance community reviews” kicker; these are not described as SANGYO
  purchase reviews. All original authors, source URLs, counts and permission
  provenance remain in editable blocks / local research records. Product-info
  external rating badge continues to name its source.
- Fixed image alignment: common 64×88 frame, explicit 56×80 contained photo,
  aligned at the top. Percentage heights previously let tall bottles exceed
  their frame; now none do. Original quote style requested by owner: italic text
  with a thin 1px vertical rule, inherited ivory text on dark cards. Reviewer
  credit has a subtle initial monogram. Source display name “None” normalizes to
  “Anonymous reviewer”; no fictional person was invented for a real review.
- Restored EXACTLY the previous 15 fictional Taglish/English design examples from
  the older renderer into `dev/preview-testimonials.json`. Separate clearly marked
  `dev/reviews-demo-taglish.html` is generated by the normal preview renderer.
  It uses the actual card component and approved bottle photos, hides dates, has
  a persistent DEMO ONLY banner, and is NOT inserted into product templates or
  review-app metafields. `dev/**` remains excluded from Shopify uploads.
- New `assets/perfume-testimonial-drag.js` + editable `draggable` checkbox (on):
  grab on hover, grabbing while dragging; seeks existing CSS animation in both
  rows/directions. 6px threshold, pointer capture, click suppression after drag,
  vertical touch intent preserved, keyboard arrows. Reduced motion stops autoplay
  but allows native sideways scrolling / manual dragging. Offscreen and hidden
  document pause; existing hover/focus pause retained. Gentle card hover lift,
  disabled under reduced motion. No new animation loop or dependency.
- `check-testimonial-drag.mjs` passes reverse/normal drag, click recovery, pointer
  cancellation, vertical touch intent, keyboard and reduced-motion scrolling.
  `check-sourced-reviews.mjs` now checks original language and demo isolation too.
  Schemas pass. Browser: dragged 300px, observed ~304px track movement + hover
  pause; keyboard works. Demo has 15 unique cards, actual has 13, no oversized
  images, no per-card source links/footer, anonymous name present. Phone 390px:
  no page/card overflow; pan-y/pinch-zoom preserved. Screenshots:
  `dev/screenshots/decants-2026-12-01/testimonials-{demo,original}-final.jpg`.
  Theme edits remain local for the owner's push, no publish performed.

## Where to buy hidden on product pages + compact study (2026-12-01)

- **PARKED by the owner (2026-12-01): “we skip this part but note this”.** Where to
  buy stays hidden; no design chosen yet. When it comes back, start from the two
  studies: `dev/where-to-buy-ideas.html` (3 full options; #1 shops list
  recommended for affiliate perfumes, #3 = hide the section when Sangyó is the
  only seller) and `dev/where-to-buy-compact-10.html` (10 compact ideas; #1
  floating pill recommended). Re-enable = unhide `where` + `where_to_buy` in
  `templates/product.json` (or the theme editor).
- Owner: “hide the Where to buy for now”. In `templates/product.json` the `where`
  section and the main section's `where_to_buy` block now have `"disabled": true`
  (Shopify hides them; settings kept; re-enable in the theme editor).
  `dev/render-preview.mjs` now skips disabled product sections and disabled blocks
  like Shopify does (the product loop + `renderSection` block list).
- Local study `dev/where-to-buy-compact-10.html` (`node dev/tools/build-where-to-buy-compact.mjs`,
  `dev/where-to-buy-compact.css`; open/close logic added to `dev/product-page-ideas.js`):
  10 compact/floating Where to buy ideas on the affiliate Sauvage mock, all clickable
  (floating pill = recommended). Example offers only, labelled; shops shown as text
  monograms, no shop logos.
- Seen while working: another session edited `dev/render-preview.mjs` (the product
  loop no longer injects the example reviews/letters/voices) and the rating block.

## Transparent header on product pages + Where to buy study (2026-12-01)

- Owner: the product page header should be transparent like the homepage. New
  header setting `overlay_product` (“Float over product pages too”, default on):
  `template.name == 'product'` now renders `.ph--overlay` (fixed, transparent;
  only the boxes show). `perfume-header.js` publishes the header height as
  `--ph-h` on <html> (ResizeObserver); `perfume-product.css`:
  `html:has(.ph--overlay) .pp { padding-top: calc(var(--ph-h) + 18px) }` so the
  product's tint runs under the header and its content starts below it. Other
  inner pages keep the sticky blended header. Verified: header bg transparent,
  breadcrumbs at 144px under a 126px header, Bag clickable, collection unchanged.
- Local study `dev/where-to-buy-ideas.html` (`node dev/tools/build-where-to-buy-ideas.mjs`,
  styles appended to `dev/product-page-ideas.css`): affiliate products' Where to
  buy inside the product info: 1 shops list (recommended), 2 one button + more
  shops fold-out, 3 Sangyó-only (section hidden, decant-sets line under Add to
  bag). Uses the preview's example FragranceX offers, labelled.
- NOTE: another session/tool added sourced external ratings at ~13:15
  (`assets/perfume-external-reviews.js`, `scripts/build-sourced-review-blocks.mjs`,
  `dev/tools/check-sourced-reviews.mjs`, changes in main-product rating block and
  perfume-voices). Not part of this work; check before committing.

## Compact bottle review cards + Tagalog/Taglish + mixed feedback (2026-12-01)

- Owner removed the External review badge, repeated count/source line and long
  Read full review button; asked for bottle pictures, compact cards, and the gold
  fractional stars + large 4.5/5 treatment from the study. `perfume-voices` now has
  a 60×76 contained bottle next to the perfume title and star/score row. Image
  comes from the selected product, with editable image-picker override; no brand
  image substitution. Local preview maps to the same approved owner/supplier art.
- Cards are ~241px desktop / ~247px phone, down from the old ~400px. Source is a
  single small link beside the author. Large source/count summary removed from
  the section heading; honest external-review provenance moved below the rows.
  Owner asked for an internal look: styling is native but external opinions are
  still credited, never presented as purchases from SANGYO.
- Fixed Dawn blockquote styles leaking onto the cards: border/padding/italic and
  dark inherited text are scoped away. Featured dark cards now have ivory quotes.
- New section `review_language` (Original / Tagalog–Taglish translations), default
  translated. Each review block keeps original `quote` plus editable
  `translated_quote`; visible “Salin mula sa English” label. No fictional Filipino
  reviewers or SANGYO purchase claims. Dates remain off.
- Owner explicitly chose INCLUDE genuine mixed/negative reviews. Preserved Roma's
  wish for greater strength and Terre's soapy dry-down. Added two real sourced
  FragranceX excerpts: Wood Sage & Sea Salt / My Cherie, 3/5 (scent good but not
  long-lasting); Dior Homme Intense / Ady, 4/5 (lasts on skin/clothes but projection
  limited). Faithful translated excerpts, original author and link retained.
  New `card_score` setting distinguishes their individual review scores from the
  original overall-source scores. Overall rating data and product badge unchanged.
  13 cards covering 11 perfumes; source JSON and block generator retain provenance.
- Renderer updated; schema checks and `check-sourced-reviews.mjs` pass. Theme check
  remains 15 pre-existing findings. Browser checked all 13 pictures/labels, readable
  dark quotes and mobile cards without internal overflow. Screenshots:
  `dev/screenshots/decants-2026-12-01/reviews-bottles-{desktop,phone}.jpg`.
  Actual preview: `dev/product.html#PerfumeVoices-voices`. Theme files ready for the
  owner's push; no upload/publish performed in this follow-up.

## Sourced perfume ratings, no card dates, 10 review designs (2026-12-01)

- Owner requested online research for ALL 11 perfumes in the current rotation,
  genuine ratings in the actual theme, removal of review dates, and 10 improvement
  previews. They said they will push. Theme files are updated locally; no Shopify
  upload, product metafield write or publish performed for this change.
- Source snapshot: `docs/research/fragrance-ratings-2026-12-01.json`. Actual scores:
  Sauvage EDP 4.6/2476 (Dior); Homme Intense 4.5/171 (FragranceX); Terre EDT
  4.9/25 ratings (Notino); Uomo Born in Roma EDT 4.8/15 (FragranceX); Eros EDT
  4.4/31 ratings (Notino); Y EDP 4.7/5995 (YSL Beauty); Wood Sage & Sea Salt
  4.5/10 (FragranceX); The One men EDP 4.4/34 ratings (Notino); SWY Intensely
  4.9/28, Light Blue women EDT 4.6/2055 and Bright Crystal EDT 4.6/1253
  (FragranceX). Counts describe the selected source only, never SANGYO orders.
  Notino counts ratings separately from written reviews. Some source aggregates
  include gifted/incentivized reviews, disclosed on the corresponding cards.
  FragranceX listings may pool packaging/formulations; no batch-specific claim.
  Sauvage's aggregate comes from the accessible source search snapshot; its review
  body timed out, so no excerpt or reviewer name was invented for that card.
- `perfume-voices` now supports editable `external_review` blocks, with original
  reviewer, short exact excerpt, overall source score/count, separate individual
  review score where exposed, source link and incentivized-average disclosure.
  All 11 blocks added to `templates/product.json`. All remain editable; genuine
  customer blocks are preserved by `scripts/build-sourced-review-blocks.mjs`.
  Dates hidden by default (`show_dates: false`), while research provenance stays
  in the local JSON. Existing live Customer voices composition is retained.
- Main product stars: `assets/perfume-external-reviews.js` fills ONLY the empty
  own-review badge from the matching sourced block. Explicit source name/link,
  HTTPS-only and exact handle matching; no unknown product inherits a rating.
  Real review-app metafields keep priority. No fake ratings written to metafields
  or SEO data. Removed the made-up 4.9/15 and fabricated testimonials from the
  default product preview; it now renders the same source blocks as production.
- New `dev/reviews-designs-10.html` + CSS/JS, built by
  `node dev/tools/build-reviews-designs.mjs`: 1 Signature drift; 2 Fragrance first;
  3 The compact edit (recommended); 4 One voice in focus; 5 The source index;
  6 Pick a perfume; 7 Editorial split; 8 The evening shelf; 9 The rating passport;
  10 The small-screen fold. Desktop/Phone and View all controls. Design studies
  use labelled paraphrases, not invented quotations. The actual template uses
  the researched short exact excerpts. No alternative layout selected yet.
- Validation: `node dev/tools/check-sourced-reviews.mjs` checks rotation coverage,
  template data, dates default, badge attribution and unknown/unsafe-source
  guards. Schemas pass (76 sections); theme check retains the same 15 unrelated
  findings. Browser: all 10 fit at 320px without card/page overflow; selector,
  featured-perfume buttons and accordion work. Actual product badge verified
  4.5/171 on FragranceX, 11 unique cards, no card dates; 390px fits. Screenshots
  `dev/screenshots/decants-2026-12-01/reviews-compact-{desktop,phone}.jpg`.

## Built: scent profile link, Scent match cards, section nav removed (2026-12-01)

- Placement study #1 chosen: the Smells like block's “See all N notes” is replaced
  by “Explore the full scent profile ↗” + a line listing the popup's sections
  (`main-product-perfume` notes block: new `profile_label`, `profile_sub`,
  `profile_anchor`; blank label brings See all back). The `profile_links` chip
  block was removed from `templates/product.json` (block type still exists).
- Similar study #01 Scent match built into `sections/perfume-similar.liquid` (new
  `card_style` = match [default] / classic; `builder_page`, `try_label`,
  `from_label`). New `snippets/perfume-similar-card.liquid`: what it shares (the
  section's existing transparent scoring), “1 ml from ₱…” when a 1 ml variant
  exists (else “From ₱…”), “Try a 1 ml” to the builder with set=3x1&scent=handle
  (only with an available 1 ml variant). Image idea #02: the bottle sits above the
  tile; owner's fade = tile clear at the top, colour fading in down to solid at
  85% (`.psim-card__tile` in perfume-discovery.css). Liquid uses `nil`, not
  `blank`, for the 1 ml lookup (liquidjs treats `blank` differently).
- Section nav (`perfume-discovery-nav`, key `nav`) removed from the product template
  at the owner's request; the section file remains. The popup, chips-less product
  info and Where to buy fold-out work without it.
- Schemas OK (option labels ≤ 50 chars); theme check 15 pre-existing.

## Studies: “Explore its scent” placement (10) + “You might also like” (5) (2026-12-01)

- Owner asked for previews of the 10 placement ideas and 5 similar-products designs.
  `node dev/tools/build-product-page-ideas.mjs` writes `dev/scent-profile-placement-10.html`
  and `dev/similar-designs-5.html` (+ `dev/product-page-ideas.css/.js`; study chrome
  from `cart-set-offer-10.css`). Desktop/Phone switch and View all, like the others.
- Placements use a mock Sauvage product info; every entry links to
  `product.html#scent-dna`, which opens the real profile popup. Recommended: #1
  (merge into the notes link). Similar designs: recommended #1 Scent match.
  Shared notes come ONLY from note data already in the preview (Sauvage, The One,
  Stronger With You Intensely, Homme Intense); Terre d'Hermès and Eros say “Notes
  not added yet”. The scent map's positions are labelled examples (live they would
  come from Scent DNA scores). 1 ml prices = current solo prices.
- Layout gotcha: the frame (`.pframe2`) is the size container, so its content sits
  in an inner `.mp` / `.sx`; container queries can't style the container itself.
- Owner then asked to put the example stars and testimonials live: declined (they
  are invented); see the Customer voices entry below. Live stays real-reviews-only.

## Customer voices section + preview examples (2026-12-01)

- Owner asked for the testimonial design from their agency site (KNB-GRANT-WEBSITE,
  “What clients say”; rebuilt from the owner's screenshot, the source wasn't found
  quickly in that repo). New `sections/perfume-voices.liquid` +
  `assets/perfume-voices.css`: gold ★ kicker, big heading over a huge blurred
  italic word (same treatment as the homepage showcase name; setting `watermark`,
  default “Loved”), product rating summary from reviews metafields, then two rows
  of white cards (initials avatar, tinted tag pill, gold stars, quote, name · city,
  “on <perfume> · <date>”) drifting in opposite directions (CSS transform only;
  pause on hover/focus; reduced motion = still, sideways scroll; loop copy is
  aria-hidden + inert). Block option “Featured” = dark card. Template key `voices`
  replaces `letters` after `reviews` (Scent letters section still exists).
- **Live template has NO reviews** (0 blocks): shoppers see nothing until genuine
  reviews are added. The owner asked for 15 random Taglish/English testimonials
  dated 2000–2025 and a 4.8/4.9 rating “for now”: these are PREVIEW ONLY in
  `dev/render-preview.mjs` (`VOICES`, red “Example placeholders, not real reviews
  or rating” label; Dior Homme Intense gets reviews.rating 4.8 / 15 only while
  `dev/product.html` renders). Do not copy them into the live template: invented
  reviews/ratings would mislead shoppers (and AGENTS.md forbids invented ratings).
- Schemas OK (76 sections); theme check 15 pre-existing.

## Product page: profile popup, Where to buy in the info, stars, Scent letters (2026-12-01)

- **Scent profile popup** (new `sections/perfume-profile-popup.liquid`,
  `assets/perfume-profile.js/.css`; template key `profile`, after `nav`). On the live
  page, `<perfume-profile>` moves the sections behind the listed anchors (setting
  “Label | anchor” lines; default scent-dna, notes, performance, best-for,
  for-you) into one `<dialog>` with capsule tabs. Every same-page link to those
  anchors (section nav, “See all notes”, the new chips) opens it there (document
  click listener in capture phase, before the nav's own handler). Theme editor
  and no-JS: the sections stay inline, all settings editable. Images load only on
  open, so a ResizeObserver keeps the chosen section pinned for 2.5s until the
  shopper scrolls. At the bottom, the last tab counts as current.
  `perfume-discovery.js`: page nav ignores targets inside a dialog; the Notes
  timeline (`perfume-journey`) listens to scroll in capture on `document`, so it
  also follows scrolling inside the popup.
- **Product info** (`sections/main-product-perfume.liquid`, `perfume-product.css`):
  - Rating block: new `corner` (default on: top right, centred on the brand
    line; 44px tap target on phones) and `empty_text` (default “No reviews yet”
    with empty stars; blank hides). Still only real reviews.rating metafields.
  - New `profile` block “Explore its scent”: chips (“Label | anchor” lines) that
    open the popup.
  - New `where_to_buy` block: a `<details>` fold-out. `perfume-product.js` moves
    the Where to buy section into it, but only if it has rows besides Sangyó (that
    row is hidden there; Add to bag is right above). Hidden without JS or when
    there is nothing extra; not moved in the editor. Links to #where-to-buy
    open it. Verified on `dev/product-decant.html` (FragranceX example offer).
- **Scent letters** (new `sections/perfume-scent-letters.liquid`,
  `assets/perfume-letters.js/.css`; template key `letters`, after `reviews`, NO
  blocks, so the live page shows nothing until the owner adds genuine reviews).
  Letter blocks: quote, title, stars, name, city, product, perfume name, verified,
  scent colour. Cards = letter paper with writing lines, a watercolour wash in the
  scent colour, a wax seal with the perfume's initial, a gold quote mark. With JS:
  a stack (top + two peeking, tilted), arrows / ←→ keys / drag or swipe; letters
  behind are inert; aria-live “Letter n of N”; no autoplay; reduced motion swaps
  without flying. No JS: a grid. Product rating summary from the metafield.
  Preview only: `dev/render-preview.mjs` injects four “Example letter” blocks with
  a red “Example placeholders, not real reviews” label.
- `dev/render-preview.mjs` now wraps product-page sections in
  `<div class="shopify-section <schema class>">` like Shopify.
- Checks: theme check 15 pre-existing; schemas OK (75 sections);
  `check-cart-set-offer.mjs` passes; no console errors; desktop + 375px verified.

## Product page nav, Scent DNA, popup fixes, bag hint (2026-12-01)

- **Section nav** (`assets/perfume-discovery.css` §2): owner asked for compact,
  on-brand and then transparent. The bar is now see-through (pointer-events: none)
  with one floating frosted capsule of links (pointer-events: auto), like the
  header's floating boxes. 11px spaced caps; current section = ink pill (::after,
  opacity/transform), hover = faint tint (::before). Phones: 44px links, pill
  inset. Bar ~51px incl. 8px padding (was a 42px full-width bar).
  `assets/perfume-discovery.js`: the current-link nudge of the nav row is now
  instant; a smooth row scroll could cancel the page's smooth scroll to a section
  in Chrome. Verified clicks land at section top − `--pd-offset`.
- **Scent DNA, not scored yet** (`sections/perfume-scent-dna.liquid`): the right half
  was empty and the intro talked about colours that aren't there. Now a two-column
  `.pdna__split`: heading + `empty_intro` (new setting) left, a card right with
  Family / Opening / Heart / Dry-down rows (labels are settings) and a gold-dot
  “not scored yet” note. Only listed notes; no scores implied. Scored state unchanged.
- **Popup “didn't show again” after delete + re-add**: “Once per visit” now stores
  WHICH vial it was shown for (`sangyo-set-popup-seen` = variant id) and
  `forgetPopup()` clears it (and that vial's bag-offer dismissal) once the vial has
  left the bag. Verified: first add → popup; second add while in bag → none;
  delete then add → popup.
- **Bag line hint** (owner: “subtle as possible”): `setHint()` adds one small link
  under each loose 1 ml/2 ml line: “✦ Make it a trio or six · save 26–30%”; a line
  already at ~26% (e.g. a trio in the bag triggered the automatic discount) only
  gets “Make it a six · 30% off every vial”; ~30% gets nothing; the line the offer
  panel covers gets none. Opens the builder with the same upgrade token.
  `render()` now runs `renderOffer()` before building the list.
- **Decant pop-up** (`sections/perfume-decant-pop.liquid` + CSS) restyled to match
  the set popup: sand photo panel left, cream offer right, “from ₱518” on one line,
  green “Save 26%” pill, full-width ink button, new “Not now” (`dismiss_label`)
  close button; bottom sheet on phones; brand sans font set explicitly.
  New local check page `dev/decant-pop-check.html` (rendered by
  `dev/render-preview.mjs`, which also gained a `money_without_trailing_zeros` mock).
- **Drawer “not aligned” screenshot**: locally at the same 528px width the panel is
  10px from both edges (the ≤989px rule, also in the last commit). The owner's
  screenshot (440px panel, 30px gaps) looks like the live store running older
  theme files; re-check there after the next push.
- Theme check 15 pre-existing; schemas OK; `check-cart-set-offer.mjs` passes.
- Follow-up: in the set popup, “Choose my own scents” is now an outlined
  full-width second button, “Or choose your own · N scents in 1 ml to pick from”
  (N = `SangyoCartSetOffer.counts` for that size, from the offer catalog; 11 in the
  demo data). Fine print now says every vial in their own trio gets the same %.

## Popup = photo + ready-made trio; sticky header fix (2026-12-01)

- Owner combined popup studies #2 (photo left) and #7 (mini picker) and asked to
  build it directly (no preview). New `snippets/perfume-cart-set-popup.liquid`,
  rendered in `<dialog id="PerfumeSetPopup">` by the drawer snippet; the bag keeps
  the Vial slots offer (`perfume-cart-set-offer.liquid`, now drawer-only).
  - Trio = vial just added + the two lowest-priced OTHER scents in that size from
    the offer catalog (one per perfume; catalog JSON gained `vendor` and `image`).
    Shows the real trio total, “Just ₱X more than your Sauvage alone, for 2 more
    scents” (X = trio total − that vial's solo price; true whatever else is in the
    bag), “Save ₱Y” and “Every vial in your trio is 26% off.” 1 ml Sauvage:
    ₱703.00 / ₱188.00 more / save ₱247.00. 2 ml: ₱1,254.30 / ₱294.30 more.
  - “Add this trio” (`addPopupTrio` in `assets/perfume-cart-drawer.js`) POSTs the
    three vials to /cart/add.js as one set (`Set: "Try trio · 3 × 1 ml"`, 2 ml
    “Wear trio”, hidden `_set`, same as the builder), THEN uses the existing
    `SangyoCartSetOffer.remember/finish` to move one loose copy of the vial into
    it, then opens the bag with the notice. If storage is blocked the loose vial
    stays and the notice says so. Errors show in the popup; nothing is removed.
    Checkout price relies on the existing automatic Try trio rule (min 3 vials).
  - “Choose my own scents” → builder (with upgrade token); ×/No thanks/Escape/
    backdrop → bag. Drawer element has new `data-add-url`.
  - Verified in `dev/cart-set-offer-check.html`: real click on Add this trio →
    bag = Sauvage + Light Blue + Bright Crystal as one set, ₱703.00, “You save
    ₱247.00”, loose Sauvage moved. Phone = bottom sheet, 44px targets, no errors.
  - Untested on a real store; suggestions use generic decant vial images when a
    product has no featured image (like the builder).
- **Header did not follow the scroll on inner pages (product page).** Cause:
  `.ph--sticky` is sticky inside Shopify's section wrapper, which is only as tall
  as the header, so it never moved. The static preview hid this (no wrapper). Fix
  in `assets/perfume-header.css`: `.section-perfume-header:has(> .ph--sticky)` is
  now the sticky element (pointer-events: none so transparent parts pass clicks;
  `.pcd-pop` sets pointer-events back to auto). `dev/render-preview.mjs` now wraps
  group sections like Shopify (`shopify-section shopify-section-group-… <class>`).
  Verified: product page header at top 0 after 1,400px scroll (−1,400 without the
  rule), Bag clickable, clicks under the header's empty area reach the page; home
  (fixed overlay header) unchanged. Theme check: 15 pre-existing; schemas OK.

## Set popup + Vial slots offer BUILT into the theme (2026-12-01)

- Owner chose Vial slots with improvements **#5 vial silhouettes** and **#7 price
  pill**, plus clickable slots that open the builder, and asked to build the popup.
  Now in the theme (uncommitted, not yet tested on a real store):
  - `snippets/perfume-cart-set-offer.liquid`: rewritten as Vial slots. `context`
    'drawer' (in the bag, carries the catalog JSON) or 'popup' (adds the “Added to
    your bag” line and “No thanks, view my bag”). Slots 2–6 are links to the builder.
  - `snippets/perfume-cart-drawer.liquid`: renders the popup `<dialog id=
    "PerfumeSetPopup">` AFTER `</perfume-cart-drawer>` (the closed drawer is inert).
  - `sections/perfume-header.liquid`: new select `drawer_set_popup` (Once per visit
    [default] / After every eligible add / Off), passed as `offer_popup`.
  - `assets/perfume-cart-drawer.js`: `show()` first calls `offerPopup()`: waits for
    the fresh cart (2.5s cap, else plain drawer), opens the popup only if the vial
    just added is the eligible loose 1 ml/2 ml one (`SangyoCartSetOffer.candidate`).
    ×, No thanks, Escape (`cancel`) and backdrop → `closePopup()` → drawer opens
    with the same offer. Trio/six choice shared. Every slot/button link gets the
    one-time upgrade token, so the builder still swaps one loose vial into the set.
    “Once per visit” uses sessionStorage `sangyo-set-popup-seen` (try/catch).
    Heading uses the product title without its concentration (“Your Sauvage, …”).
  - `assets/perfume-cart-drawer.css`: offer block replaced; popup = centred card,
    bottom sheet ≤749px; six slots wrap 3+3 ≤400px; reduced-motion path.
- Copy fix from owner: “+ 30% off every scent you add” read as stacking. Now
  “Every vial in your set is 30% off.” (also fixed in the slots study builder).
- Fixture `dev/cart-set-offer-check.html` gained “Add Sauvage 1 ml / 2 ml / 5 ml
  (product page)” buttons (same `perfume:cart-open` detail as the product page);
  Reset also clears the once-per-visit flag. Verified: popup after 1 ml/2 ml,
  none for 5 ml, none on the second add (once per visit), Escape → drawer with
  offer, six syncs, 2 ml names/prices, token on slot links, phone sheet, 44px
  targets, no console errors. `check-cart-set-offer.mjs` passes; theme check is back
  to the 15 pre-existing findings; schemas OK.
- Owner also asked for 10 more popup ideas: `dev/cart-set-popup-10.html` + CSS,
  generated by `node dev/tools/build-cart-popup-ideas.mjs` (reuses the slots
  study JS/CSS). 1 Centred card (built) · 2 Split with photo · 3 Added first
  (recommended) · 4 Wide bottom sheet · 5 Corner card (no backdrop) · 6 Night ·
  7 Mini picker (two lowest 1 ml: Light Blue ₱190, Bright Crystal ₱245 → trio
  ₱703.00; would need cart work) · 8 Docked to the bag · 9 Top banner ·
  10 Full-screen editorial. Mock popups use role=group (ten on one page).

## Set offer: Vial slots chosen, 10 improvements, popup flow (2026-12-01)

- Owner chose study **#3 Vial slots** (below) and asked for 10 improvements:
  `dev/cart-set-offer-slots-10.html` + `cart-set-offer-slots.css/js`, generated by
  `node dev/tools/build-cart-offer-slots.mjs` (reuses `cart-set-offer-10.css`).
  1 Tappable slots · 2 Champagne · 3 Sage · 4 Night · 5 Vial silhouettes ·
  6 Slot price tags · 7 Price pill · 8 Size switch (2 ml: Wear trio / Wardrobe six,
  ₱960 → ₱710.40 / ₱672.00; choosing 2 ml keeps the 1 ml vial) · 9 Quick-fill ideas
  (builder's existing fills; auto-running them needs a builder URL hook) ·
  10 All combined (recommended; new six slots slide in, off under reduced motion).
- Owner's next idea: after Add to bag of a 1 ml/2 ml vial, show the Vial slots
  offer as a **popup** first; closing it opens the cart drawer with the same offer
  inside. Local flow preview: `dev/cart-set-popup-preview.html` + CSS/JS.
  Native `<dialog>` (focus, Escape, inert background); centred card on desktop,
  bottom sheet on phones. ×, "No thanks, view my bag", Escape and the backdrop all
  open the bag; "Choose 2 more scents" goes to the builder. 5 ml/10 ml skip the
  popup. Trio/six choice is shared between popup and drawer. In-memory bag only.
  Close handling uses explicit functions, not the async dialog `close` event
  (that event arrived late in the browser pane and broke the order).
- Browser checked desktop + 375px: no overflow, 44px targets, no console errors.
  Not built into the theme yet. Open decisions: which improvements to adopt, and
  whether the popup shows on every eligible add or once per visit (recommended).

## Set offer: 10 redesign studies (2026-12-01)

- Owner asked for 10 redesign ideas for the drawer's Build a set & save panel and
  a preview. New local `dev/cart-set-offer-10.html` + CSS/JS, generated by
  `node dev/tools/build-cart-offer-ideas.mjs` (edit the builder, not the HTML).
  Same pattern as the other 10-study pages: side nav, View all 10, Desktop/Phone.
- Ideas: 1 Refined card · 2 Price ladder · 3 Vial slots (recommended) · 4 Line
  upgrade (under the vial line) · 5 Set progress (milestone bar) · 6 Ink panel ·
  7 Editorial note · 8 Receipt · 9 Footer strip (collapsed, beside Checkout) ·
  10 Set cards (vial pictures, direct links).
- Same bag in every study: 2 × Sauvage 1 ml, ₱1,030. Prices: ₱515 solo →
  ₱381.10 trio / ₱360.50 six (save ₱133.90 / ₱154.50). No set totals shown (they
  depend on picks). Builder links open `dev/vial-picker.html` with Sauvage
  preselected. Trio/six toggles, dismiss + restore and the footer disclosure work.
- Browser checked desktop and 375px phone: no overflow, all targets 44px, no
  console errors. **The built panel is unchanged** until the owner picks a design.
- Correction to the section below: a production panel **does** exist in the
  working tree (uncommitted): `snippets/perfume-cart-set-offer.liquid`,
  `assets/perfume-cart-set-offer.js`, header settings (`drawer_set_offer*`), drawer
  and vial-picker wiring. `node dev/tools/check-cart-set-offer.mjs` passes; local
  fixture `dev/cart-set-offer-check.html` confirmed the swap of one loose vial into
  the set. Not yet tested on a real store.

## Cart “Build a set & save” panel preview (2026-12-01)

- Owner requested a preview, not a live cart change. New local page:
  `dev/cart-set-save-preview.html` with matching CSS/JS. Reuses the existing cart
  drawer styling, fonts, white bag panel and a warm cream offer below the item.
  Shows Try trio 26% / Discovery six 30%, the selected Sauvage vial's paid price
  and saving, a builder link seeded with that scent, and a dismiss button.
- Explicit per-vial amounts: Sauvage 1ml solo ₱515 → ₱381.10 in a trio / ₱360.50
  in a six. The example bag starts with two solo 1ml vials, subtotal ₱1,030;
  choosing an offer does not apply a discount to those loose items or change that
  subtotal. Set total depends on the other scents chosen. 2ml uses ₱960 solo;
  5ml/10ml and an empty bag hide the offer. Closing the drawer exposes size
  choices so the owner can try the states. Each Add starts a fresh example bag.
- Checkout stays available in a compact fixed footer. Drawer close/Escape,
  background inertness and keyboard containment are included; all changes are
  in-memory for the prototype. Checkout/View bag display a preview-only message.
  Builder opens the existing local picker with set + scent query parameters.
  No cart API calls, storage writes, live settings or checkout submissions.
- Browser checked 1ml/2ml/5ml eligibility, offer selection, unchanged subtotal,
  dismissal and phone layout. Static item highlight disabled in this preview to
  avoid the production row's 2px inset overflow on phones. Phone quantity and
  footer actions have 44px touch targets. No production offer implemented yet.

## Trio spacing, draggable brand ribbons and 10 ribbon studies (2026-12-01)

- Follow-up owner adjustment: more space above, less below. Current trio spacing
  is **144px top / 48px bottom** on desktop and **96px / 32px** on phones,
  replacing the initial symmetric 96px / 64px values described below. Both editor
  defaults and the product template use the new values; top range now allows 160px.
- Owner requested breathing room around the product-page “Start with three”
  section. Defaults and product-template settings are now 96px top/bottom on
  desktop, scaled to 64px on phones. Fixed the ribbon's negative-margin layout:
  its old fixed 34px bottom margin cancelled any change to the top-padding
  setting. Ribbon remains on the product/section seam; editor settings now
  control actual content spacing. Browser measurements: content starts 96px / 64px
  after the seam; 96px / 64px remains below the content grid. No layout overflow.
  Dedicated local preview: `dev/product-trio-spacing.html#TryTrio-trio`.
- Owner could not drag the homepage brand ribbons. Added the small progressive
  enhancement `assets/perfume-brands.js` and an editor checkbox (default on).
  Pointer dragging seeks the existing CSS animation; no extra autoplay loop or
  animation dependency. Both directions and reversed note ribbon supported;
  6px threshold retains normal clicks, completed drags suppress link navigation,
  vertical touch gestures remain page scrolling. Arrow keys move the focused row.
  CSS keeps hover/focus pauses and reduced-motion static wrapping lists.
- Duplicate brand links are hidden from assistive tech and have tabindex=-1,
  rather than inert: a visible repeated name can now open its collection without
  adding duplicate keyboard stops. Section reloads initialize in the theme editor.
  No Dawn files changed. Theme renders without JS using the original CSS motion.
- New local `dev/brand-ribbons-10.html`, CSS/JS and
  `dev/tools/build-brand-ribbon-preview.mjs`: 10 alternatives, Desktop/Phone,
  compare-all, drag/swipe/keyboard and previous/next controls. Uses the current
  eight homepage brand names, note words and existing owner-supplied bottle art.
  Keep the current homepage design until the owner selects a replacement.
- Validation: `node dev/tools/check-brand-drag.mjs` exercises both directions,
  reverse animation, click recovery, cancellation, vertical touch intent,
  keyboard stepping and reduced-motion guard. Browser confirmed mouse drag
  changes the track in both directions without navigation, a normal brand click
  opens the local collection, and all ten designs fit at 320px without page
  overflow. Preview screenshots: `dev/screenshots/decants-2026-12-01/`.
  Schemas pass. Existing unrelated theme-check findings remain in untouched
  hero/product-disclosure/Dawn files. No Shopify upload/publish performed.

## Calculator live discounts and homepage studies (2026-12-01)

- Supersedes the old no-extra-six calculator policy below. Decant math now starts
  from the published SOLO variant price, applying 26% to 1ml/2ml trios or 30% to
  1ml/2ml sixes ONCE. 5ml/10ml and standalone vials have no bundle discount.
  Optional extra promotions apply after the bundle; delivery eligibility uses
  that final item subtotal. Current/recommended tables, monthly plans, per-bottle
  scenarios, local preview snapshot and CSV exports share the same price basis.
  Recommended CSVs contain solo prices, with no further 35% markup.
- Added already-published Light Blue [190,315,505,980] and Bright Crystal
  [245,420,705,1385] to the actual solo-price/handle map, rather than using draft
  solver prices. Live catalogue selector is 12 scents; the default proposed
  rotation remains 11 (excludes Oud Wood). No live products/settings changed.
- Affiliate defaults to **1% in BOTH calculators**, matching the owner's pending
  FragranceX/CJ offer screenshot. Labelled pending/estimated, not approved income.
  Full-bottle dropshipping does NOT receive the decant-only trio/six discounts;
  its manually entered promotion and shipping-sharing assumptions remain intact.
- One-time Dec 1 decant migration and bottle backup version 1 → 2 update existing
  saves to the new rules/rate, preserving costs, selections, quotes and overrides.
  Later manual affiliate-rate edits continue to persist. Do not reset all storage.
- `dev/tools/check-decant-math.mjs`: 1,320 combinations, independent fee/cost
  reconciliation, live trio ₱925 → ₱684.50 and six × 2ml ₱2,885 → ₱2,019.50,
  Sauvage 1ml ₱515 → ₱381.10/₱360.50, 5ml/10ml/solo exclusions, extra promos,
  after-discount shipping boundaries, 44 bottle cases, monthly ads/fixed costs
  once, stock duration. Bottle suite retains 144 price-target cases and all
  10,359 SKU checks; adds default-1% commission check (20 × ₱6k × 1% = ₱1,200).
  `check-pricing-saves.mjs` checks full inline JS syntax and upgrade preservation.
- Local design preview requested by owner: `dev/decants-homepage-10.html` with
  matching CSS/JS and builder `dev/tools/build-decants-homepage-preview.mjs`.
  Ten independently selectable homepage section layouts; compare-all mode,
  desktop/390px phone preview, purpose tabs with keyboard navigation, and local
  builder links. Existing vial images and homepage fonts/cream/sand/ink/gold.
  All starting prices derived from current solo prices + the corrected policies.
  Recommended option: #2 equal cards. Homepage section remains unchanged; owner
  has not selected a design for production. Do not publish these studies.

## Full catalog dropship and affiliate calculator (2026-11-26)

- New local page: `dev/bottle-pricing.html`, linked from the decant calculator.
  Uses the same warm palette and fonts. No store/admin products, prices, live
  shipping rules or affiliate destinations were changed by this task.
- Owner supplied `SANGYO_Popular_100_Pricing_Profit_FIXED.xlsx` and
  `SANGYO_Niche_100_Pricing_Profit_FIXED.xlsx`, then broadened the request with
  Downloads/`Pricelist -All Fragrances.csv`: import ALL fragrances and filter by
  profit/popularity, with affiliate fallback when direct sale is unattractive.
  Imported all **10,350 CSV SKUs**, retaining **9 workbook-only SKUs**, total
  **10,359 unique items**. Both 100-item shortlists remain separate filter views.
  Source workbooks/CSV were read only. New CSV costs/RRP are labelled PHP and
  take precedence for the 191 overlapping shortlist SKUs. Nine workbook-only
  prices retain their unverified-unit warning. Missing RRP stays null (3,838 CSV
  rows); no invented zero revenue or automatically profitable missing prices.
- Brand and approximate weight joined by exact SKU from the owner's existing
  SANGYO/`Shopify -All Fragrances.csv` (10,131 matches). Never use that old feed's
  placeholder inventory quantities as live supplier stock.
- **Clarified shipping:** the old workbook's ₱1,353.99 is ACTUAL supplier shipping;
  customer pays a **₱750 minimum or 50% of higher actual shipping**, capped at the
  actual bill. Seller covers the remainder (₱603.99 in the base example). This is
  a dropship estimate, not ₱750 inbound plus another duplicated delivery bill.
  Base includes an illustrative 1kg, +₱350 per 0.5kg, outer packing 0.2kg; these
  are explicitly editable assumptions, not researched courier tariffs. Actual
  combined supplier quote overrides the weight formula, including a true zero.
  One consolidated shipping charge per order; split shipments need a total quote.
  Optional after-discount ₱10k free delivery is OFF for this new cost-sharing
  scenario; the owner can enable it to model the existing store policy.
- Fully costed operating results separate supplier cost, actual/customer/seller
  shipping, gateway and Shopify fees (including shipping receipts), protection,
  loss/tax reserves, owner labour (default zero), monthly ads and fixed costs.
  Basic monthly reference ₱1,550 and 2% third-party fee checked on Shopify PH
  pricing. Fees/quotes remain estimates. Monthly model deducts ads/fixed costs
  once; row comparisons allocate them across the entered order count.
- **Research scope:** 1,305 PerfumeStudioMNL + 425 Perfume Philippines + 730
  Perfume Rack PH public catalog products checked on 26 Nov 2026. Matched **450
  available exact-name/size/concentration retail SKU comparisons** across the
  full catalog. Lowest is only among those checked offers, excluding delivery;
  not a lowest-anywhere guarantee. Sold-out offers stay separate. Testers,
  unboxed, refill-only and extra-gift packs do not inherit a retail bottle price.
  Excluded/uncertain concentrations are visible in the inspector. Original
  supplied units/brand-gender mistakes are not silently replaced by guesses.
- Popularity has actual provenance: **14 variants** match Perfume Rack PH's public
  Best Sellers collection. This is a retailer tag, not audited sales or a national
  rank. Original Popular 100 is only the owner's shortlist. Own orders/month and
  low/medium/high interest are separate optional user inputs; unknown stays unknown.
- Routing: direct-sale candidates must meet editable minimum operating margin
  (45% default) AND peso profit (₱500 default). Negative/low-margin, unavailable
  supplier stock, or required-but-absent extra supplier promotions become affiliate
  candidates. Missing market/currency inputs remain review candidates. Candidates
  do not publish anything. Owner must add approved tracking URLs; no tracking tags
  or commission terms are invented. Affiliate funnel defaults to zero assumptions
  and is kept separate from direct order revenue and traffic.
- All 20 implemented improvements are listed in-page at `#ideas`: catalog/views,
  filters, exact comparisons, minimum checked prices, dated evidence, popularity
  provenance, supplier promotions, routing, shipping separation and sharing,
  weight/quotes, consolidated basket, full costs, promos, 45/50% margin solvers,
  monthly forecasts, break-even/CAC, cost stress, affiliate model, persistence/export.
- Files: `dev/pricing/bottle-math.mjs`, `bottle-app.mjs`, `bottle-pricing.css`,
  `bottle-catalog.json`; `dev/tools/prepare-bottle-market.py` reads the three
  original local sources and refreshes three public catalogs with `--fetch`.
  Pass `--date YYYY-MM-DD` on future refreshes. No retailer photos copied.
  Existing calculator logic left unchanged; only a link added to its header.
- Validation: independent hand calculations for subsidies/fees/quotes/discount
  boundaries, monthly reconciliation, route switches, affiliate funnel and 144
  margin target scenarios in `node dev/tools/check-bottle-math.mjs`. All 10,350
  CSV names, sizes, costs and RRP reconciled to source; 10,359 unique SKU counts
  and price-match metadata checked. JS syntax/whitespace passed.
  Browser QA: Popular/Niche filters each return 100, retailer bestseller 14;
  cost override switches routing, quantity/quote updates, persistence across
  reload, backup AND restore, filtered CSV export (1,645 matching rows, not only
  current page), 320px and 390px no page overflow or clipped receipt amounts.
  Wide catalog table scrolls inside its own region. Test overrides removed;
  current selected example is Calvin Klein Eternity EDP 100ml, one bottle.

## Live mobile cart, discount eligibility and design studies (2026-11-26)

**Latest owner decision: retain 30% for six-vial sets, 26% for trios.** This
supersedes older instructions below about removing the six-vial discount. The
owner explicitly authorized correcting the live automatic discount rules.

- Fixed both live automatic rules: Try trio `1600719880424` (26%, minimum 3)
  and Six-vial set `1599924044008` (30%, minimum 6). Added Light Blue and Bright
  Crystal's 1ml/2ml variants only, preserving existing selections and excluding
  5ml/10ml. Both rules now show 12 products. Previously four eligible scents
  plus two excluded new scents received only the trio discount on those four.
- Verified a real six-by-2ml builder set in cart AND checkout: original ₱2,885,
  saving ₱865.50, paid ₱2,019.50 before shipping. Each of all six lines received
  30%, including Bright Crystal ₱420 → ₱294 and Light Blue ₱315 → ₱220.50.
  Separately verified the product-page trio: Light Blue + Bright Crystal + Y,
  ₱925 → ₱684.50, saving ₱240.50 (26%). No order/payment submitted; removed only
  our test sets afterwards and observed the cart empty.
- Cart set rows now use Shopify's actual `final_line_price`, with a separate
  individual saving, rather than displaying the solo price. Compact subtotal,
  delivery/gift disclosures, Checkout/View bag and three reassurance columns.
  Phone controls retain 44px targets; decorative montage hides below 360px.
- Homepage showcase now uses editable `notes_style: chips`: each note's photo
  and name stay together. Preserved Claude's current section order and prices.
  Product trio has an always-available, editable “Open decant builder” link that
  carries current selections, including when only one scent is selected.
- Owner replied “only the name please sangyo” to the contact correction. Changed
  footer email spelling to `hello@sangyo.shop`; kept existing hours unchanged.
- Published the relevant JS/CSS/Liquid, footer group and homepage settings through
  authenticated Shopify code editor after comparing current live contents. No
  Git force-push, product price edits, or unrelated homepage replacements.
- Live browser viewport QA: 320×568 and 390×844 phones, 667×375 landscape.
  Homepage chips wrap without horizontal overflow at 320px. Selected trio paid
  prices fit at 390px. Builder perfume preview fits at 320px (top 8, bottom 415)
  and landscape (top 8, bottom 329); bottle image area shrinks to 84px for short
  viewports. Drawer 390px footer is about 179px high; Checkout/View bag are 44px.
  Browser emulation/keyboard checks, not physical-device touch testing.
- Existing `dev/vial-picker-ideas-2.html` contains older full-builder ideas.
  Created fresh **10 cart drawer + 10 Your vials tray** studies in
  `dev/cart-and-tray-ideas.html`, generated by
  `dev/tools/build-cart-tray-previews.py` after the normal preview renderer.
  Uses current 30% example, interactive design selectors and safe demo actions.
  All 20 checked at 320px without horizontal/row overflow. Compact receipt
  (option 1) recommended; other variants remain local design studies only.
- Added `dev/tools/check-cart-drawer.mjs`: verifies corrected 30%, historical
  partial eligibility and no-discount totals against actual renderer. Passed,
  along with JS syntax, whitespace and schema checks (73 sections / 17 JSON).
  Whole-theme check remains 15 existing findings, including existing hero image
  sizing and Dawn unknown-filter findings; no new findings in changed files.
- Preview renderer now strips repeated leading JSON comments and tolerates
  sections with no blocks. Generated all static preview pages successfully.

## Owner's homepage ideas to keep for later (2026-11-26)

**Notes only. Do not build, publish promotions, install apps or invent terms from
this list.** Owner pasted these ideas and said "just note this please".

Priority ideas, in the owner's supplied order:
1. Credit some decant spending toward a full bottle. Proposed only: amount,
   eligibility and redemption still need real terms. The current full-bottle
   channel is affiliate links, so confirm how a credit could actually be redeemed
   before promising it on the homepage, popup or builder.
2. Christmas gifting band: Discovery six gift box, optional gift note, and real
   Metro Manila/provincial Christmas order cutoffs. Seasonal; consider removing
   in January. Packaging, gift-note availability and dates are unconfirmed.
3. Authenticity proof: owner's actual decanting photos/video, bottle batch codes,
   and sealing/packing photos. Owner must provide the real evidence.
4. Real customer reviews with photos/stars; Judge.me was suggested for evaluation.
   No invented reviews, counts or ratings. Use authenticity proof while gathering
   actual customer reviews.
5. Near-top reassurance: verified payment methods, delivery estimates by region,
   and the existing free-standard-shipping threshold (₱10,000 after discounts).
   Do not claim GCash, Maya or COD unless actually offered.

Other saved ideas: most picked in trios from real monthly order data; shop by
budget (e.g. under ₱300/₱500 a vial); payday promotions around the 15th/30th;
first-order signup incentive (10% was an example, not approved); and a real
Messenger/Viber scent-advice contact link. A future ten-layout preview was
suggested, but has not been requested yet.

## Discounted vial cards and unclipped previews (2026-11-26)

- Owner requested selected Try trio slots lead with the actual in-set price and
  a separate `Save ₱… · …%` line, replacing the solo price plus a minus sign.
  Uses the existing cents rounding and configured discount once. Legacy default
  savings text upgrades for display; custom text stays editable in the editor.
- Compact builder preview bottle rules now target only its direct image, so note
  thumbnails do not inherit the bottle's absolute sizing. Both builder and trio
  cards are constrained to the visual viewport, scroll in short windows, and
  reposition after content/image size or viewport changes.
- Owner confirmed Stronger With You Intensely should be the FIRST showcase slide
  (not move the section). Reordered its existing block only. Preserved Claude's
  latest homepage section order, decant popup and separate woody note photos.
- Added `dev/try-trio.html` to the preview renderer. It reads SOLO prices before
  the 26% example adjustment; never pass already-discounted base prices to it.
  Browser checked 390px: no horizontal overflow; selected card text fits. Known
  Sauvage example: ₱515 → ₱381.10, saving ₱133.90. Theme schema checks pass;
  whole-theme lint remains at 15 existing findings (no new findings in our files).
- Published the five changed JS/CSS/section files through Shopify's live code
  editor after exact comparison with the current live files. Reordered only the
  showcase block order in the live index, preserving Shopify's generated comment
  and Claude's other homepage changes. Verified public Light Blue's selected trio:
  Light Blue ₱140.60 + Bright Crystal ₱181.30 + Y ₱362.60 = ₱684.50;
  saved ₱240.50 (26%). Full Oud Wood preview on product page fits the viewport,
  and the woody images are distinct. Public homepage now opens the showcase with
  Stronger With You Intensely. Builder files saved; separate builder keyboard QA
  was interrupted by browser connection timeouts. No cart/order was submitted.
- Local implementation commit: `9ec98d7`. Direct Git push was denied for the
  configured account; connected GitHub also reports read-only access. Live edits
  were completed through authenticated Shopify admin instead. Do not force-push
  the local branch over any subsequent Shopify/Claude commits.

## Published new women’s products and clarified ads (2026-11-26)

- Owner authorized images and live publishing for Light Blue and Bright Crystal.
  Imported `wlightblue.jpg` / `bcrystalw.jpg` from the approved FragranceX source
  (see CREDITS), saved both Active and published to Online Store. Verified their
  public product pages and images. Light Blue also appears in its automatic
  Dolce & Gabbana collection. Inventory remains zero, deny overselling, so the
  products are visible but sold out. Existing prices/discounts were not changed.
- Owner questioned the ad allocation in the bottle table. The formula is
  monthly ads ÷ all store orders × bottle vial count ÷ set vial count. At ₱6,000
  and 20 orders/month, one 100ml bottle sold as 95 × 1ml vials carries ₱9,500 of
  allocated ads across its entire sell-through (95/3 × ₱300), not a monthly bill.
  Added explicit full-bottle-vs-monthly explanation and allocation labels. Monthly
  plan still deducts the ad budget once. All expected orders include organic.
  Audit checks budget conservation at 20/100/1,000 orders across all four sizes.

## Current pricing and stock-duration decision (owner, 2026-11-25, latest)

This supersedes the older six-vial discount instruction below. Local calculator
and preview only for existing products; no live Shopify pricing/discount changes
were authorized. The owner subsequently asked to add both new women’s perfumes
in Shopify admin. **Completed 2026-11-26:** imported both as drafts with four
1/2/5/10ml variants each, tracked inventory at zero, deny overselling, no photos,
and no sales-channel publishing. Verified both saved variant tables in admin.
Light Blue product ID `15477237383400`; Bright Crystal ID `15477237416168`.
Handles: `light-blue-eau-de-toilette`, `bright-crystal-eau-de-toilette`.
Import record: `dev/pricing/sangyo-new-women-drafts.csv`, using the
currently selected 50–55% recommendation inputs, solo 1/2ml +35% rounded up to ₱5.
Light Blue solo prices: ₱190 / ₱315 / ₱505 / ₱980. Bright Crystal:
₱245 / ₱420 / ₱705 / ₱1,385. With the existing 26% adjustment, the first two prices
land slightly above the ideal recommended base because of rounding; verify the
actual admin prices in the calculator before publishing. No product images or
fragrance notes were invented. Do not import the fallback if the products have
already exist (both now do). Existing products, live discounts and theme settings
were not changed. Before activating these drafts, add approved images, configure
their decant/brand collections and matching bundle-discount eligibility, and
check the actual paid prices. Local new-women base prices remain draft solver
recommendations; they have not been replaced by these fixed admin solo prices.

- Solo 1/2ml prices carry the higher individual-vial price. Existing solo prices
  were verified in the live builder and saved in
  `dev/pricing/live-prices-2026-11-25.json`. The owner specifically confirmed
  Sauvage's in-trio 1ml price is **₱381.10** (₱515 solo less 26%).
- Calculator `SOLO` holds verified Shopify variant prices. `LIVE` holds the in-set
  BASE: convert the solo 1/2ml price once using the live 26% adjustment. No further
  percentage comes off that base for trios or sixes. Extra six-vial discount is
  fixed at 0%, including old saved values. The live site still showed 30% for sixes
  when checked; that is a historical observation, not the new local policy.
- Recommended CSV 1/2ml variant prices are SOLO prices (base ×1.35, rounded up to
  ₱5). Current CSV preserves the verified solo prices; never import a paid in-set
  price as the solo price and then discount it again at checkout.
- Owner changed the replacement choice to **two women’s perfumes**: D&G Light
  Blue EDT 100ml (item 418217, row 7226, ₱2,607.21) and Versace Bright Crystal EDT
  **90ml** (item 427251, row 2235, ₱3,514.12). Their tester costs are ₱2,295.98
  (row 7224) and ₱2,997.52 (row 2233). Proposed rotation is nine original scents
  excluding Oud Wood, plus these two; Dylan Blue is not in the active proposal.
  Regular bottles total **₱65,226.74** for 1,090ml. Cheaper-testers option totals
  **₱61,281.49**. Regular remains selected unless the owner enables testers.
- Added automatic bottle-duration table under Stock: monthly order count × set
  mix × liquid per set, allocated to every scent equally for the average scenario,
  or only the cheapest scents for that scenario. Full usable bottle ml ÷ expected
  monthly usage gives months. Counted stock duration is separate; blank is unknown,
  zero is empty, no demand is explicitly labelled. At 100 orders/month, the default
  mix uses 590ml/month: equal demand across 11 scents gives **1.77 months** per
  100ml bottle and **1.59 months** per 90ml Bright Crystal, after 5% transfer loss.
- Audited and corrected a mixed-price-mode bug: profit per bottle and the example
  operating-profit table used recommendations even with base/live mode selected.
  They now use CURRENT and its matching price rules, like the picker, monthly
  plan, full-stock table and shared investor values. Try a set now follows the
  selected mode too. Customer delivery fees remain a pass-through; processing
  fees on that payment, item protection and seller-funded delivery stay separate.
- `node dev/tools/check-decant-math.mjs` independently reconciles 1,320 set
  combinations, checks the known ₱595.70 trio and ₱322.8733 contribution with the
  stated estimated costs, 44 bottle scenarios and duration at 100/1,000 orders.
  It also regenerates the dated preview snapshot. Preview rebuild:
  `LIQUIDJS=/Users/angelomiguel/GitHub/High-Spirits/node_modules/liquidjs node dev/render-preview.mjs`.
- Forecasts must state order count, vials/order, set mix, average item total, scent
  demand, ad budget and missing overhead. Orders are complete bundles, not vials.
  All-combination averages are assumptions and can overstate sales when customers
  favour cheaper scents. No claim that ₱6,000 ads generates 1,000 orders. The
  calculator’s unknown app/other costs remain flagged incomplete; no tax deducted
  by default. The no-extra-discount 1ml recommendation may slightly miss a narrow
  45–50% band after ₱5 rounding; the conflict notice remains visible.

## Update 2026-11-25: crossing ribbons under the hero

- `perfume-brands` has a new **Style** setting: One line (previous) or Crossing
  ribbons (owner picked marquee idea 1 of 10). The home page now shows it, enabled,
  right after the hero (it was disabled at the bottom).
- Ribbons: the houses on an ink ribbon (−4°) and a second ribbon of words in the
  handwritten font (+4°, setting "Second ribbon words", default a list of notes,
  colour setting) moving the other way. Both sit inside their own band, sized
  `ribbon + 11vw` (phones 5° and `+ 20vw`), which clips the ends: measured at
  1440 / 1024 / 390 px, the ribbons never leave the band, so the hero above and the
  showcase below are never covered. Pauses on hover/focus; reduced motion shows the
  lists flat and wrapped.
- Then (owner): **ribbons sit on the seam** (new checkbox "Sit on the seam between
  sections", default on). The section takes no height (`overflow-x: clip`), the
  ribbons centre on the hero/showcase line, and both neighbours make room with
  `--pb-half` (50px + 4.6vw; phones 34px + 6vw) via `:has()` rules in
  perfume-brands.css: the hero lifts its slogan + trust line, the showcase adds it
  to its top padding. Hero tiles may go under the ribbons (owner's choice).
  Measured at 1440 / 1024 / 390: hero and showcase touch (0 gap), the hero text ends
  above the ribbons and the showcase kicker starts below them.
- Edge wedges removed (owner): the tilt is now `atan2(ribbon height, 112vw) × 0.92`
  (fallback 2° / 3° on phones), so the ribbons overlap edge to edge at any width;
  ribbons a bit thicker; `--pb-half` 108px (phones 66px). Checked at 1920 / 1440 /
  1024 / 390: no gap between ribbons at either edge, text still clear.

## Historical pricing rule for 1 ml and 2 ml decants (superseded above)

When the base price of a 1 ml or 2 ml vial changes (or a new perfume is added):

1. **Shopify variant price = base price + 35%** (base × 1.35, rounded to ₱5). This is
   the solo price a customer pays for one vial on its own.
2. **Leave the discounts alone.** They apply on top automatically:
   - **Try trio · 26% off**: 3+ vials (1 ml and 2 ml variants)
   - **Six-vial set · 30% off**: 6+ vials
   Add any new perfume's 1 ml and 2 ml variants to both discounts in Shopify →
   Discounts, or they won't get the set price.
3. Theme settings stay at 26% / 30% (Try trio section, builder Set blocks, product
   page Sizes block) so the prices shown match checkout.

Check: base × 1.35 × 0.74 ≈ base (trio ≈ base price); base × 1.35 × 0.70 ≈ 94.5% of
base (a six vial is about 5.5% under base). Note: the prices set on 2026-11-25 used
base ÷ 0.7 instead, so a six never goes under base; the owner's rule going forward is
+35%.

## Decision 2026-11-25: decant pricing and the Try trio section (owner)

- **Pricing rule:** a 1, 2 or 5 ml vial bought on its own costs **30% more** than the
  same vial inside a set (Try trio etc.). In Shopify: the vial variant price is the
  "on its own" price; the set gets a **23%** discount (1 − 1/1.3), set on the set block
  in perfume-vial-picker *and* as a matching automatic discount, so checkout charges it.
  Show both prices and "You save ₱…" wherever a set is sold.
- **Try trio section (built 2026-11-25, live on main; owner picked idea 10):** its own
  section directly under the product information. The home-page style ink ribbon
  ("Try *trio* · 3 × 1 ml · try before the bottle", one baseline for script and caps)
  runs over the slots, with this perfume pinned in slot 1. Under it is a 6 × 2 grid of
  every product in the decant collection (3 across on phones). Hovering a tile shows a
  pop-up next to the mouse with the on-its-own and set prices for 1/2/5 ml; clicking a
  tile adds or removes it. The button goes "Pick 2 more" → "Pick 1 more" → "Add trio to
  bag · ₱…" → "Added ✓"; when the trio is full the other tiles dim and say "Remove one
  to swap". No repeats. It hides on perfumes without a 1 ml variant.
  Preview: claude.ai artifact "Sangyó: Try trio section, built out".
- When the trio is full, the main button becomes **"Continue with your trio →"** and opens
  the decant builder page (the section's page setting, like `picker_page` on the product
  section, falling back to `pages['build-your-set']`) with
  `?set=3x1&scent=<handle>,<handle>,<handle>`, so people see the other sets and sizes.
  A small "Or add to bag now · ₱…" link adds the trio directly. Ribbon speed: slow (the
  owner found 30s for 8 phrase repeats too fast; preview uses 56s).
- **Files:** `sections/perfume-try-trio.liquid`, `assets/perfume-try-trio.css`,
  `assets/perfume-try-trio.js`; placed in `templates/product.json` right after `main`
  (id `trio`). Settings: set name, vials (2–5), size (1/2/5 ml), discount (default 23%),
  collection, tile limit (6–24), builder page, ribbon text (`*word*` = script) and speed,
  every label, colours, padding. Hidden on products without an available vial in the
  set's size. Cart lines match the builder exactly. Prices in the section are exact
  (centavos show when the % gives them, as in the builder).
  Ribbon straddles the seam with the product section (half over its 72px bottom
  padding); tilt = −min(3°, atan2(0.85 × band height, 100vw)) so it always covers the
  seam edge to edge (no cream/lilac wedge), fallback −1°.
  **Discount = 0%** (2026-11-25, checked in Shopify admin): the only active vial
  discount is "Six-vial set · 10% off" (automatic, the 1 ml and 2 ml variants of the 10
  perfumes, minimum 6 items, doesn't combine). A single Try trio gets nothing, so the
  section shows 0% and hides the compare lines. The 10% seen in the bag came from a
  bag with 9 vials. The owner's "30% dearer on its own" rule is
  not met yet: open question (raise the Shopify discount to 23%, or keep 10% and raise
  the 1/2/5 ml variant prices ~17%).
  To do in Shopify: and the builder page
  (handle `build-your-set`, or pick it in the section) with a 3 × 1 ml Set block.
- **Builder (done, live):** `assets/perfume-vial-picker.js` now takes a comma-separated
  `?scent=` list and fills the vials in that order (unknown handles, sizes it isn't
  offered in and duplicates when repeats are off are skipped; leftover vials fill as
  before). A single `?scent=<handle>` works exactly as it did.

## Update 2026-11-25: hero hover badge

- Owner picked hover-hint idea 4 (seal badge). A turning ring of text with an arrow sits
  in the empty grid cell beside the lemon tile (row 1, column 3), inviting people to
  hover a bottle. Settings: **Show the hover badge** (`show_hint`) and **Hover badge
  text** (`hint_text`). Only renders when at least one tile has hover notes.
- It fades out while notes are showing and during the intro, pauses on grid hover or
  focus, stops under reduced motion, and is hidden on touch screens and below 990px.
  `aria-hidden` (decorative; the notes themselves stay keyboard reachable).

## Update 2026-11-25: hero rotating word

- Size (owner, later the same day): the script word is 1.66em with a 1.15em first
  letter, so its lowercase matches Cormorant's x-height (0.39em vs the script's
  ~0.235em) and it reads the same size as the heading. Was 2.05em with a 1.4em initial.

- Owner picked left-side idea 10. Settings: **Rotating words** (comma-separated;
  home page: summer, sunday morning, your first date, rain in manila — lowercase on
  purpose at first, then owner asked: summer, Sunday morning, your first date, rain
  in Manila — normal grammar) and **Time per word** (2–6 s, default 3).
  Fix pass after the live check (clipped, flicker/overlap, small, tilted): no tilt,
  script at 2.05em (first letter 1.4x, may touch "like" and the line above, owner's
  choice) on the same baseline as "like", wipe edges 1em outside the glyphs
  (swashes never clipped), incoming word starts only after the outgoing one has
  faded (measured: never two words visible), each word fitted on its own
  (`--w-fit`) so short words stay large. The handwritten accent is
  cleared on the home page so the rotating word is the only script.
- The heading's last word ("you") and the list share one inline-grid cell, so the
  heading never reflows; screen readers only read "you". Incoming word: clip-path
  wipe left→right (written in), outgoing: lift + fade; reset without transition.
- Fit: each word that doesn't fit beside the lead ("like") scales down on its own
  (`--w-fit`), re-checked after fonts load and on resize.
- Starts after the intro; holds while the **heading** is hovered (not the whole hero:
  it fills the screen), while focus is in the hero, off screen or in a hidden tab;
  off under reduced motion.

## Update 2026-11-25: hero intro smoothing

- Heading lines no longer show their tops before sliding in: each `.phh__line` mask
  has 0.16em padding above and below (Cormorant overflows its 0.92 line-height), and
  the start state is `translateY(calc(100% + .5em))` plus opacity 0, fading in as it
  rises.
- No end-state flash: a one-line script *before* `<perfume-hero>` adds
  `html.pf-intro-pre`, and every intro start state also matches
  `html.pf-intro-pre .phh[data-intro='true']`. The original inline script after the
  section (is-pre + 4s fallback, a danger zone in AGENTS.md) is unchanged; both
  classes are removed on reveal or by the fallback.

## Update 2026-11-25: hero floating tiles + hover notes

- Owner picked hero idea 2 (floating tiles) of 10, plus hover notes.
- **Moving images** (setting id `float_tiles`, default on): the tiles never move,
  so the grid stays perfectly aligned (owner, 2026-11-25: no misalignment). Only the
  image inside moves, on the `translate` / `scale` properties: cut-outs drift ±4px,
  full-bleed photos zoom 1 → 1.05 slowly. Pauses while the grid is hovered/focused;
  off under reduced motion. (The first version moved the tiles; removed.)
- **Hover notes**: new tile setting "Notes shown on hover" (perfume tiles, up to 3,
  comma-separated). Hovering/focusing a perfume tile fades the scent tiles
  (`.phh-tile--scent`: tiles not linking to a product) and wipes its notes into
  random free cells of the 4 x 3 grid (scent cells + empty cells). Note visual,
  **real photos only (owner: no icons)**: the tile's own "Note 1/2/3 photo" upload,
  else the bundled cut-out (lemon, cinnamon, vanilla, iris, lavender, orange, rose,
  cardamom), else the licensed Unsplash photo from `perfume-note-art` (captured and
  asked for at 600 x 780 instead of 240), else the note's name large on its colour. Full-bleed photos get a paper chip
  behind the label. Cut-out fit by note: pepper, cinnamon fill the card
  (`--fill`, label chip); lavender, iris, rose stand on the bottom edge (`--stem`,
  label at the top, zoom from the bottom instead of drifting). Bergamot and amber cut-outs weren't clean, so they stay uncut.
  No free-licence photo exists yet for patchouli, ambrette or sage (searched
  2026-11-25); upload one in the tile settings to use them.
- Home page notes, checked 2026-11-25, picked from each perfume's published list so
  every note has a real photo (owner asked for photos, not icons): Sauvage EDP
  bergamot, lavender, vanilla (dior.com: bergamot, vanilla; lavender from the
  published pyramid; Sichuan pepper dropped because it showed the same peppercorn
  photo as Stronger With You's pink pepper); Dior Homme Intense iris, lavender, cedar (dior.com: iris, cedar;
  lavender from the published pyramid); Stronger With You Intensely pink pepper,
  lavender, vanilla (Sephora key notes); The One EDP orange, tobacco, amber (D&G:
  orange; John Lewis base notes tobacco, amber, cedarwood). Patchouli, ambrette and
  sage were dropped for lack of photos; add them back with uploads if wanted.

## Update 2026-11-25: renamed Samyo → Sangyó

- The owner has the name **Sangyó** registered with the DTI, so every customer-facing
  name in the theme, docs and dev previews now says Sangyó / sangyó (logo text,
  footer wordmark "eau de sangyó", Why Sangyó, ring text, FAQ and delivery copy,
  setting labels). Plain "Sangyo" in code comments.
- **Kept on purpose (technical IDs, never shown as the brand):** image file names
  `samyo-*.webp` (Shopify Files referenced by name in templates), metafield namespace
  `samyo.*` (`retailer`, `price_checked`, `affiliate_offers`), setting ids
  `show_samyo` / `samyo_note`, CSS class `pwb__row--samyo`, JS global
  `SamyoShipping`, localStorage keys `samyo-*`, the repo name and the owner's local
  folder `~/Samyo/feeds`. Renaming any of these breaks saved data or image links;
  images could still be renamed before their first upload.
- Placeholder contact email `hello@samyo.shop` is unchanged until the owner confirms
  the new address/domain.
- Copy that leaned on the old meaning ("to breathe in a scent"): the footer slogan
  "breathe it in" and the Why seal's breathing centre. Check they still fit Sangyó.

## Update 2026-11-25: Why Sangyó, Seal layout

- `perfume-why` has a new **Layout** setting: Seal (new default, used on the home
  page) or Grid (the previous design, unchanged). Owner picked idea 6 of 10.
- Seal: heading centred; a round seal (an open ring of text around a dark
  centre with a word or logo; no hairline circles, owner removed them); promises either side, first half left, rest
  right, on shared rows via `grid-template-rows: subgrid` so pairs line up. Phones:
  seal on top, promises in one left-aligned column.
- Motion (transform/opacity only): ring turns into place and the centre grows in on
  reveal, then promises move out from the seal; centre "breathes" (scale 1→1.035);
  ring motion setting: spins (40s) and turns further with scroll (default) / slow
  spin / scroll only / still.
  Breathing pauses on hover and focus-within. **The ring keeps spinning on hover:
  the owner asked for no interruption (2026-11-25), an exception to the "moving
  content pauses on hover" rule; it still stops under reduced motion.** All motion
  is off under reduced motion.
  Hovering or focusing a promise swaps the centre to that promise's icon.
- Promises (Seal layout): icon on a small disc matching the centre; optional small
  label above each title (new block setting, both layouts); hovering/focusing one
  leans it toward the seal and nudges its link arrow (the others don't fade:
  owner removed that, 2026-11-25)
  (inner `.pw__pt-in`, so it never fights the reveal on the `<li>`). Phones: seal
  on top, promises in a 2 x 2 grid (subgrid rows). Home page links: Authenticity
  (`/pages/authenticity`, create it per SETUP.md), shipping policy, scent guide,
  Find your scent. Delivery line shortened (same meaning).
- Brand pass: stagger 90ms (brand range 60–90ms), colour defaults now the tokens'
  stone `#E8E4DC` / ink `#292521`. Each promise is a flex column with its link
  pushed to the bottom, so links line up across a row (desktop pairs and the phone
  2 x 2 grid).
- Background (both layouts, owner picked ideas 5 + 9 of 10): pastel tiles (hero
  colours, opacity pulse), paper grain (inline SVG noise data URI, no remote asset)
  and 10 faint botanical line drawings (`snippets/perfume-why-botanical.liquid`)
  floating 9s; each a checkbox. Tiles and drawings pause on hover/focus-within and
  stay still under reduced motion; phones show fewer, fainter ones.
- Centre style setting: Embossed (default; lit disc, raised word/logo/icons via
  gradient, inset shadows, text-shadow and drop-shadow) or Flat.
- New settings: ring text (upcased, a " · " joiner is added), centre word, centre
  logo (image), ring motion. Big faint word is now Grid layout only.
- The ring text is deliberately open (owner's choice): natural 0.34em spacing, so it
  stops short and leaves a gap as it orbits; Liquid shrinks long text so it never
  overlaps itself.
- New files: `assets/perfume-why.js` (icon swap, scroll ring),
  `snippets/perfume-why-icon.liquid` (icons shared by promises and the centre).
- Checked in Chromium at 1440 / 900 / 390 px, reduced motion and JS off, with a
  hand-mirrored test page (liquidjs wasn't available to run `dev/render-preview.mjs`).
  Re-run the preview renderer locally to refresh `dev/home.html`.

## Update 2026-11-25: wholesale costs and proposed 11-scent rotation

- `dev/decant-pricing.html` now uses column H (Cost, formatted PHP) from the
  owner's `AllFragrancesExcelList.xls`, sheet `Pricelist - All Fragrances`,
  updated 2026-11-23. `WHOLESALE` records exact 100ml concentrations, item IDs,
  and 1-based worksheet rows. Historical retail prices remain separate for the
  affiliate illustration; the workbook Retail Price/Discount columns are not
  wholesale costs or extra discounts.
- Owner requested removing Oud Wood from the decant rotation and adding one
  men's and one women's fragrance. Proposed replacements: Versace Pour Homme
  Dylan Blue EDT (100ml, item 534152, row 11121, ₱3,310.03) and D&G Light Blue
  EDT for women (100ml, item 418217, row 7226, ₱2,607.21). Popularity reference:
  https://www.fragrancenet.com/boutiques/best-selling-perfumes (checked Nov 25;
  global retailer evidence, not Philippine order counts or guaranteed sales).
  Nine existing selling-price arrays are retained; the additions use dynamically
  solved recommendations marked as drafts. No products/theme/store were changed.
- Regular stock now totals ₱65,022.65 for 11 × 100ml, versus ₱77,600.77 for
  the original ten including Oud Wood. Optional cheaper testers total ₱60,891.18.
  The One stays regular: its wholesale tester is more expensive. Jo Malone uses
  regular unisex SKU 537254 (listed in the worksheet's Women category).
- One-time saved-data migration resets the old wholesale discount to 0 and selects
  regular bottles, retaining the previous choice under `beforeWholesale`. Future
  manual extra discounts/tester choices and all unrelated saved costs survive.
  Browser's previous 15% import estimate was retained explicitly on this origin;
  fresh-browser default remains 25%. Import is still an editable estimate.
- Added a purchase summary and four alternative full-stock sell-through scenarios
  (all 1/2/5/10ml), using existing + draft prices or the recommended-price preview.
  They reconcile full bottle costs, transfer/leftover waste, supplies, fees,
  delivery/protection, and fractional allocations of ads/fixed overhead. These
  are not monthly cash-flow forecasts; additional Try-a-set discounts do not
  apply here. Blank overhead remains labelled incomplete, not confirmed zero.
- Exports include only the nine existing active product handles: removed Oud Wood
  and proposed additions are excluded. Shared investor data contains 11 scents,
  wholesale provenance and a draft/existing price-basis marker. Affiliate stock
  stays independent; new retail prices/commissions are not invented.
- Validation: all 17 regular/tester prices and item IDs rechecked against the
  workbook; JS syntax and whitespace checks pass. Calculation checks cover
  migration idempotence, tester minimums, extra supplier discounts, all recommended
  set margin bands, 16 courier threshold boundaries, promotions, independent
  full-bottle expense reconciliation, and both CSV modes (36 variants each).
  Browser verified 11 active rows, the cheaper-tester total, both price modes,
  and reload persistence of 15% import, ₱4 labels, 10% additional discount and
  existing scent choices. Desktop and 390px summary fit the page; tables scroll
  within their containers. Tester/preview test changes were restored.
- With the browser's current 15% import, 5% transfer loss, ₱4 labels, ₱6,000 ads
  and 40 orders/month: existing + draft prices project ₱53,148 monthly item sales
  and ₱20,581.26 operating profit before tax and the blank apps/other overhead.
  Selling all 11 bottles as 5ml gives ₱219,070 sales / ₱117,451.47 contribution /
  ₱97,727.09 after allocated ads and Shopify overhead, before tax and missing
  overhead. All recommended prices instead give ₱188,290 / ₱89,287.77 /
  ₱69,563.39 for that same 5ml stock scenario. These are assumptions, not sales
  predictions; at regular bottle costs Terre's existing prices miss the target.


## Update 2026-11-23: Basic plan and reload persistence

- Calculator now defaults the monthly Shopify Basic cost to ₱1,550, from
  https://www.shopify.com/ph/pricing checked 2026-11-23. Annual billing is shown
  as ₱1,350/month equivalent / ₱16,200 yearly; no subscription was purchased.
  Existing nonblank plan costs are preserved. Cost remains editable for invoice
  taxes/charges; the existing 2% third-party Shopify fee stays separate.
- Fixed-overhead section shows the plan's own cost per order even while apps
  and other fixed costs remain unknown. Unknown overhead still blocks full
  operating profit; enter 0 explicitly if a cost does not apply.
- Local storage now restores the selected set and scent IDs as well as existing
  costs, confirmed flags, tester choice, destination and discount settings.
  Query-string versions of the same page share this browser/origin's saved data.
  A status line reports successful saving or storage failure. No cloud sync.
- Validation: syntax and default-cost migration checks pass; browser reloads
  restore a selected trio, chosen scents, peso/percentage discount, destination
  and edited costs across query-string variants, including `?v=delivery`.
  Existing input values were restored after the persistence check. Basic cost
  displays ₱1,550 / 40 orders = ₱38.75 per order; unknown app/other overhead
  stays unset and is not silently treated as zero.

## Update 2026-11-23: clearer expense labels

- Selected-set breakdown now separates Payment processing fee (percentage plus
  fixed payment fee), Shopify transaction fee, Refund & replacement reserve,
  Delivery we cover, and Item protection (estimate). Fee descriptions show their
  bases; both payment percentages include customer-paid delivery. Delivery we
  cover includes the optional extra subsidy, separately from protection.
- Delivery example also separates customer delivery, merchant delivery and
  protection. Cost input labels use matching plain language. Calculations,
  default rates and profit stay unchanged; this is a presentation breakdown.
- Updated calculation notes to explain payment totals, refund reserves,
  merchant delivery and protection separately. Expense rows reconcile with the
  existing cost calculation across 36 scenarios (discounts, threshold boundaries,
  zero totals and extra subsidies). Syntax/whitespace checks pass. Desktop and
  390px browser checks show the new rows with unchanged profit and no breakdown
  overflow; delivery example shows ₱85 delivery / ₱95 protection separately at
  the NCR ₱10,000 threshold.

## Update 2026-11-23: customer-paid delivery display

- Removed the customer delivery charge row from the selected-set profit/cost
  breakdown in `dev/decant-pricing.html`; it remains in the customer's payment
  summary. Customer-paid courier delivery below ₱10,000 was already excluded
  from merchant costs, so contribution calculations stay unchanged. Merchant
  protection, payment fees on shipping and seller-funded delivery still apply.
- Owner requested no cash labour charge: filling and packing default to ₱0,
  including a one-time migration of existing saved labour inputs. Later manual
  edits remain editable/persistent. Zero labour is omitted from the materials
  breakdown labels; vials, labels and box costs remain. Recommendations re-solve
  using the lower costs, so recommended prices can fall as well as costs.

## Update 2026-11-22: selected-set discount simulator

- `dev/decant-pricing.html#try-set` now has a saved additional-discount value
  and Percentage / Fixed amount (₱) selector beside Try a set. Default is 0.
  Applies after the existing set discount, rounds to cents, caps at the item
  total and recalculates fees, protection, delivery eligibility, contribution,
  margin and contribution after ads for the selected example only. Recommended
  vial prices and the other comparison tables remain the baseline.
- The tray separates item revenue, buyer delivery and total before tax. Profit
  breakdown compares contribution before/after the extra discount. Invalid
  entries show an error and preserve scent choices; zero item revenue shows an
  undefined margin and a loss, while retaining the parcel's delivery charge.
- Verified percentage/fixed discounts, stacking, unchanged perfume costs,
  free-delivery threshold crossing, oversized discounts and zero totals with
  calculation checks; browser checked 10%, ₱50, negative and >100% inputs,
  persisted settings and 390px controls (44px high). No live discount created.

## Update 2026-11-22: delivery policy and calculator

- Local implementation: buyer pays standard delivery below ₱10,000; free standard
  delivery from **₱10,000 after discounts**, before shipping/tax. Affiliate
  retailer purchases are excluded. No commit, push or live checkout change made.
- New global **Sangyó delivery** settings control the origin, threshold, four
  estimated rates and explanatory copy. Working assumption: Metro Manila origin;
  owner has not confirmed dispatch city. Rates: NCR ₱85, Other Luzon ₱178,
  Visayas ₱212, Mindanao ₱234, based on GoGo Xpress's small-pouch pricing plus fuel.
  Confirm route, parcel size and perfume-decant acceptance with the courier.
- `snippets/perfume-delivery-rates.liquid` / `assets/perfume-shipping.css` show
  the policy in the cart drawer, homepage FAQ and product delivery disclosure.
  Minimal Dawn change: one render in `sections/main-cart-footer.liquid`.
  Header announcement and Why copy match; drawer progress uses discounted
  `cart.total_price` and only shows the PHP goal for PHP carts.
- `assets/perfume-shipping.js` supplies cent-based quote calculations to
  `dev/decant-pricing.html`. The calculator has editable rates, destination,
  threshold and item-protection assumptions. Merchant pays estimated protection
  on all orders (1% of value above ₱500); buyer-paid delivery is a pass-through,
  with payment fees on it still expensed. At ₱10,000 the estimated merchant
  delivery/protection expense is ₱180 / ₱273 / ₱307 / ₱329 respectively.
  Protection guidance differs between courier pages: verify the final quote.
- Recommendations and order margins include these expenses already; never
  subtract them twice. The separate ₱10,000 example illustrates a 45–50% margin
  **before** delivery costs. Ads, fixed overhead and taxes remain separate.
  Blank/invalid required inputs now hide dependent figures instead of using zero.
  Existing per-bottle estimates still allocate costs across fractional orders;
  do not treat them as a whole-bottle cash-flow forecast.
- Theme settings and calculator inputs are separate editable settings: update
  both when rates change. Actual checkout rates must also be configured in
  Shopify Shipping and delivery; theme copy cannot enforce them. PHP store
  currency must be correct. See `docs/prompts/delivery-rates-claude.md` for the
  complete implementation/admin handoff and sources.
- Validation: renderer and schema checks pass, theme check retains 14 baseline
  findings. Quote checks cover all regions around the exact threshold, empty
  carts and invalid input. Browser checked NCR/Mindanao at ₱10,000, paid delivery
  at ₱9,999.99, invalid order count hiding results and restoring them, all priced
  set combinations inside 45–50%, homepage FAQ and cart delivery display.

Last updated 2026-11-21, from a Claude Code session. Paths are from the repo root (the theme). Continue from "Next tasks".

## The brief, in short

A premium Shopify store selling authentic designer perfume in the Philippines, which
also helps people research a scent before buying. Design direction:

- **NOHO** (https://noho.ink): calm editorial layout, warm stone colours, split hero
  with a staggered grid of colour-block tiles, a burger menu, a preloader and
  line-by-line text reveals.
- **High Spirits** (the user's own theme, `/Users/angelomiguel/GitHub/High-Spirits`;
  the live store is password-locked): oversized product centre stage, big background
  type, a script accent, product switcher. See `sections/homegrown-brands.liquid`,
  `sections/product-lineup.liquid`, `sections/main-product-hs.liquid` and
  `docs/product-page.md` there.
- Typography: Cormorant Garamond (Hermès-like display serif), Instrument Sans (body),
  Mrs Saint Delafield (signature script, sparingly). All OFL, via Google Fonts.
- Store name first chosen: **Samyo** (Filipino: to breathe in a scent), renamed to **Sangyó** on 2026-11-25 (see the top update). samyo.com is taken;
  samyo.shop / .store / .net were available on 2026-11-20 (not registered; no
  trademark check done).

## What is built

| Area | Files | State |
|---|---|---|
| Design system | `snippets/perfume-head.liquid`, `assets/perfume-tokens.css` | Done. Render the snippet in `<head>`. |
| Header (NOHO nav) | `sections/perfume-header.liquid`, `assets/perfume-header.{css,js}` | Done, previewed desktop + phone. |
| Hero (NOHO hero) | `sections/perfume-hero.liquid`, `assets/perfume-hero.{css,js}` | Done, previewed desktop + phone. |
| Featured showcase | `sections/perfume-showcase.liquid`, `assets/perfume-showcase.{css,js}` | Done, previewed desktop + phone. |
| Scent illustrations | `snippets/perfume-note-art.liquid` (19 SVGs) | Used by the showcase. |
| Placeholder bottles | `snippets/perfume-bottle-art.liquid` | Showcase only, until real photos. The user dislikes these; replace with real product photos. |
| Sample cut-outs | `assets/sample-bottle-{amber,clear,blue,red}.webp`, `assets/sample-scent-{lemon,cinnamon,vanilla}.webp`, `snippets/perfume-sample-image.liquid` | Unsplash photos, background removed. Used by hero tiles and the header's phone menu cards. |

### Header behaviour (recreated from NOHO, own code)

- Desktop ≥990px: logo top-left; Bag box (live count) and burger box top-right. The
  burger unrolls a white bar of links leftwards (`clip-path`), items stagger in,
  burger morphs to X, link text rolls up on hover.
- <990px: row of white boxes (logo / Bag / burger). Burger drops a panel: two product
  cards (blocks, transparent images) then the links as rows.
- `inert` when closed, Escape and outside click close it, closes on breakpoint change.
  Bag count follows Dawn's `PUB_SUB_EVENTS.cartUpdate` or a `cart:updated` event.
- Floats over the hero on the home page (setting), sticky elsewhere.

### Hero behaviour

- Desktop: left half paper, oversized serif heading (one line per textarea line),
  script accent, slogan at the bottom. Right half stone, 7 tiles in NOHO's 2-3-2
  stagger running off the right edge: **4 perfume bottles + 3 scents (lemon,
  cinnamon, vanilla)**, each on its own pastel. Hover lifts the image and shows a
  label ("Top note / Lemon").
- Intro: preloader once per browser session (paper cover, charcoal bar rises, cover
  lifts) → heading lines slide up out of masks → tiles wipe in one by one with the
  image settling from a zoom → accent, slogan, header fade in. Reduced motion skips
  all of it. Inline script adds `.is-pre` before paint; 4s fallback removes it.
- Dot cursor follows the mouse over the hero, grows with a label over linked tiles.
- Phone: stacked (heading, accent, slogan, then the grid at 30vw tiles).

### Showcase behaviour

Four presets (Dior Sauvage, Terre d'Hermès, YSL Libre, Versace Eros) with four notes
each, around a large bottle; colour field changes per perfume; tabs / arrows / swipe /
keyboard; optional autoplay with pause. Notes in the presets are from memory of the
brands' published lists: **verify before launch**.

## Update 2026-11-21: real product images

- Four FragranceX product shots (box + bottle), backgrounds removed:
  `dev/shop-images/samyo-*.webp`. Originals: `dev/source-photos/fragrancex/`.
  Usage conditions: `docs/CREDITS.md` (affiliate terms must allow it).
- `templates/index.json` is the home page: hero + showcase using those images as
  `shopify://shop_images/samyo-*.webp`. **Upload the four .webp files in Shopify
  Settings > Files with the same names** or those image slots will be empty.
- Hero: the 4 bottle tiles are Dior Sauvage, Armani Stronger With You Intensely,
  D&G The One, Dior Homme Intense, each with its own pose (corner position, tilt,
  size, cropping at the tile edge). The 3 scent tiles (lemon, cinnamon, vanilla) use
  the new "Fill the tile" fit. New tile settings: Image fit, Image position, Image
  tilt; Image size now goes to 140%.
- Showcase: the four perfumes above (preset and template), new block settings Image
  tilt and Image horizontal shift; template sets section Bottle scale to 75% so the
  wide box shots leave room for the notes. New note art: iris, grapefruit, cardamom,
  tobacco. Notes used (verify against official lists before launch):
  - Sauvage EDT: bergamot, Sichuan pepper, lavender, ambroxan
  - Dior Homme Intense: lavender, iris, vetiver, cedar
  - The One EDT: grapefruit, cardamom, tobacco, amber
  - Stronger With You Intensely: pink pepper, cinnamon, vanilla, tonka bean
- Buttons still say "Shop fragrance" and fall back to the collection. When the CJ
  feed arrives, set the primary link to the CJ tracking URL and the label to "Buy at
  FragranceX" (and show the affiliate disclosure).
- Source images are small (750px; Armani 397px). Ask CJ's product feed for larger
  images if they look soft on big screens.

## Update 2026-11-21 (later): bottle-only photos, four framings

- Home page now uses bottle-only shots (`dev/shop-images/samyo-*.webp`, see
  CREDITS for the list and the rights caveat). Box versions moved to
  `dev/shop-images/with-box/`.
- Hero bottle tiles each have a different framing (user's request):
  1. Sauvage EDP: close-up (Fill the tile, 125%)
  3. Armani: whole bottle, centred
  5. Dior Homme Intense: half, peeking in from the left, tilted -9°
  7. D&G The One: half, rising from the bottom edge
  New positions: `half-bottom`, `half-left`, `half-right`; Image size now up to 200%.
- Sauvage slide is now the **Eau de Parfum** (notes bergamot, Sichuan pepper,
  lavender, vanilla). The One's concentration is blank until the owner confirms EDT
  or EDP (the new photo's label doesn't say).
- D&G source image is only 173x266: replace with a larger one.

## Update 2026-11-21 (final): everything centred

The owner preferred all bottles centred and upright. Hero bottle tiles: Image fit
"Whole image", position Centre, size 80%, tilt 0. Showcase slides: tilt 0, shift 0
(preset and template). Dior Homme Intense moved to the 4th hero tile and cinnamon to
the 5th (the one that runs off the right edge), so all four bottles are fully
visible. The pose options (positions incl. half, tilt, size to 200%) stay in the
theme editor but are not used.

## Update 2026-11-21: showcase rebuilt as a High Spirits-style carousel + Add to bag

`sections/perfume-showcase.liquid` + `assets/perfume-showcase.{css,js}` now follow
the High Spirits "Homegrown brands" carousel (`/Users/angelomiguel/GitHub/High-Spirits`
`sections/homegrown-brands.liquid`, `styles/sections/_section.homegrown_brands.scss`,
`js/main.js` `HomegrownBrands`), compact:

- Every bottle stands on one floor; its place comes from `data-offset` (distance from
  the chosen one): -1 slips away left and fades, 0 large, 1 at 62%, 2 at 30% and
  higher, 3 hidden. Same emphasized easing, `--ps-dur` (default 800ms). Choose with
  the tabs, a click on a waiting bottle, drag/swipe on the stage, phone arrows,
  keyboard, autoplay. Phone stops keep the next bottle beside the chosen one.
- Floating notes were replaced by illustrated note chips in the panel ("Smells like").
- **Add to bag in place**: blocks with a product and no Primary link render the native
  `{% form 'product' %}` with size pills (variants, price per size, sold-out sizes
  disabled), a button "Add to bag | ₱price", a spritz-mist + fill while adding,
  "Added to bag" after, an aria-live status line, and `cart:updated` /
  Dawn `PUB_SUB_EVENTS.cartUpdate` so the header Bag count updates. Setting a
  Primary link (e.g. a CJ affiliate URL) turns the button into that link instead.
- Removed settings: rail counter, next preview, next label. New: Add to bag on/off,
  price on button, size / add / adding / added labels. Stage height (desktop 500,
  phone 320) replaces bottle height.
- Preview only: `dev/preview-products.json` (placeholder products and prices), a
  `{% form %}` stub and a fake `/cart/add.js` in `dev/render-preview.mjs`.

Queued by the owner, not built yet (items 2–3 done below):
1. NOHO-style 3D product section (two halves, `<model-viewer>`, drag-to-rotate
   cursor "‹ ›", "+" buttons). Owner will send the 3D models (.glb).
2. NOHO-style footer.
3. "The sections we need" for the home page (to agree with the owner).

## Update 2026-11-21: footer, brands strip, scent families

- `sections/perfume-footer.liquid` (+ css/js), footer group: NOHO footer. Sand
  background; full-width email bar = the newsletter (Shopify customer form, tag
  `newsletter`, success / error messages); columns from blocks (menu or text);
  Back to top; giant wordmark ("breathe it in", fills the width; letters rise in);
  legal menu, payment icons, credit line. Reveal: content settles up as the footer
  scrolls in. No separate newsletter section (it would duplicate the footer's bar).
- `sections/perfume-brands.liquid` (+ css): marquee of brand names in the serif
  (names as text; optional logo only with permission), pauses on hover/focus and
  with a Pause toggle (CSS-only checkbox), static under reduced motion.
- `sections/perfume-families.liquid` (+ css): "What do you like to smell like?"
  tiles: Fresh & citrus (lemon), Warm & spicy (cinnamon), Sweet & creamy (vanilla),
  plus a dark "not sure? Find your scent" tile. Wipe-in reveal.
- `assets/perfume-reveal.js` + reveal rules in `perfume-tokens.css`: shared
  `[data-pf-reveal="rise|wipe"]` → `.is-in` on scroll (hidden only once JS ran).
- `templates/index.json` order: hero, showcase, families, brands.
  `sections/header-group.json` (perfume-header; phone menu cards use the Sauvage and
  Armani shop images) and `sections/footer-group.json` (perfume-footer).
- Renderer renders the groups too; link_list settings get sample menus.

## Update 2026-11-21: now a complete Shopify theme

- The repo root is the theme: Shopify Dawn v16.2.0 (downloaded with the owner's OK,
  commit `dd98c2b` = untouched baseline) + the Sangyo files merged in. The old
  `perfume-theme/` subfolder is gone; every path in these docs is now from the root.
- Wiring: `layout/theme.liquid` renders `perfume-head` before `</head>` (fonts, tokens,
  and Dawn's font variables mapped to Cormorant / Instrument Sans so Dawn's own pages
  match); `config/settings_data.json` scheme-1 = Sangyo paper/ink; our
  `templates/index.json`, `sections/header-group.json`, `sections/footer-group.json`
  replace Dawn's. Sangyo CSS sizes switched from rem to px (Dawn's 1rem = 10px) and
  Sangyo sections reset Dawn's global heading colour/letter-spacing.
- Showcase: the chosen bottle is now centred on the stage (was left of centre);
  waiting bottles line up to its right; name and caption centred.
- Lint: `bash dev/check.sh` runs theme check on the whole theme with
  `.theme-check.yml` (MatchingTranslations off: Dawn's locales report ~35k on the
  untouched baseline too) and `scripts/check-schema.js`. Expected 12 findings
  (Dawn 9 + our 3 font warnings).
- Go-live steps: `docs/SETUP.md`. Metafield/metaobject definitions:
  `docs/METAFIELDS.md`.

Next tasks now: (1) connect a store and run `shopify theme dev` (SETUP.md);
(2) product page (`main-product-perfume`) + fragrance profile/story/where-to-buy
sections reading the metafields; (3) NOHO 3D section once the owner sends .glb files;
(4) self-host fonts.

## Fix 2026-11-21: scent-family tiles never appeared

The wipe reveal put `clip-path: inset(100% …)` on the observed tile itself; Chrome's
IntersectionObserver treats a fully clipped target as having no visible area, so it
never fired and the tiles stayed hidden. Now the clip is on the tile's children
(`[data-pf-reveal='wipe'] > *`), and `perfume-reveal.js` also shows anything already
on screen or scrolled past (on load and after scrolling settles). Rule: never put the
hiding clip/transform that a reveal undoes on the element being observed.
Preview renderer now versions asset URLs (`?v=mtime`) like Shopify, so stale cached
CSS/JS can't hide a fix.

## Update 2026-11-21: showcase centred, no tabs, blurred name, smoother drag, spray

- Desktop: the stage spans the whole section behind the text (`grid-area: 1 / 1 / 3 / 3`),
  so the chosen bottle is on the page's centre line (measured: 712 vs 713 px).
  `--ps-slot-w: 24%`, origin `50% - slot/2`.
- Tabs row off by default (`show_tabs`); arrows + "01 —— 04" counter (bar shows
  progress / autoplay) in the stage's bottom-right on desktop, centred on phones.
  Panels become `role="group"` slides when tabs are off; the stage takes ←/→ keys.
- Background name: up to 1.6× the size setting, crops at the page edges for long
  names, centred, `filter: blur(var(--ps-blur))` (new setting, default 6px).
- Drag: bottles follow the pointer per frame (75%, resistance past one step) via the
  independent `translate` property; release past 22% of a step or a flick moves on;
  the offset eases out with the same duration/easing as the glide.
- Spray: JS spawns a cone of droplets + a mist cloud from the button's left
  (pulses while adding, bigger burst when added); off with reduced motion.
- Header/footer text-roll hover fixed (the clipping window no longer moves; only the
  inner line does). Footer wordmark default is now "eau de samyo".
- Phones: caption hidden; arrows get their own row under the bottle.

## Update 2026-11-21: wordmark fix, "sangyó", hero ideas 1–6

- Footer wordmark default "eau de sangyó"; header logo default "sangyó". The wordmark's
  per-letter masks are now larger than the glyphs (padding + negative margin), so
  descenders, the accent and tight letters are never clipped; size 250vw/len.
- Hero gained settings (all **off in templates/index.json** until the owner picks):
  Button + second link (idea 1), Intro speed normal/fast (idea 4, `--phh-k`),
  Always show tile labels on phones/touch (idea 5), Trust points textarea (idea 6).
  Ideas 2 (tile links) and 3 (larger photos) are content, not code.
- Preview: `dev/hero-ideas.html` frames `dev/hero-now.html` and
  `dev/hero-idea-{1,2,4,4-now,5,6}.html` (generated by `dev/render-preview.mjs`).
  Idea 6's trust points are sample text: only use claims that are true.

## Update 2026-11-21: hero ideas switched on

`templates/index.json` hero now has: buttons "Shop fragrances" / "Find your scent";
the original preloader and normal-speed intro (owner chose the longer intro back
after trying the fast one); labels always on phones/touch (with a soft tile-coloured
backing); headline "Find the perfume / that smells / like you"; slogan "Designer
fragrances, delivered across the Philippines"; trust points: "100% authentic designer
fragrances", "Secure checkout", "Scent notes for every perfume, before you buy"
(chosen because they follow from the brief; add COD / delivery times only if true).
Tile links: bottles → `/products/dior-sauvage-eau-de-parfum`,
`/products/emporio-armani-stronger-with-you-intensely`, `/products/dior-homme-intense`,
`/products/dolce-gabbana-the-one` (**create the products with exactly these handles**);
scents → `/collections/fresh-citrus`, `/collections/warm-spicy`,
`/collections/sweet-creamy` (same links on the scent-family tiles).
Idea 3 (sharper photos) is still open: the D&G image is 173×266 px.

## Update 2026-11-21: showcase polish, hero labels, header extras, cart drawer

Idea pages and a Codex prompt for every idea: `docs/prompts/` (README lists what
is built). Previews: `dev/*-ideas.html`, `dev/note-icons.html`.

- **Showcase** (`perfume-showcase`):
  - heading "The Sangyó edit" (kicker "Featured fragrances") replaces "Smell it
    before you buy it";
  - bold-caps brand above a big serif name;
  - the stage fills the top-right and the left column is wider;
  - rolling Add to bag label (default; Spritz is an option);
  - prototypes for rating, compare, mini bag and affiliate (all off on the
    homepage).
- **Scroll entrance** copied from High Spirits:
  - the section pins (sticky inside a `::after` spacer; padding doesn't count
    for sticky) while the bottle grows, the blur clears and the panel rises;
  - auto-plays if already in view; any interaction finishes it;
  - no pin on phones;
  - on desktop the bottle rises from the section's real bottom edge (the screen's
    bottom edge while pinned), not from the stage's bottom, so it is never cut
    mid-air (`.is-rise-free`, `--ps-rise-from` set by JS). Phones keep the stage
    clip so the bottle never passes over the text below it.
- **Buttons are 36px** (the height of a note chip): Add to bag, sizes, arrows,
  pause, close. On touch screens an invisible `::after` adds a 4px margin around
  each, so the 36px buttons get a 44px tap area.
- **Note icons redrawn**: all 23 are now fine ink lines on a pale disc in the note's
  colour, on a 48px grid. `orange_blossom` was in the select but had no drawing;
  it has one now. To change one, edit its `<svg>` in
  `snippets/perfume-note-art.liquid` (one per `when`).
- **Handwritten script lines** (showcase caption, hero accent, taglines, guide and
  quiz script, `.pf-script`) have 0.3em/0.45em padding with matching negative
  margins: Safari clips a moving element's text to its box, which cut the
  script's loops ("fresh, spicy & smooth").
- **Hero tiles**:
  - vertical "spine" labels (`label_style: spine`), coloured per tile (lighten or
    darken the tile colour);
  - shown on hover on desktop, always on touch screens and phones;
  - the cursor says "View" only on tiles linking to a product; scent tiles show
    the plain dot.
- **Header** (`perfume-header`), new settings:
  - Link hover "Glide": a charcoal block slides under the hovered link, using
    transform only.
  - Mega menu: any menu item with child links (Online Store > Navigation) opens a
    wide white panel under the bar on hover, keyboard focus, or a first tap on
    touch screens. Children without their own links show as an A–Z list (Brands);
    children with links show as columns (Shop > Scent families > Fresh & citrus…).
    A "View all" link (`mega_all_label`, [menu] = item name) sits on top.
    - It only appears after the bar has unrolled (`is-settled` removes the bar's
      clip). 2026-11-21 fix: the "over dark sections" colour transition had
      replaced the panel's clip-path transition, so `is-settled` never came and
      the Brands panel never opened. That rule now only touches the boxes, and a
      timer backs up the transitionend.
    - **Menu feature** blocks (menu item name, image, background, caption, link)
      add a picture: one for Brands and one for Shop in `header-group.json`.
    - Escape closes the open mega menu (then the bar).
  - Phones: the menu is a full-height sheet under the boxes (page scroll locked
    while open): a search field on top, large serif rows, a + button that opens a
    mega item's links in place, the two picture cards, Log in at the bottom.
  - Menus: the owner kept the original items (Shop all, Brands, Scent notes,
    Journal, About; 2026-11-22). The Shop columns mega menu and its Menu feature
    block were removed with that; the code still supports columns if a menu item
    gets third-level links. `docs/SETUP.md` ("Navigation") lists the menu.
  - Search opens inside the bar with suggestion links (settings: Search field text,
    Suggestions). Escape or Cancel closes it. Without JS it is a link to /search.
  - **Create the Brands child links in Navigation** when the store exists.
- **Cart drawer**:
  - Files: `snippets/perfume-cart-drawer.liquid`, `assets/perfume-cart-drawer.css/js`.
  - It is rendered by the header (Cart drawer settings) and moves itself to the
    end of `<body>`.
  - It opens from the Bag and after Add to bag in the showcase. The showcase
    setting is After adding = "Open the cart drawer", the new default, used on
    the homepage.
  - It reads `/cart.js` and changes quantities via `/cart/change.js`. After each
    change it publishes Dawn's `cartUpdate` and fires `cart:updated`, so the Bag
    count follows.
  - Accessibility: focus moves in and is trapped; Escape and the backdrop close
    it.
  - Not wired yet: Dawn's own product page (`main-product`) still redirects to
    /cart after adding. Hook its product form to `perfume:cart-open` when the
    product page is built.
- **Preview renderer**:
  - The fake cart now keeps items and supports `/cart/change.js`.
  - Brands has demo child links.
  - Snippets can see the globals (`routes`, `cart`), as on Shopify.

## Update 2026-11-21: product page, collection page, scent guide

Templates now use Sangyo sections (Dawn's originals stay in the theme, unused;
Dawn's old templates are not kept in git history yet because nothing is committed).

- **Product page** (`templates/product.json`):
  - `main-product-perfume`, laid out like the High Spirits product page:
    - breadcrumbs;
    - an info column (brand, name, concentration, stock, price, real-only rating,
      excerpt, Smells like chips, sizes, quantity, rolling Add to bag that opens the
      cart drawer, a trust line);
    - a carousel of bottles on the perfume's tint: the chosen one large, the others
      faded to its right, the big blurred name behind, the tagline under it.
  - Slides are the variants when two or more variants have their own image (picking
    a bottle picks its variant); otherwise the product images. Sizes update the
    price, stock, form and `?variant=` on the page, without waiting for Dawn's
    section update. Files: `assets/perfume-product.css/js`.
  - `perfume-product-notes` ("Scent story"):
    - the wear timeline: Top, then Heart, then Base, with note drawings and
      descriptions from the `fragrance_note` metaobjects, and a line that draws
      across;
    - "How it wears" meters (longevity, projection, sillage, Philippine heat) with
      their source;
    - "Its character" accord bars;
    - "When to wear it": seasons and occasions, plus "Our take (opinion)";
    - Details accordion blocks.
    - Missing data says "Not assessed yet".
  - `perfume-product-rail` ("More to smell"): Shopify recommendations, loaded after
    the page. It is also usable with a collection anywhere, e.g. Best sellers on the
    homepage.
- **Collection page** (`templates/collection.json`):
  - `main-collection-perfume`: big title with the count, the description, and a
    toolbar (Filter drawer, removable active-filter chips, Sort).
  - Then the grid of `perfume-product-card`: tile tint, box photo on hover,
    brand, name, concentration, "from" price, quick Add.
  - Serif pagination.
  - Filters are Shopify's storefront filters: **set them up in the Search &
    Discovery app** (brand, size, price, availability, scent family via the
    `fragrance.fragrance_family` metafield).
- **Scent guide** (`templates/page.scent-guide.json`, section `perfume-scent-guide`):
  - "How to read a perfume", with five parts:
    - an interactive pyramid;
    - the concentration scale;
    - wear words with drawings;
    - a colour wheel of families;
    - tips for Philippine heat.
  - All texts are blocks. Create a page in Shopify and choose the template
    "scent-guide".
- **Shop by scent** (`perfume-families`): no more 01/02 numbers. Under 750px it is
  a carousel: swipe, mouse drag, arrows and dots (`assets/perfume-families.js`).
- New metafields: `fragrance.tagline`, `fragrance.tile_color`, `fragrance.our_take`
  (docs/METAFIELDS.md).
- Previews: `dev/product.html` (Dior Homme Intense, demo prices; notes are the four
  the homepage already shows, performance left empty on purpose),
  `dev/collection.html`, `dev/scent-guide.html`, `dev/sections-needed.html`.
- Product descriptions: the owner chose FragranceX's **CJ product feed** (not
  copying their website). Feed products become **affiliate listings**:
  - a "Buy at FragranceX" tracking link per size, the retailer's price with its
    check date, a disclosure, no Add to bag;
  - built with `scripts/cj-feed-to-shopify.mjs`; full steps in `docs/CJ-FEED.md`;
  - preview: `dev/product-affiliate.html`.
  - Still to do by the owner: download the feed from their CJ account, check the
    programme's licence terms, create the 3 `samyo.*` metafield definitions, then
    import.

## Update 2026-11-21: lineup, testimonials, linked pages, no Pause buttons

- **Bottle lineup** (`perfume-lineup`, `assets/perfume-lineup.css/js`):
  - After High Spirits' Product Lineup, smaller: serif capitals with a handwritten
    line that writes in, then an endless row of overlapping bottles.
  - It drifts slowly, stops while hovered, touched or keyboard-focused, drags with
    mouse or finger, and glides to a stop. Transform only; copies are hidden from
    screen readers.
  - On the product page ("Keep exploring") and the collection page ("More to
    discover").
- **Testimonials** (`perfume-testimonials`, `assets/perfume-reviews.css`):
  - Anchor `#reviews`. Real reviews only: Review blocks copied from customers, or a
    reviews app block. Hidden from shoppers when empty.
  - Product page order: product, Scent story, Testimonials, "You might also like"
    (recommendations), Bottle lineup. The preview shows marked placeholders only.
- **Drawers**: the cart drawer and filter drawer now slide in from the right
  (transform), no longer unroll.
- **No Pause buttons** (owner's choice): removed from the brands strip, the lineup
  and the showcase. Moving content pauses on hover and keyboard focus and stops
  under reduced motion (AGENTS.md updated).
- **Links**: "Find your scent" (hero button and the scent-families tile) now goes
  to `/pages/scent-guide`. **Create the page with the handle `scent-guide`** and the
  template `page.scent-guide`. All previews link to each other (home, collection,
  product, guide).
- Ideas: `dev/navigation-ideas.html` (20 desktop + 20 mobile navigation ideas,
  with what's already built listed at the top).

## Update 2026-11-21: Hermès-inspired cart drawer

The cart drawer gained:

- **A free-delivery progress line under the title**: "₱1,100.00 away from free
  delivery", a dot travelling to a van, then "Free delivery unlocked".
  - Setting: Perfume header › Free delivery from (₱), set to **10000** in
    `header-group.json`; 0 or empty hides it.
  - **The store must really ship free above ₱10,000**: add a free rate with a
    minimum order of ₱10,000 in Settings › Shipping and delivery, or change or
    clear the setting.
- **"Add a gift message"**: saved as the order note through `/cart/update.js`.
- **A bottom strip with three reassurances and an optional help line.**
  - Default text: "Delivered across the Philippines", "100% authentic
    fragrances", "Secure checkout". Keep only what's true.
- **A Hermès-style empty state**: bag drawing, "Your bag is empty", dark
  Continue shopping button.

## Update 2026-11-21: announcement, dark header, sticky buy, Find your scent quiz

- **Announcement line** (Perfume header › Announcement line): a charcoal line above
  the header.
  - One message per line; several roll every 4.5 s and stop while hovered.
  - × hides it for the visit; a changed message shows again.
  - The default messages include "Free delivery on orders over ₱10,000": keep only
    if true.
- **Header over dark sections** (Turn charcoal over dark sections, on): JS reads
  the background colour under the Bag box on scroll; when it's dark, the white boxes
  turn charcoal.
- **Sticky buy** (Perfume product › Show the perfume and Add to bag…):
  - Once the real Add to bag has scrolled away, a white bar shows thumbnail, name,
    size, price and Add to bag. On desktop it sits in the header's row; on phones
    it's at the bottom.
  - Its button submits the real form, so variant and quantity follow. Affiliate
    listings get a "Buy at FragranceX" link instead.
- **Find your scent quiz** (`perfume-quiz`, `templates/page.find-your-scent.json`,
  `assets/perfume-quiz.css/js`):
  - Five questions, one at a time, with a Hermès-like step line, a colour per
    question, Back and Skip.
  - Results: every perfume in the chosen collection (default all, up to 100) scores
    one point per answer whose tags it has, shown with the answers it matched. No
    percentages.
  - **Tag the products** with the answer tags: fresh, citrus, spicy, warm, sweet,
    gourmand, woody, floral, powdery, aromatic / day, night / soft, moderate,
    strong / hot, cool / men, women, unisex. A "scent:" prefix is fine.
  - Create the page with the handle **find-your-scent** and the template
    `page.find-your-scent`.
  - The hero's "Find your scent" button and the families tile now link there.
- Previews: `dev/find-your-scent.html` (example tags on the demo perfumes, labelled
  as such).

## Update 2026-11-21: blending header, real note photos, discovery plan

- **Blending header** (Perfume header › Header background follows the page, on):
  on inner pages the sticky bar takes the colour of the section under it (the
  product's tint, then paper…), so there is no band above the product.
- **Real note photos:** `snippets/perfume-note-art.liquid` renders a transparent
  photo on a disc in the note's colour when one exists (lemon, cinnamon, vanilla so
  far, the Unsplash cut-outs), and the drawing otherwise. Pass `style: 'drawing'` to
  force drawings.
  - To add a photo: put `note-<key>.webp` in assets/ (make the cut-out with the
    Image pipeline below) and add a `when` line to the snippet.
  - A `fragrance_note` metaobject's own image still wins on product pages.
- **Fragrance discovery page:** proposal in `docs/DISCOVERY-PLAN.md`, waiting for
  the owner's decisions (canonical page, score basis, who fills the data) before
  Phase 1.

## Update 2026-11-21: fragrance discovery, Phase 1 (approved plan)

Plan: `docs/DISCOVERY-PLAN.md`. The owner approved:
- the product page is canonical when Sangyó sells the perfume, otherwise the profile
  page;
- Scent DNA uses Sangyó's own 1–5 assessment, labelled;
- the team fills in the data.

Data model: `docs/METAFIELDS.md` › Fragrance profiles (`fragrance_profile`,
`scent_score`, `source_reference`; product `fragrance.profile`).

New sections (all in `assets/perfume-discovery.css/js`):

| Section | What |
|---|---|
| `perfume-fragrance-hero` | Profile pages: full-screen, two-colour background, bottle leans toward the cursor, oversized blurred name, 3 characteristics, tagline, scroll cue |
| `perfume-discovery-nav` | Sticky link row under the header; smooth scroll, current section underlined and kept centred, links to missing sections hidden; when the links don't fit it is a small carousel (faded edges, arrows on the side with more, mouse drag, swipe); sets `--pd-offset` for anchors |
| `perfume-scent-dna` | SVG "scent flower": translucent petals sized by score (no %); choose a petal or a name to see what it adds and its notes; basis and scale shown; tags when unscored |
| `perfume-journey` | Opening → Heart → Dry-down as tabs on a line with three even dots (the line ends at the last dot); the background changes; notes as **real photos**; long lists show 10 then "Show all n notes"; swipe on phones |
| `perfume-performance-lab` | Longevity range on a 0–12h scale. Projection: a silhouette inside three soft concentric scent rings labelled Intimate (in a hug), Moderate (arm's length), Strong (across a room); rings up to the level fill, the level's ring breathes and a ripple spreads to it. Sillage: the same silhouette with ribbons of scent flowing behind and fading (Soft 1 short, Moderate 2, Heavy 3 long). Level buttons preview each level, this perfume's is marked "This perfume"; captions, ring labels and the scent colour are settings. Motion is transform/opacity only, pauses on hover and keyboard focus, none under reduced motion. Basis chip per metric, "Not yet evaluated" when empty |
| `perfume-wear-guide` | When to wear it: day↔night line, four Philippine situations (hot day, office, rain, evening) rated Great/Good/Careful, six occasions |
| `perfume-where-to-buy` | Sangyó sizes, ₱ and Add to bag first; brand site; retailer offers and CJ offers with "Affiliate link" labels, rel="sponsored" and a disclosure |
| `perfume-details` | Fold-out rows: description, observations, sources, pages |

Also in this update:

- **Templates:**
  - `templates/product.json`: product, nav, DNA, journey, lab, when to wear,
    reviews, where to buy, details, related, lineup.
  - New `templates/metaobject/fragrance_profile.json` (turn on web pages for the
    metaobject).
- **Canonical tag (Dawn edit):** `layout/theme.liquid` points a profile page to its
  product when the profile lists one.
- **"Smells like" block:** a "See all [count] notes ↓" link scrolls to `#notes`.
  Notes, concentration and tagline now come from the profile first.
- **Note photos:** every note shows a real photo:
  - Unsplash photos linked from Unsplash's CDN (ids in `docs/CREDITS.md`);
  - lemon, cinnamon and vanilla use the existing cut-outs;
  - patchouli and tonka still have drawings (no suitable free photo found).
- **Old Scent story (`perfume-product-notes`):** no longer on the product page. Its
  line now ends at the last dot and its dots are even.
- **Previews:**
  - `dev/product.html`: honest. Dior Homme Intense with only its four homepage
    notes; everything else reads "not yet evaluated".
  - `dev/fragrance.html`: an invented "Example Fragrance", every value made up and
    labelled, to show every visual and a 13-note list.
- **Next:** Phase 2 (climate selector, occasions panels, similar fragrances), then
  Phase 3 (compare, personal fit).

## Update 2026-11-21: fragrance discovery, Phase 2

- **When to wear it** (`perfume-wear-guide`) is now interactive.
  - **"Made for your climate?":** a selector (Hot day · Office · Rainy day ·
    Evening). Each shows a verdict (Great / Good / Careful, colour-coded), why, what
    helps, how to apply, and when it may feel too much.
  - **Occasions:** six cards that open their verdict and reason.
  - Rich data comes from the `climate_fit` / `occasion_fit` metaobjects
    (`profile.climate`, `profile.occasion_fits`). The Phase 1 simple ratings still
    work. Shared tabs element: `<perfume-tabs>` in `assets/perfume-discovery.js`.
- **Similar fragrances** (`perfume-similar`):
  - Scored in Liquid against a collection (default all, up to 60): 3 per shared
    note, 2 for the same family, 1 per shared characteristic, 1 per shared occasion.
  - The method is printed under the cards, and each card says what it shares.
  - Manual `related` picks come first as "Our pick".
  - CSS `order` ranks the cards without JS; JS keeps the best 4 and adds "Show
    more".
  - It replaces the Shopify-recommendations rail on the product page (the
    `perfume-product-rail` section still exists).
- Templates (product page and profile page) gained Similar after When to wear it,
  and the section nav gained a "Similar" link.
- Previews:
  - `dev/fragrance.html`: example climate and occasion data, all marked as
    examples.
  - `dev/product.html`: Homme Intense matches Sauvage on lavender, using the notes
    the homepage already shows.
- **Next:** Phase 3 (compare two fragrances plus A vs B pages, personal fit quiz).

## Update 2026-11-21: fragrance discovery, Phase 3, and a new Scent DNA

- **Scent DNA redesigned** (the owner didn't like the petal flower):
  - a "scent aura" of blurred colour clouds, one per characteristic, sized by
    score, drifting and blending; it stays alongside the list on desktop;
  - beside it, a ranked editorial list (strongest first): name, "4 of 5 ·
    prominent", a colour bar, and the explanation and real note photos on demand;
  - choosing a row makes its cloud glow.
- **Compare** (`perfume-compare` + `snippets/perfume-compare-col.liquid`):
  - two columns whose rows line up with CSS subgrid: family, main notes,
    character, longevity, projection, sillage, Philippine weather, best for,
    where to buy;
  - equal rows get a "Same" tag;
  - product and profile pages: "Compare with…" any perfume with a profile in the
    chosen collection (up to 12, all in the HTML);
  - **A vs B pages:** the `fragrance_comparison` metaobject (title, a, b, verdict)
    with web pages on, template `templates/metaobject/fragrance_comparison.json`
    (H1 "A vs B", our verdict, the spread), for searches like "Eros vs Sauvage".
- **Is it for you?** (`perfume-fit`):
  - four questions (fresh or warm, subtle or noticeable, everyday or occasions,
    favourite family), compared with the profile's own data;
  - each answer is Yes / Partly / No / Can't tell, with the reason;
  - the verdict is qualitative: Made for you, A good match, Could work with one
    difference, Probably not your style, or We can't tell yet. No percentages.
  - After a "No", a link to Similar appears.
- **Templates and nav:** product and profile pages now run: Scent DNA → Notes →
  Performance → When to wear it → Is it for you? → Similar → Compare →
  (Reviews) → Where to buy → Details. The nav gained "For you" and "Compare".
- **Previews:** `dev/fragrance.html` (all sections) and `dev/compare.html` (A vs
  B), both made-up and labelled.
- The fragrance discovery plan is complete. Still for the owner: create the
  metaobject definitions in Shopify (docs/METAFIELDS.md) and fill profiles.

## Update 2026-11-21: homepage sections + Journal

Homepage order (`templates/index.json`): hero, showcase, families, **Shop by brand**,
**Why Sangyó**, **Journal**, **FAQ**. The old brands marquee (`perfume-brands`) is kept
but switched off (`"disabled": true`); turn it back on in the editor if wanted.

| Section | What it does |
|---|---|
| `perfume-shop-brands` | Brand tiles: the name large on a tint and the count; on hover the brand's bottle rises in. Each block picks the brand **collection** (name, link, count, picture = block image › collection image › first product photo); no collection → `/collections/<name>`. Phones: swipe row. Homepage blocks: 10 brands, pictures only for the 3 we have photos of. |
| `perfume-why` | "Why Sangyó": heading + text + link, then a hairline grid of promises (line icon that draws in, title, line, optional link) and a faint large "sangyó" behind. Defaults only repeat true things (announcement claims, site features). |
| `perfume-journal` | Homepage Journal: newest article as a feature, the next ones as rows; blog picker (falls back to `blogs.journal`); hidden when empty. |
| `perfume-faq` | Accordion on native `<details>` (works without JS; "one open at a time" via `name`), sticky intro + contact link, optional FAQPage JSON-LD. Default answers point to checkout/policies for store-specific facts. |
| `perfume-main-blog` | Blog page (`templates/blog.json`): big title, intro, tag chips (current marked), feature + 3-column grid, paginated. |
| `perfume-main-article` | Article page (`templates/article.json`): back link, tag, title, date · reading time, hero image, readable column (serif headings, drop cap, quotes), Copy link / Facebook / X / Pinterest, "More from the journal". |

Shared card: `snippets/perfume-article-card.liquid`; styles `assets/perfume-journal.css`.
Preview: `dev/journal.html`, `dev/article.html` with **example articles made up for the
preview** (`DEMO_ARTICLES` in `dev/render-preview.mjs`, banner says so); the store writes
its own. Comments on articles are not shown yet.

## Update 2026-11-22: the "eau de sangyó" logo (idea 5, "The spray")

- Header (`perfume-header`, no logo image set, `logo_style: spray`): a small italic
  prefix (`logo_prefix`, "eau de") + the name in **Italiana** + a fine resting mist of
  dots by the last letter (the ó's accent). On hover/keyboard focus, and once ~0.9s
  after load, it sprays: a soft cloud blooms and 16 droplets fan out to the right and
  fade, then the resting mist settles back (`.is-spraying`, transform/opacity only;
  none under reduced motion). `logo_size` default now 34px. `logo_style: text` gives
  the old plain serif.
- Footer giant wordmark (`wordmark_style: logo`): the prefix small and italic, the
  last word in Italiana, letters still rising in.
- Italiana is loaded with the other Google Fonts in `snippets/perfume-head.liquid`.
- Ideas page: `dev/logo-ideas.html` (10 concepts). `dev/name-ideas.html` is unused
  (the owner kept the name).

## Update 2026-11-22: Sangyó edit heading and entrance

- "Featured fragrances / The Sangyó edit" now sits centred across the top of the
  showcase (desktop: its own grid row; the stage is row 2). Heading size defaults
  48px desktop / 36px phone.
- Background perfume name about 20% smaller (`--ps-bgname` × 1.3, cap 220vw/len).
  New setting "Background name style": **Crisp** (default; sharp letters in the
  perfume's colour fading toward the bottom with a mask, no blur — the blur made it
  look low-resolution), **Outline** (fine outlined letters) or **Soft blur** (old look,
  uses "Background name blur").
- Entrance no longer pins the page (the pinned version showed an empty screen for a
  screen of scrolling). It plays by itself (~2.6s) once the section's top passes 70%
  of the screen: "The Sangyó edit" appears large in the centre and glides up to the
  top centre, shrinking (`--h-dx/--h-dy/--h-s`); the bottle rises, the kicker and
  details fade in; last, after a short pause, the perfume's background name appears
  in the centre and drifts up to its resting place a little above centre (`top: 24%`
  of the stage) (`--n-*`). ~3.4s in all. Interaction ends it early;
  reduced motion and the theme editor skip it.

## Update 2026-11-22: Sangyó edit panel (notes line, price by the name)

- Notes: new setting "Notes style", default **One line**: the note photos overlap in
  a row beside one italic line ("bergamot, Sichuan pepper, lavender & vanilla").
  The line is built from the notes (first letters lower-cased) unless the perfume
  block's "Notes line" is filled in (used for Sauvage to keep "Sichuan"). "Chips"
  keeps the old labelled chips. Screen readers hear "Smells like: …".
- Price: shown beside the name with the chosen size ("₱6,200.00 · 60 ml") and
  updated when the size changes (`show_price_name`, on); the Add to bag button no
  longer carries the price (`show_price` now off) and ends with a small bag icon
  that lifts on hover.
- Entrance order: heading (centre → top), bottle, details, then after a short pause
  the background name (~3.4s in all).
- Switching: "Switching controls" setting, default **Dots** (one per perfume, made
  by the script with the perfume name as label; the current one stretches; drag,
  swipe and arrow keys still work). "Arrows with a counter" keeps the old controls.
- Button ideas page: `dev/button-ideas.html` (20 working buttons).
- Switching text motion (smooth, small distances, `--ps-dur` based): the new
  background name writes itself in from the left (clip-path) while drifting 1.5%
  into place; the old one fades while drifting on (`.is-leaving`, set by `go()`);
  the perfume name rises out of a mask; the other panel parts keep their 50ms
  stagger; the handwritten caption writes in left to right after the name. Reduced
  motion: no wipes or drifts.
- Add to bag animation, new default **drop** (`add_animation`): the label rolls
  Adding… → Added ✓, a tiny bottle falls into the bag icon (which wobbles), and a
  light spray (the spritz at 0.45 strength) puffs from the button. "Rolling label"
  and "Spritz" remain options. Reduced motion: no animation (section rule).
- Note photos: vanilla and cinnamon now use real Unsplash photos (ids in
  CREDITS.md) instead of the small cut-outs, so every note in the notes line is a
  photo. Tonka and patchouli keep their drawings: no fitting free photo exists.

## Update 2026-11-22: brand + note masonry ideas, note cut-outs

- Ideas: `dev/brand-section-ideas.html` (10 layouts + 10 Webflow-style animations;
  design 2 = masonry with scent-note photo tiles and Load more) and
  `dev/brand-notes-variants.html` (10 variants with bare cut-out notes; the owner
  loves **8, notes breaking the grid**). Phones: notes a third wide, three per row.
- New transparent note cut-outs in `assets/`: lavender, rose, orange, iris,
  cardamom (sources and ids in CREDITS.md). Recipe: cutout.m → trim alpha 2px
  (erode + slight blur, raw pixels so alpha survives) → to-webp 700.
- **Built** (owner: "build 8"): `perfume-shop-brands` has a new **Layout** setting,
  default **Masonry with scent notes** ("Even grid" keeps the old tiles). Brand
  blocks get a **Size** (normal / big / wide / tall); new **Scent note** blocks
  (name, built-in cut-out lavender/rose/iris/orange/lemon/vanilla/cinnamon/
  cardamom or own transparent image, link, size) show as bare cut-outs, 112% of
  their spot so they spill past it. Tiles unveil with a staggered curtain wipe +
  picture settle when the grid comes into view (`assets/perfume-shop-brands.js`);
  "Tiles shown before Load more" (13) and "Tiles added per Load more" (6). Phones:
  6 columns, brands half (big/wide full), notes a third grouped under the first
  brand. No JS: all tiles show; theme editor: all tiles show; reduced motion: no
  wipe/zoom. Homepage: 10 brands + 8 notes in the variant-8 order, kicker "Shop by
  brand & note".
- Bottle groups in the masonry are bigger and close together (flex row, slight
  overlap, middle bottle taller in front). Brand option **"Bottles break out of the
  tile"** (`spill`) lets them rise above the tile's top edge (on for Dior, Hermès,
  Tom Ford, Versace, Jo Malone on the homepage).

## Decisions to respect

- Stock bottles are unbranded stand-ins for the hero and menu cards only. Do not put
  them in the branded showcase slides.
- No GSAP / Lenis / jQuery (NOHO uses them); everything is CSS transitions + small
  custom elements.
- No smooth-scroll hijacking (accessibility and Core Web Vitals).
- Fragrance data must separate manufacturer facts from community or wear-test
  opinions; no fabricated ratings (see ARCHITECTURE.md → Data model).

## Next tasks (in order)

1. **Pick the real theme.** Create or choose a Dawn-based theme repo (suggested:
   `~/GitHub/samyo-theme`, `shopify theme init` or a Dawn clone), copy this package in,
   add `{% render 'perfume-head' %}` to `layout/theme.liquid`, put `perfume-header`
   in `sections/header-group.json` (replacing Dawn's header), and build
   `templates/index.json` with `perfume-hero` then `perfume-showcase`.
2. **Connect a store** (Shopify CLI `shopify theme dev`) and test in the theme editor:
   block select in the editor, cart count after Add to cart, real menu.
3. **Product page** (`sections/main-product-perfume.liquid`): large bottle, name,
   brand, concentration, size selector via native product form + variants, PHP price,
   stock, Add to cart, shipping note, "Explore fragrance profile" link
   (`#fragrance-profile`). High Spirits PDP is the layout reference.
4. **Fragrance discovery**: `fragrance-profile` (accord bars, notes pyramid,
   performance with sources), `fragrance-story`; metafields/metaobjects per
   ARCHITECTURE.md.
5. **Where to buy**: `retailer_offer` metaobjects; disclosure only when an approved
   affiliate URL exists.
6. **SEO + performance**: Product + BreadcrumbList JSON-LD, breadcrumbs, self-host the
   fonts (removes the 3 RemoteAsset warnings), check LCP with the preloader on.
7. Open polish items:
   - NOHO's quote section (big centred statement with small inline images in the
     words) and its numbered "advantages" cards are natural next homepage sections.
   - Smooth scrolling of the showcase's phone tab strip is unverified (the preview
     pane didn't animate it).
   - Hero tiles have no links in the preset; add collection links so the cursor's
     "View" state shows.

## Image pipeline

Source photos (Unsplash License) are in `dev/source-photos/`.

```sh
# 1. Cut out (Apple Vision subject lifting). Objective-C on purpose: this Mac's
#    Command Line Tools Swift is broken (duplicate SwiftBridging module map).
clang -fobjc-arc -framework Foundation -framework Vision -framework CoreImage \
  -framework CoreVideo -framework CoreGraphics dev/tools/cutout.m -o /tmp/cutout
/tmp/cutout dev/source-photos/bottle-amber.jpg assets/sample-bottle-amber.png 1200 25
#   args: in, out.png, max height, % of subject height to trim off the bottom
#   (25 removes the amber bottle's mirror reflection)

# 2. PNG -> WebP with alpha (sips can't write WebP; borrow sharp from a local project)
SHARP=/Users/angelomiguel/GitHub/brochure-shop/node_modules/sharp node dev/tools/to-webp.mjs
```

Retailer photos on pure white (box + bottle) cut out better with the white-background
flood fill than with Vision (clear glass confuses Vision):

```sh
SHARP=/Users/angelomiguel/GitHub/brochure-shop/node_modules/sharp \
  node dev/tools/whitebg-cutout.mjs <in.png> dev/shop-images/samyo-<name>.png 0,0,1,1 244
#   region x0,y0,x1,y1 (fractions; e.g. 0,0,1,0.918 trims a mirror reflection), white threshold
SHARP=... node dev/tools/to-webp.mjs dev/shop-images 900 900
```

If you add or resize a sample, update the width/height in
`snippets/perfume-sample-image.liquid` and the table in `docs/CREDITS.md`.

## Where this folder lives

It was created in a Claude Code session's temporary workspace. Move it to a permanent
folder (and into git) before relying on it; deleting that session deletes the folder.

## Update 2026-11-21: approved palette, rounded lineup, brand bottle groups, design choices

- Applied the owner's approved palette: ivory `#F7F5F0`, stone `#E8E4DC`,
  taupe `#D8D1C5`, espresso `#292521`, olive script `#686A54`. Tokens,
  hero neutral defaults, header/footer and collection defaults are aligned.
  Small Dawn change: scheme-1 values in `config/settings_data.json` match it.
- Header colours are editable. 2026-11-22: the owner asked for the original look
  back: the header bar is **transparent** (no band, no line) on every page and only
  its white boxes float; the menu icon unrolls the boxed links. "Box colour"
  (`background_color`, white) colours the boxes and panels; "Header background
  follows the page" (blend) is on again so inner pages show no band (the header
  takes the colour of the section under it); no bottom line.
  Dark adaptation is off in the group to keep this palette stable; both existing
  adaptive options remain available.
- Bottle lineup: smaller heading, script separated from capitals, 5% overlap,
  bottom corners 40px desktop / 28px phone and a soft offset shadow. Background,
  script colour, surrounding colour, radii, shadow toggle and phone bottle width
  are editable. `pl-surround` provides the taupe behind the curved corners.
- Shop by brand: three editable image pickers per tile, with optional fallback
  to the collection's first three product photos. Groups stay visible on desktop
  and phone. The home template references 30 Shopify Files images.
- Brand cut-outs rechecked after the owner spotted box fragments: use standalone
  bottle shots where packaging overlaps; remove detached packaging strips in
  `dev/tools/prepare-brand-tiles.mjs`. No product labels have been regenerated.
  Original photos, selected alternatives and crop rectangles are in
  `dev/source-photos/brand-tiles/sources.json`; images/rights: CREDITS.md.
- The owner requested **10 compact notes ideas** and **10 Why Sangyó ideas**.
  Previews: `dev/notes-ideas.html` and `dev/why-ideas.html`, linked to each other;
  Desktop/Phone toggles and working tabs/accordions. The selected idea is in the
  URL hash. These are proposals: the existing journey and Why section are still
  the live theme versions until the owner picks an option.
- Build choices after rendering: `python3 dev/tools/build-design-ideas.py`. It
  reads the current Why copy and the current product preview's notes; no new
  fragrance-note or performance claims were introduced.
- Validation: static preview rendered; all 20 design layouts checked at desktop
  and 390px, with no horizontal overflow or broken images. Whole-theme lint
  remains the documented 14 baseline findings; schemas pass.

## Fix 2026-11-22: first sync to the live store (eau-de-s-a-m-y-o.myshopify.com)

The store is connected to GitHub (AngeloMig/eud-de-samyo, branch `main`) through
Online Store → Themes → Connect from GitHub. The first sync rejected 9 files: Shopify
allows **at most 50 characters in a select option's label**, and perfume-header
(`logo_style`), perfume-hero (`label_style`), perfume-showcase (`notes_style`) and
perfume-footer (`wordmark_style`) had longer ones. Those four sections failed, and with
them `header-group.json`, `footer-group.json` and `templates/index.json`, which refer to
them, so the homepage showed a 404. The labels are shortened, and
`scripts/check-schema.js` now fails on any plain option label over 50 characters.
Sync errors are under the theme's GitHub chip → View logs.

## Update 2026-11-22: Webflow-inspired perfume footer

- GitHub connection verified: origin is `AngeloMig/eud-de-samyo`; local `main`
  matched GitHub `main` at `1f2d657` before this work. GitHub's default branch is
  still `angelo/samyo-theme` (at `80ff089`), distinct from the Shopify-connected
  `main` branch. No remote settings were changed.
- New local branch: `codex/perfume-footer-redesign`. These changes have not been
  committed or pushed, so they have not triggered Shopify's GitHub sync.
- `perfume-footer` now offers **Scent blotters** and **Original** designs. The
  footer group selects Scent blotters. New invitation/newsletter copy is editable.
- The new layout pairs large editorial type and three ingredient sampling papers
  on the left with the newsletter and menu columns on the right. Three `scent`
  blocks expose the label, collection URL, tint, bundled ingredient and optional
  image. Bundled lemon/cinnamon/vanilla use the existing credited cut-outs.
- Native Shopify customer/newsletter form, error/success output, dynamic menus,
  payment types and Back to top remain. Added invalid-email interception and fixed
  duplicate accessible names from rolling text. No fake signup-success state.
- On phones, Shop/Help use native details/summary disclosures; the editor can turn
  collapsing off. Without JS the menus remain open. All phone links/buttons meet
  44px targets. New layout avoids the old under-page reveal and keeps the wordmark
  visible if JS fails. Original retains its reveal option.
- Review: `dev/footer-new.html` and `dev/footer-original.html`, generated by
  `dev/render-preview.mjs`, link to each other. Home/collection/product previews
  also use the new footer.
- Inspiration research (layout references only; no template code or photos copied):
  https://webflow.com/made-in-webflow/footer
  https://webflow.com/templates/html/scent-beauty-website-template
  https://webflow.com/made-in-webflow/website/willey-fragrance-117c29e2ec57384aa0230d
- Validation: static renderer and schema rules pass; theme check retains the
  documented 14 baseline findings. Desktop, tablet and 320/390px overflow/touch
  checks pass. Native invalid-email handling and Back to top focus were checked.
  Real Shopify newsletter submission still needs a store preview check.

## Update 2026-11-22: remove footer scent strips

- Owner rejected the three scent-family papers in the footer. Removed their
  rendered markup, schema blocks, preset/group entries and CSS. The new footer
  design is labelled Editorial; invitation, scent finder, newsletter, menus and
  large `eau de sangyó` wordmark remain.
- Owner asked for 10 animation ideas specifically for the footer wordmark. Ideas
  are advisory pending a choice; no new wordmark animation has been selected.
- This checkout was already on `angelo/rose-centre` with other changes in progress;
  unrelated brand-grid and homepage changes were preserved.

## Update 2026-11-22: ten footer wordmark animation previews

- `dev/footer-motion.html` compares the 10 requested ideas: spritz reveal, letter
  rise, gentle breath, scroll unveil, prefix first, accent flourish, centre outward,
  perspective tilt, magnetic hover and outline to ink.
- Uses the actual rendered footer wordmark/fonts. Controls: replay, wordmark-only
  or full-footer context, desktop/390px phone sizing, and reduced-motion simulation.
  Normal playback also honours the OS reduced-motion preference. All entrances
  are finite; the magnetic option additionally follows a mouse pointer.
- Everything for these studies is under `dev/`; no animation has been selected or
  added to the Shopify footer. No libraries, new photos or generated logos.
- `dev/tools/build-footer-motion.mjs` generates the gallery and its 10 pages from
  `dev/footer-new.html`; it also runs automatically in `dev/render-preview.mjs`.
  Standalone rebuild: `node dev/tools/build-footer-motion.mjs` after rendering.
- Validation: all ten played/settled on desktop and 390px without overflow or
  hidden final lettering; all ten stayed static under reduced-motion simulation.
  Replay, full-footer scroll entrance and actual magnetic pointer response checked.
  Extra space preserves the wordmark's descender and accent. JS syntax checks pass.

## Update 2026-11-22: selected signature and perfume hover

- Owner chose footer animation **5, Prefix first**, then requested a recessed 3D
  hover and a perfume-related treatment. The local footer now uses #5 once on
  entering view. Hover blends the ink into a debossed finish, with one short,
  upward-drifting atomiser mist. Moving away restores the ink. No continuous loop.
- Theme editor settings control entrance, engraved finish, engraving depth and
  perfume mist. The decorative duplicate lettering is inside the existing
  aria-hidden wordmark. Default text stays visible without JS; reduced motion
  skips entrance/mist and changes the hover finish without movement.
- `dev/footer-signature.html` previews the selected production code; Replay and
  Preview perfume hover are local-only controls, including for touch review.
  `dev/footer-new.html` shows it in the full footer. The original ten studies turn
  off production effects to avoid double playback. Renderer rebuilds all pages.
- Validation: renderer, JS syntax and section schemas pass; theme check retains
  the same 14 findings. The 320px and 390px previews fit without horizontal
  overflow; entrance, engraved finish, reset and temporary mist cleanup checked.
- Still local on `angelo/rose-centre`; no commit, push or Shopify sync performed.

## Update 2026-11-22: ten perfume hover directions

- Owner requested 10 perfume-related hover ideas for the footer signature.
  `dev/footer-hover.html` compares atomiser engraving, scent trails, evaporation,
  amber infusion, bottle-glass refraction, blotter impression, fragrance ripples,
  top/heart/base impressions, liquid signature and accent spritz.
- Each study retains entrance #5. Try hover supports touch/keyboard review;
  pointer hover, entrance replay, full-footer context, phone sizing and reduced
  motion simulation are available. Effects are finite and clear on exit/reset.
- All new directions live under `dev/`; the selected production treatment stays
  unchanged. No new product images, fragrance claims or animation libraries.
- `dev/tools/build-footer-hover.mjs` generates the gallery and its 10 pages from
  the actual rendered footer. It runs inside `dev/render-preview.mjs`.
- Validation: all ten play and reset with visible lettering and no leftover
  decorative nodes; all ten fit the 390px preview; reduced-motion simulation
  creates no animations or temporary artwork. Renderer, JS syntax and schemas pass.

## Update 2026-11-25: product sticky bar at the bottom

- The product page's sticky "name · size · price · Add to bag" bar (`.pp-sticky`,
  assets/perfume-product.css + bindSticky in perfume-product.js) now sits at the
  bottom centre of the screen on desktop too (was in the header row, where it covered
  the navigation; owner). Phones unchanged (full-width bottom bar).

## Update 2026-11-25: Try trio vial cards + pricing plan (owner: solo = +35%)

- Vial cards in the Try trio now show "In trio ₱… save ₱…" (when the section discount
  is above 0) and a "Solo" row with the 1/2/5 ml prices (hidden on phones). Cards grow
  with their content and share the row height, so long names never spill out.
- Owner rule (replaces the 30% note above): a vial bought **solo costs 35% more** than
  in a trio → trio discount **26%** (1 − 1/1.35 = 25.9%). Needs, in Shopify: an
  automatic 26% discount for 3+ vials, 1/2/5 ml variant prices = solo prices, the
  product page showing those sizes (main section → Sizes block → turn off "Hide decant
  sizes sold only in sets"), and the section + builder set discounts set to match.
  Pending the owner's go-ahead (see chat 2026-11-25).

## Update 2026-11-25 (later): new decant pricing is live in Shopify

- Done in Shopify admin with the owner's go-ahead: every 1/2/5 ml variant of the 10
  perfumes raised 35% (rounded to ₱5) = the solo price; 10 ml and bottles unchanged.
- Discounts (automatic, don't combine; Shopify gives the best one): **Try trio · 26% off**
  (1 and 2 ml variants, min 3 items, new) and **Six-vial set · 30% off** (was 10%, min 6).
  Note: they count vials in the bag, not sets, so any 3+ small vials get 26%.
- Theme matched: Try trio section discount 26; builder sets Try/Wear trio 26% ("26% off"
  badge), Discovery/Wardrobe six 30%; product page now sells 1/2/5 ml solo
  (variant picker `hide_set_sizes` = false in templates/product.json).
- Try trio cards: the solo list is gone; "1 ml · ₱410" with a tiny green "−₱…" (what it
  saves in a trio). Grid stays 6 across down to 560px, 4 across on phones.
- Product page: when a solo 1 ml or 2 ml vial is chosen, a line under the sizes shows
  that vial's price in a trio and in six, with "Build a trio →" (builder,
  `?set=3x<size>&scent=<handle>`). Sizes block settings: show_set_nudge, trio_discount
  (26), six_discount (30), nudge_text, nudge_link. One `<p data-pp-nudge="<variant id>">`
  per small size; perfume-product.js `showNudge()` shows the chosen one.
- Try trio grid (owner, later): tiles 76 × 101 px (64 px on phones, 5 across), sorted
  lowest to highest vial price (JS), pop-up shown whenever there's a mouse/trackpad
  (`any-hover`), any width; pop-up's set column only for the sizes in `set_sizes`
  (default "1, 2"), others "—".
- Pricing correction (owner, same night): 1 ml and 2 ml solo prices = original price
  ÷ 0.7, rounded up to ₱5, so a six-vial set (30%) never goes below the original
  ("base") price; trio (26%) sits just above it. 5 ml stays at original × 1.35.
  Current 1/2 ml: DHI 525/975, Eros 265/460, Oud Wood 880/1690, Sauvage 515/960,
  SWYI 440/800, Terre 275/480, The One 265/460, Uomo 410/750, Wood Sage 440/800,
  Y 490/905.
- Try trio "You save" now shows the % too: "You save ₱143 (26%)".
- Builder scent cards (owner): for a set with a discount, each perfume shows its price
  in that set, the solo price struck through, and a green tag "Save ₱… · 26%"
  (setting `less_label`). Sets without a discount show the plain vial price as before.
- Builder scent cards (owner, 2026-11-26): a small "For men / For women / Unisex" tag on
  the photo's top-left corner. Source, in order: product tag `men` / `women` / `unisex`
  (also "for men"/"for women"), else Shopify's Target gender category metafield
  (`shopify.target-gender`; both genders = Unisex). No data → no tag. Labels are
  section settings (for_men_label, for_women_label, for_unisex_label).

## Update 2026-11-26: decant builder ideas 1, 6, 10 (owner picks)

- **Picked = highlighted (1):** picked scents no longer blur/fade; they get an ink
  outline, the photo grows 5%, and a number badge (`[data-num]`) matching their vial in
  the tray (hidden when repeats are allowed, where the "× n" count shows instead).
- **Phone drawer (6):** at ≤989px the tray is a fixed dark drawer at the bottom: a bar
  (`[data-bar]`) with a vial per slot (amber when filled), the total, "n of total
  picked" and "Your vials ⌄"; tapping opens the tray body (`[data-tray-body]`, inert
  while closed, Esc closes). The section keeps 96px extra bottom padding so content
  isn't hidden. Desktop unchanged (sticky tray).
- **Quick fill (10):** buttons above the scents: Lowest price, One of each brand
  (random per brand, then cheapest), Surprise me (random). Settings: show_fills,
  fills_label, fill_*_label (empty hides one), filled_label, bar_count_label.

### Decant builder: compact tiles (owner, 2026-11-26)
- Builder idea 05: `perfume-vial-picker` setting **Scent cards** (`card_style`, default
  `compact`) adds `.pvp--compact`: 84px photo-only tiles like the Try trio grid (4 across on
  phones). The real Add/Remove button is stretched over each tile, so all toggle, blocked-tip
  and aria logic is unchanged. With a mouse a pop-up follows the pointer (vendor, gender tag,
  name, set price / struck solo / Save tag, "Click to add / take it out"); touch screens get a
  short name + price caption instead. Choose **Full cards** to get the old layout back.
- Pop-up note pictures (take 02, owner 2026-11-26): setting `pop_notes` (default on).
  Each tile carries a `<template data-notes>` with up to five of the perfume's notes
  (profile metaobject first, else `fragrance.top/middle/base_notes`; the note's own image,
  else `perfume-note-art`). The pictures rest on the bottom edge of the pop-up photo with the
  names below; they pop in one by one and the photo cross-fades when moving tile to tile.
  Perfumes without notes show just the photo. Notes are still empty in Shopify (2026-11-26).
- Men / Women / Unisex filter + tile labels (owner 2026-11-26): setting `show_gender_filter`
  (labels gf_*). A "Show" chip row above Quick fill, with counts; buttons with no perfumes hide.
  Filtering hides every other tile, picked ones too (they stay in the tray) and keeps the tile size fixed; Quick fill
  then fills from that group. Each compact tile shows a tiny coloured label (For men / women
  / unisex) from the same tags (men, women, unisex) or Shopify's Target gender.
- Notes data (2026-11-26): `fragrance.top_notes / middle_notes / base_notes` are created on the
  live store as **lists of single line text** (not metaobjects; ~54 note entries by hand was
  too slow). Every notes reader now accepts plain text (`x.name.value | default: x`), and
  `perfume-note-art` maps free text to a picture key. Entered from brand-published pyramids
  (sources in the chat / docs/CREDITS.md note); Bleu de Chanel skipped (not a decant yet).
- Builder tidy-up (owner 2026-11-26): the Show filter and the "See the vials at actual size"
  button are off by default now (settings `show_gender_filter`, `show_size_guide`; both still
  work if switched on). The pre-fill note is a small one-line hint (no box). Tiles show a
  ♂ / ♀ / unisex icon (blue / rose / gold) instead of the text tag; the pop-up shows icon +
  label.
- Notes entered 2026-11-26 (Shopify bulk editor). Top / Heart / Base, from brand pages or
  brand-supplied retailer copy (Sephora, Lookfantastic, Ulta, John Lewis, Harrods):
  Light Blue: Sicilian lemon, Granny Smith apple, Bluebell / Jasmine, Bamboo, White rose / Cedarwood, Amber, Musk.
  Bright Crystal: Yuzu, Pomegranate, Iced accord / Peony, Magnolia, Lotus flower / Plant amber, Musk, Mahogany.
  Eros EDT: Mint, Green apple, Lemon / Tonka bean, Ambroxan, Geranium / Vanilla, Vetiver, Oakmoss, Cedarwood.
  The One for Men EDP: Tarocco orange, Basil, Bergamot / Clary sage, Orange blossom, Lavender / Tobacco, Amber, Cedarwood.
  Terre d'Hermès EDT: Orange, Grapefruit / Pepper, Flint / Cedar, Vetiver, Patchouli.
  Uomo Born in Roma EDT: Violet leaf, Ginger, Citron / Clary sage, Peppermint, Mineral salt / Vetiver, Guaiac wood, Leather.
  Stronger With You Intensely: Pink pepper, Chestnut / Lavender, Sage / Vanilla, Amberwood.
  Wood Sage & Sea Salt: Ambrette seed / Sea salt / Sage.
  Y EDP: Apple, Bergamot, Ginger / Sage, Juniper, Geranium / Tonka bean, Amberwood, Olibanum.
  Sauvage EDP (Dior lists only these): Calabrian bergamot / (none) / Vanilla, Patchouli.
  Dior Homme Intense: Lavender / Iris, Ambrette, Pear / Virginia cedar, Vetiver.
  Oud Wood: Rosewood, Cardamom, Pink pepper / Oud, Sandalwood, Vetiver / Tonka bean, Amber, Patchouli.
  Bleu de Chanel: not entered (no decants yet).
- Phones (owner 2026-11-26): tiles stay the desktop size on every viewport (no captions).
  On touch the first tap opens the pop-up as a card with "Add to set / Take it out" and ×
  (capture-phase click on the tile, so the real toggle runs only from the card). The open
  drawer keeps "Add set to bag" sticky at its bottom, and once the set is full the closed bar
  shows an "Add to bag" button (setting `bar_add_label`).
- Phone overflow fix (2026-11-26): the hidden `.pvp__tip` tooltips stuck out past the right
  edge and made phone pages ~28px wider, pushing the drawer off-screen. They're hidden for
  compact tiles now (the pop-up / tap card says the same). `.pcd` (cart drawer) also clips
  its parked panel. Quick fill is a compact one-line row (34px pills; 44px on phones, label
  hidden there).
- Header on scroll (owner 2026-11-26): tried a logo / links tuck while scrolling; owner removed it, so nothing in the header moves on scroll.
- Logo fade (owner, idea 07 from the logo-backdrop ideas, 2026-11-26): `.ph::before` is a
  cream radial fade in the top-left corner only (behind the logo), shown once scrolled past
  40px (`.is-down`), hidden over dark sections (`.is-on-dark`). Setting `logo_backdrop`: blur (default, idea 10, owner) / fade / none.
- Try trio pop-up = builder pop-up (owner 2026-11-26): big photo with note pictures on its
  edge, names line, brand + ♂/♀/unisex pill, name, set price / struck solo / "Save ₱ · %".
  Tiles get the gender icon too. New shared snippet `perfume-scent-extras` (gender + notes
  template) — same rules as the builder. Touch (or a touch tap on a hybrid laptop): the
  first tap opens the pop-up as a card with "Add to trio / Take it out" and ×; the old
  size table is gone. Settings: pop_add_tap_label, pop_remove_tap_label, pop_save_label,
  per_vial_label, for_*_label.
- Home page (owner 2026-11-26): tried the full builder on the home page; owner chose the teaser instead. Order now: hero, brands, showcase, **decants teaser**, shop_brands, **families (Shop by scent)**, why, journal, faq. The builder lives only on the Build your set page.
- Decant pop-up (owner 2026-11-26, teaser idea 01 "Price first"): `sections/perfume-decant-pop`
  in the footer group (+ assets/perfume-decant-pop.css/.js). Opens 30 s after load or at 50% scroll depth, whichever first, never before 8 s (settings); blurred backdrop;
  then after closing shows a floating "Try 3 scents · from ₱…" button bottom-left that
  reopens it; won't auto-open again for 7 days (localStorage key `pf-dpop-<campaign>`; change
  "Campaign name" to show it to everyone again). Price = cheapest 3 available 1 ml vials −
  set discount (26%), so it matches the builder. Hidden on the cart and the builder page;
  waits while the cart drawer is open; Esc / scrim / × close; focus trapped; reduced-motion
  safe; floats above the product sticky bar on phones.
- Home decants teaser prices are typed by hand (perfume-decants bundle blocks). Updated
  2026-11-26 to the builder's current from/up-to prices and 26% / 30% badges; update them
  again whenever 1/2/5/10 ml prices change.
