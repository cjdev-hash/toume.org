// Choosing a client moves it into focus.
document.querySelectorAll('.eat').forEach(figure=>{
 const rows=[...figure.querySelectorAll('.eat-row')],set=(name,text)=>{figure.querySelector('.eat-'+name).textContent=text;};
 figure.addEventListener('click',event=>{
  const row=event.target.closest('.eat-row');if(!row)return;
  rows.forEach(item=>item.setAttribute('aria-pressed',String(item===row)));
  set('client',row.dataset.name);set('number',row.dataset.share);set('sum',row.dataset.sum);set('advice',row.dataset.advice);
 });
});
