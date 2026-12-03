(() => {
 const ideas=JSON.parse(document.querySelector('#flow-ideas').textContent), frame=document.querySelector('iframe');
 function show(n){
  if(n<1||n>5)return;
  document.querySelectorAll('[data-flow-choice]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.flowChoice)===n)));
  const [title,description,hint]=ideas[n-1];
  document.querySelector('[data-study-number]').textContent=`0${n} / 05`;
  document.querySelector('#study-title').textContent=title;
  document.querySelector('[data-study-description]').textContent=description;
  document.querySelector('[data-study-test]').textContent=hint;
  frame.src=`builder-flow-${n}.html`; frame.title=`Shopping flow ${n}: ${title}`;
  document.querySelector('[data-direct]').href=`builder-flow-${n}.html`;
  history.replaceState(null,'','#'+n);
 }
 document.querySelectorAll('[data-flow-choice]').forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.flowChoice))));
 const initial=Number(location.hash.slice(1));if(initial)show(initial);
})();
