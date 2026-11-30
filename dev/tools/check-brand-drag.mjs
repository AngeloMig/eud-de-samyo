// Exercise the actual theme handler against deterministic pointer/animation states.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const listeners=new Map(),classes=new Set();
let reduced=false,captured=null,animation={animationName:'pb-marquee',currentTime:25000,effect:{getTiming:()=>({duration:100000})}};
let direction='normal';
const track={querySelector:()=>({offsetWidth:1000}),getAnimations:()=>[animation]};
const viewport={dataset:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},closest:()=>null,setAttribute(){},querySelector:()=>track,clientWidth:500,
 addEventListener:(type,fn)=>listeners.set(type,fn),setPointerCapture:id=>{captured=id},hasPointerCapture:id=>captured===id,releasePointerCapture:()=>{captured=null}};
const context=vm.createContext({window:{matchMedia:()=>({get matches(){return reduced}})},document:{readyState:'complete',querySelectorAll:()=>[viewport],addEventListener(){}},getComputedStyle:()=>({animationDirection:direction}),setTimeout:fn=>fn()});
vm.runInContext(readFileSync(new URL('../../assets/perfume-brands.js',import.meta.url),'utf8'),context);
const event=(extra={})=>({button:0,isPrimary:true,pointerId:1,pointerType:'mouse',clientX:100,clientY:50,cancelable:true,preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true},...extra});
assert.equal(viewport.dataset.pbDragReady,'true');assert.equal(viewport.tabIndex,0);
listeners.get('pointerdown')(event());listeners.get('pointermove')(event({clientX:200}));
assert.equal(animation.currentTime,15000);assert.equal(captured,1);assert.ok(classes.has('is-dragging'));
let click=event();listeners.get('click')(click);assert.equal(click.prevented,true);assert.equal(click.stopped,true);
listeners.get('pointerup')(event());assert.equal(captured,null);assert.equal(classes.size,0);
click=event();listeners.get('click')(click);assert.equal(click.prevented,undefined);
listeners.get('pointerdown')(event());listeners.get('pointermove')(event({clientX:50}));listeners.get('pointercancel')(event());assert.equal(animation.currentTime,20000);
// Reverse-moving note ribbon follows the finger in the same visual direction.
direction='reverse';animation.currentTime=25000;
listeners.get('pointerdown')(event());listeners.get('pointermove')(event({clientX:200}));listeners.get('pointerup')(event());assert.equal(animation.currentTime,35000);
// Tiny movements remain clicks; vertical touch motion is left to page scrolling.
listeners.get('pointerdown')(event());listeners.get('pointermove')(event({clientX:103}));assert.equal(classes.size,0);listeners.get('pointerup')(event());
listeners.get('pointerdown')(event({pointerType:'touch'}));const vertical=event({pointerType:'touch',clientX:102,clientY:90});listeners.get('pointermove')(vertical);assert.equal(vertical.prevented,undefined);assert.equal(animation.currentTime,35000);
// 40% of the 500px viewport = a 200px step, at 100ms per px.
direction='normal';listeners.get('keydown')(event({key:'ArrowRight'}));assert.equal(animation.currentTime,55000);
reduced=true;listeners.get('pointerdown')(event());listeners.get('pointermove')(event({clientX:300}));listeners.get('keydown')(event({key:'ArrowLeft'}));assert.equal(animation.currentTime,55000);
console.log('PASS: both drag directions, reversed note ribbon, click suppression/recovery, pointer cancellation, vertical touch scrolling, keyboard stepping and reduced-motion guard.');
