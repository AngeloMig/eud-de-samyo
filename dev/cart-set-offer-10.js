/* Local design study only: no cart, storage or Shopify requests. */
(() => {
  const P = {
    3: { paid: '₱381.10', save: '₱133.90', pct: '26%', set: 'trio', more: '2 more' },
    6: { paid: '₱360.50', save: '₱154.50', pct: '30%', set: 'six', more: '5 more' },
  };
  const scent = 'dior-sauvage-eau-de-parfum';

  document.querySelectorAll('[data-offer]').forEach((offer) => {
    const update = () => {
      const n = offer.querySelector('input[type=radio]:checked')?.value || '3';
      offer.dataset.count = n;
      offer.querySelectorAll('[data-t]').forEach((el) => { el.textContent = P[n][el.dataset.t]; });
      offer.querySelectorAll('[data-build]:not([data-fixed])').forEach((a) => { a.href = `vial-picker.html?set=${n}x1&scent=${scent}`; });
    };
    offer.addEventListener('change', update);
    update();
  });

  document.querySelectorAll('[data-dismiss]').forEach((button) => button.addEventListener('click', () => {
    const drawer = button.closest('.drawer');
    const offer = button.closest('[data-offer]');
    const restore = drawer.querySelector('[data-restore]');
    offer.hidden = true;
    restore.hidden = false;
    restore.focus();
  }));
  document.querySelectorAll('[data-restore]').forEach((restore) => restore.addEventListener('click', () => {
    const offer = restore.closest('.drawer').querySelector('[data-offer]');
    offer.hidden = false;
    restore.hidden = true;
    (offer.querySelector('input:checked, [data-toggle], a') || offer).focus();
  }));

  document.querySelectorAll('[data-toggle]').forEach((button) => button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
  }));

  document.querySelectorAll('[data-preview-only], .d-close').forEach((button) => button.addEventListener('click', () => {
    const status = button.closest('.drawer').querySelector('.d-status');
    status.textContent = 'Preview only: no checkout or bag page here.';
  }));

  // Study navigation (same pattern as the other 10-idea pages).
  const ideas = [...document.querySelectorAll('.idea')];
  const links = [...document.querySelectorAll('[data-idea]')];
  const compare = document.getElementById('compare');
  let all = false;
  const choose = (n) => {
    if (!Number.isInteger(n) || n < 1 || n > ideas.length) n = 1;
    ideas.forEach((el, i) => { el.hidden = !all && i !== n - 1; });
    links.forEach((a) => (Number(a.dataset.idea) === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    if (all) document.getElementById(`idea-${n}`).scrollIntoView({ block: 'start' });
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
    compare.firstChild.textContent = all ? 'Show one design ' : 'View all 10 ';
    choose(fromHash());
  });
  document.querySelectorAll('[data-device]').forEach((b) => b.addEventListener('click', () => {
    document.body.classList.toggle('phone', b.dataset.device === 'mobile');
    document.querySelectorAll('[data-device]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
  window.addEventListener('hashchange', () => choose(fromHash()));
  choose(fromHash());
})();
