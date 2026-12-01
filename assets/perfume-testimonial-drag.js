/* Seek the existing CSS marquee on drag; CSS still owns autoplay and pause. */
(() => {
  if (window.SangyoTestimonialDrag) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modulo = (n, size) => ((n % size) + size) % size;
  function init(root = document) {
    root.querySelectorAll('.pvo[data-pvo-draggable="true"] .pvo__row').forEach((viewport) => {
      if (viewport.dataset.pvoDragReady) return;
      const track = viewport.querySelector('.pvo__track');
      viewport.closest('.pvo__rows')?.removeAttribute('tabindex');
      if (!track) return;
      viewport.dataset.pvoDragReady = 'true';
      const hidden = !!viewport.closest('[aria-hidden="true"]');
      if (!hidden) {
        viewport.tabIndex = 0;
        viewport.setAttribute('role', 'region');
        viewport.setAttribute('aria-label', 'Testimonials. Drag or swipe left or right, or use the arrow keys.');
      }
      let gesture = null, suppressClick = false;
      const animationState = () => {
        if (reduced.matches) return null;
        const animation = track.getAnimations().find((a) => a.animationName === 'pvo-drift');
        const width = track.querySelector('.pvo__set')?.offsetWidth;
        const duration = Number(animation?.effect?.getTiming().duration);
        return animation && width > 0 && duration > 0 ? { animation, width, duration,
          reverse: getComputedStyle(track).animationDirection === 'reverse' ? -1 : 1 } : null;
      };
      function shift(dx, state = animationState(), time) {
        if (!state) return;
        const current = time ?? Number(state.animation.currentTime ?? 0);
        state.animation.currentTime = modulo(current - dx / state.width * state.duration * state.reverse, state.duration);
      }
      function finish(e) {
        if (!gesture || (e && e.pointerId !== gesture.id)) return;
        const id = gesture.id;
        gesture = null;
        viewport.classList.remove('is-dragging', 'is-interacting');
        if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
        setTimeout(() => { suppressClick = false; }, 0);
      }
      viewport.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        const state = animationState();
        if (!state && !reduced.matches) return;
        viewport.classList.add('is-interacting');
        suppressClick = false;
        gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, time: Number(state?.animation.currentTime ?? 0), scroll: viewport.scrollLeft, state, dragging: false };
      });
      viewport.addEventListener('pointermove', (e) => {
        if (!gesture || e.pointerId !== gesture.id) return;
        const dx = e.clientX - gesture.x, dy = e.clientY - gesture.y;
        if (!gesture.dragging) {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) { finish(e); return; }
          gesture.dragging = true;
          suppressClick = true;
          viewport.classList.add('is-dragging');
          viewport.setPointerCapture(e.pointerId);
        }
        if (e.cancelable) e.preventDefault();
        if (gesture.state) shift(dx, gesture.state, gesture.time);
        else viewport.scrollLeft = gesture.scroll - dx;
      });
      viewport.addEventListener('pointerup', finish);
      viewport.addEventListener('pointercancel', finish);
      viewport.addEventListener('lostpointercapture', finish);
      viewport.addEventListener('dragstart', (e) => e.preventDefault());
      viewport.addEventListener('click', (e) => {
        if (suppressClick) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
      viewport.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        const dx = (e.key === 'ArrowLeft' ? 1 : -1) * viewport.clientWidth * 0.4;
        if (reduced.matches) viewport.scrollLeft -= dx;
        else shift(dx);
      });
      viewport.addEventListener('focusin', (e) => {
        const link = e.target.closest('a');
        if (!link) return;
        const box = viewport.getBoundingClientRect(), item = link.getBoundingClientRect();
        if (item.left < box.left || item.right > box.right) shift((box.left + box.right - item.left - item.right) / 2);
      });
    });
    root.querySelectorAll('.pvo').forEach((section) => {
      if (section.dataset.visibilityReady || !('IntersectionObserver' in window)) return;
      section.dataset.visibilityReady = 'true';
      const observer = new IntersectionObserver(([entry]) => section.classList.toggle('is-offscreen', !entry.isIntersecting));
      observer.observe(section);
    });
  }
  const visibility = () => document.querySelectorAll('.pvo').forEach((section) => section.classList.toggle('is-document-hidden', document.hidden));
  document.addEventListener('visibilitychange', visibility);
  window.SangyoTestimonialDrag = { init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { init(); visibility(); }, { once: true });
  else { init(); visibility(); }
  document.addEventListener('shopify:section:load', (e) => init(e.target));
})();
