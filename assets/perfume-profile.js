/*
  <perfume-profile> (sections/perfume-profile-popup.liquid)
  Moves the listed product-page sections (Scent DNA, Notes, Performance, Best for,
  For you) into one <dialog>, then opens it from any link to those anchors. Tabs in
  the popup's header jump between them and follow the scroll. Without JS, or in the
  theme editor, the sections stay on the page (nothing is hidden).
*/
(() => {
  if (customElements.get('perfume-profile')) return;
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      this.tabsEl.innerHTML = [...this.targets].map(([anchor, { label }]) =>
        `<a class="ppm__tab" href="#${anchor}" data-ppm-tab="${anchor}">${label.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])}</a>`).join('');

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
