const origin='https://toume.org';
// Facts already visible on the website. No address, ratings, hours or credentials.
export function entityGraph(lang,name,url,service=false,description=''){
 const person=origin+'/#person',organization=origin+'/#organization',website=origin+'/#website';
 const type=url.endsWith('/contact/')?'ContactPage':url.endsWith('/about/')?'AboutPage':'WebPage';
 const graph=[
  {'@type':'Organization','@id':organization,name:'toumé',url:origin+'/',logo:origin+'/logo/logo_transp_big.png',email:'hello@toume.org',founder:{'@id':person}},
  {'@type':'Person','@id':person,name:'Krzysztof Dębski',url:origin+`/${lang}/about/`,jobTitle:lang==='pl'?'Doradca technologiczny':'Technology consultant',email:'hello@toume.org',worksFor:{'@id':organization}},
  {'@type':'WebSite','@id':website,name:'toumé',url:origin+'/',inLanguage:['en','pl'],publisher:{'@id':organization}},
  {'@type':type,'@id':url+'#webpage',name,url,inLanguage:lang,isPartOf:{'@id':website},...(description?{description}:{}),...(service?{mainEntity:{'@id':url+'#service'}}:url.endsWith('/about/')?{mainEntity:{'@id':person}}:{about:{'@id':organization}})}
 ];
 if(service)graph.push({'@type':'Service','@id':url+'#service',name,url,description,provider:{'@id':person},mainEntityOfPage:{'@id':url+'#webpage'}});
 return JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
}
