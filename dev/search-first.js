/* Search first study only (search-first-ideas-10.html): a small search over the live
   store's 12 builder perfumes, with one improvement per frame ([data-sf] options):
   notes, why, recent, group, typo, notechips, gender, vial, typewriter, voice, grid. */
(() => {
  const D = JSON.parse(document.getElementById('sf-data').textContent);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const plain = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const peso = (n) => `₱${n.toLocaleString('en-PH', { maximumFractionDigits: 2 })}`;
  const short = (n) => n.replace(/ (Eau de (Toilette|Parfum)|Cologne)$/, '');
  const GROUP = {
    citrus: ['lemon', 'orange', 'bergamot', 'grapefruit', 'yuzu', 'citron', 'mandarin'],
    floral: ['jasmine', 'peony', 'magnolia', 'bluebell', 'blossom', 'iris', 'rose', 'lavender'],
    woody: ['cedar', 'sandalwood', 'oud', 'rosewood', 'patchouli', 'wood'],
    sweet: ['vanilla', 'tonka', 'chestnut'],
    aromatic: ['lavender', 'sage', 'mint', 'basil', 'juniper', 'peppermint'],
  };
  const lev = (a, b) => {
    const m = a.length, n = b.length;
    if (!m || !n) return m || n;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  };
  D.forEach((p, i) => { p.i = i; p.key = plain(`${p.n} ${p.v}`); p.noteKey = p.notes.map(plain); });
  const BRANDS = [...new Set(D.map((p) => p.v))];

  document.querySelectorAll('[data-sf]').forEach((root) => {
    const o = JSON.parse(root.dataset.sf);
    const dev = root.closest('.nm-device');
    const input = root.querySelector('[data-sf-input]');
    const clear = root.querySelector('[data-sf-clear]');
    const results = root.querySelector('[data-sf-results]');
    const popular = root.querySelector('[data-sf-popular]');
    const popList = root.querySelector('[data-sf-popular-list]');
    const status = root.querySelector('[data-sf-status]');
    const layer = dev.querySelector('[data-sf-layer]');
    const store = `sf-recent-${dev.dataset.idea}`;
    let who = '', view = 'list', bag = 2, timer = 0;

    const hl = (text, q) => {
      if (!o.why || !q) return esc(text);
      const i = plain(text).indexOf(plain(q));
      return i < 0 ? esc(text) : `${esc(text.slice(0, i))}<mark>${esc(text.slice(i, i + q.length))}</mark>${esc(text.slice(i + q.length))}`;
    };
    const row = (p, q = '', why = '') => {
      if (o.grid && view === 'grid') return `<li class="sf-card"><a href="#"><img src="${esc(p.img)}" alt="" loading="lazy"><b>${esc(short(p.n))}</b><small>${esc(p.v)}</small><span>from ${peso(p.p)}</span></a></li>`;
      return `<li class="sf-item"><a href="#"><img src="${esc(p.img)}" alt="" width="44" height="44" loading="lazy"><span class="sf-txt"><b>${hl(short(p.n), q)}</b><small>${hl(p.v, q)}${why ? ` <em class="sf-why">${why}</em>` : ''}</small></span><span class="sf-price">from ${peso(p.p)}</span></a>${o.vial ? `<button type="button" class="sf-vial" data-sf-vial="${p.i}" data-price="${p.p}" aria-label="Add a 1 ml vial of ${esc(short(p.n))}, ${peso(p.p)}">+ 1 ml</button>` : ''}</li>`;
    };
    const list = (rows) => `<ul class="sf-list${o.grid && view === 'grid' ? ' sf-list--grid' : ''}">${rows.join('')}</ul>`;
    const byWho = (p) => !who || p.f === who;
    const renderPopular = () => { popList.className = `sf-list${o.grid && view === 'grid' ? ' sf-list--grid' : ''}`; popList.innerHTML = D.filter(byWho).slice(0, 4).map((p) => row(p)).join(''); };

    function match(q) {
      const k = plain(q).trim();
      if (!k) return { perfumes: [], brands: [], notes: [] };
      const group = GROUP[k];
      const perfumes = [];
      D.filter(byWho).forEach((p) => {
        let why = '';
        const words = k.split(/\s+/).filter((w) => w && w !== '&');
        if (words.every((w) => p.key.includes(w))) why = words.every((w) => plain(p.v).includes(w)) ? 'Brand' : 'Name';
        else if (o.notes) {
          const n = p.notes.find((x, j) => p.noteKey[j].includes(k) || (group && group.some((g) => p.noteKey[j].includes(g))));
          if (n) why = `Note: ${n}`;
        }
        if (why) perfumes.push([p, why]);
      });
      const kw = k.split(/\s+/).filter((w) => w && w !== '&');
      const brands = BRANDS.filter((b) => kw.every((w) => plain(b).includes(w))).map((b) => [b, D.filter((p) => p.v === b && byWho(p)).length]);
      const noteNames = o.notes ? [...new Set(D.flatMap((p) => p.notes).filter((n) => plain(n).includes(k)))] : [];
      return { perfumes, brands, notes: noteNames };
    }
    function fuzzy(q) {
      const k = plain(q).trim();
      if (k.length < 3) return null;
      let best = null;
      const cands = [...D.map((p) => [short(p.n), p]), ...BRANDS.map((b) => [b, null])];
      const qw = k.split(/\s+/).filter((w) => w && w !== '&');
      cands.forEach(([label]) => {
        const words = plain(label).split(/\s+/).filter((w) => w && w !== '&');
        // Each typed word against its closest word in the name (prefix-length), averaged.
        const total = qw.reduce((sum, w) => sum + Math.min(...words.map((lw) => lev(w, lw.slice(0, Math.max(w.length, Math.min(lw.length, w.length + 2)))))), 0);
        const score = total / Math.max(qw.join('').length, 1);
        if (score <= 0.34 && (!best || score < best.score)) best = { label, score };
      });
      return best?.label || null;
    }

    function run(save = false) {
      const q = input.value.trim();
      clear.hidden = !q;
      if (!q) { results.hidden = true; popular.hidden = false; status.textContent = ''; return; }
      let { perfumes, brands, notes } = match(q);
      let fixed = '';
      if (o.typo && !perfumes.length && !brands.length) {
        const f = fuzzy(q);
        if (f) { fixed = f; ({ perfumes, brands, notes } = match(f)); }
      }
      let html = fixed ? `<p class="sf-fixed">Showing results for <b>${esc(fixed)}</b></p>` : '';
      if (o.group) {
        if (brands.length) html += `<p class="sf-k">Brands</p><ul class="sf-brands">${brands.map(([b, n]) => `<li><a href="#"><b>${hl(b, q)}</b><small>${n} perfume${n === 1 ? '' : 's'}</small><span aria-hidden="true">→</span></a></li>`).join('')}</ul>`;
        if (perfumes.length) html += `<p class="sf-k">Perfumes</p>${list(perfumes.map(([p, why]) => row(p, fixed || q, o.why ? why : '')))}`;
        if (notes.length) html += `<p class="sf-k">Notes</p><ul class="sf-chips">${notes.slice(0, 6).map((n) => `<li><button type="button" data-sf-chip="${esc(n.toLowerCase())}">${esc(n)}</button></li>`).join('')}</ul>`;
      } else if (perfumes.length) {
        html += list(perfumes.slice(0, 6).map(([p, why]) => row(p, fixed || q, o.why ? why : '')));
      }
      if (!perfumes.length && !brands.length) html += '<p class="sf-empty">No match yet. Try a brand or a note.</p>';
      html += `<a class="sf-all" href="#">See all results for “${esc(fixed || q)}” →</a>`;
      results.innerHTML = html;
      results.hidden = false;
      popular.hidden = true;
      status.textContent = perfumes.length ? `${perfumes.length} perfumes found` : 'No match yet';
      if (save) remember(q);
    }

    // Recent searches (this phone only)
    const recentBox = root.querySelector('[data-sf-recent]');
    const recentList = root.querySelector('[data-sf-recent-list]');
    const getRecent = () => { try { return JSON.parse(localStorage.getItem(store) || '[]'); } catch (e) { return []; } };
    const drawRecent = () => {
      if (!recentBox) return;
      const r = getRecent();
      recentBox.hidden = !r.length;
      recentList.innerHTML = r.map((t) => `<li><button type="button" data-sf-chip="${esc(t)}">${esc(t)}</button></li>`).join('');
    };
    function remember(q) {
      if (!o.recent) return;
      const r = [q, ...getRecent().filter((t) => plain(t) !== plain(q))].slice(0, 5);
      try { localStorage.setItem(store, JSON.stringify(r)); } catch (e) { /* private mode */ }
      drawRecent();
    }
    root.querySelector('[data-sf-recent-clear]')?.addEventListener('click', () => { try { localStorage.removeItem(store); } catch (e) { /* ignore */ } drawRecent(); });

    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => run(), 150); });
    root.querySelector('[data-sf-form]').addEventListener('submit', (e) => { e.preventDefault(); run(true); });
    clear.addEventListener('click', () => { input.value = ''; run(); input.focus(); });
    root.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-sf-chip]');
      if (chip) { input.value = chip.textContent.trim(); run(true); return; }
      const res = e.target.closest('.sf-results a, [data-sf-popular] a');
      if (res) { e.preventDefault(); if (input.value.trim()) remember(input.value.trim()); }
      const forBtn = e.target.closest('[data-sf-for]');
      if (forBtn) {
        who = forBtn.dataset.sfFor;
        root.querySelectorAll('[data-sf-for]').forEach((b) => b.setAttribute('aria-pressed', String(b === forBtn)));
        renderPopular(); run(); return;
      }
      const viewBtn = e.target.closest('[data-sf-view]');
      if (viewBtn) {
        view = viewBtn.dataset.sfView;
        root.querySelectorAll('[data-sf-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === viewBtn)));
        renderPopular(); run(); return;
      }
      const vialBtn = e.target.closest('[data-sf-vial]');
      if (vialBtn) {
        bag += 1;
        const count = dev.querySelector('[data-sf-bag]');
        count.textContent = String(bag);
        count.classList.remove('is-bump'); void count.offsetWidth; count.classList.add('is-bump');
        vialBtn.textContent = '✓ Added';
        vialBtn.disabled = true;
        if (!reduce.matches) {
          const r = vialBtn.getBoundingClientRect(), d = dev.getBoundingClientRect();
          const chipEl = document.createElement('span');
          chipEl.className = 'sf-float';
          chipEl.textContent = `+${peso(Number(vialBtn.dataset.price))}`;
          chipEl.style.left = `${r.left - d.left + r.width / 2}px`;
          chipEl.style.top = `${r.top - d.top}px`;
          layer.appendChild(chipEl);
          setTimeout(() => chipEl.remove(), 1100);
        }
      }
    });

    // Placeholder that writes examples (stops while focused, still under reduced motion)
    if (o.typewriter) {
      const examples = ['Try Dior…', 'Try vanilla…', 'Try a gift for him…', 'Try Jo Malone…', 'Try something woody…'];
      let k = 0, c = 0, del = false, hold = false;
      input.addEventListener('focus', () => { hold = true; input.placeholder = 'What are you looking for?'; });
      input.addEventListener('blur', () => { hold = false; });
      const tick = () => {
        if (!hold && !input.value && !reduce.matches) {
          const t = examples[k];
          c += del ? -1 : 1;
          input.placeholder = t.slice(0, c) || ' ';
          if (!del && c >= t.length) { del = true; setTimeout(tick, 1400); return; }
          if (del && c <= 0) { del = false; k = (k + 1) % examples.length; }
        }
        setTimeout(tick, del ? 35 : 70);
      };
      tick();
    }

    // Voice search where the browser supports it
    const mic = root.querySelector('[data-sf-mic]');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (mic && SR) {
      mic.hidden = false;
      mic.addEventListener('click', () => {
        const rec = new SR();
        rec.lang = 'en-PH';
        rec.interimResults = false;
        mic.classList.add('is-listening');
        rec.onresult = (e) => { input.value = e.results[0][0].transcript; run(true); };
        rec.onend = () => mic.classList.remove('is-listening');
        rec.onerror = () => { mic.classList.remove('is-listening'); status.textContent = 'Voice search didn’t catch that.'; };
        rec.start();
      });
    }

    renderPopular();
    drawRecent();
  });
})();
