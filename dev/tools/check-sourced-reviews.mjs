import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const records=JSON.parse(readFileSync('docs/research/fragrance-ratings-2026-12-01.json','utf8'));
const snapshot=JSON.parse(readFileSync('dev/pricing/decant-preview.json','utf8'));
const template=JSON.parse(readFileSync('templates/product.json','utf8').replace(/^(?:\s*\/\*[\s\S]*?\*\/)+/,''));
assert.deepEqual(records.map(r=>r.handle).sort(),snapshot.products.map(r=>r.handle).sort());
assert.equal(records.length,11);
assert.equal(template.sections.voices.settings.show_dates,false);
for(const record of records){
 assert.ok(record.rating>0&&record.rating<=5);
 assert.ok(record.count>0&&Number.isInteger(record.count));
 assert.match(record.url,/^https:\/\//);
 assert.ok(record.source&&record.checked&&record.scope_note);
 assert.ok(record.quote.split(/\s+/).filter(Boolean).length<=25);
 assert.ok(record.stars>=0&&record.stars<=5);
 const block=template.sections.voices.blocks['source_'+record.id];
 assert.equal(block.type,'external_review');
 assert.equal(block.settings.rating,record.rating);
 assert.equal(block.settings.count,record.count);
 assert.equal(block.settings.product_handle,record.handle);
 assert.equal(block.settings.quote,record.quote);
}
const code=readFileSync('assets/perfume-external-reviews.js','utf8');
const makeBadge=handle=>({dataset:{productHandle:handle},querySelector:s=>s==='.pp__stars'?{style:{setProperty(k,v){this[k]=v}}}:label,classList:{remove(){},add(){}},closest(){return null},setAttribute(k,v){this[k]=v}});
let label={children:[],replaceChildren(){this.children=[]},append(...items){this.children.push(...items)}};
let badge=makeBadge('dior-homme-intense');
const record=records.find(r=>r.id==='homme');
let cards=[{dataset:{productHandle:record.handle,rating:record.rating,count:record.count,countLabel:record.count_label,source:record.source,sourceUrl:record.url}}];
const fakeDocument={readyState:'complete',querySelectorAll:s=>s==='[data-perfume-external-rating]'?[badge]:cards,createElement:()=>({}),createTextNode:text=>({textContent:text}),addEventListener(){}};
vm.runInNewContext(code,{window:{},document:fakeDocument,URL});
assert.equal(badge.href,record.url);
assert.match(badge['aria-label'],/4.5 out of 5, 171 reviews on FragranceX/);
assert.ok(label.children.map(x=>x.textContent).join('').includes('171 community reviews'));
label={children:[],replaceChildren(){this.children=[]},append(...items){this.children.push(...items)}};
badge=makeBadge('unknown-perfume');
vm.runInNewContext(code,{window:{},document:fakeDocument,URL});
assert.equal(badge.href,undefined,'unknown perfumes never inherit a score');
badge=makeBadge(record.handle);cards[0].dataset.sourceUrl='javascript:alert(1)';
vm.runInNewContext(code,{window:{},document:fakeDocument,URL});
assert.equal(badge.href,undefined,'unsafe source link ignored');
const preview=readFileSync('dev/product.html','utf8');
assert.equal((preview.match(/data-external-review/g)||[]).length,26,'13 cards, including two genuine mixed excerpts, plus inert loop copies');
assert.ok(preview.includes('The scent is great, but definitely is not long-lasting.'));
assert.ok(preview.includes("It lasts long on the skin or clothing but doesn&#39;t project that well.") || preview.includes("It lasts long on the skin or clothing but doesn't project that well."));
assert.equal(template.sections.voices.settings.review_language,'original');
assert.ok(!preview.includes('Salin mula sa English'));
assert.ok(preview.includes('Fragrance community reviews'));
assert.ok(preview.includes('Anonymous reviewer'));
assert.ok(!preview.includes('class="pvo__sources"'));
const demos=JSON.parse(readFileSync('dev/preview-testimonials.json','utf8'));
assert.equal(demos.length,15);
assert.ok(demos.every(d=>d.demo && d.stars>=4.5 && d.stars<=4.9));
assert.ok(demos.every(d=>!/Cebu|Davao|Iloilo|Bacolod|Cagayan/.test(d.city)));
assert.ok(demos.some(d=>d.city.includes('Bulacan')));
assert.equal(template.sections.voices.settings.private_preview,true);
assert.equal(Object.values(template.sections.voices.blocks).filter(b=>b.type==='demo_review').length,15);
assert.equal((preview.match(/data-demo-review/g)||[]).length,30);
assert.ok(preview.includes('Design preview · Includes fictional'));
assert.ok(!preview.includes('class="pvo__demo-label"'));
const publicPreview=readFileSync('dev/product-public-review-check.html','utf8');
assert.equal((publicPreview.match(/data-demo-review/g)||[]).length,0,'fictional product cards hide when private layout preview is switched off');
assert.equal((publicPreview.match(/data-external-review/g)||[]).length,26);
assert.ok(preview.includes('Review rating'));
assert.ok(!preview.includes('Read full review'));
assert.ok(!preview.includes('Example placeholders'));
assert.ok(!preview.includes('15 reviews from Sangyó customers'));
console.log('Sourced reviews: 11 exact rotation handles, editable data, date default, attributed badge, unknown-product and unsafe-link guards passed.');

const combinedTemplate=JSON.parse(readFileSync('templates/page.reviews-demo.json','utf8'));
const combined=combinedTemplate.sections.combined;
assert.deepEqual(combinedTemplate.order,['intro','combined']);
assert.equal(combined.block_order.length,28);
assert.equal(Object.values(combined.blocks).filter(b=>b.type==='demo_review').length,15);
for(const row of [0,1]){
 const types=combined.block_order.filter((_,i)=>i%2===row).map(id=>combined.blocks[id].type);
 assert.ok(types.includes('external_review') && types.includes('demo_review'),'both rows mix real English and demo testimonials');
}
for(const [id,block] of Object.entries(template.sections.voices.blocks)){
 if(block.type==='external_review')assert.deepEqual(combined.blocks[id],block,'genuine source data remains unchanged');
}
const combinedPreview=readFileSync('dev/reviews-combined-preview.html','utf8');
assert.equal((combinedPreview.match(/data-demo-review/g)||[]).length,30,'15 marked demos plus inert loop copies');
assert.equal((combinedPreview.match(/data-external-review/g)||[]).length,26);
assert.equal((combinedPreview.match(/class="pvo__demo-label"/g)||[]).length,30);
assert.equal((combinedPreview.match(/class="pvo__rows"/g)||[]).length,1,'one combined collection with two rows');
console.log('Combined demo: 28 cards, both rows mixed, 15 visible demo labels, genuine data unchanged.');

assert.ok(!readFileSync('sections/perfume-voices.liquid','utf8').includes('shop.password_enabled'),'never depend on unavailable Liquid shop property');

const homeTemplate=JSON.parse(readFileSync('templates/index.json','utf8').replace(/^(?:\s*\/\*[\s\S]*?\*\/)+/,''));
const homeVoices=homeTemplate.sections.voices;
assert.equal(homeVoices.settings.private_preview,true);
assert.equal(homeVoices.block_order.length,27);
assert.equal(Object.values(homeVoices.blocks).filter(b=>b.type==='external_review').length,12);
assert.equal(Object.values(homeVoices.blocks).filter(b=>b.type==='demo_review').length,15);
for(const row of [0,1]){
 const types=homeVoices.block_order.filter((_,i)=>i%2===row).map(id=>homeVoices.blocks[id].type);
 assert.ok(types.includes('external_review') && types.includes('demo_review'));
}
const homePreview=readFileSync('dev/home.html','utf8');
assert.equal((homePreview.match(/data-demo-review/g)||[]).length,30);
assert.equal((homePreview.match(/data-external-review/g)||[]).length,24);
assert.ok(homePreview.includes('Design preview · Includes fictional'));
assert.ok(!homePreview.includes('class="pvo__demo-label"'));
console.log('Homepage: 12 genuine English + 15 fictional Taglish/English cards mixed in both rows, one preview notice.');
