const ideas=[...document.querySelectorAll('.idea')],links=[...document.querySelectorAll('[data-idea]')],compare=document.getElementById('compare');
let all=false;
function choose(n){if(!Number.isInteger(n)||n<1||n>ideas.length)n=1;ideas.forEach((el,i)=>el.hidden=!all&&i!==n-1);links.forEach(a=>{if(Number(a.dataset.idea)===n)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});if(all)document.getElementById('idea-'+n).scrollIntoView({block:'start'});}
links.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const n=Number(a.dataset.idea);history.replaceState(null,'','#idea-'+n);choose(n)}));
compare.addEventListener('click',()=>{all=!all;document.body.classList.toggle('compare',all);compare.setAttribute('aria-pressed',String(all));compare.firstChild.textContent=all?'Show one design ':'View all 10 ';choose(Number(location.hash.match(/idea-(\d+)/)?.[1]||1));});
document.querySelectorAll('[data-device]').forEach(b=>b.addEventListener('click',()=>{document.body.classList.toggle('phone',b.dataset.device==='mobile');document.querySelectorAll('[data-device]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}));
const tabs=[...document.querySelectorAll('[data-purpose]')];
function purpose(tab){tabs.forEach((b,i)=>{const on=b===tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;document.getElementById('purpose-'+i).hidden=!on;});}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>purpose(tab));tab.addEventListener('keydown',e=>{let index;if(e.key==='ArrowRight')index=(i+1)%tabs.length;if(e.key==='ArrowLeft')index=(i-1+tabs.length)%tabs.length;if(e.key==='Home')index=0;if(e.key==='End')index=tabs.length-1;if(index!==undefined){e.preventDefault();purpose(tabs[index]);tabs[index].focus()}})});
window.addEventListener('hashchange',()=>{const match=location.hash.match(/^#idea-(\d+)$/);if(match)choose(Number(match[1]))});
choose(Number(location.hash.match(/idea-(\d+)/)?.[1]||1));
