/* Shared by the drawer and builder. Offers never change prices or the cart.
   A short-lived, cart-bound handoff replaces ONE loose vial only after a set
   containing it has been successfully added. Cancelling leaves the bag alone. */
(() => {
  if (window.SangyoCartSetOffer) return;
  const prefix = 'sangyo-set-upgrade:';
  const loose = (item) => !item.properties?.Set && !item.properties?._set && !item.selling_plan_allocation;
  const discounted = (item) => (item.line_level_discount_allocations || []).length > 0 ||
    Number(item.final_line_price) < Number(item.original_line_price ?? item.price * item.quantity);
  const price = (cents, percent) => cents - Math.round(cents * percent / 100);
  const counts = (catalog, size) => new Set(catalog.filter((v) => String(v.size) === String(size)).map((v) => v.handle)).size;
  function candidate(cart, catalog, preferred, dismissed = new Set()) {
    // Cart-level promotions can also reduce these vials: do not promise stacking.
    if ((cart.cart_level_discount_applications || []).length) return null;
    const eligible = (cart.items || []).flatMap((item) => {
      if (!loose(item) || discounted(item) || dismissed.has(String(item.variant_id))) return [];
      const variant = catalog.find((v) => String(v.id) === String(item.variant_id));
      if (!variant || !['1', '2'].includes(String(variant.size)) || !(variant.price > 0) ||
        Number(item.original_price ?? item.price) !== Number(variant.price) || counts(catalog, variant.size) < 3) return [];
      return [{ item, variant }];
    });
    return eligible.find((v) => String(v.variant.id) === String(preferred)) || eligible[0] || null;
  }
  function builderUrl(base, variant, count) {
    const url = new URL(base, location.href);
    if (url.origin !== location.origin || ![3, 6].includes(Number(count))) return null;
    url.searchParams.set('set', `${count}x${variant.size}`);
    url.searchParams.set('scent', variant.handle);
    return url;
  }
  function remember(cart, selection) {
    // If browser storage is blocked, the normal seeded builder still works.
    if (!cart.token) return null;
    try {
      const token = crypto.randomUUID();
      sessionStorage.setItem(prefix + token, JSON.stringify({
        key: selection.item.key, id: selection.item.variant_id,
        quantity: selection.item.quantity, properties: selection.item.properties || {}, cart: cart.token, at: Date.now(),
      }));
      return token;
    } catch (e) { return null; }
  }
  function read(token) {
    if (!token || !/^[\w-]{1,80}$/.test(token)) return null;
    try {
      const data = JSON.parse(sessionStorage.getItem(prefix + token));
      if (!data?.key || !data.cart || !(data.quantity > 0) || !(data.id > 0) ||
        !Number.isFinite(data.at) || Date.now() - data.at > 3600000 || data.at > Date.now()) return null;
      return data;
    } catch (e) { return null; }
  }
  const retained = 'Set added. Your original single vial is still in the bag. Remove it if you only want the set.';
  async function finish(token, items, routes) {
    const source = read(token);
    if (!source) return '';
    // The customer may change size or remove this scent while building. In that
    // case the original is still wanted; consume the handoff without removing it.
    try { sessionStorage.removeItem(prefix + token); } catch (e) { /* optional storage */ }
    if (!items.some((it) => Number(it.id) === Number(source.id))) return '';
    try {
      const response = await fetch(`${routes.cart}.js`, { headers: { Accept: 'application/json' }, cache: 'no-store' });
      if (!response.ok) return retained;
      const cart = await response.json();
      if (cart.token !== source.cart) return retained;
      const matches = cart.items.filter((it) => Number(it.variant_id) === Number(source.id) && loose(it) &&
        JSON.stringify(it.properties || {}) === JSON.stringify(source.properties));
      // Shopify may change a line key when adding a set triggers a discount.
      const item = matches.find((it) => it.key === source.key) || (matches.length === 1 ? matches[0] : null);
      if (!item) return '';
      // Another tab could have changed the original. Never overwrite that edit.
      if (item.quantity !== source.quantity) return retained;
      const change = await fetch(`${routes.change}.js`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ id: item.key, quantity: item.quantity - 1 }),
      });
      if (!change.ok) return retained;
      const changed = await change.json();
      const remaining = changed.items?.find((it) => Number(it.variant_id) === Number(source.id) && loose(it) &&
        JSON.stringify(it.properties || {}) === JSON.stringify(source.properties));
      if ((remaining?.quantity || 0) !== source.quantity - 1) return retained;
      return 'Set added. One single vial was moved into your set.';
    } catch (e) { return retained; }
  }
  window.SangyoCartSetOffer = { candidate, counts, price, builderUrl, remember, read, finish };
})();
