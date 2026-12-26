import {readFileSync} from 'node:fs';
import {localizeViewer} from './viewer-locales.mjs';
import {flowList,viewerHint} from './service-extras.mjs';
export const viewerExamples={
 'technology-consulting':'toume_technology_consulting_conversation.html',
 'technology-audit':'toume_technology_audit_evidence_lens.html',
 'systems-process-mapping':'toume_systems_process_mapping_dependency_xray_v2.html',
 'workflows-pipelines':'toume_workflows_pipelines_editable_network_v2.html',
 'automation-ai':'toume_automation_ai_interactive_example.html'
};
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function element(html,className){
 const match=new RegExp(`<div[^>]*class="${className}"[^>]*>`).exec(html);if(!match)return '';
 const tags=/<div\b[^>]*>|<\/div>/g;tags.lastIndex=match.index;let depth=0,tag;
 while((tag=tags.exec(html))){depth+=tag[0].startsWith('</')?-1:1;if(depth===0)return html.slice(match.index,tags.lastIndex);}
 throw new Error(`Unclosed viewer element: ${className}`);
}
export function viewerDocument(slug,lang='en'){
 const file=viewerExamples[slug];if(!file)return '';
 const source=readFileSync(new URL(`./example/${file}`,import.meta.url),'utf8');
 const style=source.match(/<style>([\s\S]*?)<\/style>/)[1];
 let script=source.match(/<script>([\s\S]*?)<\/script>/)[1];
 let main=element(source,slug==='technology-audit'?'audit':'viewer');
 let controls='';
 if(slug==='technology-consulting'||slug==='technology-audit')controls=source.match(/<button[^>]*id="reset"[^>]*>[\s\S]*?<\/button>/)[0];


 if(controls)main=main.replace(/^(<div[^>]*>)/,`$1<div class="module-actions">${controls}</div>`);
 let extra=slug==='technology-consulting'?element(source,'diagnostic'):'';
 if(slug==='technology-consulting')extra=extra.replace(/(<div class="diagnosticHead">[\s\S]*?)<span>[\s\S]*?<\/span>/,'$1');
 if(slug==='technology-audit'){
  main=main.replace(/(<div class="auditHead">[\s\S]*?)<span>[\s\S]*?<\/span>/,'$1');
  main=main.replace(/<div class="footerNote">[\s\S]*?<\/div>/,'');
 }
 if(slug==='automation-ai'){
  main=main.replace(element(main,'modebar'),'').replace(/<div class="stage-label">[\s\S]*?<\/div>/,'');
  const side=main.match(/<aside class="side open"[\s\S]*?<\/aside>/);
  if(!side)throw new Error('Automation popup changed; review integration.');
  main=main.replace(side[0],'');extra=side[0].replace(/<button class="close"[^>]*>[\s\S]*?<\/button>/,'');
  const start=script.indexOf('document.getElementById("reset")');
  if(start<0)throw new Error('Automation controls changed; review integration.');
  script=script.slice(0,start).replace(/document\.getElementById\("close"\)\.onclick=[^;]+;/,'');
 }
 if(slug==='technology-audit')main=main.replace(/<div class="meter">[\s\S]*?<\/div>/g,'');
 if(slug==='technology-consulting'){
  // End the conversation with the next step, and take the visitor's answers to the contact form.
  const start=script.indexOf('const b=document.createElement("button");',script.indexOf('if(step.end)'));
  const end=script.indexOf('return;',start);
  if(start<0||end<0)throw new Error('Conversation ending changed; review integration.');
  script=script.slice(0,start)+`const b=document.createElement("button");
      b.type="button";
      b.className="choice choice-primary";
      b.textContent=${JSON.stringify(lang==='pl'?'Omówmy to bezpłatnie':'Let’s discuss it for free')};
      b.addEventListener("click",()=>{
        const answers=[...thread.querySelectorAll(".msg.client .bubble")].map(item=>item.textContent).join(" ");
        try{sessionStorage.setItem("toume-conversation",answers);}catch{}
        parent.location.href=${JSON.stringify(`/${lang}/contact/`)};
      });
      choices.appendChild(b);
      `+script.slice(end);
 }
 if(slug==='workflows-pipelines'){
  // The made-up flow score is not shown.
  script=script.replace(/^const (mLinks|mScore)=.*;\r?\n/gm,'').replace(/^\s*(mLinks|mScore)\.textContent=.*;\r?\n/gm,'').replace(/^\s*const score=.*;\r?\n/gm,'');
  main=main.replace(element(main,'panel'),'');
  script=script.replace(/^const (panelTitle|panelText|selectionBadge|modeBadge)=.*;\r?\n/gm,'');
  script=script.replace(/^\s*(panelTitle|panelText|selectionBadge|modeBadge)\.textContent=.*;\r?\n/gm,'');
  const start=script.indexOf('document.getElementById("editBtn")');
  const end=script.indexOf('window.addEventListener("resize",render);',start);
  if(start<0||end<0)throw new Error('Workflow controls changed; review integration.');
  script=script.slice(0,start)+script.slice(end);
  script=script.replace('v.height-n.offsetHeight-140','v.height-n.offsetHeight-8');
 }
 if(slug==='systems-process-mapping'){
  main=main.replace(element(main,'mode'),'').replace(/<text\b[^>]*>[\s\S]*?<\/text>/g,'');
  main=main.replace(/<div class="signals"[^>]*>[\s\S]*?<\/div>/,'');
  script=script.replace(/const lockBtn=[^;]+;/,'').replace(/let mode="all";/,'');
  const start=script.indexOf('document.getElementById("centerBtn")');
  const end=script.indexOf('window.addEventListener("resize",center);',start);
  if(start<0||end<0)throw new Error('Dependency lens controls changed; review integration.');
  script=script.slice(0,start)+script.slice(end);
  script=script.replace(/^.*lockBtn\.[^\n]*\n/gm,'');
 }
 const wiring=readFileSync(new URL('./viewer-wires.js',import.meta.url),'utf8');
 const override=`html,body{margin:0;padding:0;min-height:0}body{overflow-x:hidden}.choice-primary{background:var(--accent)!important;border-color:var(--accent)!important;color:#201e1b!important;font-weight:650}.audit .stage{min-height:140px!important;padding-bottom:18px!important}.node small,.card small{font-size:11px}.viewer,.audit{width:100%;margin:0}.module-actions{position:relative;display:flex;justify-content:flex-end;gap:8px;z-index:30;margin-bottom:18px}.module-actions button{border:1px solid var(--line);border-radius:999px;padding:9px 14px;background:var(--bg);color:var(--ink);cursor:pointer;font:inherit;font-size:12px}.module-actions .actions,.module-actions .controls{display:flex;gap:8px;flex-wrap:wrap}.diagnostic,.metrics{margin:24px 0 0}.viewer:has(.thread){padding-top:20px;min-height:520px}.thread{max-height:340px;overflow-y:auto;padding-bottom:12px;margin-bottom:190px}.viewer:has(.thread) .module-actions{position:sticky;top:0}.viewer:has(.scene) .module-actions,.viewer:has(#wires) .module-actions,.viewer:has(.flow) .module-actions{position:absolute;right:18px;top:16px}.viewer:has(.scene) .mode{top:68px}.viewer:has(.flow) .stage-label{top:70px}.auditHead{padding-right:0}.audit .pipeline{grid-template-columns:repeat(5,minmax(0,1fr));overflow-x:auto;padding-top:6px;margin-top:-6px;padding-bottom:6px}.audit .stage{min-width:0;height:auto;min-height:180px;padding-bottom:42px;overflow:visible}.audit .stage h3,.audit .stage p{max-width:100%;overflow-wrap:anywhere;hyphens:auto}.audit .stage h3{line-height:1.2;font-size:clamp(15px,1.8vw,18px);white-space:normal;word-break:normal}.audit .inspect,.audit .synthesis{min-width:0}.node strong,.card strong,.bubble,.badge,.token,.side h2,.inspect h2,.synthesis h2{min-width:0;overflow-wrap:anywhere;hyphens:auto}.info{grid-template-columns:1fr}.tooltip.show{pointer-events:auto}body:has(.flow)>.side{position:relative;left:auto;right:auto;top:auto;width:100%;max-height:none;margin:16px 0 0;transform:none;display:none}body:has(.flow)>.side.open{display:block}@media(max-width:640px){.audit .pipeline{grid-template-columns:repeat(5,150px)}.viewer,.audit{border-radius:18px}.viewer{min-width:0}.module-actions{flex-wrap:wrap}.thread{max-height:400px}.viewer:has(.thread){min-height:540px}.viewer:has(.scene) .mode{top:70px}.viewer:has(.scene) .card{width:23%;padding:8px}.viewer:has(.scene) .card strong{font-size:11px}.viewer:has(.scene) .card small{font-size:9px}.viewer:has(#wires) .node{width:22%;padding:8px}.viewer:has(#wires) .node strong{font-size:12px}.viewer:has(.flow) .node{width:23%;height:auto;aspect-ratio:1}.viewer:has(.flow) .n-decision{width:28%}.viewer:has(.flow) .node strong{font-size:11px;padding:0 6px}.viewer:has(.flow) .node small{font-size:8px}.viewer:has(.flow) .modebar{left:12px;right:12px;gap:4px;flex-wrap:wrap}.viewer:has(.flow) .modebar button{padding:8px;font-size:10px}}`;
 const motionStyle=`html[data-viewer-paused] *,html[data-viewer-paused] *::before,html[data-viewer-paused] *::after{animation-play-state:paused!important}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}.barWrap{min-width:0}.label{max-width:100%;overflow-wrap:anywhere}[tabindex]:focus-visible{outline:2px solid var(--accent);outline-offset:4px}`;
 const motionScript=`
window.addEventListener('message',event=>{if(event.source!==parent||event.data?.type!=='toume-viewer-visibility')return;document.documentElement.toggleAttribute('data-viewer-paused',!event.data.visible);});
`;
 const keyboardScript=slug==='systems-process-mapping'?`
 viewer.tabIndex=0;viewer.setAttribute('role','group');
 viewer.setAttribute('aria-label',${JSON.stringify(lang==='pl'?'Mapa zależności. Przesuwaj soczewkę klawiszami strzałek.':'Dependency map. Move the lens with arrow keys.')});
 viewer.addEventListener('keydown',event=>{const steps={ArrowLeft:[-30,0],ArrowRight:[30,0],ArrowUp:[0,-30],ArrowDown:[0,30]};if(!steps[event.key])return;event.preventDefault();const r=viewer.getBoundingClientRect();setLens(r.left+current.x*r.width+steps[event.key][0],r.top+current.y*r.height+steps[event.key][1]);});
 `:`
 document.querySelectorAll('.node,.stage,.bar').forEach(control=>{if(control.matches('button,a,input'))return;control.tabIndex=0;control.setAttribute('role','button');control.setAttribute('aria-label',control.textContent.trim().replace(/\\s+/g,' '));control.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();control.click();}});});
 `;
 return localizeViewer(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${style}\n${override}\n${motionStyle}</style></head><body>${main}${extra}<script>${script}\n${wiring}\n${motionScript}\n${keyboardScript}</script></body></html>`,slug,lang);
}
export function renderViewer(slug,lang){
 const html=viewerDocument(slug,lang);if(!html)return flowList(slug,lang);
 const heights={'technology-consulting':[760,780],'technology-audit':[965,1067],'systems-process-mapping':[735,720],'workflows-pipelines':[774,958],'automation-ai':[877,889]};
 const [desktop,mobile]=heights[slug];
 return `${viewerHint(slug,lang)}<section class="original-viewer${flowList(slug,lang)?' has-steps':''}" data-viewer data-viewer-kind="${slug}" style="--viewer-height:${desktop}px;--viewer-mobile-height:${mobile}px"><iframe class="original-viewer-frame" title="${slug.replaceAll('-',' ')}" srcdoc="${escape(html)}"></iframe></section>${flowList(slug,lang)}`;
}
