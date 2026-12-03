/* Phone/tablet header study only (nav-mobile-ideas-10.html). Per device frame:
   [data-nm-toggle] buttons open their panel (aria-expanded, inert when closed; Escape,
   × and a tap outside close it, focus returns); scroll states (.is-scrolled, and with
   [data-hide] .is-hidden on scroll down); the cycling announcement ([data-cycle], pauses
   on hover/focus, still under reduced motion); the vial bag demo; the scent-strip panel;
   the atomizer mist. Plus the Phone / Tablet switch. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-nm-dev]').forEach((b) => b.addEventListener('click', () => {
    document.body.classList.toggle('nm-tablet', b.dataset.nmDev === 'tablet');
    document.querySelectorAll('[data-nm-dev]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));

  document.querySelectorAll('.nm-device').forEach((dev) => {
    const screen = dev.querySelector('[data-nm-screen]');
    const panelOf = (b) => dev.querySelector(`#${b.getAttribute('aria-controls')}`);
    const set = (b, open) => {
      b.setAttribute('aria-expanded', String(open));
      const p = panelOf(b);
      if (p) { p.classList.toggle('is-open', open); p.inert = !open; }
      dev.classList.toggle('has-open', !!dev.querySelector('[data-nm-toggle][aria-expanded="true"]'));
      if (open && b.hasAttribute('data-mist')) mist(b);
      if (open) setTimeout(() => p?.querySelector('a, button, input')?.focus({ preventScroll: true }), 30);
    };
    const closeAll = (except) => dev.querySelectorAll('[data-nm-toggle][aria-expanded="true"]').forEach((b) => { if (b !== except) set(b, false); });
    dev.querySelectorAll('[data-nm-toggle]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = b.getAttribute('aria-expanded') !== 'true';
      closeAll(b);
      set(b, open);
    }));
    dev.querySelectorAll('[data-nm-close]').forEach((c) => c.addEventListener('click', () => {
      const b = dev.querySelector(`[aria-controls="${c.closest('[data-nm-panel]').id}"]`);
      set(b, false);
      b.focus();
    }));
    dev.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const b = dev.querySelector('[data-nm-toggle][aria-expanded="true"]');
      if (b) { set(b, false); b.focus(); }
      closeStrip();
    });
    dev.addEventListener('click', (e) => {
      if (!e.target.closest('[data-nm-panel], [data-nm-toggle]')) closeAll();
      if (!e.target.closest('.nm-strip, [data-strip-panel]')) closeStrip();
      if (e.target.closest('a[href="#"]')) e.preventDefault();
    });
    dev.querySelectorAll('.nm-ann-x').forEach((x) => x.addEventListener('click', () => x.closest('.nm-ann').classList.add('is-gone')));

    // Scroll: .is-scrolled after 24px; [data-hide] hides on scroll down, returns on up.
    let last = 0;
    screen.addEventListener('scroll', () => {
      const y = screen.scrollTop;
      dev.classList.toggle('is-scrolled', y > 24);
      dev.classList.toggle('is-past', y > 150);
      if (dev.hasAttribute('data-hide')) {
        if (y > last + 4 && y > 220 && !dev.classList.contains('has-open')) dev.classList.add('is-hidden');
        else if (y < last - 4 || y < 160) dev.classList.remove('is-hidden');
      }
      last = y;
    }, { passive: true });

    // Atomizer: a soft puff from the button (transform/opacity only).
    function mist(b) {
      if (reduce.matches) return;
      const r = b.getBoundingClientRect(), d = dev.getBoundingClientRect();
      for (let k = 0; k < 14; k++) {
        const s = document.createElement('i');
        s.className = 'nm-puff';
        const a = (-110 - Math.random() * 140) * Math.PI / 180, dist = 26 + Math.random() * 46;
        s.style.left = `${r.left - d.left + r.width / 2}px`;
        s.style.top = `${r.top - d.top + r.height / 2}px`;
        s.style.setProperty('--dx', `${Math.cos(a) * dist}px`);
        s.style.setProperty('--dy', `${-Math.sin(a) * dist * 0.7 + 40}px`);
        s.style.setProperty('--s', (0.5 + Math.random()).toFixed(2));
        s.style.animationDelay = `${k * 12}ms`;
        dev.appendChild(s);
        setTimeout(() => s.remove(), 1100);
      }
    }

    // Announcement inside the header: cycles every 3.5s, pauses on hover/focus.
    const cycle = dev.querySelector('.nm-cycle');
    if (cycle) {
      const items = [...cycle.children];
      let k = 0, hold = false;
      ['pointerenter', 'focusin'].forEach((t) => dev.querySelector('.nm-h').addEventListener(t, () => { hold = true; }));
      ['pointerleave', 'focusout'].forEach((t) => dev.querySelector('.nm-h').addEventListener(t, () => { hold = false; }));
      setInterval(() => {
        if (hold || reduce.matches) return;
        items[k].classList.remove('is-on');
        k = (k + 1) % items.length;
        items[k].classList.add('is-on');
      }, 3500);
    }

    // Vial bag: one amber vial per item; past five, "+n".
    const bag = dev.querySelector('[data-vialbag]');
    const add = dev.querySelector('[data-add-vial]');
    if (bag && add) {
      let n = 2;
      add.addEventListener('click', () => {
        n += 1;
        const vials = bag.querySelector('.nm-vials');
        if (n <= 5) { const v = document.createElement('i'); v.className = 'on is-new'; vials.appendChild(v); }
        const more = bag.querySelector('.nm-more');
        more.hidden = n <= 5;
        more.textContent = `+${n - 5}`;
        bag.setAttribute('aria-label', `Bag, ${n} items`);
      });
    }

    // Scent-strip search: focusing the strip opens its panel.
    const strip = dev.querySelector('[data-strip]');
    const stripPanel = dev.querySelector('[data-strip-panel]');
    function closeStrip() { if (stripPanel) { stripPanel.classList.remove('is-open'); stripPanel.inert = true; dev.classList.remove('strip-open'); } }
    if (strip && stripPanel) {
      strip.addEventListener('focus', () => { closeAll(); stripPanel.classList.add('is-open'); stripPanel.inert = false; dev.classList.add('strip-open'); });
      stripPanel.querySelectorAll('[data-chip]').forEach((c) => c.addEventListener('click', () => { strip.value = c.textContent; strip.focus(); }));
    }
  });
})();
