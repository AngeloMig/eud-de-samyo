/* Scent profile navigation study only: clicking a tab moves the highlight (in the real
   popup it would scroll to that section). Marks earlier tabs "seen" for progress styles. */
(() => {
  const LABELS = ['Scent DNA', 'Notes', 'Performance', 'Best for', 'For you'];
  document.querySelectorAll('[data-frame]').forEach((frame) => {
    const nav = frame.querySelector('[data-nav]');
    if (!nav) return;
    const tabs = [...nav.querySelectorAll('[data-tab]')];
    const count = frame.querySelector('[data-count]');
    const label = frame.querySelector('[data-nav-label]');
    const menu = frame.querySelector('.sn-menu');
    const menuBtn = frame.querySelector('[data-menu]');
    let current = 0;
    const set = (i) => {
      current = Math.max(0, Math.min(tabs.length - 1, i));
      tabs.forEach((t, k) => {
        t.classList.toggle('is-current', k === current);
        t.classList.toggle('is-seen', k < current);
        if (k === current) t.setAttribute('aria-current', 'true');
        else t.removeAttribute('aria-current');
      });
      nav.style.setProperty('--p', tabs.length > 1 ? current / (tabs.length - 1) : 0);
      if (count) count.textContent = `${current + 1} / ${tabs.length}`;
      if (label) label.textContent = `${String(current + 1).padStart(2, '0')} · ${LABELS[current]}`;
      if (nav.classList.contains('sn-cap')) {
        const t = tabs[current];
        nav.style.setProperty('--pill-x', `${t.offsetLeft}px`);
        nav.style.setProperty('--pill-w', `${t.offsetWidth}px`);
      }
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => {
      set(i);
      if (menu) { menu.classList.remove('is-open'); menuBtn?.setAttribute('aria-expanded', 'false'); }
    }));
    frame.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => set(current + Number(b.dataset.step))));
    menuBtn?.addEventListener('click', () => {
      const open = !menu.classList.contains('is-open');
      menu.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    set(0);
    if ('ResizeObserver' in window && nav.classList.contains('sn-cap')) new ResizeObserver(() => set(current)).observe(nav);
  });
})();
