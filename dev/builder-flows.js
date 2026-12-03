/* Standalone design prototypes. Uses the local catalogue snapshot; never calls cart or checkout. */
(() => {
 const flow=Number(document.documentElement.dataset.flow);
 const products=JSON.parse(document.querySelector('#flow-catalog').textContent);
 const app=document.querySelector('#flow-app'), dialog=document.querySelector('#scent-drawer'), drawer=document.querySelector('#drawer-content');
 const sets=[
  {key:'3x1',name:'Try trio',count:3,size:1,off:26},
  {key:'6x1',name:'Discovery six',count:6,size:1,off:30},
  {key:'3x2',name:'Wear trio',count:3,size:2,off:26},
  {key:'6x2',name:'Wardrobe six',count:6,size:2,off:30},
  {key:'2x5',name:'Signature duo',count:2,size:5,off:0},
  {key:'1x10',name:'Travel ten',count:1,size:10,off:0},
 ];
 let selected=sets[0], picks=Array(3).fill(null), stage='set', slot=0, mode='own', message='';
 const fmt=new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP',maximumFractionDigits:2});
 const money=cents=>fmt.format(cents/100);
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const price=(p,s=selected)=>Math.round((p.soloPrices||p.prices)[[1,2,5,10].indexOf(s.size)]*100);
 const paid=(p,s=selected)=>price(p,s)-Math.round(price(p,s)*s.off/100);
 const count=()=>picks.filter(Boolean).length;
 const full=()=>count()===selected.count;
 const subtotal=()=>picks.filter(Boolean).reduce((a,p)=>a+price(p),0);
 const total=()=>subtotal()-Math.round(subtotal()*selected.off/100);
 const available=()=>products.filter(p=>Number.isFinite(price(p))).sort((a,b)=>price(a)-price(b));
 const range=s=>{const ps=products.map(p=>price(p,s)).filter(Number.isFinite).sort((a,b)=>a-b).slice(0,s.count);const sub=ps.reduce((a,b)=>a+b,0);return sub-Math.round(sub*s.off/100)};
 const check='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m4 10 4 4 8-8"/></svg>';
 const arrow='<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg>';
 const image=p=>(p?.imageSrc||p?.image)?`<img src="${esc(p.imageSrc||'../dev/shop-images/'+p.image)}" alt="" loading="lazy">`:`<span class="flow-image-fallback">${esc(p?.vendor||'')}</span>`;
 const action=(name,value,label,cls='',extra='')=>`<button type="button" class="${cls}" data-action="${name}" data-value="${esc(value)}" data-focus="${name}-${esc(value)}" ${extra}>${label}</button>`;
 const header=(title,copy)=>`<h1 class="flow-title" tabindex="-1">${title}</h1>${copy?`<p class="flow-copy">${copy}</p>`:''}`;
 function nav(){
  const active=stage==='set'?0:stage==='review'?2:1;
  if(flow===3||flow===2)return '';
  return `<nav class="flow-steps" aria-label="Shopping steps">${['Choose set','Pick scents','Review set'].map((t,i)=>action('stage',i,`<b>${i+1}</b>${t}`,'',i===active?'aria-current="step"':'')).join('')}</nav>`;
 }
 function setPanel(){
  return header('Choose your set','Start with the number of perfumes and vial size you want.')+`<div class="flow-sets" role="group" aria-label="Choose your set">${sets.map(s=>action('set',s.key,`<span class="flow-check">${selected.key===s.key?check:''}</span><img src="../assets/${s.size===1?'sample-decant-square.webp':s.size===2?'sample-decant-clear.webp':'sample-decant-amber.webp'}" alt=""><b>${s.name}</b><small>${s.count} × ${s.size} ml</small><strong>from ${money(range(s))}</strong>${s.off?`<span class="flow-discount">${s.off}% set saving</span>`:''}`,'flow-set',`aria-pressed="${selected.key===s.key}"`)).join('')}</div>`;
 }
 function picker(){
  const title=flow===2?`Choose perfume ${slot+1} of ${selected.count}`:'Pick your perfumes';
  const copy=flow===1?'Tap a bottle for details, then add it to your set.':flow===2?'Choose one scent for this vial, then tap Next. You can go Back to change any pick.':'Tap a perfume to add it. Tap a selected one to remove it.';
  const vials=`<ol class="flow-vials" aria-label="Your vials">${picks.map((p,i)=>`<li>${action('vial',i,`${p?image(p):''}<span>${p?`Vial ${i+1}`:`${i+1}. Choose`}</span>`,p?'is-filled':'',`${flow===2&&slot===i?'aria-current="true"':''} aria-label="${p?`Change vial ${i+1}: ${esc(p.title)}`:`Choose vial ${i+1}`}"`)}</li>`).join('')}</ol>`;
  return header(title,copy)+`<div class="flow-progress"><b>${count()} of ${selected.count} selected</b><small>${selected.count} × ${selected.size} ml${selected.off?` · ${selected.off}% off`:''}</small></div>${vials}<p class="flow-inline-status" role="status" aria-live="polite">${esc(message)}</p><div class="flow-scents" id="perfume-choices">${available().map(p=>{
   const at=picks.findIndex(x=>x?.id===p.id), on=flow===2?picks[slot]?.id===p.id:at>=0;
   const blocked=flow===2?at>=0&&at!==slot:full()&&at<0;
   if(flow===1)return action('scent',p.id,`${image(p)}<span class="flow-sr">${esc(p.vendor)} ${esc(p.title)} · ${money(paid(p))} per ${selected.size} ml vial</span>${at>=0?`<span class="flow-tile-picked" aria-hidden="true">${at+1}</span>`:''}<span class="flow-tile-info" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><circle cx="8" cy="8" r="6"/><path d="M8 7v5m0-8v1"/></svg></span>`, 'flow-scent flow-scent--compact', `aria-label="View details: ${esc(p.title)}${at>=0?`, selected in vial ${at+1}`:''}" aria-haspopup="dialog" aria-controls="perfume-details"`);
   return action('scent',p.id,`${image(p)}<small>${esc(p.vendor)}</small><b>${esc(p.title)}</b><strong>${money(paid(p))}</strong><span>${on?'Selected':blocked&&at>=0?`In vial ${at+1}`:`${selected.size} ml vial · ${selected.off?`${selected.off}% off`:'set price'}`}</span>`,'flow-scent',`aria-pressed="${on}" aria-disabled="${blocked}"`);
  }).join('')}</div>`;
 }
 function review(){
  return header('Review your set',`${esc(selected.name)} · ${selected.count} × ${selected.size} ml. Check each perfume before continuing.`)+`<ul class="flow-review">${picks.map((p,i)=>`<li>${p?image(p):''}<span><b>${esc(p?.title||'Choose a perfume')}</b><small>${p?money(paid(p)):''} · ${selected.size} ml</small></span>${action('change',i,'Change','flow-change')}</li>`).join('')}</ul><div class="flow-totals"><p><span>Vials bought separately</span><span>${money(subtotal())}</span></p>${selected.off?`<p><span>Set saving (${selected.off}%)</span><span>−${money(subtotal()-total())}</span></p>`:''}<p class="is-total"><span>Total</span><span>${money(total())}</span></p></div><p class="flow-note">Design preview only. Delivery is not included. No order will be placed.</p>`;
 }
 function route(){return header('How would you like to choose?','You can change every scent before adding your set.')+action('mode','own','<b>Choose my perfumes</b><small>Pick a scent for every vial, at your own pace.</small>','flow-mode')+action('mode','suggested',`<b>Start with suggested scents</b><small>Your lowest-priced different scents, from ${money(range(selected))}. Review and change any of them.</small>`,'flow-mode')}
 function dock(){
  let back=stage!=='set', next='Next: Choose scents', detail=`${selected.name} · ${selected.count} × ${selected.size} ml`, amount=`from ${money(range(selected))}`;
  if(stage==='route')return `<footer class="flow-dock"><div class="flow-actions">${action('back','','Back','flow-back')}</div></footer>`;
  if(stage==='pick'){
   detail=`${count()} of ${selected.count} selected`;amount=money(total());
   if(flow===2)next=picks[slot]?(slot===selected.count-1?'Next: Review set':`Next: Perfume ${slot+2}`):`Choose perfume ${slot+1}`;
   else next=full()?'Next: Review set':`Choose ${selected.count-count()} more`;
  }
  if(stage==='review'){next='Add set to preview bag';detail=`${selected.name} · ${selected.count} × ${selected.size} ml`;amount=money(total())}
  return `<footer class="flow-dock"><p><span>${esc(detail)}</span><b>${esc(amount)}</b></p><div class="flow-actions">${back?action('back','','Back','flow-back'):''}${action('next','',esc(next),'flow-next')}</div></footer>`;
 }
 function accordion(){
  return header('Build your set','Work through one step at a time. Tap a completed summary to edit it.')+['set','pick','review'].map((key,i)=>`<section class="flow-accordion">${action('accordion',key,`<b>${i+1}</b><span>${['Choose your set','Pick your perfumes','Review your set'][i]}<small>${i===0?`${selected.name} · ${selected.count} × ${selected.size} ml`:i===1?`${count()} of ${selected.count} selected`:count()?money(total()):'Your total appears here'}</small></span><i aria-hidden="true">${stage===key?'−':'+'}</i>`,'',`aria-expanded="${stage===key}" aria-controls="panel-${key}"`)}<div class="flow-panel" id="panel-${key}" ${stage===key?'':'hidden'}>${stage===key?(key==='set'?setPanel():key==='pick'?picker():review()):''}</div></section>`).join('');
 }
 function render(move=false){
  const focus=document.activeElement?.matches(':focus-visible')?document.activeElement.dataset.focus:null;
  if(stage==='success'){
   if(dialog.open)dialog.close();
   app.innerHTML=`<div class="flow-success">${check}${header('Your set is ready.','This is how the confirmation could look. Nothing was added to your real cart.')}<p>${selected.name} · ${selected.count} × ${selected.size} ml · ${money(total())}</p>${action('restart','','Try this flow again','flow-back')}</div>`;
   return;
  }
  const isDrawer=flow===4&&stage==='pick';
  const body=flow===3?accordion():nav()+(stage==='set'?setPanel():stage==='route'?route():stage==='pick'?picker():review());
  const step=stage==='set'?1:stage==='review'?3:2;
  app.innerHTML=`<p class="flow-count">${flow===2&&stage==='pick'?`Vial ${slot+1} of ${selected.count}`:`Step ${step} of 3`}</p>${isDrawer?nav()+setPanel():body}${isDrawer?'':dock()}`;
  if(isDrawer){
   drawer.innerHTML=`<div class="flow-drawer__head">${action('back','','Back','')}<b>Choose your scents</b></div><div class="flow-drawer__content">${picker()}</div>${dock()}`;
   if(!dialog.open)dialog.showModal();
  }else if(dialog.open)dialog.close();
  if(move){
   if(isDrawer)dialog.scrollTop=0;else scrollTo({top:0,behavior:'instant'});
   const title=(isDrawer?drawer:app).querySelector('.flow-title');title?.focus({preventScroll:true});
  }else if(focus){document.querySelector(`[data-focus="${CSS.escape(focus)}"]`)?.focus({preventScroll:true})}
 }
 function begin(){stage=flow===5?'route':'pick';slot=Math.max(0,picks.findIndex(p=>!p));message='';render(true)}
 function next(){
  if(stage==='set'){begin();return}
  if(stage==='pick'){
   if(flow===2&&picks[slot]){if(slot<selected.count-1){slot++;message='';render(true);return}}
   if(full()){stage='review';message='';render(true)}
   else{message=flow===2?`Choose a perfume for vial ${slot+1}.`:`Choose ${selected.count-count()} more to complete your set.`;render();(dialog.open?drawer:app).querySelector('#perfume-choices')?.scrollIntoView({block:'start',behavior:'smooth'})}
  }else if(stage==='review'&&full()){stage='success';render(true)}
 }
 function back(){
  if(stage==='route'){stage='set'}
  else if(stage==='review'){stage=flow===5&&mode==='suggested'?'route':'pick';slot=selected.count-1}
  else if(stage==='pick'){if(flow===2&&slot>0)slot--;else stage=flow===5?'route':'set'}
  message='';render(true);
 }
 const details=document.querySelector('#perfume-details');
 let detailProduct=null;
 function showDetails(p){
  detailProduct=p;
  const at=picks.findIndex(x=>x?.id===p.id), chosen=at>=0, blocked=full()&&!chosen;
  const save=price(p)-paid(p);
  details.innerHTML=`<article class="flow-detail-card"><div class="flow-detail-top"><span>Perfume details</span>${action('details-close','','<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>','flow-detail-close','aria-label="Close perfume details"')}</div><div class="flow-detail-image">${image(p)}</div><p class="flow-detail-brand">${esc(p.vendor)}</p><h2 id="perfume-details-title">${esc(p.title)}</h2><p class="flow-detail-price"><b>${money(paid(p))}</b><span>per ${selected.size} ml vial</span></p>${selected.off?`<p class="flow-detail-saving"><s>${money(price(p))} on its own</s><strong>Save ${money(save)} · ${selected.off}%</strong></p>`:''}<p class="flow-detail-note">${chosen?`Selected in vial ${at+1}. Removing it leaves room for another scent.`:blocked?'Your set is full. Remove one perfume before adding another.':`${count()} of ${selected.count} perfumes selected. This adds one ${selected.size} ml vial.`}</p>${action('details-toggle',p.id,chosen?'Remove from set':blocked?'Remove one perfume first':'Add to set','flow-next',blocked?'disabled':'')}</article>`;
  if(!details.open)details.showModal();
 }
 function applyDetail(){
  if(!detailProduct)return;
  const p=detailProduct, at=picks.findIndex(x=>x?.id===p.id);
  if(at>=0){picks[at]=null;message='Removed. Choose another perfume.'}
  else if(!full()){picks[picks.findIndex(x=>!x)]=p;message=full()?'Your set is complete. Tap Next to review.':`Added. Choose ${selected.count-count()} more.`}
  else return;
  details.close();render();
  document.querySelector(`[data-action="scent"][data-value="${CSS.escape(p.id)}"]`)?.focus({preventScroll:true});
 }
 details.addEventListener('click',e=>{if(e.target===details)details.close()});
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');if(!b)return;
  const {action:a,value:v}=b.dataset;
  if(a==='details-close'){details.close();return}
  if(a==='details-toggle'){applyDetail();return}
  if(a==='next'){next();return}if(a==='back'){back();return}
  if(a==='set'){
   selected=sets.find(s=>s.key===v);picks=Array.from({length:selected.count},(_,i)=>picks[i]||null);slot=Math.min(slot,selected.count-1);message='';render();return;
  }
  if(a==='scent'){
   if(flow===1){showDetails(products.find(p=>p.id===v));return}
   const p=products.find(p=>p.id===v), at=picks.findIndex(x=>x?.id===v);
   if(flow===2){if(at>=0&&at!==slot){message=`Already in vial ${at+1}. Choose a different perfume.`;render();return}picks[slot]=p;message=`Vial ${slot+1} selected. Tap Next when ready.`}
   else if(at>=0){picks[at]=null;message='Removed. Choose another perfume.'}
   else if(!full()){picks[picks.findIndex(x=>!x)]=p;message=full()?'Your set is complete. Tap Next to review.':`Added. Choose ${selected.count-count()} more.`}
   else{message='Your set is full. Tap a selected perfume to remove it first.'}
   render();return;
  }
  if(a==='change'||a==='vial'){
   slot=Number(v);if(flow!==2||a==='change')picks[slot]=null;
   stage='pick';message='Choose a perfume for this vial.';render(true);return;
  }
  if(a==='mode'){
   if(v==='suggested'){picks=available().slice(0,selected.count);stage='review'}
   else{if(mode==='suggested')picks=Array(selected.count).fill(null);stage='pick'}
   mode=v;message='';render(true);return;
  }
  if(a==='stage'||a==='accordion'){
   const target=a==='stage'?['set','pick','review'][Number(v)]:v;
   stage=target==='review'&&!full()?'pick':target;message='';render(true);return;
  }
  if(a==='restart'){selected=sets[0];picks=Array(3).fill(null);stage='set';slot=0;mode='own';message='';render(true)}
 });
 dialog.addEventListener('cancel',e=>{e.preventDefault();stage='set';render(true)});
 render();
})();
