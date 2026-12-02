/* Performance study only (performance-ideas-10.html): the "Show it assessed (sample
   values)" switch, flip cards (#8) and the scale switch (#10). */
(() => {
  const sample = document.getElementById('sample');
  sample?.addEventListener('click', () => {
    const on = sample.getAttribute('aria-pressed') !== 'true';
    sample.setAttribute('aria-pressed', String(on));
    document.body.classList.toggle('show-sample', on);
  });
  document.querySelectorAll('[data-flip]').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
  }));
  document.querySelectorAll('[data-tabs]').forEach((g) => {
    const tabs = [...g.querySelectorAll('[data-tab]')];
    const panels = [...g.querySelectorAll('[data-tpanel]')];
    const show = (i) => {
      tabs.forEach((t, k) => { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', String(k === i)); });
      panels.forEach((p, k) => p.classList.toggle('is-on', k === i));
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
    g.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(e.target.closest('[data-tab]'));
      if (i < 0 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const n = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      tabs[n].focus();
      show(n);
    });
  });
})();
