/* Guided Build Your Set on phones/tablets. Existing picker owns selection, discounts and cart. */
(() => {
  if (window.SangyoVialSteps) return;
  window.SangyoVialSteps = (root, api) => {
    const head = root.querySelector('[data-vial-steps]');
    if (!head) return null;
    const mq = matchMedia('(max-width: 1199px)'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const panels = [...root.querySelectorAll('[data-step-panel]')];
    const pickHead = root.querySelector('[data-steps-picks]');
    const mini = pickHead.querySelector('[data-steps-vials]');
    const filters = pickHead.querySelector('[data-steps-filters]');
    const empty = pickHead.querySelector('[data-steps-empty]');
    const trayBody = root.querySelector('[data-tray-body]');
    const submit = root.querySelector('[data-submit]');
    const reviewTitle = root.querySelector('.pvp__tray-h'), oldTitle = reviewTitle.textContent;
    const dock = root.querySelector('[data-steps-dock]');
    const next = dock.querySelector('[data-steps-next]'), back = dock.querySelector('[data-steps-back]');
    const detail = root.querySelector('[data-steps-details]');
    const label = (key, values = {}) => Object.entries(values).reduce((s, [k,v]) => s.replaceAll(`[${k}]`, String(v)), head.dataset[key] || '');
    const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    let stage = 1, filter = '', frame, previousActive = false;
    const all = () => api.scents;
    const jump = target => {
      const header = document.querySelector('perfume-header');
      window.scrollTo({ top: Math.max(0, scrollY + target.getBoundingClientRect().top - (header?.getBoundingClientRect().height || 90) - 16), behavior: reduced.matches ? 'instant' : 'smooth' });
    };
    function show(n, move = true) {
      detail.close();
      stage = n === 3 && !api.state().full ? 2 : n;
      update();
      if (move) {
        jump(head);
        const title = panels[stage - 1].querySelector('legend, h2');
        if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
      }
    }
    function applyFilter() {
      const active = mq.matches;
      if (active) {
        all().forEach(li => {
          if (!li.hasAttribute('data-steps-original-hidden')) li.dataset.stepsOriginalHidden = li.hidden ? '1' : '0';
          li.hidden = !!filter && li.dataset.for !== filter;
        });
        const visible = all().filter(li => !li.hidden && !li.classList.contains('is-off'));
        empty.hidden = visible.length > 0;
      } else if (previousActive) {
        all().forEach(li => {
          if (li.hasAttribute('data-steps-original-hidden')) { li.hidden = li.dataset.stepsOriginalHidden === '1'; delete li.dataset.stepsOriginalHidden; }
        });
      }
      filters.querySelectorAll('[data-steps-filter]').forEach(b => {
        const value = b.dataset.stepsFilter;
        b.hidden = !!value && !all().some(li => li.dataset.for === value);
        b.setAttribute('aria-pressed', String(value === filter));
      });
    }
    function dockVisibility() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        if (!root.isConnected) { window.removeEventListener('scroll', dockVisibility); return; }
        const r = root.getBoundingClientRect();
        dock.classList.toggle('is-visible', mq.matches && r.top < innerHeight - 80 && r.bottom > 100);
      });
    }
    function update() {
      const active = mq.matches, s = api.state();
      root.classList.toggle('pvp--steps', active);
      root.dataset.builderStep = String(stage);
      head.hidden = !active; pickHead.hidden = !active; dock.hidden = !active;
      panels.forEach((panel,i) => { panel.hidden = active && stage !== i+1; panel.inert = active && stage !== i+1; });
      if (active || previousActive) api.openReview(active && stage === 3);
      if (active) trayBody.inert = stage !== 3;
      reviewTitle.textContent = active ? label('reviewTitle') : oldTitle;
      const values = { n:s.picks.length, total:s.count, step:stage, left:s.count-s.picks.length };
      const stepCount = head.querySelector('[data-steps-count]');
      if (stepCount.textContent !== label('stepLabel', values)) stepCount.textContent = label('stepLabel', values);
      head.querySelectorAll('[data-step-to]').forEach(b => {
        const on = Number(b.dataset.stepTo) === stage;
        b.setAttribute('aria-expanded', String(on));
        if(on)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
      });
      const progress = pickHead.querySelector('[data-steps-progress]');
      if (progress.textContent !== api.pickedLabel(values)) progress.textContent = api.pickedLabel(values);
      pickHead.querySelector('[data-steps-size]').textContent = `${s.count} × ${s.size} ml${s.percent ? ` · ${s.percent}%` : ''}`;
      mini.replaceChildren();
      for (let i=0;i<s.count;i++) {
        const p=s.picks[i], li=document.createElement('li'), b=document.createElement('button'); b.type='button';
        if(p){
          const img=document.createElement('img'); img.src=p.image || s.vial; img.alt='';img.width=24;img.height=32;
          b.append(img); b.className='is-filled'; b.title=p.name;
          b.setAttribute('aria-label', `${label('change')} ${i+1}: ${p.name}`);
          b.addEventListener('click',()=>{ api.remove(i); show(2,false); jump(pickHead); });
        } else {
          const plus=document.createElement('span');plus.className='pvs__plus';plus.textContent='+';plus.setAttribute('aria-hidden','true');b.append(plus);
          b.setAttribute('aria-label',label('empty'));
          b.addEventListener('click',()=>{jump(pickHead)});
        }
        const n=document.createElement('span');n.textContent=String(i+1);b.append(n);li.append(b);mini.append(li);
      }
      s.picks.forEach((p,i) => {
        const price=root.querySelector('[data-slots]').children[i]?.querySelector('.pvp__slot-up');
        if (price) price.innerHTML = active && s.percent ? `<b>${esc(p.paid)}</b> <s>${esc(p.solo)}</s>` : esc(p.solo);
      });
      all().forEach(li => {
        const b=li.querySelector('[data-add]');
        if (active) { b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls',detail.id);b.setAttribute('aria-label',`${label('detailsLabel')}: ${li.dataset.scent}`);b.removeAttribute('aria-disabled'); }
        else { b.removeAttribute('aria-haspopup');b.removeAttribute('aria-controls');b.setAttribute('aria-label',api.buttonLabel(li)); const blocked=s.full && !s.picks.some(p=>p.li===li) && !b.disabled; if(blocked)b.setAttribute('aria-disabled','true');else b.removeAttribute('aria-disabled'); }
      });
      applyFilter(); previousActive=active;
      back.hidden=stage===1;
      next.disabled=stage===3 && !s.full || s.busy;
      next.textContent=s.busy?label('adding'):stage===1?label('nextScents'):stage===2?(s.full?label('nextReview'):api.missingLabel(values)):api.addLabel;
      dock.querySelector('[data-steps-summary]').textContent=stage===1?s.name:api.pickedLabel(values);
      dock.querySelector('[data-steps-total]').textContent=stage===1?s.range:s.total;
      dockVisibility();
    }
    const imageOf = li => { const img=li.querySelector('.pvp__scent-img img');return img ? (img.currentSrc || img.src) : ''; };
    function openDetails(li) {
      const s=api.state(), selected=s.picks.some(p=>p.li===li), blocked=!selected && s.full;
      const notes=[...(li.querySelector('template[data-notes]')?.content.querySelectorAll('.pvp__pn') || [])];
      const gender=li.querySelector('.pvp__for');
      const image=imageOf(li);
      // Same order and details as the live tap card (.pvp__pop): bottle on white with the
      // note photos popping in one by one on its bottom edge, note names, then the brand
      // with the For tag on one line above the name (owner 2026-12-03).
      detail.innerHTML=`<article class="pvs__detail-card"><button type="button" data-detail-close class="pvs__detail-close" aria-label="${esc(label('close'))}"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg></button><div class="pvs__detail-image${notes.length?' has-notes':''}">${image?`<img src="${esc(image)}" alt="">`:`<span>${esc(li.dataset.vendor)}</span>`}${notes.length?`<div class="pvs__note-circles">${notes.map((n,k)=>`<span class="pvp__pn" style="--i:${k}" title="${esc(n.dataset.name)}">${n.innerHTML.trim() || `<b>${esc(n.dataset.i)}</b>`}</span>`).join('')}</div>`:''}</div>${notes.length?`<p class="pvs__note-names">${notes.map(n=>esc(n.dataset.name)).join(' · ')}</p>`:`<p class="pvs__note-names">${esc(label('noNotes'))}</p>`}<p class="pvs__detail-brand"><span>${esc(li.dataset.vendor)}</span>${gender?`<span class="pvs__detail-for ${[...gender.classList].find(c=>c.startsWith('pvp__for--')) || ''}">${gender.innerHTML}</span>`:''}</p><h2 id="${root.id}-detail-title">${esc(li.dataset.scent)}</h2><div class="pvs__detail-price">${li.querySelector('[data-vial-price]').innerHTML}</div><button type="button" class="pvs__detail-add" data-detail-toggle${blocked?' disabled':''}>${esc(selected?api.removeLabel:blocked?api.fullLabel:api.addScentLabel)}</button></article>`;
      detail.setAttribute('aria-labelledby',`${root.id}-detail-title`);
      detail.querySelector('[data-detail-close]').addEventListener('click',()=>detail.close());
      detail.querySelector('[data-detail-toggle]').addEventListener('click',()=>{ detail.close();api.toggle(li);li.querySelector('[data-add]')?.focus({preventScroll:true}); });
      if(!detail.open)detail.showModal();
    }
    // Capture only inside the mobile/tablet wizard. Desktop's hover/touch card stays intact.
    // "beside" (default, owner 2026-12-03): a tap or click opens the live store's small card
    // beside the perfume (perfume-vial-picker.js); keyboard activation (detail 0) still opens
    // this dialog, which keyboard users can reach. Untrusted clicks are that card's own Add.
    root.addEventListener('click',e=>{
      if(!mq.matches || !e.isTrusted)return;
      const tile=e.target.closest('[data-scent]');
      if(!tile || !e.target.closest('[data-add]'))return;
      if(head.dataset.details!=='sheet' && e.detail>0)return;
      e.preventDefault();e.stopImmediatePropagation();openDetails(tile);
    },true);
    detail.addEventListener('click',e=>{if(e.target===detail)detail.close()});
    head.querySelectorAll('[data-step-to]').forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.stepTo))));
    back.addEventListener('click',()=>show(Math.max(1,stage-1)));
    next.addEventListener('click',()=>{
      if(stage===1)show(2);
      else if(stage===2){if(api.state().full)show(3);else{jump(pickHead);pickHead.querySelector('h2').focus({preventScroll:true})}}
      else if(api.state().full && !api.state().busy)api.submit();
    });
    filters.querySelectorAll('[data-steps-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.stepsFilter;applyFilter()}));
    empty.querySelector('button').addEventListener('click',()=>{filter='';applyFilter()});
    const resized=()=>{detail.close();update()};mq.addEventListener('change',resized);
    window.addEventListener('scroll',dockVisibility,{passive:true});
    document.addEventListener('shopify:section:unload',e=>{if(e.target.contains(root)){mq.removeEventListener('change',resized);window.removeEventListener('scroll',dockVisibility)}});
    update();
    return {update,show,get active(){return mq.matches}};
  };
})();
