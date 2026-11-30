/* Local integration fixture only. No Shopify requests, checkout or orders. */
(() => {
  const variants = JSON.parse(document.getElementById('qa-variants').textContent);
  const key = 'sangyo-offer-qa-cart-v1';
  const initial = () => ({ token: 'local-offer-test-cart', currency: 'PHP', note: '', items: [{ ...variants.find(v => /sauvage/i.test(v.product_title) && v.variant_title === '1 ml'), key: 'loose-sauvage', quantity: 2, properties: {} }] });
  let state;
  try { state = JSON.parse(sessionStorage.getItem(key)) || initial(); } catch { state = initial(); }
  const cart = () => {
    state.items.forEach(it => {
      const discount = /6 × [12] ml/.test(it.properties?.Set) ? 30 : /3 × [12] ml/.test(it.properties?.Set) ? 26 : 0;
      it.original_line_price = it.price * it.quantity;
      it.final_line_price = it.original_line_price - Math.round(it.original_line_price * discount / 100);
      it.final_price = it.price - Math.round(it.price * discount / 100);
      it.line_level_discount_allocations = discount ? [{ amount: it.original_line_price - it.final_line_price }] : [];
    });
    state.item_count = state.items.reduce((a, it) => a + it.quantity, 0);
    state.total_price = state.items.reduce((a, it) => a + it.final_line_price, 0);
    sessionStorage.setItem(key, JSON.stringify(state));
    return state;
  };
  // Install after the generic renderer's per-page mock, so this persistent fixture wins.
  document.addEventListener('DOMContentLoaded', () => {
    const fallback = window.fetch.bind(window);
    const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
    window.fetch = async (url, opts = {}) => {
      const path = new URL(String(url), location.href).pathname;
      if (!/^\/cart(?:\/(?:add|change|update))?\.js$/.test(path)) return fallback(url, opts);
      const body = typeof opts.body === 'string' ? JSON.parse(opts.body) : {};
      if (path === '/cart/add.js') {
        const added = [];
        for (const line of body.items || []) {
          const v = variants.find(v => v.id === Number(line.id));
          if (!v) return json({ description: 'Unknown test variant.' }, 422);
          // Like Shopify: a loose vial already in the bag just gets one more.
          const same = !line.properties && state.items.find(it => it.variant_id === v.id && !Object.keys(it.properties || {}).length);
          if (same) { same.quantity += Number(line.quantity) || 1; added.push(same); continue; }
          const it = { ...v, ...line, key: `${v.id}:${line.properties?._set || 'solo'}`, variant_id: v.id };
          state.items.push(it); added.push(it);
        }
        cart(); return json({ items: added });
      }
      if (path === '/cart/change.js') state.items = state.items.flatMap(it => it.key === body.id ? (body.quantity > 0 ? [{ ...it, quantity: body.quantity }] : []) : [it]);
      if (path === '/cart/update.js') {
        if (body.note !== undefined) state.note = body.note;
        if (body.updates) state.items = state.items.flatMap(it => body.updates[it.key] === 0 ? [] : [it]);
      }
      return json(cart());
    };
    document.querySelector('[data-qa-reset]').addEventListener('click', () => { state = initial(); cart(); try { sessionStorage.removeItem('sangyo-set-popup-seen'); } catch {} document.dispatchEvent(new CustomEvent('perfume:cart-open')); });
    // Same as a product-page Add to bag: POST /cart/add.js, then perfume:cart-open with the line.
    document.querySelectorAll('[data-qa-add]').forEach(b => b.addEventListener('click', async () => {
      const v = variants.find(v => /sauvage/i.test(v.product_title) && v.variant_title === b.dataset.qaAdd);
      const res = await window.fetch('/cart/add.js', { method: 'POST', body: JSON.stringify({ items: [{ id: v.id, quantity: 1 }] }) });
      const line = (await res.json()).items[0];
      document.dispatchEvent(new CustomEvent('perfume:cart-open', { detail: line }));
    }));
    document.querySelector('.pcd__form')?.addEventListener('submit', e => { e.preventDefault(); document.querySelector('[data-pcd-status]').textContent = 'Local preview only.'; });
    document.querySelector('perfume-cart-drawer')?.load();
    if (!new URLSearchParams(location.search).has('set')) document.dispatchEvent(new CustomEvent('perfume:cart-open'));
  });
})();
