// Ten isolated, interactive mobile studies using the actual trio component.
import { readFileSync, writeFileSync } from 'node:fs';
const ideas = [
 ['A clear next step','“Choose your scents below” points shoppers toward the perfume list immediately.','The short instruction sits just above the selected vials.'],
 ['Progress that stays visible','A small sticky strip keeps “1 of 3 selected” in view as shoppers browse.','Add or remove a perfume to update the count.'],
 ['Tap an empty vial','Every empty slot becomes a clear “Choose a perfume” shortcut.','Tap an empty slot to jump straight to the perfume choices.'],
 ['A glimpse of the next row','Less space and smaller selected cards bring more of the perfume grid into view.','The next row acts as a natural clue to keep scrolling.'],
 ['Browse all perfumes','A direct, underlined browse shortcut gives shoppers an obvious route into the list.','Tap the shortcut and keep your current selection.'],
 ['Three clear steps','Choose set → Pick scents → Review set makes the workflow understandable.','Each step is a working shortcut; Review reveals your running total.'],
 ['More scents below','A quiet hint after the first row makes additional perfumes discoverable.','The hint disappears after the next row comes into view.'],
 ['Guidance after each pick','A short inline confirmation tells shoppers what they still need to choose.','Add a scent to see the message update. No popup and no jump to the top.'],
 ['A compact vial tray','Small bottle thumbnails and names replace the large selected cards.','More screen space stays available for browsing. Empty slots still work.'],
 ['A button that tells you what is missing','The bottom button says “Choose 2 more”, then becomes Add set with the total.','Fill all three slots to see the button change. Example cart only.'],
];
const source = readFileSync('dev/try-trio.html','utf8');
for(let i=1;i<=10;i++){
 const head=`<script>document.documentElement.dataset.guideIdea='${i}'</script><link rel="stylesheet" href="builder-guide-ideas.css">`;
 const body=source.replace('</head>',head+'</head>').replace('Sangyo trio preview',`Sangyó · Mobile builder idea ${i}`).replace('</body>','<script src="builder-guide-idea-frame.js"></script></body>');
 writeFileSync(`dev/builder-guide-idea-${i}.html`,body);
}
const tiles=ideas.map(([title,desc,test],i)=>`<button type="button" data-idea="${i+1}" aria-pressed="${i===0}"><span>${String(i+1).padStart(2,'0')}</span><b>${title}</b></button>`).join('');
writeFileSync('dev/builder-guide-10.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sangyó · 10 mobile builder ideas</title><link rel="stylesheet" href="builder-guide-ideas.css"></head><body class="ideas"><header><a href="home.html">sangyó</a><div><h1>Ten ways to make the next step clearer.</h1><p>Choose an idea. Each phone preview is interactive and uses example products and prices.</p></div><a href="builder-mobile-preview.html">See all ten combined ↗</a></header><main><nav aria-label="Choose a mobile builder design">${tiles}</nav><section class="study" aria-labelledby="study-title"><div class="study__copy"><span data-study-number>01 / 10</span><h2 id="study-title">${ideas[0][0]}</h2><p data-study-description>${ideas[0][1]}</p><p class="study__test" data-study-test>${ideas[0][2]}</p></div><div class="phone"><iframe src="builder-guide-idea-1.html" title="Interactive mobile builder idea 1"></iframe></div></section></main><script id="idea-data" type="application/json">${JSON.stringify(ideas)}</script><script src="builder-guide-ideas.js"></script></body></html>`);
console.log('Wrote 10 interactive mobile builder previews + dev/builder-guide-10.html');
