/* Notes section study only. In each [data-group]: [data-stage] buttons show the matching
   [data-panel] (accordion rows toggle), and set --stage (0–2) for the dial and vial. */
(() => {
  document.querySelectorAll('[data-group]').forEach((group) => {
    const buttons = [...group.querySelectorAll('[data-stage]')];
    const panels = [...group.querySelectorAll('[data-panel]')];
    const accordion = group.classList.contains('n3');
    const show = (i) => {
      const reopen = accordion && panels[i].classList.contains('is-on');
      panels.forEach((p, k) => p.classList.toggle('is-on', !reopen && k === i));
      buttons.forEach((b) => {
        const on = !reopen && Number(b.dataset.stage) === i;
        b.classList.toggle('is-on', on);
        if (b.getAttribute('role') === 'tab') b.setAttribute('aria-selected', String(on));
        else b.setAttribute('aria-expanded', String(on));
      });
      group.style.setProperty('--stage', String(i));
    };
    buttons.forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.stage))));
    group.addEventListener('keydown', (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (!tab || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const tabs = buttons.filter((b) => b.getAttribute('role') === 'tab');
      const i = (tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      tabs[i].focus();
      show(Number(tabs[i].dataset.stage));
    });
  });
})();
