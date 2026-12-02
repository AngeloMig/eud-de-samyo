/* Scent dial improvements study (notes-dial-10.html) only. Each [data-dial]:
   [data-stage] buttons (switch tabs, arc buttons, photos) pick a stage; [data-step] arrows;
   [data-drag] turns the needle by pointer or the slider knob's arrow keys; [data-sweep]
   sweeps once when it comes into view (not under reduced motion; stops on hover/tap/focus);
   [data-swipe] steps on a horizontal swipe. --a is the needle angle in degrees. */
(() => {
  const W = 400, CX = 200, CY = 206;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-dial]').forEach((g) => {
    const btns = [...g.querySelectorAll('[data-stage]')];
    const panels = [...g.querySelectorAll('[data-panel]')];
    const ghosts = [...g.querySelectorAll('[data-ghost]')];
    const counts = [...g.querySelectorAll('[data-count]')];
    const knob = g.querySelector('[role="slider"]');
    const svg = g.querySelector('.nd-svg');
    const names = panels.map((p) => p.querySelector('.nd-stage').textContent);
    let cur = 0;
    let tour = null;

    const set = (i, live) => {
      cur = i;
      g.dataset.on = String(i);
      if (!live) g.style.setProperty('--a', String(-150 + 60 * i));
      panels.forEach((p) => p.classList.toggle('is-on', Number(p.dataset.panel) === i));
      ghosts.forEach((p) => p.classList.toggle('is-on', Number(p.dataset.ghost) === i));
      btns.forEach((b) => {
        const on = Number(b.dataset.stage) === i;
        b.classList.toggle('is-on', on);
        if (b.getAttribute('role') === 'tab') b.setAttribute('aria-selected', String(on));
        else if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String(on));
      });
      counts.forEach((c) => { c.textContent = `0${i + 1} / 03`; });
      if (knob) { knob.setAttribute('aria-valuenow', String(i + 1)); knob.setAttribute('aria-valuetext', names[i]); }
    };
    const stop = () => { if (tour) { clearTimeout(tour); tour = null; } g.classList.remove('is-touring'); };
    const go = (i) => { stop(); g.classList.add('is-touched'); set(Math.max(0, Math.min(2, i))); };

    btns.forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.stage))));
    g.querySelectorAll('[data-seg]').forEach((p) => p.addEventListener('click', () => go(Number(p.dataset.seg))));
    g.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => go((cur + Number(b.dataset.step) + 3) % 3)));
    g.addEventListener('keydown', (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (!tab || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const tabs = btns.filter((b) => b.getAttribute('role') === 'tab');
      const i = (tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      tabs[i].focus();
      go(Number(tabs[i].dataset.stage));
    });

    if (knob) {
      knob.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
        if (e.key === 'Home') go(0);
        else if (e.key === 'End') go(2);
        else if (d) go(cur + d);
        else return;
        e.preventDefault();
      });
    }

    if (g.hasAttribute('data-drag') && svg) {
      const angleAt = (e) => {
        const box = svg.getBoundingClientRect();
        const k = box.width / W;
        const dx = (e.clientX - box.left) / k - CX;
        const dy = CY - (e.clientY - box.top) / k;
        let t = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (t < 0) t = dx < 0 ? 180 : 0;
        return Math.min(174, Math.max(6, t));
      };
      let down = null;
      const move = (e) => {
        const t = angleAt(e);
        g.style.setProperty('--a', String(-t));
        const i = Math.min(2, Math.floor((180 - t) / 60));
        if (i !== cur) set(i, true);
      };
      svg.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        stop();
        g.classList.add('is-touched');
        down = { x: e.clientX, y: e.clientY, moved: false };
        svg.setPointerCapture(e.pointerId);
        move(e);
      });
      svg.addEventListener('pointermove', (e) => {
        if (!down) return;
        if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) { down.moved = true; g.classList.add('is-dragging'); }
        if (down.moved) move(e);
      });
      const end = () => { if (!down) return; down = null; g.classList.remove('is-dragging'); set(cur); };
      svg.addEventListener('pointerup', end);
      svg.addEventListener('pointercancel', end);
    }

    const sw = g.querySelector('[data-swipe]');
    if (sw) {
      let x0 = null;
      sw.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
      sw.addEventListener('pointerup', (e) => {
        if (x0 === null) return;
        const dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 40) go((cur + (dx < 0 ? 1 : 2)) % 3);
      });
    }

    if (g.hasAttribute('data-sweep')) {
      g.addEventListener('mouseenter', stop);
      g.addEventListener('focusin', stop);
      const run = () => {
        if (reduce.matches || g.classList.contains('is-touched')) return;
        stop();
        g.classList.add('is-touring');
        g.style.setProperty('--a', '-174');
        const seq = [0, 1, 2, 0];
        let k = 0;
        const step = () => {
          set(seq[k]);
          k += 1;
          if (k < seq.length) tour = setTimeout(step, 950);
          else { tour = null; setTimeout(() => g.classList.remove('is-touring'), 900); }
        };
        tour = setTimeout(step, 300);
      };
      new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) run(); }), { threshold: 0.6 }).observe(g);
    }

    set(0);
  });
})();
