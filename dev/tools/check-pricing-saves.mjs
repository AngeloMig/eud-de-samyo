// One-time upgrades must not erase the owner's costs, chosen scents or later edits.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {DEFAULTS} from '../pricing/bottle-math.mjs';
const html=readFileSync(new URL('../decant-pricing.html',import.meta.url),'utf8');
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
new vm.Script(script); // Validate the complete browser script, including UI strings.
const before={liveCopy20261125:true,twoWomenRotation:true,wholesaleList20261123:true,ownerLabourZero:true,basicPlanAdded:true,feeSplitAdded:true,rotation:'proposed',previewRec:true,'in:d6':0,'in:rate':0,'in:ads':4321,'in:orders':123,'in:ship':17,selectedSet:'s2',pickedScents:['lightblue','bright'],useTester:true};
const upgrade=raw=>{
 let value=JSON.stringify(raw);
 const context=vm.createContext({localStorage:{getItem:()=>value,setItem:(k,v)=>{value=v}},document:{getElementById:()=>({textContent:''})}});
 vm.runInContext(script.slice(0,script.indexOf('const peso='))+script.slice(script.indexOf('let saved={}'),script.indexOf('function field(')),context);
 return JSON.parse(value);
};
const migrated=upgrade(before);
assert.equal(migrated['in:d3'],26);assert.equal(migrated['in:d6'],30);assert.equal(migrated['in:rate'],1);
for(const key of ['in:ads','in:orders','in:ship','rotation','previewRec','selectedSet','pickedScents','useTester'])assert.deepEqual(migrated[key],before[key]);
assert.equal(upgrade({...migrated,'in:rate':2})['in:rate'],2);
const app=readFileSync(new URL('../pricing/bottle-app.mjs',import.meta.url),'utf8');
const slice=(from,to)=>app.slice(app.indexOf(from),app.indexOf(to,app.indexOf(from)));
const context=vm.createContext({DEFAULTS,SIZE:50,byId:new Map([['547293',true]]),safeURL:v=>v});
vm.runInContext(slice('const FILTERS=','function field(')+slice('function normalizeSettings(','function save(')+'this.normalize=normalizeState;',context);
const raw={version:1,settings:{...DEFAULTS,affiliateRate:0,shippingBase:1800,customerMin:900,promo:7,ads:4321},overrides:{'547293':{price:5555,stock:'confirmed'}},basket:[{id:'547293',qty:2}],selected:'547293',filters:{category:'popular'},orderQuote:2222};
const fresh=context.normalize(raw);
assert.equal(fresh.version,2);assert.equal(fresh.settings.affiliateRate,1);
for(const key of ['shippingBase','customerMin','promo','ads'])assert.equal(fresh.settings[key],raw.settings[key]);
assert.deepEqual(JSON.parse(JSON.stringify(fresh.overrides)),raw.overrides);
assert.deepEqual(JSON.parse(JSON.stringify(fresh.basket)),raw.basket);assert.equal(fresh.orderQuote,2222);
assert.equal(context.normalize({...fresh,settings:{...fresh.settings,affiliateRate:3}}).settings.affiliateRate,3);
console.log('PASS: old saves/backups upgrade to 26% / 30% and 1%; costs, picks, overrides and basket preserved; subsequent affiliate edits survive reload.');
