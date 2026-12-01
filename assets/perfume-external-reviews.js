/* Outside ratings are distinct from SANGYÓ purchase reviews. The editable,
   sourced Customer voices blocks are the only fallback; no score is invented. */
(() => {
  const update = () => {
    document.querySelectorAll('[data-perfume-external-rating]').forEach((badge) => {
      const source = [...document.querySelectorAll('[data-external-review]')].find((card) =>
        card.dataset.productHandle === badge.dataset.productHandle);
      if (!source) return;
      const { rating, count, source: name, sourceUrl, countLabel } = source.dataset;
      const score = Number(rating), total = Number(count);
      if (!(score > 0 && score <= 5 && Number.isInteger(total) && total > 0 && name)) return;
      let url;
      try { url = new URL(sourceUrl); } catch { return; }
      if (url.protocol !== 'https:') return;
      const stars = badge.querySelector('.pp__stars');
      const label = badge.querySelector('.pp__rating-text');
      if (!label || !stars) return;
      stars.style.setProperty('--pct', `${score * 20}%`);
      label.replaceChildren();
      const value = document.createElement('b');
      value.textContent = `${score.toFixed(1)}/5`;
      label.append(value, document.createTextNode(` · ${total.toLocaleString('en-PH')} community ${countLabel === 'ratings' ? 'ratings' : 'reviews'}`));
      badge.href = url.href;
      badge.target = '_blank';
      badge.rel = 'noopener noreferrer';
      badge.classList.remove('is-empty');
      badge.classList.add('pp__rating--external');
      badge.setAttribute('aria-label', `External fragrance rating: ${score} out of 5, ${total} ${countLabel || 'reviews'} on ${name}. Opens in a new tab.`);
      // Flow with the brand instead of overlapping long brand names absolutely.
      const title = badge.closest('.pp__info')?.querySelector('.pp__title');
      const brand = title?.querySelector('.pp__brand');
      if (brand && !badge.closest('.pp__brand-rating-row')) {
        const row = document.createElement('div');
        row.className = 'pp__brand-rating-row';
        title.insertBefore(row, brand);
        row.append(brand, badge);
      }
    });
  };
  if (!window.sangyoExternalReviewListener) {
    window.sangyoExternalReviewListener = true;
    document.addEventListener('shopify:section:load', update);
    document.addEventListener('shopify:section:unload', update);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', update, { once: true });
  else update();
})();
