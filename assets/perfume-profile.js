/*
  <perfume-profile> (sections/perfume-profile-popup.liquid)
  Moves the listed product-page sections (Scent DNA, Notes, Performance, Best for,
  For you) into one <dialog>, then opens it from any link to those anchors. Tabs in
  the popup's header (round icons + labels, or the text capsule) jump between them
  and follow the scroll. Without JS, or in the
  theme editor, the sections stay on the page (nothing is hidden).
*/
(() => {
  if (customElements.get('perfume-profile')) return;
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Icon tabs (owner 2026-12-02, dev/scent-nav-ideas-10.html #5), keyed by anchor;
  // any other anchor gets a plain dot.
  const ICONS = {
    'scent-dna': '<path d="M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9M9 6.5h6M9 17.5h6"/>',
    notes: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11Z"/>',
    performance: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    'best-for': '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"/>',
    'for-you': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    dot: '<circle cx="12" cy="12" r="3"/>',
  };

  // The section's outer box: Shopify's wrapper, or the top-level block in <main>.
  const outerOf = (el) => {
    const wrap = el.closest('.shopify-section');
    if (wrap) return wrap;
    let node = el;
    while (node.parentElement && node.parentElement.id !== 'MainContent' && node.parentElement !== document.body) node = node.parentElement;
    return node.parentElement ? node : null;
  };

  class PerfumeProfile extends HTMLElement {
    connectedCallback() {
      if (this.ready) return;
      this.ready = true;
      this.dialog = this.querySelector('[data-ppm]');
      this.body = this.querySelector('[data-ppm-body]');
      this.tabsEl = this.querySelector('[data-ppm-tabs]');
      if (!this.dialog || typeof this.dialog.showModal !== 'function') return;
      if (this.dataset.designMode === 'true' || window.Shopify?.designMode) return; // editor: keep inline
      let items = [];
      try { items = JSON.parse(this.querySelector('[data-ppm-items]')?.textContent || '[]'); } catch (e) { items = []; }
      // Wait for the page's other sections (this one may come before them).
      const run = () => this.collect(items);
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
      else run();
    }

    collect(items) {
      this.targets = new Map();
      items.forEach(({ label, anchor }) => {
        const target = document.getElementById(anchor);
        if (!target || this.dialog.contains(target)) return;
        const outer = outerOf(target);
        if (!outer || outer.contains(this) || this.body.contains(outer)) return;
        this.body.appendChild(outer);
        this.targets.set(anchor, { label, target });
      });
      if (!this.targets.size) return;
      document.documentElement.classList.add('has-profile-popup');
      const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
      const icons = this.dataset.tabs === 'icons';
      this.tabsEl.classList.toggle('ppm__tabs--icons', icons);
      this.tabsEl.innerHTML = [...this.targets].map(([anchor, { label }]) => icons
        ? `<a class="ppm__tab" href="#${anchor}" data-ppm-tab="${anchor}"><span class="ppm__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[anchor] || ICONS.dot}</svg></span><small>${esc(label)}</small></a>`
        : `<a class="ppm__tab" href="#${anchor}" data-ppm-tab="${anchor}">${esc(label)}</a>`).join('');

      // Any link to a moved section opens the popup there (capture: before the
      // section nav's own smooth-scroll handler).
      document.addEventListener('click', (e) => {
        const a = e.target.closest?.('a[href*="#"]');
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const url = new URL(a.href, location.href);
        if (url.pathname !== location.pathname) return;
        const anchor = url.hash.slice(1);
        if (!this.targets.has(anchor)) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        this.open(anchor, this.dialog.contains(a));
      }, true);
      this.querySelector('[data-ppm-close]')?.addEventListener('click', () => this.close());
      this.dialog.addEventListener('cancel', (e) => { e.preventDefault(); this.close(); });
      this.dialog.addEventListener('click', (e) => { if (e.target === this.dialog) this.close(); });
      let frame = 0;
      this.body.addEventListener('scroll', () => frame || (frame = requestAnimationFrame(() => { frame = 0; this.sync(); })), { passive: true });
      // Images in the popup only load once it opens and push sections down: keep the
      // chosen section in place for a moment, until the shopper scrolls themselves.
      if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(() => {
          if (this.pin && performance.now() - this.pin.at < 2500) this.jump(this.pin.anchor);
        });
        [...this.body.children].forEach((c) => ro.observe(c));
      }
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) =>
        this.body.addEventListener(t, () => { this.pin = null; }, { passive: true }));
      const hash = location.hash.slice(1);
      if (this.targets.has(hash)) this.open(hash);
    }

    open(anchor, smooth = false) {
      if (!this.dialog.open) {
        this.dialog.showModal();
        document.documentElement.classList.add('ppm-open');
        smooth = false;
      }
      const glide = smooth && !reduced();
      this.jump(anchor, glide);
      this.pin = glide ? null : { anchor, at: performance.now() };
      this.sync(anchor);
      // Let the sections' own scroll-linked parts (Notes timeline) update.
      requestAnimationFrame(() => this.body.dispatchEvent(new Event('scroll')));
    }

    jump(anchor, glide = false) {
      const entry = this.targets.get(anchor);
      if (!entry) return;
      const top = entry.target.getBoundingClientRect().top - this.body.getBoundingClientRect().top + this.body.scrollTop - 8;
      this.body.scrollTo({ top: Math.max(0, top), behavior: glide ? 'smooth' : 'auto' });
    }

    close() {
      if (!this.dialog.open) return;
      this.dialog.close();
      document.documentElement.classList.remove('ppm-open');
    }

    sync(force) {
      let current = force;
      if (!current) {
        const line = this.body.getBoundingClientRect().top + 80;
        this.targets.forEach(({ target }, anchor) => { if (target.getBoundingClientRect().top <= line) current = anchor; });
        current = current || this.targets.keys().next().value;
        // At the very bottom the last (often short) section can't reach the line.
        const b = this.body;
        if (b.scrollTop > 0 && b.scrollTop + b.clientHeight >= b.scrollHeight - 2) current = [...this.targets.keys()].pop();
      }
      this.tabsEl.querySelectorAll('[data-ppm-tab]').forEach((t) => {
        const on = t.dataset.ppmTab === current;
        t.classList.toggle('is-current', on);
        if (on) t.setAttribute('aria-current', 'true');
        else t.removeAttribute('aria-current');
        if (on && this.dialog.open) {
          const r = t.getBoundingClientRect();
          const rr = this.tabsEl.getBoundingClientRect();
          if (r.left < rr.left || r.right > rr.right) this.tabsEl.scrollBy({ left: r.left - rr.left - 16, behavior: 'auto' });
        }
      });
    }
  }
  customElements.define('perfume-profile', PerfumeProfile);
})();
