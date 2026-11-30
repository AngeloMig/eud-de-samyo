/* Local design study only: no cart, storage or Shopify requests. */
(() => {
  const SOLO = { 1: 51500, 2: 96000 }; // centavos: Sauvage 1 ml / 2 ml solo price
  const PCT = { 3: 26, 6: 30 };
  const NAMES = { 1: ['Try trio', 'Discovery six'], 2: ['Wear trio', 'Wardrobe six'] };
  const peso = (c) => `₱${(c / 100).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const scent = 'dior-sauvage-eau-de-parfum';

  document.querySelectorAll('[data-offer]').forEach((offer) => {
    const n = (name) => offer.querySelector(`input[name^="${name}-"]:checked`)?.value;
    const update = () => {
      const count = n('set') || '3';
      const size = n('size') || '1';
      const solo = SOLO[size];
      const paid = solo - Math.round((solo * PCT[count]) / 100);
      const t = {
        paid: peso(paid), save: peso(solo - paid), solo: peso(solo), pct: `${PCT[count]}%`,
        set: count === '3' ? 'trio' : 'six', more: `${count - 1} more`, size: `${size} ml`,
        trioName: NAMES[size][0], sixName: NAMES[size][1],
      };
      offer.dataset.count = count;
      offer.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t[el.dataset.t]; });
      offer.querySelectorAll('[data-build]').forEach((a) => { a.href = `vial-picker.html?set=${count}x${size}&scent=${scent}`; });
    };
    offer.addEventListener('change', update);
    update();
  });

  document.querySelectorAll('[data-dismiss]').forEach((button) => button.addEventListener('click', () => {
    const restore = button.closest('.drawer').querySelector('[data-restore]');
    button.closest('[data-offer]').hidden = true;
    restore.hidden = false;
    restore.focus();
  }));
  document.querySelectorAll('[data-restore]').forEach((restore) => restore.addEventListener('click', () => {
    const offer = restore.closest('.drawer').querySelector('[data-offer]');
    offer.hidden = false;
    restore.hidden = true;
    (offer.querySelector('input:checked') || offer).focus();
  }));
  document.querySelectorAll('[data-preview-only], .d-close').forEach((button) => button.addEventListener('click', () => {
    button.closest('.drawer').querySelector('.d-status').textContent = 'Preview only: no checkout or bag page here.';
  }));

  // Study navigation (same pattern as the other 10-idea pages).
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
