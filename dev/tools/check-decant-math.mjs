// Audit discounted revenue and independently reconcile every variable charge.
// Also regenerates the local preview snapshot via the exporter.
import assert from 'node:assert/strict';
import { a, s, list, prices, model, result } from './export-decant-preview.mjs';
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-6,`${actual} != ${expected}`);
assert.equal(list.length,11);
assert.ok(list.some(x=>x.p[0]==='lightblue'));
assert.equal(list.find(x=>x.p[0]==='bright').p[4],90);
assert.ok(!list.some(x=>['oud','dylan'].includes(x.p[0])));
near(a.LIVE.sauvage[0],515);
near(a.LIVE.sauvage[1],960);
assert.equal(s.d3,.26);
assert.equal(s.d6,.30);
near(list.reduce((n,x)=>n+a.bottle(x.p),0),65226.74);
let checked=0;
for (const set of a.SETS) for (const indices of a.combos(list.length,set[2])) {
 const v=indices.map(i=>list[i]),unit=v.map(x=>prices[x.p[0]][a.SI[set[3]]]);
 const r=a.order(set,v,unit,model);
 const sub=unit.reduce((n,p)=>n+p,0),discount=['t1','t2'].includes(set[0])?.26:['s1','s2'].includes(set[0])?.30:0;
 const off=Math.round(sub*discount*100)/100,revenue=Math.round((sub-off)*100)/100;
 near(r.price,revenue);near(r.off,off);
 const perfume=v.reduce((n,x)=>n+set[3]*x.pm,0);
 const supplies=v.length*(s.vial[set[3]]+s.lab+s.fill)+s.box+s.packl;
 const free=revenue>=s.delivery.threshold,carrier=s.delivery[s.zone];
 const shippingBuyer=free?0:carrier;
 const protection=Math.round(Math.max(0,revenue-s.delivery.protectionExcess)*s.delivery.protection)/100;
 const processing=(revenue+shippingBuyer)*s.fee+s.ffee;
 const shopify=(revenue+shippingBuyer)*s.shop,reserve=revenue*s.allow;
 const cost=perfume+supplies+processing+shopify+reserve+protection+(free?carrier:0)+s.deliv;
 near(r.cost,cost);near(r.contrib,revenue-cost);checked++;
}
// Known live trio, checked without using prices from the model under test.
const v=['eros','one','terre'].map(id=>list.find(x=>x.p[0]===id));
const r=a.order(a.SETS[0],v,[265,265,275],model);
near(r.price,595.70);near(r.paymentTotal,680.70);near(r.contrib,322.87331052631583);
// Published new scents participate in the exact live-cart examples.
const picked=ids=>ids.map(id=>list.find(x=>x.p[0]===id));
let example=a.order(a.SETS.find(x=>x[0]==='t1'),picked(['lightblue','bright','y']),[190,245,490],model);
near(example.price,684.50);near(example.off,240.50);
example=a.order(a.SETS.find(x=>x[0]==='s2'),picked(['roma','terre','one','eros','bright','lightblue']),[750,480,460,460,420,315],model);
near(example.sub,2885);near(example.off,865.50);near(example.price,2019.50);
for(const [setId,raw,paid] of [['t1',515,381.10],['s1',515,360.50],['t2',960,710.40],['s2',960,672]]){
 const set=a.SETS.find(x=>x[0]===setId),v=Array(set[2]).fill(list.find(x=>x.p[0]==='sauvage'));
 near(a.order(set,v,Array(set[2]).fill(raw),model).price/set[2],paid);
}
for(const [setId,unit] of [['d5',505],['x10',980]]){
 const set=a.SETS.find(x=>x[0]===setId),v=Array(set[2]).fill(list[0]);
 near(a.order(set,v,Array(set[2]).fill(unit),model).price,unit*set[2]);
}
// Standalone vials carry no bundle discount. Extra promotions apply after the bundle once.
near(a.order(['sv','Solo',1,1,null],[list[0]],[515],model).price,515);
example=a.order(a.SETS[0],v,[265,265,275],model,{type:'percent',value:10});
near(example.price,536.13);near(example.promoOff,59.57);
example=a.order(a.SETS[0],v,[265,265,275],model,{type:'amount',value:10000});
near(example.price,0);assert.ok(Number.isFinite(example.cost));
// Delivery eligibility uses the amount after both discounts.
const atThreshold=a.order(a.SETS[0],v,[5000,5000,5000],model);
assert.equal(atThreshold.delivery.free,true);
const afterPromo=a.order(a.SETS[0],v,[5000,5000,5000],model,{type:'amount',value:1100.01});
near(afterPromo.price,9999.99);assert.equal(afterPromo.delivery.free,false);
// Recommended SOLO prices follow the same rules; CSV must not mark them up again.
for(const product of result.products){
 assert.deepEqual(Array.from(prices[product.id]),Array.from(a.SOLO[product.id]));
}
// One 100ml bottle: full perfume cost (including any unusable remainder) is expensed once.
for(const x of list) for(const ml of a.SIZES){
 const e=a.bottleEcon(x,ml,prices[x.p[0]][a.SI[ml]],model,a.fixedStatus());
 near(e.contrib-e.ads-e.over,e.op);
 near(e.revenue-e.cash,e.op);
 near(Math.floor(x.p[4]*(1-s.loss)/ml+1e-9),e.vials);
}
const shares=a.MIX.map(x=>x[1]),u100=a.monthlyScentUsage({...s,orders:100},list,shares,'avg');
near(Object.values(u100).reduce((n,x)=>n+x,0),590);
near(95/u100.sauvage,1.771186440677966);
near(85.5/u100.bright,1.5940677966101695);
const u1000=a.monthlyScentUsage({...s,orders:1000},list,shares,'avg');
near(u1000.sauvage,10*u100.sauvage);
const cheap=a.monthlyScentUsage({...s,orders:100},list,shares,'cheap');
assert.ok(Object.values(cheap).some(n=>n===0));
assert.equal(a.monthlyScentUsage({...s,orders:0},list,shares,'avg'),null);
assert.equal(a.monthlyScentUsage(s,list,[0,0,0,0,0,0],'avg'),null);
const f=result.forecast;
near(Math.round((f.netContribution-f.ads-f.fixedCost)*100)/100,f.operatingBeforeTax);
// Allocating one order's ads across its different scents must conserve the
// whole-store monthly budget, even when full-bottle totals exceed that budget.
const x=list.find(x=>x.p[0]==='lightblue');
for(const monthlyOrders of [20,100,1000])for(const [ml,count] of [[1,3],[2,3],[5,2],[10,1]]){
 const scenario={...model,ads:6000,orders:monthlyOrders,cac:6000/monthlyOrders};
 const e=a.bottleEcon(x,ml,prices.lightblue[a.SI[ml]],scenario,a.fixedStatus());
 near(e.ads/e.vials*count*monthlyOrders,6000);
 if(ml===1)near(e.ads,95/3*(6000/monthlyOrders));
}
console.log(`Passed ${checked} set combinations; 26% trios / 30% sixes once; published solo prices; promotion and delivery boundaries; known trio cost reconciliation; 44 bottle scenarios; bottle duration at 100/1000 orders; zero-demand and invalid inputs.`);
