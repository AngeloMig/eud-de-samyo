/*
  <perfume-notes-dial>: the Notes "scent dial" (sections/perfume-journey.liquid).
  - The arc parts ([data-stage] buttons, and the SVG parts for mouse users) pick a stage.
  - The needle's knob is a slider: drag it (or tap anywhere on the dial) and it snaps to
    the stage you let go on; arrow keys / Home / End move it from the keyboard.
  - [data-sweep]: the first time the dial is fully in view (page or scent profile popup)
    the needle sweeps once through the three stages and back to the first. Never under
    reduced motion; it stops on hover, focus or a tap.
  --a is the needle angle in degrees (-150, -90, -30 at the three stage centres).
  Dial geometry: viewBox 400 x 236, centre 200/206 (keep in step with the CSS).
*/
(() => {
  if (customElements.get('perfume-notes-dial')) return;
  const W = 400;
  const CX = 200;
  const CY = 206;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  customElements.define('perfume-notes-dial', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '1';
      this.btns = [...this.querySelectorAll('[data-stage]')];
      this.panels = [...this.querySelectorAll('[data-panel]')];
      this.ghosts = [...this.querySelectorAll('[data-ghost]')];
      this.knob = this.querySelector('[role="slider"]');
      this.svg = this.querySelector('.pnd__svg');
      this.names = this.panels.map((p) => p.querySelector('.pnd__stage')?.textContent.trim() || '');
      this.cur = 0;
      this.tour = null;

      this.btns.forEach((b) => b.addEventListener('click', () => this.go(Number(b.dataset.stage))));
      this.knob?.addEventListener('keydown', (e) => {
        const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
        if (e.key === 'Home') this.go(0);
        else if (e.key === 'End') this.go(2);
        else if (step) this.go(this.cur + step);
        else return;
        e.preventDefault();
      });
      this.querySelectorAll('[data-pnd-more]').forEach((b) =>
        b.addEventListener('click', () => {
          const list = b.previousElementSibling;
          const open = !list.classList.contains('is-all');
          list.classList.toggle('is-all', open);
          b.setAttribute('aria-expanded', open ? 'true' : 'false');
          b.textContent = open ? 'Show fewer' : b.dataset.label;
        })
      );
      if (this.svg) this.bindDrag();
      if (this.hasAttribute('data-sweep')) this.bindSweep();

      this.set(0);
      this.classList.add('is-ready');
    }

    set(i, live) {
      this.cur = i;
      this.dataset.on = String(i);
      if (!live) this.style.setProperty('--a', String(-150 + 60 * i));
      this.panels.forEach((p) => p.classList.toggle('is-on', Number(p.dataset.panel) === i));
      this.ghosts.forEach((g) => g.classList.toggle('is-on', Number(g.dataset.ghost) === i));
      this.btns.forEach((b) => {
        const on = Number(b.dataset.stage) === i;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (this.knob) {
        this.knob.setAttribute('aria-valuenow', String(i + 1));
        this.knob.setAttribute('aria-valuetext', this.names[i] || String(i + 1));
      }
    }

    stop() {
      if (this.tour) clearTimeout(this.tour);
      this.tour = null;
      this.classList.remove('is-touring');
    }

    go(i) {
      this.stop();
      this.classList.add('is-touched');
      this.set(Math.max(0, Math.min(2, i)));
    }

    bindDrag() {
      const svg = this.svg;
      const angleAt = (e) => {
        const box = svg.getBoundingClientRect();
        const k = box.width / W;
        const dx = (e.clientX - box.left) / k - CX;
        const dy = CY - (e.clientY - box.top) / k;
        let t = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (t < 0) t = dx < 0 ? 180 : 0;
        return Math.min(174, Math.max(6, t));
      };
      const move = (e) => {
        const t = angleAt(e);
        this.style.setProperty('--a', String(-t));
        const i = Math.min(2, Math.floor((180 - t) / 60));
        if (i !== this.cur) this.set(i, true);
      };
      let down = null;
      svg.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        this.stop();
        this.classList.add('is-touched');
        down = { x: e.clientX, y: e.clientY, moved: false };
        svg.setPointerCapture(e.pointerId);
        move(e);
      });
      svg.addEventListener('pointermove', (e) => {
        if (!down) return;
        if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) {
          down.moved = true;
          this.classList.add('is-dragging');
        }
        if (down.moved) move(e);
      });
      const end = () => {
        if (!down) return;
        down = null;
        this.classList.remove('is-dragging');
        this.set(this.cur);
      };
      svg.addEventListener('pointerup', end);
      svg.addEventListener('pointercancel', end);
    }

    bindSweep() {
      this.addEventListener('mouseenter', () => this.stop());
      this.addEventListener('focusin', () => this.stop());
      const io = new IntersectionObserver((entries) => {
        if (!entries.some((en) => en.isIntersecting)) return;
        io.disconnect();
        if (reduce.matches || this.classList.contains('is-touched') || this.matches(':hover')) return;
        this.classList.add('is-touring');
        this.style.setProperty('--a', '-174');
        const seq = [0, 1, 2, 0];
        let k = 0;
        const step = () => {
          if (!this.classList.contains('is-touring')) return;
          this.set(seq[k]);
          k += 1;
          if (k < seq.length) this.tour = setTimeout(step, 950);
          else this.tour = setTimeout(() => this.stop(), 900);
        };
        this.tour = setTimeout(step, 300);
      }, { threshold: 0.8 });
      io.observe(this.svg || this);
    }
  });
})();
