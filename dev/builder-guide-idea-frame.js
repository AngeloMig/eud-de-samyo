// Preview only: start at the actual section, not the store navigation above it.
addEventListener('load',()=>{
 const root=document.querySelector('[data-ptt]');
 if(!root)return;
 const header=document.querySelector('perfume-header');
 const target=root.getBoundingClientRect().top+scrollY-(header?.getBoundingClientRect().height || 110)-24;
 scrollTo({top:Math.max(0,target),behavior:'instant'});
});
