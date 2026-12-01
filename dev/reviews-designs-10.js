(() => {
  const ideas=[...document.querySelectorAll('.idea')], links=[...document.querySelectorAll('[data-idea]')];
  let all=false;
  const choose=n=>{if(!Number.isInteger(n)||n<1||n>ideas.length)n=1;ideas.forEach((el,i)=>el.hidden=!all&&i!==n-1);links.forEach(a=>a.setAttribute('aria-current',String(Number(a.dataset.idea)===n)));};
  const current=()=>Number(location.hash.match(/idea-(\d+)/)?.[1]||1);
  links.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();history.replaceState(null,'',a.hash);choose(Number(a.dataset.idea));if(all)document.getElementById(a.hash.slice(1)).scrollIntoView({block:'start'});}));
  document.getElementById('compare').addEventListener('click',e=>{all=!all;e.currentTarget.textContent=all?'Show one design':'View all 10';e.currentTarget.setAttribute('aria-pressed',String(all));choose(current());});
  document.querySelectorAll('[data-device]').forEach(b=>b.addEventListener('click',()=>{document.body.classList.toggle('phone',b.dataset.device==='mobile');document.querySelectorAll('[data-device]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));
  document.querySelectorAll('[data-focus-choice]').forEach(b=>b.addEventListener('click',()=>{const focus=b.closest('[data-focus]');focus.querySelectorAll('[data-focus-panel]').forEach(p=>p.hidden=p.dataset.focusPanel!==b.dataset.focusChoice);focus.querySelectorAll('[data-focus-choice]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));
  document.getElementById('review-perfume').addEventListener('change',e=>document.querySelectorAll('[data-selected]').forEach(p=>p.hidden=p.dataset.selected!==e.target.value));
  window.addEventListener('hashchange',()=>choose(current()));choose(current());
})();
