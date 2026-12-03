/*
  "Search first" menu (sections/perfume-header.liquid, phones and tablets).
  Searches as you type: Shopify predictive search (/search/suggest.json, products,
  up to 6, matching title, brand, type, tags and description), shown as rows with the
  bottle, name, brand and price, plus "See all results" to the search page. The
  suggestion chips fill the box and search. While searching, "Popular right now"
  steps aside; clearing the box brings it back. If the live search can't be reached,
  it filters the perfumes listed in the menu instead. Enter submits to the search page.
  A local preview can point data-url at a static file with "local": true; the script
  then filters that file's products itself.
*/
(() => {
  if (window.SangyoHeaderFind) return;
  window.SangyoHeaderFind = true;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const currency = window.Shopify?.currency?.active || 'PHP';
  const money = (v) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return '';
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency, minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
  };
  const sized = (src) => {
    if (!src) return '';
    try { const u = new URL(src, location.href); if (/cdn\.shopify|\/cdn\/shop\//.test(u.href)) u.searchParams.set('width', '120'); return u.href; } catch (e) { return src; }
  };
  const row = (p) => `<li class="ph__find-item"><a href="${esc(p.url)}"><span class="ph__find-img">${p.image ? `<img src="${esc(sized(p.image))}" alt="" width="44" height="44" loading="lazy">` : ''}</span><span class="ph__find-txt"><b>${esc(p.title)}</b><small>${esc(p.vendor)}</small></span><span class="ph__find-price">${p.from ? 'from ' : ''}${esc(money(p.price))}</span></a></li>`;

  function bind(find) {
    if (find.dataset.findReady) return;
    find.dataset.findReady = '1';
    const input = find.querySelector('[data-ph-find-input]');
    const results = find.querySelector('[data-ph-find-results]');
    const popular = find.querySelector('[data-ph-find-popular]');
    const status = find.querySelector('[data-ph-find-status]');
    const clear = find.querySelector('[data-ph-find-clear]');
    const index = [...(find.querySelector('[data-ph-find-index]')?.content.querySelectorAll('.ph__find-item') || [])];
    if (!input || !results) return;
    let timer = 0, ctrl = null, shown = '';

    const reset = () => {
      results.hidden = true;
      results.innerHTML = '';
      if (popular) popular.hidden = false;
      status.textContent = '';
      shown = '';
    };
    const show = (q, rows) => {
      results.innerHTML = `${rows.length ? `<ul class="ph__find-list" role="list">${rows.join('')}</ul>` : `<p class="ph__find-empty">${esc(find.dataset.empty)}</p>`}<a class="ph__find-all" href="${esc(find.dataset.searchUrl)}?q=${encodeURIComponent(q)}&amp;options%5Bprefix%5D=last">${esc((find.dataset.all || '').replace('[q]', q))} <span aria-hidden="true">→</span></a>`;
      results.hidden = false;
      if (popular) popular.hidden = true;
      status.textContent = rows.length ? (find.dataset.count || '[n]').replace('[n]', rows.length) : find.dataset.empty;
      shown = q;
    };
    const offline = (q) => index.filter((li) => li.dataset.text.includes(q.toLowerCase())).slice(0, 6).map((li) => li.outerHTML);

    async function search() {
      const q = input.value.trim();
      clear.hidden = !q;
      find.classList.toggle('is-typing', !!q);
      if (!q) { ctrl?.abort(); reset(); return; }
      if (q === shown) return;
      ctrl?.abort();
      ctrl = new AbortController();
      find.classList.add('is-loading');
      let rows;
      try {
        const url = `${find.dataset.url}.json?q=${encodeURIComponent(q)}&resources[type]=product&resources[limit]=6&resources[options][unavailable_products]=last&resources[options][fields]=title,product_type,variants.title,vendor,tag,body`;
        const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        let products = data?.resources?.results?.products || [];
        if (data.local) {
          const k = q.toLowerCase();
          products = products.filter((p) => `${p.title} ${p.vendor} ${p.type || ''} ${(p.tags || []).join(' ')} ${p.body || ''}`.toLowerCase().includes(k)).slice(0, 6);
        }
        rows = products.map((p) => row({ url: p.url, title: p.title, vendor: p.vendor, price: p.price_min ?? p.price, from: p.price_max != null && Number(p.price_max) > Number(p.price_min ?? p.price), image: p.image || p.featured_image?.url }));
      } catch (e) {
        if (e?.name === 'AbortError') return;
        rows = offline(q);
      } finally {
        find.classList.remove('is-loading');
      }
      if (q !== input.value.trim()) return;
      show(q, rows);
    }

    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(search, 180); });
    find.querySelectorAll('[data-ph-find-chip]').forEach((chip) => chip.addEventListener('click', (e) => {
      e.preventDefault();
      input.value = chip.textContent.trim();
      search();
      input.focus({ preventScroll: true });
    }));
    clear.addEventListener('click', () => { input.value = ''; search(); input.focus(); });
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown') return;
      const first = results.hidden ? popular?.querySelector('a') : results.querySelector('a');
      if (first) { e.preventDefault(); first.focus(); }
    });
  }

  const init = (root = document) => root.querySelectorAll('[data-ph-find]').forEach(bind);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init(), { once: true });
  else init();
  document.addEventListener('shopify:section:load', (e) => init(e.target));
})();
