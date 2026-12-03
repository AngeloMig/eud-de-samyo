/* Mobile wayfinding shared by the product trio and the full set builder.
   Prices and selections come from the existing builder; this never prices or adds items. */
(() => {
  if (window.SangyoBuilderGuide) return;
  window.SangyoBuilderGuide = (root, options) => {
    const panel = root.querySelector('[data-builder-guide]');
    if (!panel) return null;
    const $ = s => panel.querySelector(s);
    const label = (key, values = {}) => Object.entries(values).reduce((s, [k, v]) => s.replaceAll(`[${k}]`, String(v)), panel.dataset[key] || '');
    const mobile = matchMedia('(max-width: 989px)');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const list = options.list;
    const items = () => options.items().filter(e => !e.hidden && !e.classList.contains('is-off'));
    let state, previous, frame, seenMore = false;
    const jump = (el, focus) => {
      if (!el) return;
      const header = document.querySelector('perfume-header');
      const offset = Math.min(header?.getBoundingClientRect().height || 90, 160) + 16;
      const y = scrollY + el.getBoundingClientRect().top - offset;
      window.scrollTo({ top: Math.max(0, y), behavior: reduce.matches ? 'instant' : 'smooth' });
      // Native focus stays on the initiating button on touch; keyboard gets a useful target.
      if (focus && document.activeElement?.matches(':focus-visible')) focus.focus({ preventScroll: true });
    };
    const browse = () => { options.close?.(); jump(options.heading || list, items()[0]?.querySelector('button')); };
    const review = () => { options.review(); };
    $('[data-guide-browse]').addEventListener('click', browse);
    panel.querySelectorAll('[data-guide-step]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.guideStep === 'set') jump(options.setTarget);
      else if (b.dataset.guideStep === 'review') review();
      else browse();
    }));
    const hint = document.createElement('li');
    hint.className = 'pbg__more'; hint.setAttribute('role', 'presentation');
    const hintButton = document.createElement('button'); hintButton.type = 'button';
    hintButton.textContent = label('more'); hint.append(hintButton);
    hintButton.addEventListener('click', () => { const visible = items(); jump(visible[Math.max(1, columns())], visible[Math.max(1, columns())]?.querySelector('button')); });
    const columns = () => Math.max(1, getComputedStyle(list).gridTemplateColumns.split(/\s+/).length);
    let dock = options.dock;
    if (!dock) {
      dock = document.createElement('div'); dock.className = 'pbg__dock';
      dock.innerHTML = '<div><b data-guide-dock-progress></b><span data-guide-dock-total></span></div><button type="button" data-guide-primary></button>';
      root.append(dock);
      dock.querySelector('button').addEventListener('click', () => state?.full ? options.primary() : browse());
    }
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        if (!root.isConnected) { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', layoutHint); return; }
        const r = root.getBoundingClientRect();
        const active = mobile.matches && r.top < innerHeight - 80 && r.bottom > 110;
        dock.classList.toggle('pbg-is-active', active);
        const second = items()[columns()];
        if (second && second.getBoundingClientRect().top < innerHeight - 110 && second.getBoundingClientRect().bottom > 0) seenMore = true;
        hint.hidden = !mobile.matches || seenMore || !second;
      });
    };
    function layoutHint() {
      hint.remove();
      const visible = items();
      if (visible.length > columns()) visible[columns() - 1].after(hint);
      onScroll();
    }
    const update = next => {
      state = next;
      const values = { n: next.picks.length, total: next.count, left: Math.max(0, next.count - next.picks.length), price: next.total };
      const progress = label('progress', values);
      $('[data-guide-progress]').textContent = progress;
      const mini = $('[data-guide-mini]'); mini.replaceChildren();
      for (let i = 0; i < next.count; i++) {
        const pick = next.picks[i], li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button'; b.className = pick ? 'is-picked' : '';
        if (pick) {
          const img = document.createElement('img'); img.src = pick.image || next.vial; img.alt = ''; img.width = 28; img.height = 40;
          const name = document.createElement('span'); name.textContent = pick.name;
          b.append(img, name); b.title = pick.name; b.setAttribute('aria-label', `${i + 1}. ${pick.name}. ${label('review')}`);
          b.addEventListener('click', review);
        } else {
          const plus = document.createElement('span'); plus.className = 'pbg__plus'; plus.textContent = '+'; plus.setAttribute('aria-hidden', 'true');
          const name = document.createElement('span'); name.textContent = label('empty'); b.append(plus, name);
          b.setAttribute('aria-label', `${i + 1}. ${label('empty')}`); b.addEventListener('click', browse);
        }
        li.append(b); mini.append(li);
      }
      panel.querySelectorAll('[data-guide-step]').forEach(b => {
        if (b.dataset.guideStep === (next.full ? 'review' : 'scents')) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
      const feedback = $('[data-guide-feedback]');
      if (previous && next.picks.length > previous.n) feedback.textContent = next.full ? label('ready') : label('added', values);
      else if (previous && next.picks.length !== previous.n) feedback.textContent = next.full ? label('ready') : label('choose', values);
      previous = { n: next.picks.length };
      const dp = dock.querySelector('[data-guide-dock-progress]'); if (dp) dp.textContent = progress;
      const dt = dock.querySelector('[data-guide-dock-total]'); if (dt) dt.textContent = next.total;
      const primary = dock.querySelector('[data-guide-primary]');
      if (primary) { primary.disabled = false; primary.textContent = next.actionLabel || (next.full ? label('add', values) : label('choose', values)); }
      layoutHint();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', layoutHint, { passive: true });
    root.addEventListener('click', e => { if (e.target.closest('[data-gf-v]')) requestAnimationFrame(layoutHint); });
    panel.hidden = false; root.classList.add('has-mobile-guide');
    return { update, browse, review, label, busy(text) { const b = dock.querySelector('[data-guide-primary]'); if (b) { b.disabled = true; b.textContent = text; } }, get state() { return state; } };
  };
})();
