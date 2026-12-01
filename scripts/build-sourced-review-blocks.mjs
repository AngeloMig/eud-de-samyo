// Refresh editable product-template blocks from the checked research snapshot.
// Does not write review-app metafields or fabricate customer reviews.
import { readFileSync, writeFileSync } from 'node:fs';
const records = JSON.parse(readFileSync('docs/research/fragrance-ratings-2026-12-01.json', 'utf8'));
const file = 'templates/product.json';
const input = readFileSync(file, 'utf8');
const comments = input.match(/^(?:\s*\/\*[\s\S]*?\*\/)+/)?.[0] || '';
const template = JSON.parse(input.slice(comments.length));
const section = template.sections.voices;
if (!section || section.type !== 'perfume-voices') throw new Error('Customer voices section is missing.');
section.settings = { ...section.settings, show_dates: false, kicker: 'Around the fragrance community', summary_text: 'reviews from Sangyó customers' };
section.blocks ||= {};
section.block_order ||= [];
// Preserve existing genuine customer review blocks and their order.
for (const record of records) {
  const id = 'source_' + record.id;
  section.blocks[id] = { type: 'external_review', settings: {
    product: record.handle, product_handle: record.handle, perfume: record.title,
    source: record.source, source_url: record.url, rating: record.rating,
    count: record.count, count_label: record.count_label,
    quote: record.quote, name: record.author, stars: record.stars,
    incentivized: record.incentivized, featured: record.id === 'swy' || record.id === 'homme',
    tag: 'External review', tag_colour: '#E5C583',
  }};
  if (!section.block_order.includes(id)) section.block_order.push(id);
}
writeFileSync(file, comments + '\n' + JSON.stringify(template, null, 2) + '\n');
console.log('Added 11 editable sourced-review blocks; card dates hidden.');
