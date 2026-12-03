/* Build your set: 10 phone improvements study (dev/builder-improve-10.html), local only.
   One small phone mock of "Pick your scents" (Try trio, 3 x 1 ml, 26% off), mounted 10
   times with one improvement each ([data-bi] options). Perfumes, brands, genders, 1 ml
   prices and listed notes are the live store's 12 (read 2026-12-03). The family filter
   only groups by words in each perfume's listed notes. Nothing is added to a real bag. */
(() => {
  const D = JSON.parse(document.getElementById('bi-data').textContent);
  const SET = { name: 'Try trio', n: 3, ml: 1, off: 0.26 };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const peso = (n) => `₱${n.toLocaleString('en-PH', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
  const vial = (p) => Math.round(p.p * (1 - SET.off) * 100) / 100;
  const short = (n) => n.replace(/ (Eau de (Toilette|Parfum)|Cologne)$/, '');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const FOR = { women: ['♀', 'For women'], men: ['♂', 'For men'], unisex: ['⚥', 'Unisex'] };
  // Families from words in the listed notes only (no character claims).
  const FAM = {
    Citrus: ['lemon', 'orange', 'bergamot', 'grapefruit', 'yuzu', 'citron', 'mandarin'],
    Floral: ['jasmine', 'peony', 'magnolia', 'bluebell', 'blossom', 'iris', 'rose', 'lavender'],
    Woody: ['cedar', 'sandalwood', 'oud', 'rosewood', 'patchouli', 'wood'],
    Sweet: ['vanilla', 'tonka', 'chestnut'],
    'Fresh herbs': ['mint', 'sage', 'basil', 'juniper', 'sea salt'],
  };
  const famOf = (p) => Object.keys(FAM).filter((f) => p.notes.some((n) => FAM[f].some((w) => n.toLowerCase().includes(w))));
  D.forEach((p, i) => { p.i = i; p.fam = famOf(p); });
  const BRANDS = [...new Set(D.map((p) => p.v))];

  document.querySelectorAll('[data-bi]').forEach((el) => {
    const o = JSON.parse(el.dataset.bi || '{}');
    const st = { picks: (o.prefill || []).map((i) => D[i]), filter: 'all', fam: null, q: '', brand: null, view: 'pick', card: null, menu: null, swap: null, slim: false, shown: 0 };
    el.innerHTML = '<div class="bi-screen" data-screen></div><div class="bi-dock" data-dock></div><div class="bi-layer" data-layer></div>';
    const screen = el.querySelector('[data-screen]');
    const dock = el.querySelector('[data-dock]');
    const layer = el.querySelector('[data-layer]');
    const total = () => Math.round(st.picks.reduce((s, p) => s + vial(p), 0) * 100) / 100;
    const solo = () => st.picks.reduce((s, p) => s + p.p, 0);
    const full = () => st.picks.length >= SET.n;
    const visible = () => D.filter((p) => (st.filter === 'all' || p.f === st.filter) && (!st.fam || p.fam.includes(st.fam)) && (!st.brand || p.v === st.brand) && (!st.q || `${p.n} ${p.v} ${p.notes.join(' ')}`.toLowerCase().includes(st.q.toLowerCase())));
    const chips = (items, cur, attr) => items.map(([v, l]) => `<button type="button" class="bi-chip" data-${attr}="${esc(v)}" aria-pressed="${cur === v}">${l}</button>`).join('');

    const tile = (p) => {
      const k = st.picks.indexOf(p);
      return `<li class="bi-tile${k >= 0 ? ' is-picked' : ''}${st.swap != null ? ' is-swapping' : ''}"><button type="button" data-tile="${p.i}" aria-label="${esc(p.n)}, ${esc(p.v)}: details"><span class="bi-tile-img"><img src="${esc(p.img)}" alt="" loading="lazy"><span class="bi-for bi-for--${p.f}" aria-hidden="true">${FOR[p.f][0]}</span>${k >= 0 ? `<span class="bi-num">${k + 1}</span>` : ''}</span>${o.names ? `<span class="bi-tile-brand">${esc(p.v)}</span><span class="bi-tile-name">${esc(short(p.n))}</span>` : ''}</button></li>`;
    };
    const slots = () => Array.from({ length: SET.n }, (_, k) => {
      const p = st.picks[k];
      return `<li><button type="button" class="bi-slot${p ? ' is-filled' : ''}${st.swap === k ? ' is-swap' : ''}" data-slot="${k}" aria-label="${p ? `Vial ${k + 1}: ${esc(p.n)}` : `Vial ${k + 1}: empty`}">${p ? `<img src="${esc(p.img)}" alt="">` : '<b>+</b>'}<small>${k + 1}</small></button>${o.slots && st.menu === k && p ? `<span class="bi-menu" role="menu"><button type="button" role="menuitem" data-change="${k}">Change</button><button type="button" role="menuitem" data-remove="${k}">Remove</button></span>` : ''}</li>`;
    }).join('');
    const proof = () => `<aside class="bi-proof"><p class="bi-proof-k">How we decant</p><div class="bi-proof-row"><span class="bi-proof-photo">Your photo<br>of decanting</span><ol><li><b>1</b>Authentic full bottle</li><li><b>2</b>Poured by hand</li><li><b>3</b>Into your vial</li></ol></div><p class="bi-proof-note">Placeholder: your photo and words go here.</p></aside>`;

    function pickView() {
      const list = visible();
      return `${o.proof ? proof() : ''}<p class="bi-kicker">Step 2 of 3</p><h3 class="bi-h">Pick your <em>scents</em></h3><p class="bi-hint">Tap a bottle for its notes and price, then add it to your set.</p>
        <p class="bi-count"><b>${st.picks.length} of ${SET.n} picked</b><span>${SET.n} × ${SET.ml} ml · ${Math.round(SET.off * 100)}%</span></p>
        <ul class="bi-slots">${slots()}</ul>${st.swap != null ? `<p class="bi-swap-hint">Tap a perfume to put in vial ${st.swap + 1} <button type="button" data-swap-cancel>Cancel</button></p>` : ''}
        ${o.quick ? `<div class="bi-quick" role="group" aria-label="Quick fill"><span>Quick fill</span><button type="button" data-quick="low">₱ Lowest price</button><button type="button" data-quick="brand">◎ One of each brand</button><button type="button" data-quick="surprise">✦ Surprise me</button></div>` : ''}
        ${o.search ? `<label class="bi-search"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input type="search" placeholder="Search a perfume, brand or note" value="${esc(st.q)}" data-q aria-label="Search perfumes"></label><div class="bi-row bi-row--scroll">${chips([['', 'All brands'], ...BRANDS.map((b) => [b, b])], st.brand || '', 'brand')}</div>` : ''}
        <div class="bi-row">${chips([['all', 'All'], ['men', 'Men'], ['women', 'Women'], ['unisex', 'Unisex']], st.filter, 'filter')}</div>
        ${o.fam ? `<div class="bi-row bi-row--scroll bi-row--fam">${chips([['', 'Any notes'], ...Object.keys(FAM).map((f) => [f, f])], st.fam || '', 'fam')}</div><p class="bi-fam-note">Grouped by each perfume’s listed notes.</p>` : ''}
        ${list.length ? `<ul class="bi-grid${o.names ? ' bi-grid--names' : ''}">${list.map(tile).join('')}</ul>` : '<p class="bi-empty">No perfume matches. <button type="button" data-clear>Clear filters</button></p>'}
        ${o.search ? `<p class="bi-results">${list.length} of ${D.length} perfumes</p>` : ''}`;
    }
    function reviewView() {
      return `<p class="bi-kicker">Step 3 of 3</p><h3 class="bi-h">Your <em>${SET.name.split(' ')[1]}</em>, packed</h3><p class="bi-hint">Three ${SET.ml} ml vials, poured for you.</p>
        <div class="bi-box"><span class="bi-box-lid" aria-hidden="true"></span><ul class="bi-box-vials">${st.picks.map((p, k) => `<li style="--k:${k}"><span class="bi-vial" aria-hidden="true"><i></i></span><img src="${esc(p.img)}" alt=""><b>${esc(p.v)}</b><span>${esc(short(p.n))}</span><small>${SET.ml} ml · ${peso(vial(p))}</small></li>`).join('')}</ul></div>
        <dl class="bi-sum"><div><dt>Vials added up</dt><dd>${peso(total())}</dd></div><div><dt>Bought one by one</dt><dd><s>${peso(solo())}</s></dd></div><div class="is-save"><dt>You save</dt><dd>${peso(Math.round((solo() - total()) * 100) / 100)} · ${Math.round(SET.off * 100)}%</dd></div></dl>`;
    }
    function dockHtml() {
      const n = SET.n - st.picks.length;
      const cta = !full() ? `Choose ${n} more` : st.view === 'pick' && o.review ? 'Review your set' : 'Add to bag';
      return `<p class="bi-dock-line"><span>${st.picks.length} of ${SET.n} picked</span><b data-total>${peso(total())}</b></p><div class="bi-dock-row"><button type="button" class="bi-back" data-back>Back</button><button type="button" class="bi-next" data-next${full() ? '' : ' aria-disabled="true"'}>${cta}${full() ? ' →' : ' ↓'}</button></div>`;
    }
    function render() {
      const top = screen.scrollTop;
      screen.innerHTML = `<div class="bi-site"><span class="bi-logo">eau de <b>sangyó</b></span><span>Bag</span></div><div class="bi-body${o.clear ? ' bi-body--clear' : ''}">${st.view === 'review' ? reviewView() : pickView()}${st.card != null ? cardHtml(D[st.card]) : ''}</div>`;
      dock.innerHTML = dockHtml();
      dock.classList.toggle('is-slim', Boolean(o.clear && st.slim));
      screen.scrollTop = top;
      if (st.card != null) placeCard();
      if (o.search && document.activeElement?.dataset?.q === undefined && st.focusQ) { const q = screen.querySelector('[data-q]'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
    }
    function cardHtml(p) {
      const picked = st.picks.includes(p), blocked = !picked && full() && st.swap == null;
      return `<div class="bi-card" data-card role="dialog" aria-label="${esc(p.n)}"><span class="bi-card-img"><img src="${esc(p.img)}" alt=""></span><p class="bi-card-notes">${p.notes.map(esc).join(' · ')}</p><p class="bi-card-top"><span>${esc(p.v)}</span><span class="bi-card-for bi-for--${p.f}">${FOR[p.f][0]} ${FOR[p.f][1]}</span></p><p class="bi-card-n">${esc(p.n)}</p><p class="bi-card-p">${peso(vial(p))} per ${SET.ml} ml vial <s>${peso(p.p)}</s> <span>Save ${peso(Math.round((p.p - vial(p)) * 100) / 100)} · 26%</span></p><div class="bi-card-row"><button type="button" class="bi-card-btn${picked ? ' is-remove' : ''}" data-act${blocked ? ' disabled' : ''}>${picked ? 'Take it out' : blocked ? 'Set is full' : st.swap != null ? `Put in vial ${st.swap + 1}` : 'Add to set'}</button><button type="button" class="bi-card-x" data-x aria-label="Close">×</button></div></div>`;
    }
    function placeCard() {
      const card = screen.querySelector('[data-card]');
      const t = screen.querySelector(`[data-tile="${st.card}"]`);
      const body = screen.querySelector('.bi-body');
      if (!card || !t) return;
      const tr = t.getBoundingClientRect(), br = body.getBoundingClientRect(), sr = screen.getBoundingClientRect();
      const below = tr.bottom - br.top + 8;
      const fitsBelow = tr.bottom + 8 + card.offsetHeight < sr.bottom - dock.offsetHeight;
      const fitsAbove = tr.top - card.offsetHeight - 8 > sr.top + 8;
      const top = fitsBelow || !fitsAbove ? below : tr.top - br.top - card.offsetHeight - 8;
      card.style.top = `${top}px`;
      body.style.minHeight = `${top + card.offsetHeight + dock.offsetHeight + 16}px`;
      if (!fitsBelow && !fitsAbove && !card.dataset.scrolled) {
        card.dataset.scrolled = '1';
        screen.scrollBy({ top: tr.bottom + 8 + card.offsetHeight - (sr.bottom - dock.offsetHeight) + 8, behavior: reduce.matches ? 'auto' : 'smooth' });
      }
      card.style.left = `${Math.min(Math.max(8, tr.left - br.left + tr.width / 2 - card.offsetWidth / 2), body.clientWidth - card.offsetWidth - 8)}px`;
      card.classList.add('is-on');
    }
    // Improvement 4: "+₱196.10" rises from the slot, and the total counts up.
    function floatPrice(k, amount, sign = '+') {
      if (!o.float) return;
      const slot = screen.querySelector(`[data-slot="${k}"]`);
      if (!slot) return;
      const sr = slot.getBoundingClientRect(), er = el.getBoundingClientRect();
      const chip = document.createElement('span');
      chip.className = `bi-float${sign === '−' ? ' is-minus' : ''}`;
      chip.textContent = `${sign}${peso(amount)}`;
      chip.style.left = `${sr.left - er.left + sr.width / 2}px`;
      chip.style.top = `${sr.top - er.top}px`;
      layer.appendChild(chip);
      setTimeout(() => chip.remove(), reduce.matches ? 1200 : 1100);
      const tot = dock.querySelector('[data-total]');
      const to = total(), from = sign === '+' ? to - amount : to + amount;
      if (reduce.matches || !tot) return;
      const t0 = performance.now();
      const tick = (now) => { const f = Math.min(1, (now - t0) / 450); tot.textContent = peso(Math.round((from + (to - from) * (1 - (1 - f) ** 3)) * 100) / 100); if (f < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
    function add(p, slotIndex) {
      if (slotIndex != null) { st.picks[slotIndex] = p; render(); floatPrice(slotIndex, vial(p)); return; }
      if (full()) return;
      st.picks.push(p); render(); floatPrice(st.picks.length - 1, vial(p));
    }
    function removeAt(k) { const p = st.picks[k]; st.picks.splice(k, 1); render(); if (p) floatPrice(Math.min(k, SET.n - 1), vial(p), '−'); }
    function quick(kind) {
      const by = [...D].sort((a, b) => a.p - b.p);
      let chosen = [];
      if (kind === 'low') chosen = by.slice(0, SET.n);
      else if (kind === 'brand') { const seen = new Set(); by.forEach((p) => { if (!seen.has(p.v) && chosen.length < SET.n) { seen.add(p.v); chosen.push(p); } }); }
      else { const pool = [...D]; while (chosen.length < SET.n) chosen.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); }
      st.picks = []; st.card = null; render();
      chosen.forEach((p, k) => setTimeout(() => { st.picks.push(p); render(); const s = screen.querySelector(`[data-slot="${k}"]`); s?.classList.add('is-pop'); }, reduce.matches ? 0 : 160 * k + 60));
    }
    function celebrate() {
      layer.innerHTML = `<div class="bi-done" role="status"><div class="bi-done-in"><p class="bi-done-k">${SET.name} · ${SET.n} × ${SET.ml} ml</p><p class="bi-done-h">Your set is <em>ready</em></p><div class="bi-done-vials">${st.picks.map((p, k) => `<span class="bi-vial bi-vial--fill" style="--k:${k}" aria-hidden="true"><i></i></span>`).join('')}</div><p class="bi-done-names">${st.picks.map((p) => esc(short(p.n))).join(' · ')}</p></div></div>`;
      setTimeout(() => {
        layer.innerHTML = `<div class="bi-bag"><div class="bi-bag-in"><p class="bi-bag-h">Bag <button type="button" data-bag-x aria-label="Close bag">×</button></p><div class="bi-bag-line"><span class="bi-done-vials bi-done-vials--sm">${st.picks.map(() => '<span class="bi-vial" aria-hidden="true"><i></i></span>').join('')}</span><div><b>${SET.name}</b><small>${st.picks.map((p) => esc(short(p.n))).join(', ')}</small></div><b>${peso(total())}</b></div><p class="bi-bag-note">Preview only: nothing was added to a real bag.</p><button type="button" class="bi-next" data-bag-x>Continue</button></div></div>`;
      }, reduce.matches ? 900 : 1900);
    }

    el.addEventListener('click', (e) => {
      const t = e.target.closest('button, [data-tile]');
      if (!t) { if (st.card != null && !e.target.closest('[data-card]')) { st.card = null; render(); } return; }
      const d = t.dataset;
      if (d.tile != null) {
        const p = D[Number(d.tile)];
        if (st.swap != null) { const k = st.swap; st.swap = null; st.menu = null; st.card = null; add(p, k); return; }
        st.card = st.card === p.i ? null : p.i; st.menu = null; render(); return;
      }
      if (d.act != null) { const p = D[st.card]; st.card = null; const k = st.picks.indexOf(p); if (k >= 0) removeAt(k); else add(p); return; }
      if (d.x != null) { st.card = null; render(); return; }
      if (d.slot != null) {
        const k = Number(d.slot);
        if (o.slots && st.picks[k]) { st.menu = st.menu === k ? null : k; st.card = null; render(); return; }
        if (!o.slots && st.picks[k]) { removeAt(k); }
        return;
      }
      if (d.change != null) { st.swap = Number(d.change); st.menu = null; render(); return; }
      if (d.remove != null) { st.menu = null; removeAt(Number(d.remove)); return; }
      if (d.swapCancel != null) { st.swap = null; render(); return; }
      if (d.quick) { quick(d.quick); return; }
      if (d.filter) { st.filter = d.filter; st.card = null; render(); return; }
      if (d.fam != null) { st.fam = d.fam || null; st.card = null; render(); return; }
      if (d.brand != null) { st.brand = d.brand || null; st.card = null; render(); return; }
      if (d.clear != null) { Object.assign(st, { filter: 'all', fam: null, brand: null, q: '' }); render(); return; }
      if (d.next != null) {
        if (!full()) { screen.querySelector('.bi-grid')?.scrollIntoView({ block: 'nearest', behavior: reduce.matches ? 'auto' : 'smooth' }); return; }
        if (st.view === 'pick' && o.review) { st.view = 'review'; st.card = null; screen.scrollTop = 0; render(); return; }
        if (o.celebrate) { celebrate(); return; }
        layer.innerHTML = '<p class="bi-toast" role="status">Added to bag (preview only)</p>'; setTimeout(() => { layer.innerHTML = ''; }, 1600); return;
      }
      if (d.back != null) { if (st.view === 'review') { st.view = 'pick'; render(); } return; }
      if (d.bagX != null) { layer.innerHTML = ''; }
    });
    el.addEventListener('input', (e) => { if (e.target.dataset.q == null) return; st.q = e.target.value; st.focusQ = true; render(); st.focusQ = false; });
    let lastY = 0;
    screen.addEventListener('scroll', () => {
      if (st.card != null) placeCard();
      if (!o.clear) return;
      const y = screen.scrollTop, slim = y > 40 && y > lastY + 2 ? true : y < lastY - 2 ? false : st.slim;
      lastY = y;
      if (slim !== st.slim) { st.slim = slim; dock.classList.toggle('is-slim', slim); }
    }, { passive: true });
    render();
  });
})();
