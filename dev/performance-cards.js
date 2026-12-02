/* Performance cards study only (performance-cards-10.html): the data view switch,
   cards that turn (aria-expanded), "open in place" (one open per group) and the
   phone swipe deck's dots. */
(() => {
  document.querySelectorAll('[data-view]').forEach((b) => {
    if (b.tagName !== 'BUTTON') return;
    b.addEventListener('click', () => {
      document.body.dataset.view = b.dataset.view;
      document.querySelectorAll('button[data-view]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
  });
  document.querySelectorAll('[data-card]').forEach((c) => c.addEventListener('click', () => {
    const open = c.getAttribute('aria-expanded') !== 'true';
    const group = c.closest('[data-expand]');
    if (group) group.querySelectorAll('[data-card]').forEach((o) => o.setAttribute('aria-expanded', 'false'));
    c.setAttribute('aria-expanded', String(open));
    if (group) group.classList.toggle('has-open', open);
  }));
  document.querySelectorAll('[data-deck]').forEach((deck) => {
    const dots = [...(deck.nextElementSibling?.querySelectorAll('i') || [])];
    deck.addEventListener('scroll', () => {
      const i = Math.round(deck.scrollLeft / Math.max(1, deck.firstElementChild.getBoundingClientRect().width));
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
    }, { passive: true });
  });
})();
