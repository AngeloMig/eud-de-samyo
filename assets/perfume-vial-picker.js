/* Vial picker (sections/perfume-vial-picker.liquid): choose a set, fill its vials
   with scents, add it to the bag. Each perfume has its own price per vial size (its
   size variants); the set costs the vials picked, added up. After Add set to bag the cart drawer opens
   (perfume:cart-open), as everywhere else in the theme. */
(() => {
  const SET_ID = () => Math.random().toString(36).slice(2, 6);

  function init(root) {
    if (root.dataset.pvpInit) return;
    root.dataset.pvpInit = '1';
    root.classList.add('pvp-ready');

    const t = (k) => root.dataset['t' + k] || '';
    const repeats = root.dataset.repeats === 'true';
    const currency = root.dataset.currency || 'PHP';
    let fmt;
    try {
      fmt = new Intl.NumberFormat(document.documentElement.lang || 'en-PH', { style: 'currency', currency });
    } catch (e) {
      fmt = { format: (n) => n.toFixed(2) };
    }
    let fmt0;
    try {
      fmt0 = new Intl.NumberFormat(document.documentElement.lang || 'en-PH', { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 0 });
    } catch (e) {
      fmt0 = fmt;
    }
    // Whole pesos without ".00"; centavos only when there are some (e.g. ₱814.50).
    const esc = (x) => String(x || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const money = (cents) => (Math.round(cents) % 100 === 0 ? fmt0 : fmt).format(cents / 100);

    const setInputs = [...root.querySelectorAll('.pvp__set input')];
    const list = root.querySelector('[data-scents]');
    const scents = [...root.querySelectorAll('[data-scent]')];
    const slotsEl = root.querySelector('[data-slots]');
    const statusEl = root.querySelector('[data-status]');
    const setNameEl = root.querySelector('[data-set-name]');
    const totalEl = root.querySelector('[data-total]');
    const submit = root.querySelector('[data-submit]');
    const form = root.querySelector('[data-form]');
    const barEl = root.querySelector('[data-bar]');
    const trayBody = root.querySelector('[data-tray-body]');
    const mq = matchMedia('(max-width: 989px)');
    if (!setInputs.length || !slotsEl) return;
    const stepConfig = root.querySelector('[data-vial-steps]');
    let steps = null, cartBusy = false;

    // Each scent's vials: { "1": { id, price, available }, ... }
    scents.forEach((li) => {
      li._vials = {};
      (li.dataset.vials || '').split(';').forEach((entry) => {
        const [size, id, price, available] = entry.split(':');
        if (size && id) li._vials[size] = { id: Number(id), price: Number(price), available: available === 'true' };
      });
    });
    const vialOf = (li, size) => {
      const v = li._vials[size];
      return v && v.available ? v : null;
    };

    // picks: [{ li, name }]
    let picks = [];
    const current = () => setInputs.find((i) => i.checked) || setInputs[0];

    // ?set=3x1 opens with that set chosen.
    const wanted = new URLSearchParams(location.search).get('set');
    const match = wanted && setInputs.find((i) => i.value === wanted);
    if (match) match.checked = true;

    const discountOf = (input) => (parseInt(input.dataset.discount, 10) || 0) / 100;
    const afterDiscount = (cents, input) => cents - Math.round(cents * discountOf(input));
    // Total of a set of vial prices, the way it is shown: cheapest/dearest different
    // scents (or one scent repeated when repeats are allowed).
    function setRange(input) {
      const size = input.dataset.size;
      const count = parseInt(input.dataset.count, 10) || 1;
      const prices = scents.map((li) => vialOf(li, size)).filter(Boolean).map((v) => v.price).sort((a, b) => a - b);
      if (!prices.length) return null;
      const pick = (list) => Array.from({ length: count }, (_, i) => list[i % list.length]).reduce((a, b) => a + b, 0);
      const lo = repeats ? prices[0] * count : pick(prices);
      const hi = repeats ? prices[prices.length - 1] * count : pick(prices.slice().reverse());
      return [afterDiscount(lo, input), afterDiscount(hi, input)];
    }

    // Set cards: the lowest and highest price for that set.
    setInputs.forEach((input) => {
      const card = input.closest('.pvp__set');
      const lo = card.querySelector('[data-range-lo]');
      const hi = card.querySelector('[data-range-hi]');
      const r = setRange(input);
      if (!lo || !r) return;
      lo.textContent = (t('From') || '[price]').replace('[price]', money(r[0]));
      if (hi) {
        hi.hidden = r[0] === r[1];
        hi.textContent = (t('To') || '[price]').replace('[price]', money(r[1]));
      }
    });

    // Fill empty vials with the cheapest scents not yet picked, so a fresh set shows
    // its lowest price (the one on the set card).
    function prefill() {
      const set = current();
      const count = parseInt(set.dataset.count, 10) || 1;
      const size = set.dataset.size;
      picks = picks.filter((p) => vialOf(p.li, size)).slice(0, count);
      const free = scents
        .filter((li) => vialOf(li, size) && (repeats || !picks.some((p) => p.li === li)))
        .sort((a, b) => vialOf(a, size).price - vialOf(b, size).price);
      for (let i = 0; picks.length < count && free.length; i++) {
        const li = free[repeats ? 0 : i];
        if (!li) break;
        picks.push({ li, name: li.dataset.scent });
      }
    }

    const guide = stepConfig ? null : window.SangyoBuilderGuide?.(root, {
      list, items: () => scents, heading: list.closest('fieldset'),
      setTarget: root.querySelector('.pvp__sets'), dock: root.querySelector('.pvp__tray'),
      close: () => setOpen(false), review: () => setOpen(true), primary: () => submit.click(),
    });

    // Price you can follow (owner 2026-12-03, dev/builder-improve-10.html #4; all sizes):
    // when a scent goes in or out, "+₱196.10" / "−₱196.10" rises from its vial (phone steps
    // row, else the tray slot, else the total) and the totals count to the new amount.
    // A set change just records the new state. Nothing moves under reduced motion.
    const motionOff = window.matchMedia('(prefers-reduced-motion: reduce)');
    let fxLast = null, fxRaf = 0;
    const shown = (el) => el && el.getClientRects().length && (() => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })();
    function floatPrice(i, cents, sign) {
      const candidates = [
        steps?.active && root.querySelector('[data-steps-vials]')?.children[i],
        slotsEl.children[i],
        root.querySelector('[data-bar-total]'),
        totalEl,
      ];
      const anchor = candidates.find(shown);
      if (!anchor) return;
      const r = anchor.getBoundingClientRect();
      const chip = document.createElement('span');
      chip.className = `pvp__float${sign < 0 ? ' is-minus' : ''}`;
      chip.setAttribute('aria-hidden', 'true');
      chip.textContent = `${sign < 0 ? '−' : '+'}${money(cents)}`;
      chip.style.left = `${r.left + r.width / 2}px`;
      chip.style.top = `${r.top}px`;
      document.body.appendChild(chip);
      setTimeout(() => chip.remove(), 1200);
    }
    function countTo(from, to) {
      cancelAnimationFrame(fxRaf);
      const els = [totalEl, root.querySelector('[data-bar-total]'), root.querySelector('[data-steps-total]')]
        .filter((el) => el && el.textContent === money(to));
      if (!els.length) return;
      // Time from the first frame's own timestamp (not performance.now()), so the
      // count-up always finishes even when frame clocks differ (slow-mo capture).
      let t0 = null;
      const tick = (now) => {
        if (t0 === null) t0 = now;
        const f = Math.max(0, Math.min(1, (now - t0) / 450));
        const v = from + (to - from) * (1 - (1 - f) ** 3);
        els.forEach((el) => { el.textContent = money(f < 1 ? Math.round(v) : to); });
        if (f < 1) fxRaf = requestAnimationFrame(tick);
      };
      fxRaf = requestAnimationFrame(tick);
    }
    function priceFx(set, size, total) {
      const now = { set: set.value + '|' + size, lis: picks.map((p) => p.li), total };
      const before = fxLast;
      fxLast = now;
      if (!before || before.set !== now.set || before.total === total || motionOff.matches) return;
      // Compare as multisets (a set may allow the same scent twice).
      const left = [...before.lis];
      const added = [];
      now.lis.forEach((li, i) => { const k = left.indexOf(li); if (k >= 0) left.splice(k, 1); else added.push([li, i]); });
      const removed = left.map((li) => [li, before.lis.indexOf(li)]);
      const single = added.length + removed.length === 1;
      added.forEach(([li, i]) => floatPrice(i, single ? total - before.total : afterDiscount(vialOf(li, size).price, set), 1));
      removed.forEach(([li, i]) => floatPrice(i, single ? before.total - total : afterDiscount(vialOf(li, size).price, set), -1));
      countTo(before.total, total);
    }

    function draw(focusSlot) {
      const set = current();
      const count = parseInt(set.dataset.count, 10) || 1;
      const size = set.dataset.size;
      // Drop picks this size doesn't offer, and extras beyond the set.
      picks = picks.filter((p) => vialOf(p.li, size)).slice(0, count);
      const vialImg = root.getAttribute('data-vial-' + size);

      setNameEl.textContent = `${set.dataset.title} · ${count} × ${size} ml`;
      slotsEl.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const li = document.createElement('li');
        const pick = picks[i];
        li.className = 'pvp__slot' + (pick ? ' is-full' : '');
        li.innerHTML = `<span class="pvp__slot-vial"><img src="${vialImg}" alt="" width="40" height="160" loading="lazy"></span>
          <span class="pvp__slot-text"><span class="pvp__slot-n">${i + 1}</span><span class="pvp__slot-name"></span><span class="pvp__slot-up"></span></span>`;
        li.querySelector('.pvp__slot-name').textContent = pick ? pick.name : t('Empty');
        if (pick) {
          li.querySelector('.pvp__slot-up').textContent = money(vialOf(pick.li, size).price);
          const rm = document.createElement('button');
          rm.type = 'button';
          rm.className = 'pvp__remove';
          rm.setAttribute('aria-label', `${t('Remove')}: ${pick.name}`);
          rm.textContent = '×';
          rm.addEventListener('click', () => {
            picks.splice(i, 1);
            draw(i);
            if (steps?.active) steps.show(2);
          });
          li.appendChild(rm);
        }
        if (!pick && guide) {
          const choose = document.createElement('button'); choose.type = 'button';
          choose.className = 'pvp__slot-pick'; choose.setAttribute('aria-label', guide.label('empty'));
          choose.addEventListener('click', guide.browse); li.append(choose);
        }
        slotsEl.appendChild(li);
      }

      const full = picks.length >= count;
      statusEl.textContent = full
        ? t('Full')
        : t('Picked').replace('[n]', picks.length).replace('[total]', count);
      const removeLabel = t('Remove');
      const addLabel = root.dataset.tAddScent || '';

      // Scent cards: price per vial in this size, cheapest first.
      scents.forEach((li) => {
        const v = vialOf(li, size);
        const n = picks.filter((p) => p.li === li).length;
        const badge = li.querySelector('[data-count]');
        badge.hidden = n === 0 || !repeats;
        badge.textContent = '× ' + n;
        li.classList.toggle('is-picked', n > 0);
        // Its vial number in the tray (1, 2, 3), so card and tray match (owner).
        const num = li.querySelector('[data-num]');
        if (num) {
          const at = picks.findIndex((p) => p.li === li);
          num.hidden = repeats || at < 0;
          num.textContent = at < 0 ? '' : String(at + 1);
        }
        li.classList.toggle('is-off', !v);
        // With a set discount: the price in this set, the solo price struck through and
        // the % off, so the saving is obvious (owner). Without one: the vial price.
        const priceEl = li.querySelector('[data-vial-price]');
        const pct = Math.round(discountOf(set) * 100);
        if (!v) priceEl.textContent = t('Unavailable');
        else if (pct > 0) {
          const inSet = afterDiscount(v.price, set);
          priceEl.innerHTML = `${esc(t('PerVial').replace('[price]', money(inSet)).replace('[size]', size))} <s>${esc(money(v.price))}</s> <span class="pvp__off">${esc((t('Less') || 'Save [price] · [percent]%').replace('[price]', money(v.price - inSet)).replace('[percent]', pct))}</span>`;
          priceEl.setAttribute('aria-label', `${t('PerVial').replace('[price]', money(inSet)).replace('[size]', size)}, ${money(v.price)} on its own, ${money(v.price - inSet)} (${pct}%) less`);
        } else {
          priceEl.textContent = t('PerVial').replace('[price]', money(v.price)).replace('[size]', size);
          priceEl.removeAttribute('aria-label');
        }
        const btn = li.querySelector('[data-add]');
        const toggle = !repeats && n > 0;
        // Set full: the button stays reachable and explains itself instead of going dead.
        const blocked = !!v && !toggle && full;
        btn.disabled = !v;
        btn.toggleAttribute('aria-disabled', blocked);
        if (blocked) btn.setAttribute('aria-disabled', 'true');
        const tip = li.querySelector('[data-tip]');
        if (tip) {
          tip.hidden = !blocked;
          if (blocked) btn.setAttribute('aria-describedby', tip.id);
          else btn.removeAttribute('aria-describedby');
          if (!blocked) li.classList.remove('show-tip');
        }
        btn.classList.toggle('is-remove', toggle);
        btn.setAttribute('aria-label', `${toggle ? removeLabel : addLabel}: ${li.dataset.scent}`);
        btn.querySelector('[data-add-text]').textContent = toggle ? removeLabel : addLabel;
        btn.querySelector('[data-add-icon]').textContent = toggle ? '−' : '+';
      });
      if (list) {
        scents
          .slice()
          .sort((a, b) => {
            const va = vialOf(a, size);
            const vb = vialOf(b, size);
            if (!va || !vb) return va ? -1 : vb ? 1 : 0;
            return va.price - vb.price;
          })
          .forEach((li) => list.appendChild(li));
      }

      // Total = the vials picked, added up, less the set's discount.
      const sub = picks.reduce((a, p) => a + vialOf(p.li, size).price, 0);
      const pctOff = discountOf(set);
      const off = Math.round(sub * pctOff);
      const subLine = root.querySelector('[data-sub-line]');
      const offLine = root.querySelector('[data-off-line]');
      if (subLine && offLine) {
        subLine.hidden = offLine.hidden = !(pctOff && sub);
        root.querySelector('[data-sub]').textContent = money(sub);
        root.querySelector('[data-off]').textContent = '− ' + money(off);
        root.querySelector('[data-off-label]').textContent = t('Discount').replace('[n]', Math.round(pctOff * 100));
      }
      totalEl.textContent = money(sub - off);
      guide?.update({ count, full, total: money(sub - off), vial: vialImg,
        picks: picks.map(p => ({ name: p.name, image: p.li.querySelector('.pvp__scent-img img')?.src })) });
      submit.disabled = !full;

      // Phone bar: a little vial per slot (filled ones amber), the total and progress.
      if (barEl) {
        const vials = root.querySelector('[data-bar-vials]');
        vials.innerHTML = Array.from({ length: Math.min(count, 10) }, (_, i) => `<i class="${i < picks.length ? 'on' : ''}"></i>`).join('');
        root.querySelector('[data-bar-total]').textContent = money(sub - off);
        root.querySelector('[data-bar-n]').textContent = (t('Bar') || '[n] of [total] picked').replace('[n]', picks.length).replace('[total]', count);
        barEl.classList.toggle('is-full', full);
      }

      if (guide) syncGuideButton();
      steps?.update();
      priceFx(set, size, sub - off);
      if (focusSlot != null && !steps?.active) {
        const target = slotsEl.children[Math.min(focusSlot, slotsEl.children.length - 1)];
        const btn = target && target.querySelector('.pvp__remove');
        (btn || statusEl).focus();
      }
    }

    function toggleScent(li) {

        const count = parseInt(current().dataset.count, 10) || 1;
        // Picked already (one of each scent): this button removes it.
        if (!repeats && picks.some((p) => p.li === li)) {
          picks = picks.filter((p) => p.li !== li);
          draw();
          return;
        }
        if (picks.length >= count) {
          // Full: say what to do, and nudge the tray.
          statusEl.textContent = li.querySelector('[data-tip]')?.textContent.trim() || t('Full');
          li.classList.add('show-tip');
          clearTimeout(li._tipTimer);
          li._tipTimer = setTimeout(() => li.classList.remove('show-tip'), 2200);
          const tray = root.querySelector('.pvp__tray');
          if (tray) {
            tray.classList.remove('is-nudge');
            void tray.offsetWidth;
            tray.classList.add('is-nudge');
          }
          return;
        }
        picks.push({ li, name: li.dataset.scent });
        draw();
        const slot = slotsEl.children[picks.length - 1];
        if (slot) slot.classList.add('is-new');
    }
    scents.forEach(li => li.querySelector('[data-add]').addEventListener('click', () => toggleScent(li)));
    setInputs.forEach((i) => i.addEventListener('change', () => {
      if (!steps?.active) prefill();
      draw();
    }));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const set = current();
      const count = parseInt(set.dataset.count, 10) || 1;
      const size = set.dataset.size;
      if (picks.length < count || submit.disabled) return;
      // One line per perfume (same perfume twice = quantity 2), all marked with this set.
      // Visible on the order: "Set: Try trio · 3 × 1 ml". Hidden (_set): which set,
      // so two trios in one cart stay apart.
      const label = `${set.dataset.title} · ${count} × ${size} ml`;
      const setId = SET_ID();
      const byId = new Map();
      picks.forEach((p) => {
        const v = vialOf(p.li, size);
        byId.set(v.id, (byId.get(v.id) || 0) + 1);
      });
      const items = [...byId].map(([id, quantity]) => ({ id, quantity, properties: { Set: label, _set: setId } }));

      submit.disabled = true;
      cartBusy = true; steps?.update();
      try {
        const res = await fetch(`${root.dataset.cartAdd}.js`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ items }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.description || data.message || '');
        // Only replace the original loose vial AFTER the set was accepted.
        const upgrade = new URLSearchParams(location.search).get('upgrade');
        const notice = await window.SangyoCartSetOffer?.finish(upgrade, items, {
          cart: root.dataset.cart || '/cart', change: root.dataset.cartChange || '/cart/change',
        }) || '';
        // Same as every other Add to bag in the theme: tell the header, then open the
        // cart drawer. Without the drawer (turned off in the header), go to the cart page.
        if (typeof window.publish === 'function' && window.PUB_SUB_EVENTS?.cartUpdate) {
          window.publish(window.PUB_SUB_EVENTS.cartUpdate, { source: 'perfume-vial-picker', cartData: data });
        }
        document.dispatchEvent(new CustomEvent('cart:updated', { detail: data }));
        if (document.querySelector('perfume-cart-drawer')) {
          const first = (data.items || [])[0] || {};
          document.dispatchEvent(new CustomEvent('perfume:cart-open', { detail: { variant_id: first.variant_id || first.id, notice } }));
          statusEl.textContent = notice || t('Added') || 'Added to your bag.';
          submit.disabled = false;
        } else {
          location.href = root.dataset.cart || '/cart';
        }
      } catch (err) {
        statusEl.textContent = err.message || t('Error');
        statusEl.focus();
        submit.disabled = false;
      } finally {
        cartBusy = false; steps?.update();
      }
    });

    // Keep the tray clear of the sticky header (its height changes with the
    // announcement bar and screen size).
    const header = document.querySelector('perfume-header, .shopify-section-group-header-group');
    const placeTray = () => {
      if (!header) return;
      const h = Math.round(header.getBoundingClientRect().height);
      if (h > 0) root.style.setProperty('--pvp-sticky-top', `${h + 16}px`);
    };
    placeTray();
    window.addEventListener('resize', placeTray, { passive: true });
    if (header && 'ResizeObserver' in window) new ResizeObserver(placeTray).observe(header);

    statusEl.tabIndex = -1;
    // ?scent=<handle> (from a product page): that perfume goes in first, in a set
    // whose size it comes in. ?scent=a,b,c (a finished Try trio from a product page)
    // puts those perfumes in the vials in that order; any vial left over is filled as
    // usual.
    const wantedScents = (new URLSearchParams(location.search).get('scent') || '')
      .split(',').map((h) => h.trim()).filter(Boolean)
      .map((h) => scents.find((li) => li.dataset.handle === h)).filter(Boolean);
    const first = wantedScents[0];
    if (first) {
      if (!vialOf(first, current().dataset.size)) {
        const fit = setInputs.find((i) => vialOf(first, i.dataset.size));
        if (fit) fit.checked = true;
      }
      const size = current().dataset.size;
      const count = parseInt(current().dataset.count, 10) || 1;
      picks = [];
      wantedScents.forEach((li) => {
        if (picks.length >= count || !vialOf(li, size)) return;
        if (!repeats && picks.some((p) => p.li === li)) return;
        picks.push({ li, name: li.dataset.scent });
      });
    }
    // Compact tiles: a pop-up by the mouse with the scent's details (owner). On touch
    // (owner 2026-11-26) the first tap opens the same card with an Add / Remove button,
    // so phone shoppers see name, notes and price before adding.
    // Warm the note photos so the first pop-up shows them straight away (owner).
    const warm = () => root.querySelectorAll('template[data-notes]').forEach((tp) => tp.content.querySelectorAll('img').forEach((im) => { const i = new Image(); i.src = im.getAttribute('src'); }));
    if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 3000 }); else setTimeout(warm, 1500);
    if (root.classList.contains('pvp--compact')) {
      const pop = document.createElement('div');
      pop.className = 'pvp__pop';
      pop.setAttribute('aria-hidden', 'true');
      root.appendChild(pop);
      let popLi = null, lastLi = null;
      const fill = (li) => {
        const forEl = li.querySelector('.pvp__for');
        const btn = li.querySelector('[data-add]');
        const picked = li.classList.contains('is-picked');
        const blocked = btn.getAttribute('aria-disabled') === 'true';
        const act = picked ? t('PopRemove') : blocked ? (li.querySelector('[data-tip]')?.textContent.trim() || t('Full')) : t('PopAdd');
        const img = li.querySelector('.pvp__scent-img img');
        const notes = [...(li.querySelector('template[data-notes]')?.content.querySelectorAll('.pvp__pn') || [])];
        const noteArt = notes.length ? `<span class="pvp__pop-notes">${notes.map((n, i) => `<span class="pvp__pn${n.innerHTML.trim() ? '' : ' pvp__pn--txt'}" style="--i:${i}">${n.innerHTML.trim() || `<b>${esc(n.dataset.i || '')}</b>`}</span>`).join('')}</span>` : '';
        pop.classList.toggle('has-notes', notes.length > 0);
        pop.innerHTML = `${img ? `<span class="pvp__pop-img"><img src="${esc((img.srcset || '').split(',').pop().trim().split(' ')[0] || img.currentSrc || img.src)}" alt="">${noteArt}</span>` : ''}${notes.length ? `<p class="pvp__pop-names">${notes.map((n) => esc(n.dataset.name)).join(' · ')}</p>` : ''}<p class="pvp__pop-top"><span>${esc(li.dataset.vendor || '')}</span>${forEl ? `<span class="pvp__pop-for ${[...forEl.classList].find((c) => c.startsWith('pvp__for--')) || ''}">${forEl.innerHTML}</span>` : ''}</p>
          <p class="pvp__pop-n">${esc(li.dataset.scent)}</p>
          <p class="pvp__pop-p">${li.querySelector('[data-vial-price]').innerHTML}</p>
          ${pop.classList.contains('is-touch')
            ? `<div class="pvp__pop-row"><button type="button" class="pvp__pop-btn${picked ? ' is-remove' : ''}" data-pop-act${blocked && !picked ? ' disabled' : ''}>${esc(picked ? t('PopRemoveTap') || 'Take it out' : blocked ? act : t('PopAddTap') || 'Add to set')}</button><button type="button" class="pvp__pop-x" data-pop-x aria-label="Close">×</button></div>`
            : act ? `<p class="pvp__pop-act${picked || blocked ? ' is-muted' : ''}"><i aria-hidden="true">${picked ? '−' : blocked ? '!' : '+'}</i>${esc(act)}</p>` : ''}`;
      };
      const bounds = () => {
        const v = window.visualViewport;
        return { left: (v?.offsetLeft || 0) + 8, top: (v?.offsetTop || 0) + 8,
          right: (v?.offsetLeft || 0) + (v?.width || innerWidth) - 8,
          bottom: (v?.offsetTop || 0) + (v?.height || innerHeight) - 8 };
      };
      const fit = (x, y) => {
        const b = bounds();
        pop.style.maxHeight = `${Math.max(1, b.bottom - b.top)}px`;
        pop.style.translate = `${Math.max(b.left, Math.min(x, b.right - pop.offsetWidth))}px ${Math.max(b.top, Math.min(y, b.bottom - pop.offsetHeight))}px`;
      };
      let pointer = null;
      const place = (x, y) => {
        pointer = { x, y };
        const w = pop.offsetWidth, h = pop.offsetHeight, g = 16, b = bounds();
        let px = x + g, py = y + g;
        if (px + w > b.right) px = x - w - g;
        if (py + h > b.bottom) py = y - h - g;
        fit(px, py);
      };
      const show = (li, x, y) => {
        const wasOn = pop.classList.contains('is-on') && lastLi && lastLi !== li;
        popLi = li; lastLi = li; fill(li); pop.classList.add('is-on'); place(x, y);
        if (wasOn) { pop.classList.remove('is-swap'); void pop.offsetWidth; pop.classList.add('is-swap'); }
      };
      let hideT;
      const hide = () => { clearTimeout(hideT); hideT = setTimeout(() => { if (!popLi) pop.classList.remove('is-on'); }, 60); popLi = null; };
      scents.forEach((li) => {
        li.addEventListener('pointerenter', (e) => { if (!steps?.active && e.pointerType !== 'touch') show(li, e.clientX, e.clientY); });
        li.addEventListener('pointermove', (e) => { if (!steps?.active && popLi === li) place(e.clientX, e.clientY); });
        // The tap card (is-touch) stays until closed; only the hover card follows the pointer.
        li.addEventListener('pointerleave', () => { if (!pop.classList.contains('is-touch')) hide(); });
        const btn = li.querySelector('[data-add]');
        btn.addEventListener('focus', () => { if (steps?.active || !btn.matches(':focus-visible')) return; const r = li.getBoundingClientRect(); show(li, r.right - 6, r.top + 6); });
        btn.addEventListener('blur', () => { if (!pop.classList.contains('is-touch')) hide(); });
        btn.addEventListener('click', () => { if (popLi === li) requestAnimationFrame(() => { fill(li); if (pointer) place(pointer.x, pointer.y); }); });
      });
      window.addEventListener('scroll', () => { if (popLi && !pop.classList.contains('is-touch')) hide(); }, { passive: true });

      // Touch: tap = preview card; its button adds / removes.
      let lastPT = '', bypass = false, tapLi = null;
      const closeTap = () => { tapLi = null; popLi = null; pop.classList.remove('is-on'); setTimeout(() => { if (!tapLi) pop.classList.remove('is-touch'); }, 250); };
      const placeTap = (li) => {
        const r = li.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
        const x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8);
        const below = r.bottom + 8, above = r.top - h - 8;
        const dock = root.querySelector('.pvs__dock');
        const floor = innerHeight - (dock && dock.getClientRects().length ? dock.getBoundingClientRect().height + 8 : 90);
        const y = below + h < floor ? below : above > 8 ? above : Math.max(8, (floor - h) / 2);
        fit(x, y);
      };
      const openTap = (li) => {
        pop.classList.add('is-touch');
        const wasOn = pop.classList.contains('is-on') && tapLi && tapLi !== li;
        tapLi = li; popLi = li; lastLi = li; fill(li); pop.classList.add('is-on'); placeTap(li);
        if (wasOn) { pop.classList.remove('is-swap'); void pop.offsetWidth; pop.classList.add('is-swap'); }
      };
      if ('ResizeObserver' in window) new ResizeObserver(() => {
        if (!popLi || !pop.classList.contains('is-on')) return;
        if (pop.classList.contains('is-touch')) placeTap(popLi);
        else if (pointer) place(pointer.x, pointer.y);
      }).observe(pop);
      const reposition = () => {
        if (!popLi) return;
        if (pop.classList.contains('is-touch')) placeTap(popLi);
        else if (pointer) place(pointer.x, pointer.y);
      };
      window.addEventListener('resize', reposition, { passive: true });
      window.visualViewport?.addEventListener('resize', reposition, { passive: true });
      scents.forEach((li) => {
        li.addEventListener('pointerdown', (e) => { lastPT = e.pointerType; }, true);
        li.addEventListener('click', (e) => {
          // Phone/tablet steps: every tap or click opens this card beside the perfume
          // (perfume-vial-steps.js keeps its dialog for the keyboard).
          if (bypass || !e.target.closest('[data-add]')) return;
          if (steps?.active ? e.detail === 0 : lastPT !== 'touch') return;
          e.stopPropagation(); e.preventDefault();
          if (tapLi === li && pop.classList.contains('is-on')) closeTap(); else openTap(li);
        }, true);
      });
      pop.addEventListener('click', (e) => {
        if (e.target.closest('[data-pop-x]')) { closeTap(); return; }
        if (!e.target.closest('[data-pop-act]') || !tapLi) return;
        const li = tapLi;
        bypass = true; li.querySelector('[data-add]').click(); bypass = false;
        closeTap();
      });
      document.addEventListener('pointerdown', (e) => {
        if (tapLi && !pop.contains(e.target) && !e.target.closest('.pvp__scent')) closeTap();
      });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && tapLi) closeTap(); });
      window.addEventListener('scroll', () => { if (tapLi) placeTap(tapLi); }, { passive: true });
    }

    // One mobile dock: choose missing scents, then add the complete set.
    const barAdd = root.querySelector('[data-bar-add]');
    function syncGuideButton() {
      if (!barAdd) return;
      if (!guide) { barAdd.hidden = submit.disabled; return; }
      barAdd.hidden = false;
      const st = guide.state;
      if (!st) return;
      barAdd.textContent = guide.label(st.full ? 'add' : 'choose', { left: st.count - st.picks.length, price: st.total });
      barAdd.disabled = st.full && submit.disabled;
    }
    if (barAdd && submit) {
      barAdd.addEventListener('click', () => {
        if (guide && !guide.state.full) guide.browse();
        else submit.click();
      });
      new MutationObserver(syncGuideButton).observe(submit, { attributes: true, attributeFilter: ['disabled'] });
      syncGuideButton();
    }

    // Men / Women / Unisex filter (owner 2026-11-26). Reads each tile's label class.
    scents.forEach((li) => {
      const m = (li.querySelector('.pvp__for')?.getAttribute('class') || '').match(/pvp__for--(\w+)/);
      li.dataset.for = m ? m[1] : '';
    });
    const gf = root.querySelector('[data-gf]');
    let gfOn = '';
    if (gf) {
      const btns = [...gf.querySelectorAll('[data-gf-v]')];
      let groups = 0;
      btns.forEach((b) => {
        const v = b.dataset.gfV;
        if (!v) return;
        const n = scents.filter((li) => li.dataset.for === v).length;
        const nEl = b.querySelector('[data-gf-n]');
        if (nEl) nEl.textContent = n;
        b.hidden = n === 0;
        if (n) groups++;
      });
      gf.hidden = groups < 1;
      // Keep tiles the same size while filtered (auto-fit would stretch the few left).
      const ulEl = scents[0]?.parentElement;
      const lockCols = () => {
        if (!ulEl) return;
        ulEl.style.gridTemplateColumns = '';
        if (!gfOn) return;
        const shown = scents.filter((li) => !li.hidden);
        scents.forEach((li) => { li.dataset.h = li.hidden ? '1' : ''; li.hidden = false; });
        const w = scents[0].getBoundingClientRect().width;
        scents.forEach((li) => { li.hidden = li.dataset.h === '1'; });
        if (w && shown.length < scents.length) ulEl.style.gridTemplateColumns = `repeat(auto-fill, ${w}px)`;
      };
      addEventListener('resize', lockCols, { passive: true });
      btns.forEach((b) => b.addEventListener('click', () => {
        gfOn = b.dataset.gfV;
        btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        scents.forEach((li) => {
          // Strict (owner): picked scents of another group hide too; they stay in the tray.
          const out = gfOn !== '' && li.dataset.for !== gfOn;
          li.hidden = out;
        });
        lockCols();
        scents.filter((li) => !li.hidden).forEach((li, i) => {
          li.classList.remove('is-gf-in'); void li.offsetWidth; li.style.setProperty('--gi', i); li.classList.add('is-gf-in');
        });
      }));
    }

    // Quick fills (owner): lowest price, one of each brand, or a random mix.
    root.querySelectorAll('[data-fill]').forEach((b) => b.addEventListener('click', () => {
      const set = current();
      const count = parseInt(set.dataset.count, 10) || 1;
      const size = set.dataset.size;
      // With a filter on, fill from that group (owner).
      const avail = scents.filter((li) => vialOf(li, size) && (!gfOn || li.dataset.for === gfOn));
      const byPrice = avail.slice().sort((a, c) => vialOf(a, size).price - vialOf(c, size).price);
      let pick = [];
      if (b.dataset.fill === 'low') pick = byPrice;
      else if (b.dataset.fill === 'surprise') {
        pick = avail.slice();
        for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pick[i], pick[j]] = [pick[j], pick[i]]; }
      } else {
        const seen = new Set();
        const shuffled = avail.slice().sort(() => Math.random() - 0.5);
        const first = shuffled.filter((li) => !seen.has(li.dataset.vendor) && seen.add(li.dataset.vendor));
        pick = first.concat(byPrice.filter((li) => !first.includes(li)));
      }
      if (!repeats) pick = pick.filter((li, i) => pick.indexOf(li) === i);
      let list2 = pick.slice(0, count);
      if (repeats && list2.length < count && list2.length) while (list2.length < count) list2.push(list2[list2.length % pick.length]);
      picks = list2.map((li) => ({ li, name: li.dataset.scent }));
      draw();
      [...slotsEl.children].forEach((sl) => sl.classList.add('is-new'));
      statusEl.textContent = (t('Filled') || 'Filled [n] vials.').replace('[n]', picks.length);
      if (barEl && mq.matches) setOpen(true);
    }));

    // Phones: the tray is a drawer behind a bar; desktop shows it open as before.
    function setOpen(open) {
      if (!barEl) return;
      const drawer = mq.matches;
      root.classList.toggle('is-tray-open', drawer && open);
      barEl.setAttribute('aria-expanded', String(!drawer || open));
      if (trayBody) trayBody.inert = drawer && !open;
    }
    if (barEl) {
      barEl.addEventListener('click', () => setOpen(!root.classList.contains('is-tray-open')));
      const sync = () => setOpen(false);
      mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync);
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && root.classList.contains('is-tray-open')) { setOpen(false); barEl.focus(); }
      });
      sync();
    }

    // Desktop keeps its suggested starter set. Mobile flow 1 starts with only URL-seeded picks.
    if (!stepConfig || !matchMedia('(max-width: 1199px)').matches) prefill();
    draw();
    steps = window.SangyoVialSteps?.(root, {
      scents,
      state: () => {
        const set = current(), size = set.dataset.size;
        return { count: Number(set.dataset.count), size, name: set.dataset.title,
          percent: Math.round(discountOf(set) * 100), full: picks.length >= Number(set.dataset.count), busy: cartBusy,
          total: totalEl.textContent, range: set.closest('.pvp__set').querySelector('[data-range-lo]').textContent,
          vial: root.getAttribute('data-vial-' + size),
          picks: picks.map(p => ({ li: p.li, name: p.name, image: p.li.querySelector('.pvp__scent-img img')?.src, paid: money(afterDiscount(vialOf(p.li,size).price,set)), solo: money(vialOf(p.li,size).price) })) };
      },
      pickedLabel: v => (t('Bar') || '[n] of [total] picked').replace('[n]',v.n).replace('[total]',v.total),
      missingLabel: v => (root.querySelector('[data-builder-guide]')?.dataset.choose || 'Choose [left] more').replace('[left]',v.left),
      buttonLabel: li => `${!repeats && picks.some(p => p.li === li) ? t('Remove') : t('AddScent')}: ${li.dataset.scent}`,
      addLabel: submit.textContent, addScentLabel: t('PopAddTap') || t('AddScent'), removeLabel: t('PopRemoveTap') || t('Remove'),
      fullLabel: root.querySelector('[data-tip]')?.textContent.trim() || t('Full'),
      toggle: toggleScent,
      remove: i => { picks.splice(i,1); draw(); },
      openReview: setOpen,
      submit: () => { if (!submit.disabled) form.requestSubmit(submit); },
    });
  }

  const run = () => document.querySelectorAll('[data-pvp]').forEach(init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  document.addEventListener('shopify:section:load', (e) => {
    const root = e.target.querySelector('[data-pvp]');
    if (root) init(root);
  });
})();
