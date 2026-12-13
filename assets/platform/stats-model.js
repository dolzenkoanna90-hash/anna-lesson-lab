/* Pure aggregation: no synthetic history and no duplicated shared download keys. */
(function(root){
 'use strict';
 const day=date=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
 const shift=(date,n)=>new Date(Date.parse(date+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
 const sum=(rows,test)=>rows.filter(test).reduce((n,x)=>n+Number(x.total),0);
 function model(counts,rows,materials,days,now=new Date()){
  const end=day(now),start=shift(end,1-days),previousStart=shift(start,-days),previousEnd=shift(start,-1);
  const selected=rows.filter(x=>x.day>=start&&x.day<=end),previous=rows.filter(x=>x.day>=previousStart&&x.day<=previousEnd);
  const first=rows.map(x=>x.day).sort()[0],visits=sum(selected,x=>x.counter_key==='site_visits'),prior=sum(previous,x=>x.counter_key==='site_visits');
  const download=key=>key.startsWith('download:');
  const daily=new Map();selected.forEach(x=>{if(!daily.has(x.day))daily.set(x.day,{day:x.day,visits:0,downloads:0});const d=daily.get(x.day);if(x.counter_key==='site_visits')d.visits+=Number(x.total);if(download(x.counter_key))d.downloads+=Number(x.total);});
  const currentCounts=new Map();selected.forEach(x=>currentCounts.set(x.counter_key,(currentCounts.get(x.counter_key)||0)+Number(x.total)));
  const ranking=materials.map(m=>{const keys=[...new Set(m.downloads.map(d=>'download:'+d.path))],known=keys.filter(k=>counts.has(k));return {material:m,period:keys.reduce((n,k)=>n+(currentCounts.get(k)||0),0),all:known.length?known.reduce((n,k)=>n+counts.get(k),0):null};}).filter(x=>x.all!==null||x.period>0).sort((a,b)=>b.period-a.period||(b.all||0)-(a.all||0)||a.material.title.localeCompare(b.material.title,'ru'));
  return {start,end,previousStart,previousEnd,selected,visits,downloads:sum(selected,x=>download(x.counter_key)),allDownloads:[...counts].filter(([k])=>download(k)).reduce((n,[,v])=>n+v,0),prior,comparable:!!first&&first<=previousStart,history:[...daily.values()].sort((a,b)=>a.day.localeCompare(b.day)),ranking};
 }
 const api={model,day,shift};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LabStats=api;
})(typeof window!=='undefined'?window:globalThis);
