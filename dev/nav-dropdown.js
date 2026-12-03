/* Phone menu study only (nav-dropdown-ideas-10.html). Open/close comes from
   nav-mobile.js; this adds each menu's own parts: the Brands accordion, sliding pages,
   the note dial, scent-strip tabs, the search filter and the bottom sheet's handle. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.dd-device').forEach((dev) => {
    // Accordion (idea 1)
    dev.querySelectorAll('[data-acc]').forEach((b) => b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open));
      b.nextElementSibling.hidden = !open;
    }));

    // Sliding pages (idea 2)
    const pages = dev.querySelector('[data-pages]');
    if (pages) {
      dev.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
        const to = b.dataset.go;
        pages.querySelectorAll('[data-page]').forEach((p) => {
          const on = p.dataset.page === to;
          p.classList.toggle('is-on', on);
          p.classList.toggle('is-left', !on && to !== 'main' && p.dataset.page === 'main');
          p.inert = !on;
        });
        const first = pages.querySelector(`[data-page="${to}"] a, [data-page="${to}"] button`);
        setTimeout(() => first?.focus({ preventScroll: true }), reduce.matches ? 0 : 320);
      }));
      pages.querySelectorAll('[data-page]').forEach((p) => { p.inert = !p.classList.contains('is-on'); });
    }

    // Note dial (idea 5)
    const dial = dev.querySelector('[data-dial]');
    if (dial) {
      const pick = (i) => {
        dial.querySelector('.dd-needle').style.setProperty('--a', String(-(180 - i * 36 - 18)));
        dial.querySelectorAll('.dd-seg').forEach((s) => s.classList.toggle('is-on', Number(s.dataset.seg) === i));
        dial.querySelectorAll('[data-note]').forEach((b) => { const on = Number(b.dataset.note) === i; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
        dev.querySelectorAll('[data-list]').forEach((l) => l.classList.toggle('is-on', Number(l.dataset.list) === i));
      };
      dial.querySelectorAll('[data-note]').forEach((b) => b.addEventListener('click', () => pick(Number(b.dataset.note))));
      dial.querySelectorAll('[data-seg]').forEach((s) => s.addEventListener('click', () => pick(Number(s.dataset.seg))));
    }

    // Scent-strip tabs (idea 9)
    const strips = [...dev.querySelectorAll('[data-strip]')];
    if (strips.length) {
      const show = (i) => {
        strips.forEach((s, k) => { s.classList.toggle('is-on', k === i); s.setAttribute('aria-selected', String(k === i)); });
        dev.querySelectorAll('[data-strip-panel]').forEach((p) => p.classList.toggle('is-on', Number(p.dataset.stripPanel) === i));
      };
      strips.forEach((s, i) => s.addEventListener('click', () => show(i)));
      dev.querySelector('.dd-strips').addEventListener('keydown', (e) => {
        const i = strips.indexOf(document.activeElement);
        if (i < 0 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        const n = (i + (e.key === 'ArrowRight' ? 1 : strips.length - 1)) % strips.length;
        strips[n].focus();
        show(n);
      });
    }

    // Search first (idea 10)
    const q = dev.querySelector('[data-q]');
    if (q) {
      const filter = () => {
        const v = q.value.trim().toLowerCase();
        let n = 0;
        dev.querySelectorAll('[data-popular] li').forEach((li) => { const hit = !v || li.dataset.text.includes(v); li.hidden = !hit; if (hit) n += 1; });
        dev.querySelector('[data-none]').hidden = n > 0;
      };
      q.addEventListener('input', filter);
      dev.querySelectorAll('[data-sug]').forEach((b) => b.addEventListener('click', () => { q.value = b.textContent; filter(); q.focus(); }));
    }

    // Bottom sheet handle (idea 6): drag down 80px to close.
    const handle = dev.querySelector('[data-handle]');
    if (handle) {
      const sheet = handle.closest('.dd-panel');
      let y0 = null;
      handle.addEventListener('pointerdown', (e) => { y0 = e.clientY; handle.setPointerCapture(e.pointerId); sheet.classList.add('is-dragging'); });
      handle.addEventListener('pointermove', (e) => { if (y0 == null) return; sheet.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
      const end = (e) => {
        if (y0 == null) return;
        const dy = e.clientY - y0;
        y0 = null;
        sheet.classList.remove('is-dragging');
        sheet.style.transform = '';
        if (dy > 80) dev.querySelector(`[aria-controls="${sheet.id}"]`)?.click();
      };
      handle.addEventListener('pointerup', end);
      handle.addEventListener('pointercancel', end);
    }
  });
})();
