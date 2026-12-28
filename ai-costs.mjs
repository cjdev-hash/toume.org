// The AI cost report page: copy, example figures and markup for both languages.
export const slug='ai-costs/';
const clients=[
 {pl:'Browar',en:'Craft brewery',revenue:1200,cost:559},
 {pl:'Sklep rowerowy',en:'Bike shop',revenue:2500,cost:736},
 {pl:'Gabinet dentystyczny',en:'Dental clinic',revenue:3000,cost:164},
 {pl:'Sklep z winem',en:'Wine store',revenue:5000,cost:191}
];
const limit=20;
export const aiCosts={
 pl:{name:'Raport kosztów AI',title:'Raport kosztów AI dla agencji | toumé',h1:'Na którym kliencie AI zjada Ci zarobek?',intro:'Sprawdzam to dla agencji. Dostajesz krótki raport i wiesz, co zmienić.',
  eats:'przychodu zjada AI',high:'Podnieś cenę albo ogranicz AI.',fine:'Tu wszystko gra.',list:'Wybierz klienta',sample:'Dane przykładowe',of:'z',
  offer:[['Podajesz','Klientów, koszty AI i godziny zespołu.'],['Dostajesz','Raport: komu podnieść cenę i co wyłączyć.'],['Pilotaż','199 zł netto za jeden miesiąc.']],
  privacy:'Bez haseł, kluczy API i treści rozmów.'},
 en:{name:'AI cost report',title:'AI Cost Report for Agencies | toumé',h1:'Which client is AI eating your margin on?',intro:'I check this for agencies. You get a short report and know what to change.',
  eats:'of revenue eaten by AI',high:'Raise the price or use less AI.',fine:'Nothing to fix here.',list:'Choose a client',sample:'Example data',of:'of',
  offer:[['You provide','Your clients, AI costs and team hours.'],['You receive','A report: where to raise prices and what to switch off.'],['Pilot','PLN 199 net for one month.']],
  privacy:'No passwords, API keys or conversation content.'}
};
const money=(value,lang)=>lang==='pl'?value.toLocaleString('pl-PL',{useGrouping:'always'}).replace(/\s/g,'\u00a0')+'\u00a0zł':'PLN\u00a0'+value.toLocaleString('en-GB');
export function aiCostsBody(lang){
 const t=aiCosts[lang],longest=Math.max(...clients.map(c=>c.revenue));
 const rows=clients.map((c,index)=>{
  const share=Math.round(c.cost/c.revenue*100);
  return `<button type="button" class="eat-row${share>limit?' is-high':''}" aria-pressed="${index===0}" data-share="${share}%" data-name="${c[lang]}" data-sum="${money(c.cost,lang)} ${t.of} ${money(c.revenue,lang)}" data-advice="${share>limit?t.high:t.fine}"><span class="eat-name">${c[lang]}</span><span class="eat-share">${share}%</span><span class="eat-track" aria-hidden="true"><span class="eat-bar" style="width:${c.revenue/longest*100}%"><span class="eat-bite" style="width:${share}%"></span></span></span></button>`;
 });
 const first=clients[0],share=Math.round(first.cost/first.revenue*100);
 return `<figure class="eat"><div class="eat-focus" aria-live="polite"><p class="eat-client">${first[lang]}</p><p class="eat-number">${share}%</p><p class="eat-label">${t.eats}</p><p class="eat-sum">${money(first.cost,lang)} ${t.of} ${money(first.revenue,lang)}</p><p class="eat-advice">${t.high}</p></div><div class="eat-rows" role="group" aria-label="${t.list}">${rows.join('')}</div><figcaption>${t.sample}</figcaption></figure><dl class="service-offer">${t.offer.map(([term,text])=>`<div><dt>${term}</dt><dd>${text}</dd></div>`).join('')}</dl><p class="eat-privacy">${t.privacy}</p>`;
}
