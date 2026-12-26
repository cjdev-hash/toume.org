// Offer summary, hints and phone-friendly versions of the diagrams on service pages.
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const hints={
 'technology-consulting':['Pick the answer closest to your situation.','Wybierz odpowiedź najbliższą Twojej sytuacji.'],
 'technology-audit':['An example review. Choose an area, then add its findings to the shared picture.','Przykładowy przegląd. Wybierz obszar i dodaj jego ustalenia do wspólnego obrazu.'],
 'systems-process-mapping':['An example company. Move the lens to reveal hidden dependencies.','Przykładowa firma. Przesuń soczewkę, aby odkryć ukryte zależności.'],
 'workflows-pipelines':['An example process. Drag a stage to rearrange the view.','Przykładowy proces. Przeciągnij etap, aby zmienić układ.'],
 'automation-ai':['Choose a stage to see what I check there.','Wybierz etap, aby zobaczyć, co w nim sprawdzam.']
};
// [title, text, highlighted]
const flows={
 'systems-process-mapping':{en:['Example: what the map reveals',[
  ['CRM and orders','Two systems hold customer records. Work depends on whether they match.'],
  ['Orders and the central system','Unusual cases are handled by hand, and only a few people know how.',true],
  ['Customer data','The same information lives in several places. When it differs, nobody knows which is right.'],
  ['Operations and finance','A changed order status immediately affects billing.'],
  ['Reporting','A report is only as good as the data that reaches it.']]],
 pl:['Przykład: co pokazuje mapa',[
  ['CRM i zamówienia','Dane klientów są w dwóch systemach. Praca zależy od tego, czy się zgadzają.'],
  ['Zamówienia i system centralny','Nietypowe przypadki obsługuje się ręcznie i wie o nich tylko kilka osób.',true],
  ['Dane klientów','Ta sama informacja jest w kilku miejscach. Gdy się różni, nie wiadomo, która jest właściwa.'],
  ['Operacje i finanse','Zmiana statusu zamówienia od razu wpływa na rozliczenia.'],
  ['Raporty','Raport jest tak dobry jak dane, które do niego trafiają.']]]},
 'workflows-pipelines':{en:['Example: one task, step by step',[
  ['Intake','A request arrives with its files.'],['Check','Is everything there, in the right format?'],['Preparation','Files are sorted by hand.'],['Processing','The main part of the work.'],
  ['Review: the bottleneck','Everything waits for one person’s approval. This is where I would start.',true],['Delivery','The result reaches the client.'],['Archive','The version and its history are saved.']]],
 pl:['Przykład: jedno zadanie krok po kroku',[
  ['Przyjęcie','Przychodzi zlecenie z plikami.'],['Kontrola','Czy wszystko jest i w dobrym formacie?'],['Przygotowanie','Pliki są porządkowane ręcznie.'],['Przetwarzanie','Główna część pracy.'],
  ['Ocena: wąskie gardło','Wszystko czeka na akceptację jednej osoby. Od tego bym zaczął.',true],['Dostarczenie','Wynik trafia do klienta.'],['Archiwum','Zapisujemy wersję i jej historię.']]]},
 'automation-ai':{en:['How I decide what to automate',[
  ['Input','Where the data comes from and whether it is complete.'],['Understanding the process','Which steps are needed and where people fix things by hand.'],
  ['Choosing the method','Repeatable tasks get simple rules. AI helps with text and large amounts of information.',true],['A person’s decision','Important and unusual cases go to a person.'],['Result','It reaches the right place and the right people.'],['Monitoring','Someone knows at once when something stops working.']]],
 pl:['Jak decyduję, co automatyzować',[
  ['Dane wejściowe','Skąd pochodzą dane i czy są kompletne.'],['Zrozumienie procesu','Które kroki są potrzebne i gdzie ludzie poprawiają coś ręcznie.'],
  ['Wybór sposobu','Powtarzalne zadania dostają proste reguły. AI pomaga przy tekstach i dużej ilości informacji.',true],['Decyzja człowieka','Ważne i nietypowe przypadki trafiają do człowieka.'],['Wynik','Dociera we właściwe miejsce, do właściwych osób.'],['Nadzór','Ktoś od razu wie, gdy coś przestaje działać.']]]},
 'implementation-support':{en:['From today to a solution you can rely on',[
  ['Today','We record how things work now and what must not stop.'],['Clear process','Everyone knows who does what.'],['Connected systems','Information flows without retyping.'],['Reliability','Errors are noticed, and there is a way back.'],['Handover','Your team runs the solution on its own.',true]]],
 pl:['Od dziś do rozwiązania, na którym można polegać',[
  ['Dziś','Zapisujemy, jak jest teraz i co nie może się zatrzymać.'],['Jasny proces','Każdy wie, kto za co odpowiada.'],['Połączone systemy','Informacje płyną bez przepisywania.'],['Niezawodność','Błędy widać od razu i jest droga powrotu.'],['Przekazanie','Twój zespół prowadzi rozwiązanie sam.',true]]]}
};
export function serviceOffer(service,lang){
 const pl=lang==='pl',items=pl?[
  ['Bezpłatnie','Pierwsza rozmowa. Często już po niej widać, gdzie leży problem.'],
  ['Płatnie','Dalsza praca. Zakres ustalamy przed startem.'],
  ['Na koniec dostajesz',service.pl.deliverable+'.']
 ]:[['Free','The first call. It is often enough to see where the problem lies.'],['Paid','The work that follows. We agree on the scope before it starts.'],['What you end up with',service.en.deliverable+'.']];
 return `<dl class="service-offer">${items.map(([term,text])=>`<div><dt>${escape(term)}</dt><dd>${escape(text)}</dd></div>`).join('')}</dl>`;
}
export function viewerHint(slug,lang){const hint=hints[slug];return hint?`<p class="viewer-hint">${escape(hint[lang==='pl'?1:0])}</p>`:'';}
export function flowList(slug,lang){
 const flow=flows[slug]?.[lang];if(!flow)return '';
 const [title,steps]=flow,always=slug==='implementation-support';
 return `<section class="flow-steps${always?' flow-always':''}" aria-label="${escape(title)}"><p class="flow-title">${escape(title)}</p><ol>${steps.map(([name,text,mark])=>`<li${mark?' class="is-marked"':''}><strong>${escape(name)}</strong><span>${escape(text)}</span></li>`).join('')}</ol></section>`;
}
