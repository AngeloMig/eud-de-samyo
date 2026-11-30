/* Local design preview only: in-memory bag. No Shopify cart, storage or checkout. */
(() => {
  const SOLO = { 1: 51500, 2: 96000, 5: 210000, 10: 306500 }; // centavos (preview prices)
  const PCT = { 3: 26, 6: 30 };
  const NAMES = { 1: ['Try trio', 'Discovery six'], 2: ['Wear trio', 'Wardrobe six'] };
  const FREE = 1000000;
  const peso = (c) => `₱${(c / 100).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const $ = (id) => document.getElementById(id);
  const popup = $('setPopup');
  const bag = $('bag');
  const state = { lines: [], count: '3', offerSize: null, dismissed: false, opener: null };

  // Both offers (popup + drawer) share one trio/six choice.
  function renderOffers() {
    const size = state.offerSize || 1;
    const solo = SOLO[size];
    const paid = solo - Math.round((solo * PCT[state.count]) / 100);
    const t = {
      paid: peso(paid), save: peso(solo - paid), solo: peso(solo), pct: `${PCT[state.count]}%`,
      set: state.count === '3' ? 'trio' : 'six', more: `${state.count - 1} more`, size: `${size} ml`,
      trioName: NAMES[size][0], sixName: NAMES[size][1],
    };
    document.querySelectorAll('[data-offer]').forEach((offer) => {
      offer.dataset.count = state.count;
      offer.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t[el.dataset.t]; });
      offer.querySelectorAll(`input[value="${state.count}"]`).forEach((input) => { input.checked = true; });
      offer.querySelectorAll('[data-build]').forEach((a) => { a.href = `vial-picker.html?set=${state.count}x${size}&scent=dior-sauvage-eau-de-parfum`; });
    });
  }

  function renderBag() {
    const total = state.lines.reduce((sum, l) => sum + SOLO[l.size] * l.qty, 0);
    const count = state.lines.reduce((sum, l) => sum + l.qty, 0);
    $('headerCount').textContent = count;
    $('bagCount').textContent = count;
    $('subtotal').textContent = peso(total);
    $('shipText').innerHTML = total >= FREE ? 'Free standard delivery unlocked'
      : `<strong>${peso(FREE - total)}</strong> away from free standard delivery after discounts`;
    $('shipFill').style.width = `${Math.min(100, (total / FREE) * 100)}%`;
    $('lines').innerHTML = state.lines.map((l, i) => `<li class="line"><img class="line-img" src="shop-images/samyo-dior-sauvage-edp.webp" alt="Dior Sauvage Eau de Parfum" width="72" height="72">
      <div class="line-info"><p class="line-brand">Dior</p><p class="line-name">Sauvage Eau de Parfum</p><p class="line-variant">${l.size} ml</p>
      <div class="qty" role="group" aria-label="Quantity of Sauvage ${l.size} ml"><button type="button" data-qty="${i}" data-step="-1" aria-label="One fewer">−</button><output>${l.qty}</output><button type="button" data-qty="${i}" data-step="1" aria-label="One more">+</button></div></div>
      <p class="line-price">${peso(SOLO[l.size] * l.qty)}</p></li>`).join('');
    $('bagEmpty').hidden = count > 0;
    // Offer only while an eligible loose 1 ml / 2 ml vial is in the bag.
    const eligible = state.lines.filter((l) => l.size <= 2);
    if (!eligible.some((l) => l.size === state.offerSize)) state.offerSize = eligible.at(-1)?.size || null;
    $('bagOffer').hidden = !state.offerSize || state.dismissed;
    renderOffers();
  }

  function openBag() {
    renderBag();
    if (!bag.open) bag.showModal();
    bag.querySelector('.d-close').focus();
  }

  $('addVial').addEventListener('click', (e) => {
    state.opener = e.currentTarget;
    const size = Number(document.querySelector('input[name=size]:checked').value);
    const line = state.lines.find((l) => l.size === size);
    if (line) line.qty += 1; else state.lines.push({ size, qty: 1 });
    if (size <= 2) {
      state.offerSize = size;
      state.dismissed = false; // a new eligible add brings the offer back
      renderBag();
      $('popAdded').textContent = `Sauvage ${size} ml`;
      popup.showModal();
      popup.querySelector('input:checked').focus();
    } else {
      openBag();
    }
  });

  // Closing the popup in any way (×, "No thanks", Escape, backdrop) opens the bag.
  // Explicit functions, not the async dialog "close" event, so the order is fixed.
  function closePopup() {
    if (popup.open) popup.close();
    openBag();
  }
  function closeBag() {
    if (bag.open) bag.close();
    (state.opener || $('openBag')).focus();
  }
  popup.querySelectorAll('[data-pop-close]').forEach((b) => b.addEventListener('click', closePopup));
  bag.querySelectorAll('[data-bag-close]').forEach((b) => b.addEventListener('click', closeBag));
  popup.addEventListener('cancel', (e) => { e.preventDefault(); closePopup(); });
  bag.addEventListener('cancel', (e) => { e.preventDefault(); closeBag(); });
  popup.addEventListener('click', (e) => { if (e.target === popup) closePopup(); });
  bag.addEventListener('click', (e) => { if (e.target === bag) closeBag(); });

  document.addEventListener('change', (e) => {
    if (e.target.matches('input[name$="-set"]')) { state.count = e.target.value; renderOffers(); }
    if (e.target.matches('input[name=size]')) $('productPrice').textContent = peso(SOLO[e.target.value]);
  });
  $('lines').addEventListener('click', (e) => {
    const b = e.target.closest('[data-qty]');
    if (!b) return;
    const line = state.lines[b.dataset.qty];
    line.qty += Number(b.dataset.step);
    if (line.qty < 1) state.lines.splice(b.dataset.qty, 1);
    renderBag();
    (bag.querySelector(`[data-qty="${b.dataset.qty}"][data-step="${b.dataset.step}"]`) || bag.querySelector('.d-close')).focus();
  });
  bag.querySelector('[data-offer-dismiss]').addEventListener('click', () => {
    state.dismissed = true;
    renderBag();
    bag.querySelector('.d-checkout').focus();
  });
  bag.querySelectorAll('[data-preview-only]').forEach((b) => b.addEventListener('click', () => { $('bagStatus').textContent = 'Preview only: no order has been placed.'; }));
  $('openBag').addEventListener('click', (e) => { state.opener = e.currentTarget; openBag(); });
  renderBag();
})();
