import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const listeners=new Map(),classes=new Set();let reduced=false,captured=null,direction='normal';
const animation={animationName:'pvo-drift',currentTime:25000,effect:{getTiming:()=>({duration:100000})}};
const track={querySelector:()=>({offsetWidth:1000}),getAnimations:()=>[animation]};
const row={dataset:{},scrollLeft:200,classList:{add:k=>classes.add(k),remove:(...keys)=>keys.forEach(k=>classes.delete(k))},closest:()=>null,setAttribute(){},querySelector:()=>track,clientWidth:500,
addEventListener:(type,fn)=>listeners.set(type,fn),setPointerCapture:id=>captured=id,hasPointerCapture:id=>captured===id,releasePointerCapture:()=>captured=null};
vm.runInNewContext(readFileSync('assets/perfume-testimonial-drag.js','utf8'),{window:{matchMedia:()=>({get matches(){return reduced}})},document:{readyState:'complete',querySelectorAll:s=>s==='.pvo'?[]:[row],addEventListener(){}},getComputedStyle:()=>({animationDirection:direction}),setTimeout:fn=>fn()});
const e=(extra={})=>({button:0,isPrimary:true,pointerId:1,pointerType:'mouse',clientX:100,clientY:50,cancelable:true,preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true},...extra});
assert.equal(row.dataset.pvoDragReady,'true');
listeners.get('pointerdown')(e());listeners.get('pointermove')(e({clientX:200}));assert.equal(animation.currentTime,15000);assert.equal(captured,1);assert.ok(classes.has('is-dragging'));
const click=e();listeners.get('click')(click);assert.ok(click.prevented);listeners.get('pointerup')(e());assert.equal(classes.size,0);
direction='reverse';animation.currentTime=25000;listeners.get('pointerdown')(e());listeners.get('pointermove')(e({clientX:200}));listeners.get('pointercancel')(e());assert.equal(animation.currentTime,35000);
listeners.get('pointerdown')(e({pointerType:'touch'}));const vertical=e({pointerType:'touch',clientX:102,clientY:100});listeners.get('pointermove')(vertical);assert.equal(vertical.prevented,undefined);assert.equal(classes.size,0);
direction='normal';listeners.get('keydown')(e({key:'ArrowRight'}));assert.equal(animation.currentTime,55000);
reduced=true;listeners.get('pointerdown')(e());listeners.get('pointermove')(e({clientX:50}));listeners.get('pointerup')(e());assert.equal(row.scrollLeft,250);assert.equal(animation.currentTime,55000);listeners.get('keydown')(e({key:'ArrowRight'}));assert.equal(row.scrollLeft,450);
console.log('Testimonial drag: both directions, reversed row, click suppression, cancellation, vertical touch intent, keyboard and reduced-motion native scrolling pass.');
