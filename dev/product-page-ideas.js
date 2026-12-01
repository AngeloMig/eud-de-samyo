/* Local design studies only (scent-profile-placement-10.html, similar-designs-5.html). */
(() => {
  document.querySelectorAll('[data-cmp]').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    document.getElementById(b.getAttribute('aria-controls')).hidden = !open;
  }));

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
