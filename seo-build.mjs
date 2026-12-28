import {entityGraph} from './seo-entities.mjs';
import {renderViewer} from './viewer-build.mjs';
import {serviceOffer} from './service-extras.mjs';
import {aiCosts,aiCostsBody,slug as aiCostsSlug} from './ai-costs.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import vm from 'node:vm';
import {services} from './seo-content.mjs';
const origin='https://toume.org';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export async function buildSeo(output){
 const source=await readFile(new URL('./alternative.js',import.meta.url),'utf8');
 const story=JSON.parse(source.slice(source.indexOf('{'),source.indexOf("\nlet language='en'")).trim().replace(/;$/,''));
 const shell=await readFile(new URL('./alternative.html',import.meta.url),'utf8');
 const favicon='<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">';
 if(!shell.includes(favicon))throw new Error('Homepage icons must match the icons used on all localized pages.');
 const year=new Date().getFullYear();
 const app=await readFile(new URL('./app.js',import.meta.url),'utf8');
 const formCopy=JSON.parse(app.slice(app.indexOf('{'),app.indexOf("\nlet language='en'")).trim().replace(/;$/,''));
 const urls=[];
 function servicesMenu(lang){return `<details class="services-menu"><summary>${lang==='pl'?'Co robię':'What I do'}<span aria-hidden="true">⌄</span></summary><nav class="services-popup" aria-label="${lang==='pl'?'Usługi':'Services'}">${services.map(service=>`<a href="/${lang}/${service.slug}/">${service[lang].name}</a>`).join('')}</nav></details>`;}
 function languageLinks(html,lang,slug=''){
  html=html.replace(/<button type="button" data-lang="(en|pl)" aria-pressed="(?:true|false)">(EN|PL)<\/button>/g,(_all,code,label)=>`<a href="/${code}/${slug}" lang="${code}" ${code===lang?'aria-current="page"':''}>${label}</a>`);
  return html.replace('<div class="languages" aria-label="Language">',`<div class="languages" aria-label="${lang==='pl'?'Język':'Language'}">`);
 }
 function links(lang,slug=''){
  return `<link rel="canonical" href="${origin}/${lang}/${slug}"><link rel="alternate" hreflang="en" href="${origin}/en/${slug}"><link rel="alternate" hreflang="pl" href="${origin}/pl/${slug}"><link rel="alternate" hreflang="x-default" href="${origin}/en/${slug}">`;
 }
 function schema(lang,name,url,service=false,description=''){return entityGraph(lang,name,url,service,description);}
 function header(lang,slug){return `<header class="story-header"><a class="logo" href="/${lang}/"><img src="/logo/logo_transp_small.png" width="512" height="121" alt="toumé"></a><div class="header-right"><div class="languages" aria-label="${lang==='pl'?'Język':'Language'}"><a href="/en/${slug}" lang="en" ${lang==='en'?'aria-current="page"':''}>EN</a><span>/</span><a href="/pl/${slug}" lang="pl" ${lang==='pl'?'aria-current="page"':''}>PL</a></div>${servicesMenu(lang)}<a href="/${lang}/contact/">${lang==='pl'?'Porozmawiajmy':'Let’s talk'} ↗</a></div></header>`;}
 async function save(lang,slug,html){
  const title=html.match(/<title>(.*?)<\/title>/)[1];
  const description=html.match(/<meta name="description" content="([^"]*)"/)[1];
  html=html.replace(/<meta property="og:[^"]+" content="[^"]*">/g,'');
  const social=`<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${origin}/${lang}/${slug}"><meta property="og:type" content="website"><meta property="og:site_name" content="toumé"><meta property="og:locale" content="${lang==='pl'?'pl_PL':'en_US'}"><meta property="og:locale:alternate" content="${lang==='pl'?'en_US':'pl_PL'}"><meta property="og:image" content="${origin}/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="toumé — ${lang==='pl'?'doradztwo technologiczne':'technology consulting'}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${origin}/og-image.png">`;
  html=html.replace('</head>',social+'</head>');
  html=html.replace('<meta charset="UTF-8">','<meta charset="utf-8">').replace('<meta charset="utf-8">','<meta charset="utf-8"><link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>');
  if(!html.includes('application/ld+json'))html=html.replace('</head>',`<script type="application/ld+json">${schema(lang,title.replaceAll('&amp;','&'),origin+'/'+lang+'/'+slug,false,description.replaceAll('&amp;','&'))}</script></head>`);
  const path=`${lang}/${slug}`;await mkdir(new URL(path,output),{recursive:true});await writeFile(new URL(path+'index.html',output),html);urls.push(origin+'/'+path);}
 function serviceContent(service,lang){
  const sections=service[lang].sections;
  if(service.slug==='implementation-support'){
   const pl=lang==='pl';
   const icons=[
    '<circle cx="11" cy="10" r="7"/><path d="m16 16 10 10M8 10h6m-3-3v6"/>',
    '<path d="M3 9h22m-5-5 5 5-5 5M25 22H3m5-5-5 5 5 5"/>',
    '<path d="m15 2 10 4v9c0 8-10 13-10 13S5 23 5 15V6Zm-5 12 4 4 7-9"/>',
    '<circle cx="15" cy="15" r="11"/><path d="m9 15 4 4 9-11M15 1v4m14 10h-4"/>'
   ];
   const results=pl?['Uzgodniony zakres i priorytety','Plan integracji i zale\u017cno\u015bci','Przypisane zadania i odpowiedzialno\u015b\u0107','Plan uruchomienia i przekazania','Monitoring i droga odtwarzania','Weryfikacja wzgl\u0119dem cel\u00f3w']:['Agreed scope and priorities','Integration and dependency plan','Assigned responsibilities and ownership','Rollout and handover plan','Monitoring and recovery path','Review against the original goals'];
   const support=pl?[
    ['Odpowiedzialno\u015b\u0107 i eskalacja','Ustalone osoby kontaktowe, czas reakcji i spos\u00f3b zg\u0142aszania problem\u00f3w.'],
    ['Aktualizacje i dostrajanie','Zakres zmian, ich weryfikacja i bezpieczne wprowadzanie.'],
    ['Monitoring i przegl\u0105dy','Obserwacja dzia\u0142ania i przegl\u0105dy uzgodnionych kryteri\u00f3w.']
   ]:[
    ['Ownership & escalation','Agreed contacts, response windows and ways to raise an issue.'],
    ['Updates & tuning','Scoped changes, validation and safe introduction into production.'],
    ['Monitoring & review','Operational monitoring and reviews against agreed criteria.']
   ];
   return `<div class="service-content implementation-content"><div class="implementation-grid">${sections.slice(0,4).map(([title,copy],index)=>`<section class="implementation-card"><svg viewBox="0 0 30 30" aria-hidden="true" focusable="false">${icons[index]}</svg><h2>${escape(title)}</h2><p>${escape(copy)}</p></section>`).join('')}</div><section class="implementation-results"><h2>${pl?'Co otrzymujesz':'What you receive'}</h2><ul>${results.map(text=>`<li>${escape(text)}</li>`).join('')}</ul><div class="implementation-review"><h3>${escape(sections[4][0])}</h3><p>${escape(sections[4][1])}</p></div></section><section class="implementation-support-plan"><h2>${pl?'Plan wsparcia i utrzymania':'Support & Maintenance Plan'}</h2><p>${pl?'Dalsze wsparcie mo\u017cemy ustali\u0107 jako osobny zakres. Dost\u0119pno\u015b\u0107, czasy reakcji i zadania uzgadniamy przed rozpocz\u0119ciem wsp\u00f3\u0142pracy.':'Ongoing support can be scoped separately. Availability, response times and responsibilities are agreed before the engagement begins.'}</p><div class="implementation-support-grid">${support.map(([title,copy],index)=>`<article><svg viewBox="0 0 30 30" aria-hidden="true" focusable="false">${icons[[0,1,3][index]]}</svg><h3>${escape(title)}</h3><p>${escape(copy)}</p></article>`).join('')}</div></section></div>`;
  }
  if(service.slug==='automation-ai'){
   const icons=[
    '<circle cx="20" cy="14" r="9"/><path d="M11 14H5v24h9m15-24h6v24h-9M20 23v9m-6 6h12M16 11h8m-4-4v14"/><rect x="14" y="32" width="12" height="9" rx="2"/>',
    '<path d="M4 14h10v16H4m10-13h7a7 7 0 0 1 0 14h-7M31 10v8m-4-4h8M29 29l4 4 7-9M7 8v6m0 16v6"/>',
    '<rect x="3" y="6" width="28" height="21" rx="3"/><path d="M3 12h28M9 18h1m5 0h1m5 0h1m9 2h6v13m-5-4 5 5 5-5M10 33v7h15v-7"/>',
    '<path d="M7 39V16m-5 5 5-6 5 6M21 39V7m-5 5 5-6 5 6M36 28v12m-5-6 5 6 5-6"/><path d="m34 8 7 3v7c0 5-7 8-7 8s-7-3-7-8v-7Zm-3 8 2 2 4-5"/>'
   ];
   const targets=['technology-audit','workflows-pipelines','systems-process-mapping','implementation-support'];
   return `<div class="service-content automation-content"><div class="automation-principles">${sections.slice(0,4).map(([title,copy],index)=>`<section class="automation-principle"><svg class="automation-principle-icon" viewBox="0 0 44 44" aria-hidden="true" focusable="false">${icons[index]}</svg><div class="automation-principle-copy"><h2>${escape(title)}</h2><p>${escape(copy)}</p><a class="automation-more" href="/${lang}/${targets[index]}/" >${lang==='pl'?'Powiązana usługa':'Related service'}: ${escape(services.find(item=>item.slug===targets[index])[lang].name)} <span aria-hidden="true">&#8594;</span></a></div></section>`).join('')}</div><section class="automation-outcome"><h2>${escape(sections[4][0])}</h2><p>${escape(sections[4][1])}</p></section></div>`;
  }
  if(service.slug==='workflows-pipelines'){
   return `<div class="service-content workflow-content"><section class="workflow-overview" aria-labelledby="workflow-overview-title"><h2 id="workflow-overview-title" class="workflow-overview-title">${lang==='pl'?'Przegl\u0105d procesu':'Process Overview'}</h2><div class="workflow-steps">${sections.slice(0,-1).map(([title,copy],index)=>`<section class="workflow-step"><h3>${escape(title)}</h3><div class="workflow-track" aria-hidden="true"><span>${index===0?'01':String(index+1).padStart(2,'0')}</span></div><p>${escape(copy)}</p></section>`).join('')}</div></section><section class="workflow-result"><h2>${escape(sections.at(-1)[0])}</h2><p>${escape(sections.at(-1)[1])}</p></section></div>`;
  }
  if(service.slug==='systems-process-mapping'){
   const icons=[
    '<circle cx="11" cy="11" r="7"/><path d="m16 16 7 7M8 11h6m-3-3v6"/>',
    '<path d="M3 8h20m-5-5 5 5-5 5M25 20H5m5-5-5 5 5 5"/>',
    '<path d="m14 2 12 7v12l-12 7-12-7V9Z M2 9l12 7 12-7M14 16v12"/>',
    '<path d="M3 24h23M5 19l6-7 6 3 7-10m-7 0h7v7"/>',
    '<rect x="5" y="3" width="18" height="23" rx="2"/><path d="M10 9h8m-8 5h8m-8 5h5"/>'
   ];
   const strands=Array.from({length:48},(_,i)=>{
    const wave=Math.sin(i*1.73),x=170+(i%12)*60,spread=wave*120;
    return `<path d="M${470+wave*35} 0 C${510+spread} ${85+i%7*8},${x} ${80+i%9*12},${x} 220 S${850-x+spread} 390,${500+spread*.45} 530 S${x+spread} 700,${850-x} 860 S${520+spread} 970,500 1130" style="--strand:${i};opacity:${.12+(i%5)*.035}"/>`;
   }).join('');
   return `<div class="service-content systems-content"><svg class="systems-strands" viewBox="0 0 1000 1130" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="systems-thread" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8866c" stop-opacity="0"/><stop offset=".12" stop-color="#b8866c"/><stop offset=".8" stop-color="#b8866c"/><stop offset="1" stop-color="#b8866c" stop-opacity="0"/></linearGradient></defs><g fill="none" stroke="url(#systems-thread)" stroke-width="1">${strands}</g></svg><div class="systems-islands">${sections.map(([title,copy],index)=>`<section class="systems-island systems-island-${index}"><svg class="systems-icon" viewBox="0 0 30 30" aria-hidden="true" focusable="false">${icons[index]}</svg><h2>${escape(title)}</h2><p>${escape(copy)}</p></section>`).join('')}</div></div>`;
  }
  if(service.slug==='technology-audit'){
   const pl=lang==='pl';
   const icon=paths=>`<svg class="audit-icon" viewBox="0 0 28 28" aria-hidden="true" focusable="false">${paths}</svg>`;
   const icons=[
    '<circle cx="10" cy="7" r="3"/><path d="M3 23v-4a7 7 0 0 1 14 0v4M19 5a3 3 0 0 1 0 6m2 4a6 6 0 0 1 4 6v2"/>',
    '<rect x="4" y="3" width="20" height="8" rx="2"/><rect x="4" y="17" width="20" height="8" rx="2"/><path d="M8 7h2m4 0h6M8 21h2m4 0h6M14 11v6"/>',
    '<rect x="3" y="4" width="16" height="14" rx="2"/><path d="M7 9h8m-8 4h5m8 0 5 4-5 4m-4-3h8M8 22h4"/>',
    '<rect x="5" y="5" width="18" height="20" rx="2"/><rect x="10" y="2" width="8" height="6" rx="2"/><path d="m9 13 2 2 3-4m2 3h3m-10 6h10"/>',
    '<rect x="3" y="4" width="22" height="15" rx="2"/><path d="M9 25h10m-5-6v6M9 10a7 7 0 0 1 10 0m-7 3a3 3 0 0 1 4 0"/>'
   ];
   const bullets=pl?[
    ['Przekazania zada\u0144 i odpowiedzialno\u015b\u0107','Op\u00f3\u017anienia i powtarzanie pracy','Miejsca podejmowania decyzji'],
    ['Sprz\u0119t, sieci i aplikacje','Integracje i zale\u017cno\u015bci','Jako\u015b\u0107 danych i dost\u0119p']
   ]:[
    ['Handoffs and ownership','Delays and repeated effort','Decision points'],
    ['Hardware, networks and applications','Integrations and dependencies','Data quality and access']
   ];
   const card=(index,kind,extra='')=>`<section class="audit-card ${kind}">${icon(icons[index===5?4:index-1])}<h2>${escape(sections[index][0])}</h2><p>${escape(sections[index][1])}</p>${extra}</section>`;
   const list=items=>`<ul class="audit-scope-list">${items.map(text=>`<li>${escape(text)}</li>`).join('')}</ul>`;
   const deliverables=pl?[
    ['Ocena stanu obecnego','Co działa, a co nie, w ustalonym zakresie.'],
    ['Mapa zale\u017cno\u015bci','Powi\u0105zania wp\u0142ywaj\u0105ce na dzia\u0142anie firmy.'],
    ['Ustalenia i ryzyka','Dowody, za\u0142o\u017cenia oraz otwarte pytania.'],
    ['Priorytety i rekomendacje','Kierunki dalszych dzia\u0142a\u0144 wynikaj\u0105ce z ustale\u0144.']
   ]:[
    ['Current-state assessment','Systems, processes and findings within the agreed scope.'],
    ['Dependency map','Connections that affect business operations.'],
    ['Findings and risks','Evidence, assumptions and open questions.'],
    ['Priorities and recommendations','Directions for further work grounded in the findings.']
   ];
   return `<div class="service-content audit-content"><section class="audit-introduction"><h2>${escape(sections[0][0])}</h2><p>${escape(sections[0][1])}</p></section><div class="audit-board">${card(1,'audit-people',list(bullets[0]))}${card(2,'audit-infrastructure',list(bullets[1]))}<div class="audit-stack">${card(3,'audit-automation')}${card(5,'audit-remote')}</div><section class="audit-card audit-deliverables">${icon(icons[3])}<h2>${escape(sections[4][0])}</h2><p>${escape(sections[4][1])}</p><div class="audit-deliverable-list">${deliverables.map(([title,copy],index)=>`<details class="audit-deliverable" ${index===0?'open':''}><summary>${escape(title)}<span aria-hidden="true">+</span></summary><p>${escape(copy)}</p></details>`).join('')}</div></section></div><section class="audit-questions"><h2>${pl?'Przed rozpocz\u0119ciem':'Before we begin'}</h2>${sections.slice(6).map(([title,copy])=>`<details class="audit-question"><summary>${escape(title)}<span aria-hidden="true">+</span></summary><p>${escape(copy)}</p></details>`).join('')}</section></div>`;
  }
  if(service.slug==='technology-consulting'){
   const section=index=>`<section class="consulting-copy"><h2>${escape(sections[index][0])}</h2><p>${escape(sections[index][1])}</p></section>`;
   const cards=lang==='pl'?[
    ['Procesy','Kroki, przekazania pracy i powtarzalne zadania.'],
    ['Systemy','Narz\u0119dzia, integracje i infrastruktura wspieraj\u0105ce prac\u0119.'],
    ['Dane','\u0179r\u00f3d\u0142a informacji, ich jako\u015b\u0107 i przep\u0142yw.']
   ]:[
    ['Process','Steps, handoffs and repeated manual work.'],
    ['Systems','Tools, integrations and infrastructure supporting the work.'],
    ['Data','Information sources, quality and flow.']
   ];
   const icons=[
    '<rect x="3" y="3" width="10" height="5" rx="1"/><rect x="15" y="16" width="10" height="5" rx="1"/><path d="M13 5.5h7v6H8v6h7"/>',
    '<rect x="4" y="3" width="20" height="7" rx="2"/><rect x="4" y="17" width="20" height="7" rx="2"/><path d="M8 6.5h1m3 0h8M8 20.5h1m3 0h8M14 10v7"/>',
    '<circle cx="14" cy="5" r="3"/><circle cx="5" cy="22" r="3"/><circle cx="23" cy="22" r="3"/><path d="M14 8v6M5 19v-5h18v5"/>'
   ];
   return `<div class="service-content consulting-content"><div class="consulting-pair">${section(0)}${section(2)}</div><section class="consulting-examine"><h2>${escape(sections[1][0])}</h2><p>${escape(sections[1][1])}</p><div class="consulting-cards">${cards.map(([title,copy],i)=>`<article class="consulting-card"><svg viewBox="0 0 28 28" aria-hidden="true" focusable="false">${icons[i]}</svg><h3>${escape(title)}</h3><p>${escape(copy)}</p></article>`).join('')}</div></section><div class="consulting-pair consulting-outcomes">${section(3)}${section(4)}</div></div>`;
  }
  const outcomeIndex=service.en.sections.findIndex(([heading])=>heading==='What you receive');
  const featureIndex=outcomeIndex<0?sections.length-1:outcomeIndex;
  const item=([heading,copy],className,index)=>`<section class="${className}">${index===undefined?'':`<span class="content-index" aria-hidden="true">${String(index).padStart(2,'0')}</span>`}<h2>${escape(heading)}</h2><p>${escape(copy)}</p></section>`;
  return `<div class="service-content">${item(sections[0],'content-intro')}<div class="content-grid">${sections.slice(1,featureIndex).map((section,index)=>item(section,'content-topic',index+1)).join('')}</div>${item(sections[featureIndex],'content-feature')}${featureIndex<sections.length-1?`<div class="content-notes">${sections.slice(featureIndex+1).map(section=>item(section,'content-note')).join('')}</div>`:''}</div>`;
 }
 function resultsPanel(t){return `<ul class="results">${t.results.map(item=>`<li><p class="result-label">${escape(item.label)}</p><p class="result-values"><span class="result-before">${item.before}</span><span class="result-arrow" aria-hidden="true">→</span><strong>${item.after}</strong></p></li>`).join('')}</ul>`;}
 function siteFooter(lang){
  const pl=lang==='pl';
  return `<footer class="site-footer"><div class="footer-brand"><a class="footer-home" href="/${lang}/">toumé</a><p>${escape(formCopy[lang].footerLine)}</p><a href="mailto:hello@toume.org">hello@toume.org</a></div><nav class="footer-nav" aria-label="${pl?'Usługi':'Services'}"><p>${pl?'Usługi':'Services'}</p>${services.map(service=>`<a href="/${lang}/${service.slug}/">${escape(service[lang].name)}</a>`).join('')}</nav><nav class="footer-nav" aria-label="toumé"><p>toumé</p><a href="/${lang}/">${pl?'Strona główna':'Home'}</a><a href="/${lang}/about/">${pl?'O mnie':'About'}</a><a href="/${lang}/contact/">${pl?'Kontakt':'Contact'}</a></nav><p class="footer-copy">© <span id="year">${year}</span> toumé · Krzysztof Dębski</p></footer>`;
 }
 function relatedServices(lang,slug){
  const relationships={
   'technology-consulting':['technology-audit','implementation-support'],
   'technology-audit':['technology-consulting','systems-process-mapping'],
   'systems-process-mapping':['technology-audit','workflows-pipelines'],
   'workflows-pipelines':['systems-process-mapping','automation-ai'],
   'automation-ai':['workflows-pipelines','implementation-support'],
   'implementation-support':['automation-ai','technology-consulting']
  };
  return `<p class="service-section related-services">${lang==='pl'?'Powiązane usługi':'Related services'}: ${relationships[slug.replace(/\/$/,'')].map(key=>{const target=services.find(s=>s.slug===key);return `<a href="/${lang}/${key}/">${escape(target[lang].name)}</a>`;}).join(' · ')}${slug==='automation-ai/'?` · <a href="/${lang}/${aiCostsSlug}">${escape(aiCosts[lang].name)}</a>`:''}</p>`;
 }
 function page(lang,slug,data,body,service=false){return `<!doctype html><html lang="${lang}"><head>${favicon}<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#201e1b"><title>${escape(data.title)}</title><meta name="description" content="${escape(data.intro)}">${links(lang,slug)}<meta property="og:title" content="${escape(data.title)}"><meta property="og:description" content="${escape(data.intro)}"><meta property="og:url" content="${origin}/${lang}/${slug}"><meta property="og:type" content="website"><link rel="stylesheet" href="/alternative.css"><link rel="stylesheet" href="/brand.css"><link rel="stylesheet" href="/seo.css">${service?'<link rel="stylesheet" href="/viewers.css"><script type="module" src="/viewers.js"></script>':''}<script src="/brand.js" defer></script><script src="/seo.js" defer></script><script src="/navigation.js" defer></script>${data.head||''}<script type="application/ld+json">${schema(lang,data.name||data.h1,origin+'/'+lang+'/'+slug,service,data.intro)}</script></head><body class="seo-page"><a class="skip" href="#content">${lang==='pl'?'Przejdź do treści':'Skip to content'}</a>${header(lang,slug)}<main id="content" class="service-page${service?' has-service-content':''}${slug==='technology-consulting/'?' consulting-page':slug==='technology-audit/'?' audit-page':slug==='systems-process-mapping/'?' systems-page':''}"><p class="scene-kicker">${escape(data.name||(lang==='pl'?'O mnie':'About me'))}</p><h1>${data.h1}</h1><p class="service-lead">${data.intro}</p>${service?serviceOffer(services.find(item=>item.slug===slug.replace(/\/$/,'')),lang)+renderViewer(slug.replace(/\/$/,''),lang):''}${body}${service?relatedServices(lang,slug):''}<section class="service-section service-cta"><h2>${lang==='pl'?'Zacznijmy od bezpłatnej rozmowy':'Start with a free call'}</h2><p>${lang==='pl'?'Napisz w kilku zdaniach, co trwa za długo lub nie działa. Nie potrzebujesz technicznego opisu.':'Tell me in a few sentences what takes too long or doesn’t work. No technical brief is needed.'}</p><a class="scene-button" href="/${lang}/contact/">${lang==='pl'?'Porozmawiajmy':'Let’s talk'} ↗</a></section></main>${siteFooter(lang)}</body></html>`;}
 for(const lang of ['en','pl']){
  const elements=new Map();const el=key=>{if(!elements.has(key))elements.set(key,{style:{},setAttribute(){},getAttribute(){},addEventListener(){},querySelector:selector=>el(key+selector),classList:{toggle(){}}});return elements.get(key);};
  const context={document:{documentElement:{},querySelector:el,querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:()=>lang},location:{pathname:`/${lang}/`,hash:''},window:{addEventListener(){}},IntersectionObserver:class{observe(){}disconnect(){}},matchMedia:()=>({matches:false})};
  vm.runInNewContext(source,context,{timeout:2000});
  let home=shell.replace('<html lang="en">',`<html lang="${lang}">`).replace('<main id="story" tabindex="-1"></main>',`<main id="story" tabindex="-1">${el('#story').innerHTML}</main>`);
  home=home.replace(/<title>.*?<\/title>/,`<title>${story[lang].title}</title>`).replace(/(<meta name="description" content=")[^"]*/,`$1${escape(story[lang].description)}`);
  home=home.replace('<head>','<head>\n'+links(lang)+'<link rel="stylesheet" href="/seo.css">').replace('</head>',`<script type="application/ld+json">${schema(lang,story[lang].title,origin+'/'+lang+'/')}</script><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'VideoObject',name:lang==='pl'?'Agenci AI do rutynowej pracy':'AI agents for routine work',description:lang==='pl'?'Krzysztof Dębski o automatyzacji pracy firm z agentami AI.':'Chris John Dębski on automating company work with AI agents.',thumbnailUrl:origin+(lang==='pl'?'/video/toume-film-pl.webp':'/video/toume-film.webp'),contentUrl:origin+(lang==='pl'?'/video/toume-film-pl.mp4':'/video/toume-film.mp4'),uploadDate:'2026-12-25T00:00:00+01:00',duration:'PT1M25S',inLanguage:lang})}</script></head>`);
  home=home.replace(/<noscript>[\s\S]*?<\/noscript>/,'').replace('id="story"','id="story" data-prerendered="true"');
  home=home.replaceAll('href="alternative.html',`href="/${lang}/`).replaceAll('href="index.html',`href="/${lang}/`).replaceAll('href="contact.html',`href="/${lang}/contact/`);
  home=home.replace(/(src|href)="(alternative\.(?:js|css)|brand\.(?:js|css)|ja\.png|logo\/[^" ]+)"/g,'$1="/$2"').replaceAll('srcset="logo/','srcset="/logo/').replaceAll(', logo/',', /logo/');
  home=home.replace('</main>','</main>'+`<div class="home-footer">${siteFooter(lang)}</div>`);
  home=home.replace('<a class="contact-link"',servicesMenu(lang)+'<a class="contact-link"');
  home=home.replace('</head>','<script src="/navigation.js" defer></script></head>');
  home=home.replace('</head>',`<noscript><style>.film-step{visibility:visible;opacity:1;grid-area:auto;margin-bottom:48px;animation:none}.story-controls{display:none}</style></noscript></head>`);
  if(lang==='pl')home=home.replace('>Let’s talk<','>Porozmawiajmy<').replace('>Skip to content<','>Przejdź do treści<').replace('>Back<','>Wstecz<').replace('>Next<','>Dalej<');
  home=languageLinks(home,lang);
  await save(lang,'',home);
  for(const service of services){const t=service[lang];await save(lang,service.slug+'/',page(lang,service.slug+'/',t,serviceContent(service,lang),true));}
  const t=story[lang];await save(lang,'about/',page(lang,'about/',{title:lang==='pl'?'Krzysztof Dębski: doradca technologiczny | toumé':'Krzysztof Dębski: Technology Consultant | toumé',h1:'Krzysztof Dębski',intro:t.person.description},`<img class="about-photo" src="/ja.webp" width="800" height="800" alt="Krzysztof Dębski" fetchpriority="high"><section class="service-section"><h2>${t.personLabel}</h2><p>${t.person.supporting}</p><p>${t.person.aside}</p></section><section class="service-section about-results"><h2>${lang==='pl'?'Wybrane wyniki':'Selected results'}</h2>${resultsPanel(t)}<p>${t.studios}</p></section><section class="service-section"><h2>${t.project.label}: ${t.project.name}</h2><p>${t.project.description}</p><a class="scene-link" href="https://datacrowdpool.com/" target="_blank" rel="noopener">${t.project.link} ↗</a></section><section class="service-section"><h2>${lang==='pl'?'Jak pracuję':'How I work'}</h2><ul class="about-work">${t.experience.map(e=>`<li><strong>${e.title}</strong><span>${e.description}</span></li>`).join('')}</ul></section>`));
  await save(lang,aiCostsSlug,page(lang,aiCostsSlug,{...aiCosts[lang],head:'<link rel="stylesheet" href="/ai-costs.css"><script src="/ai-costs.js" defer></script>'},aiCostsBody(lang)));
  const contactFunction=app.slice(app.indexOf('function contact(t)'),app.indexOf('\nfunction render',app.indexOf('function contact(t)')));
  const form=vm.runInNewContext(`const sentReference=null;const language=${JSON.stringify(lang)};${contactFunction}\ncontact(${JSON.stringify(formCopy[lang])})`,{}, {timeout:2000});
  let contact=await readFile(new URL('./contact.html',import.meta.url),'utf8');contact=contact.replace('<html lang="en">',`<html lang="${lang}">`).replace('<main id="main"></main>',`<main id="main">${form}</main>`).replace('<head>','<head>'+links(lang,'contact/')).replaceAll('href="alternative.html#services',`href="/${lang}/#services`).replaceAll('href="alternative.html',`href="/${lang}/`).replace(/(src|href)="(app\.js|alternative\.css|brand\.(?:css|js)|logo\/[^" ]+)"/g,'$1="/$2"').replaceAll('srcset="logo/','srcset="/logo/').replaceAll(', logo/',', /logo/');
  contact=contact.replace(/<title>.*?<\/title>/,`<title>${formCopy[lang].navContact} | toumé</title>`).replace(/(<meta name="description" content=")[^"]*/,`$1${escape(formCopy[lang].contactIntro)}`);
  contact=languageLinks(contact,lang,'contact/');
  contact=contact.replace('<a class="contact-link"',servicesMenu(lang)+'<a aria-label="'+formCopy[lang].backStory+'" class="contact-link"').replace('</head>','<link rel="stylesheet" href="/seo.css"><script src="/navigation.js" defer></script></head>');
  for(const key of ['skip','backStory'])contact=contact.replace(new RegExp(`(data-i18n="${key}"[^>]*>)[^<]*`),`$1${formCopy[lang][key]}`);
  contact=contact.replace(/<footer class="contact-footer">[\s\S]*?<\/footer>/,siteFooter(lang));
  await save(lang,'contact/',contact);
 }
 let root=await readFile(new URL('en/index.html',output),'utf8');await writeFile(new URL('index.html',output),root);
 await writeFile(new URL('sitemap.xml',output),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(url=>`<url><loc>${url}</loc></url>`).join('')+'</urlset>');
 await writeFile(new URL('robots.txt',output),await readFile(new URL('./robots.txt',import.meta.url),'utf8'));
 // Legacy URL: send visitors to the localized contact page instead of serving duplicate content.
 await writeFile(new URL('contact.html',output),`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="${origin}/en/contact/"><meta http-equiv="refresh" content="0;url=/en/contact/"><title>toumé</title><script>var l='en';try{if(localStorage.getItem('toume-language')==='pl')l='pl'}catch(e){}location.replace('/'+l+'/contact/')</script></head><body><a href="/en/contact/">toumé: contact</a></body></html>`);
 // GitHub Pages serves this for every unknown URL.
 const notFound=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#201e1b"><title>404 · toumé</title>${favicon}<link rel="stylesheet" href="/alternative.css"><link rel="stylesheet" href="/brand.css"><link rel="stylesheet" href="/seo.css"><script src="/brand.js" defer></script><script src="/seo.js" defer></script></head><body class="seo-page"><header class="story-header"><a class="logo" href="/"><img src="/logo/logo_transp_small.png" width="512" height="121" alt="toumé"></a></header><main id="content" class="service-page not-found"><p class="scene-kicker">404</p><h1>This page doesn’t exist.<br><span lang="pl">Ta strona nie istnieje.</span></h1><p class="service-lead">The address may have changed. Start from the homepage or pick a service.<br><span lang="pl">Adres mógł się zmienić. Zacznij od strony głównej lub wybierz usługę.</span></p><div class="not-found-links"><a class="scene-link" href="/en/">English ↗</a><a class="scene-link" href="/pl/" lang="pl">Polski ↗</a><a class="scene-link" href="/en/contact/">Contact / Kontakt ↗</a></div></main></body></html>`;
 await writeFile(new URL('404.html',output),notFound);
 return urls;
}
