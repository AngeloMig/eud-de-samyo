/* Seek the existing CSS marquee on drag; CSS still owns autoplay and pause. */
(() => {
  if (window.SangyoBrandDrag) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modulo = (n, size) => ((n % size) + size) % size;
  function init(root = document) {
    root.querySelectorAll('.pb[data-pb-draggable="true"] .pb__viewport').forEach((viewport) => {
      if (viewport.dataset.pbDragReady) return;
      const track = viewport.querySelector('.pb__track');
      if (!track) return;
      viewport.dataset.pbDragReady = 'true';
      const hidden = !!viewport.closest('[aria-hidden="true"]');
      if (!hidden) {
        viewport.tabIndex = 0;
        viewport.setAttribute('role', 'region');
        viewport.setAttribute('aria-label', 'Brand names. Drag left or right, or use the arrow keys.');
      }
      let gesture = null, suppressClick = false;
      const animationState = () => {
        if (reduced.matches) return null;
        const animation = track.getAnimations().find((a) => a.animationName === 'pb-marquee');
        const width = track.querySelector('.pb__list')?.offsetWidth;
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
        viewport.classList.remove('is-dragging');
        if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
        setTimeout(() => { suppressClick = false; }, 0);
      }
      viewport.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        const state = animationState();
        if (!state) return;
        suppressClick = false;
        gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, time: Number(state.animation.currentTime ?? 0), state, dragging: false };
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
        shift(dx, gesture.state, gesture.time);
      });
      viewport.addEventListener('pointerup', finish);
      viewport.addEventListener('pointercancel', finish);
      viewport.addEventListener('lostpointercapture', finish);
      viewport.addEventListener('dragstart', (e) => { if (!reduced.matches) e.preventDefault(); });
      viewport.addEventListener('click', (e) => {
        if (suppressClick) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
      viewport.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || reduced.matches) return;
        e.preventDefault();
        shift((e.key === 'ArrowLeft' ? 1 : -1) * viewport.clientWidth * 0.4);
      });
      viewport.addEventListener('focusin', (e) => {
        const link = e.target.closest('a');
        if (!link) return;
        const box = viewport.getBoundingClientRect(), item = link.getBoundingClientRect();
        if (item.left < box.left || item.right > box.right) shift((box.left + box.right - item.left - item.right) / 2);
      });
    });
  }
  window.SangyoBrandDrag = { init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init(), { once: true });
  else init();
  document.addEventListener('shopify:section:load', (e) => init(e.target));
})();
