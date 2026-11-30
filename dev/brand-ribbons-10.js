document.querySelectorAll('[data-brand-step]').forEach(button=>button.addEventListener('click',()=>{
  const viewport=button.closest('.ribbon-study').querySelector('.pb__rb--a .pb__viewport');
  viewport.dispatchEvent(new KeyboardEvent('keydown',{key:button.dataset.brandStep==='right'?'ArrowRight':'ArrowLeft',bubbles:true,cancelable:true}));
}));
