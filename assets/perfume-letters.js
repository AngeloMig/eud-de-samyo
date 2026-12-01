/*
  <perfume-letters> (sections/perfume-scent-letters.liquid)
  Turns the grid of letters into a stack: one on top, two peeking behind. The arrows,
  arrow keys, or dragging/swiping the top letter send it to the back. Nothing moves by
  itself. Reduced motion: the letters swap without flying. Without JS: the grid.
*/
(() => {
  if (customElements.get('perfume-letters')) return;
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n) => String(n).padStart(2, '0');

  class PerfumeLetters extends HTMLElement {
    connectedCallback() {
      if (this.ready) return;
      this.cards = [...this.querySelectorAll('[data-plt-card]')];
      if (this.cards.length < 2) return; // one letter stays as it is
      this.ready = true;
      this.order = this.cards.map((_, i) => i);
      this.section = this.closest('.plt');
      this.status = this.querySelector('[data-plt-status]');
      this.indexEl = this.section?.querySelector('[data-plt-index]');
      this.classList.add('is-stacked');
      this.setAttribute('role', 'group');
      this.setAttribute('aria-roledescription', 'letters');
      this.setAttribute('aria-label', `${this.cards.length} customer letters`);
      this.tabIndex = 0;
      const controls = this.section?.querySelector('[data-plt-controls]');
      if (controls) controls.hidden = false;
      const hint = this.section?.querySelector('[data-plt-hint]');
      if (hint) hint.hidden = false;
      this.section?.querySelector('[data-plt-prev]')?.addEventListener('click', () => this.prev());
      this.section?.querySelector('[data-plt-next]')?.addEventListener('click', () => this.next());
      this.addEventListener('keydown', (e) => {
        if (e.target !== this) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); this.next(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); this.prev(); }
      });
      this.drag();
      this.measure();
      if ('ResizeObserver' in window) {
        let w = this.offsetWidth;
        new ResizeObserver(() => { if (this.offsetWidth !== w) { w = this.offsetWidth; this.measure(); } }).observe(this);
      }
      this.render(false);
    }

    // The stack is as tall as its tallest letter (quotes are clamped to 8 lines).
    measure() {
      let tallest = 0;
      this.cards.forEach((c) => {
        c.style.position = 'relative';
        c.style.inset = 'auto';
        tallest = Math.max(tallest, c.offsetHeight);
        c.style.position = '';
        c.style.inset = '';
      });
      this.style.setProperty('--plt-h', `${Math.ceil(tallest) + 30}px`);
    }

    render(announce = true) {
      this.order.forEach((idx, pos) => {
        const card = this.cards[idx];
        card.dataset.pos = String(Math.min(pos, 3));
        const top = pos === 0;
        card.inert = !top;
        if (top) card.removeAttribute('aria-hidden');
        else card.setAttribute('aria-hidden', 'true');
      });
      const n = this.order[0] + 1;
      if (this.indexEl) this.indexEl.textContent = pad(n);
      if (announce && this.status) this.status.textContent = `Letter ${n} of ${this.cards.length}`;
    }

    next(toRight = false) {
      if (this.busy) return;
      const top = this.cards[this.order[0]];
      const finish = () => {
        top.classList.remove('is-leaving', 'to-right');
        top.style.removeProperty('--x');
        top.style.removeProperty('--r');
        this.order.push(this.order.shift());
        this.render();
        this.busy = false;
      };
      if (reduced()) return finish();
      this.busy = true;
      // From wherever a drag left it, fly off (the class values take over).
      top.style.removeProperty('--x');
      top.style.removeProperty('--r');
      top.classList.toggle('to-right', toRight);
      top.classList.add('is-leaving');
      setTimeout(finish, 380);
    }

    prev() {
      if (this.busy) return;
      const idx = this.order.pop();
      this.order.unshift(idx);
      const card = this.cards[idx];
      if (reduced()) return this.render();
      this.busy = true;
      card.classList.add('is-entering');
      this.render();
      card.getBoundingClientRect(); // start from off to the left
      requestAnimationFrame(() => {
        card.classList.remove('is-entering');
        setTimeout(() => { this.busy = false; }, 300);
      });
    }

    // Drag or swipe the top letter sideways; far enough sends it to the back.
    drag() {
      let start = null;
      this.addEventListener('pointerdown', (e) => {
        const card = e.target.closest('[data-plt-card]');
        if (!card || card.dataset.pos !== '0' || this.busy || e.button !== 0 || e.target.closest('a')) return;
        start = { x: e.clientX, y: e.clientY, card, moved: false, id: e.pointerId };
      });
      this.addEventListener('pointermove', (e) => {
        if (!start || e.pointerId !== start.id) return;
        const dx = e.clientX - start.x;
        if (!start.moved) {
          if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - start.y)) return;
          start.moved = true;
          start.card.classList.add('is-dragging');
          try { this.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
        }
        start.card.style.setProperty('--x', `${dx}px`);
        start.card.style.setProperty('--r', `${dx / 24}deg`);
      });
      const end = (e) => {
        if (!start || (e && e.pointerId !== start.id)) return;
        const { card, moved } = start;
        const dx = e ? e.clientX - start.x : 0;
        start = null;
        if (!moved) return;
        card.classList.remove('is-dragging');
        if (Math.abs(dx) > 90) this.next(dx > 0);
        else {
          card.style.removeProperty('--x');
          card.style.removeProperty('--r');
        }
      };
      this.addEventListener('pointerup', end);
      this.addEventListener('pointercancel', () => end());
    }
  }
  customElements.define('perfume-letters', PerfumeLetters);
})();
