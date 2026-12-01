/* Local design studies only (scent-profile-placement-10.html, similar-designs-5.html). */
(() => {
  document.querySelectorAll('[data-cmp]').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    document.getElementById(b.getAttribute('aria-controls')).hidden = !open;
  }));

  // Compact Where to buy study: [data-open] toggles its panel; × , Escape, the scrim
  // and an outside click close it; focus goes back to the button.
  const close = (btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    const scrim = document.querySelector(`[data-scrim="${panel.id}"]`);
    if (scrim) scrim.hidden = true;
  };
  const closeAll = (except) => document.querySelectorAll('[data-open][aria-expanded="true"]').forEach((b) => { if (b !== except) close(b); });
  document.querySelectorAll('[data-open]').forEach((btn) => btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    const open = panel.hidden;
    closeAll(btn);
    if (!open) return close(btn);
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    const scrim = document.querySelector(`[data-scrim="${panel.id}"]`);
    if (scrim) scrim.hidden = false;
    panel.querySelector('a, button')?.focus({ preventScroll: true });
    panel.querySelectorAll('[data-close]').forEach((x) => { x.onclick = () => { close(btn); btn.focus(); }; });
    if (scrim) scrim.onclick = () => { close(btn); btn.focus(); };
  }));
  document.addEventListener('click', (e) => { if (!e.target.closest('.wc-panel')) closeAll(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const btn = document.querySelector('[data-open][aria-expanded="true"]');
    if (btn) { close(btn); btn.focus(); }
  });

  const ideas = [...document.querySelectorAll('.idea')];
  const links = [...document.querySelectorAll('[data-idea]')];
  const compare = document.getElementById('compare');
  let all = false;
  const choose = (i) => {
    if (!Number.isInteger(i) || i < 1 || i > ideas.length) i = 1;
    ideas.forEach((el, k) => { el.hidden = !all && k !== i - 1; });
    links.forEach((a) => (Number(a.dataset.idea) === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    if (all) document.getElementById(`idea-${i}`).scrollIntoView({ block: 'start' });
  };
  const fromHash = () => Number(location.hash.match(/idea-(\d+)/)?.[1] || 1);
  links.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    history.replaceState(null, '', `#idea-${a.dataset.idea}`);
    choose(Number(a.dataset.idea));
  }));
  compare.addEventListener('click', () => {
    all = !all;
    document.body.classList.toggle('compare', all);
    compare.setAttribute('aria-pressed', String(all));
    compare.firstChild.textContent = all ? 'Show one ' : 'View all ';
    choose(fromHash());
  });
  document.querySelectorAll('[data-device]').forEach((b) => b.addEventListener('click', () => {
    document.body.classList.toggle('phone', b.dataset.device === 'mobile');
    document.querySelectorAll('[data-device]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
  window.addEventListener('hashchange', () => choose(fromHash()));
  choose(fromHash());
})();
