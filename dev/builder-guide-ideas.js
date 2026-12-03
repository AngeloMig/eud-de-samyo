(() => {
 const data=JSON.parse(document.querySelector('#idea-data').textContent), buttons=[...document.querySelectorAll('[data-idea]')], frame=document.querySelector('iframe');
 function select(n){
  n=Math.max(1,Math.min(10,n));const [title,description,test]=data[n-1];
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.idea)===n)));
  document.querySelector('[data-study-number]').textContent=String(n).padStart(2,'0')+' / 10';
  document.querySelector('#study-title').textContent=title;document.querySelector('[data-study-description]').textContent=description;document.querySelector('[data-study-test]').textContent=test;
  frame.src=`builder-guide-idea-${n}.html`;frame.title=`Interactive mobile builder idea ${n}`;
  history.replaceState(null,'','#'+n);
 }
 buttons.forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset.idea))));
 const initial=Number(location.hash.slice(1));if(initial>=1&&initial<=10)select(initial);
})();
