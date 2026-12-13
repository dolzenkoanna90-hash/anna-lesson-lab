/* Local cabinet backups: validate before writing; merge without replacing existing records. */
(function(root){
 'use strict';
 const keys={favorites:'aya-favorites-v1',plan:'aya-plan-v1',collections:'aya-collections-v1',history:'aya-history-v1'};
 const limits={favorites:1000,plan:100,collections:30,history:50};
 function normalize(data,materials){
  if(!data||typeof data!=='object'||Array.isArray(data)||!['favorites','plan','collections'].every(k=>Array.isArray(data[k])))throw Error('Выберите файл экспорта «Моей мастерской».');
  if(data.version!==undefined&&data.version!==1)throw Error('Версия файла не поддерживается.');
  if(data.history!==undefined&&!Array.isArray(data.history))throw Error('В файле повреждена история.');
  const valid=new Set(materials.map(m=>m.id)),result={};
  const str=(x,max)=>typeof x==='string'&&x.length<=max;
  for(const [k,max] of Object.entries(limits)){const a=data[k]||[];if(a.length>max)throw Error('Слишком много записей в разделе: '+k+'.');}
  if(!data.favorites.every(x=>str(x,200)))throw Error('Повреждено избранное.');
  result.favorites=[...new Set(data.favorites.filter(id=>valid.has(id)))];
  result.plan=data.plan.map(x=>{
   if(!x||!str(x.title,160)||!x.title.trim()||!str(x.date,10)||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!Number.isFinite(Date.parse(x.date))||new Date(x.date).toISOString().slice(0,10)!==x.date||(x.notes!==undefined&&!str(x.notes,2000))||(x.material!==undefined&&!str(x.material,200)))throw Error('Повреждена запись плана уроков.');
   return {id:str(x.id,200)?x.id:'',title:x.title,date:x.date,notes:x.notes||'',material:valid.has(x.material)?x.material:''};
  });
  result.collections=data.collections.map(x=>{
   if(!x||!str(x.name,100)||!x.name.trim()||!Array.isArray(x.ids)||x.ids.length>1000||!x.ids.every(id=>str(id,200)))throw Error('Повреждена подборка.');
   return {id:str(x.id,200)?x.id:'',name:x.name,ids:[...new Set(x.ids.filter(id=>valid.has(id)))]};
  });
  result.history=(data.history||[]).map(x=>{
   if(!x||!str(x.id,200)||!Number.isSafeInteger(x.time)||x.time<0||x.time>8640000000000000)throw Error('Повреждена история.');
   return {id:x.id,time:x.time};
  }).filter(x=>valid.has(x.id));
  return result;
 }
 function merge(current,incoming){
  const result={favorites:[...new Set([...current.favorites,...incoming.favorites])],history:[]};
  const signature=(k,x)=>JSON.stringify(k==='plan'?[x.date,x.title,x.notes,x.material]:[x.name,[...x.ids].sort()]);
  for(const k of ['plan','collections']){
   result[k]=current[k].map(x=>({...x}));const seen=new Set(result[k].map(x=>signature(k,x))),used=new Set(result[k].map(x=>x.id));
   for(const x of incoming[k]){const sig=signature(k,x);if(seen.has(sig))continue;let id=x.id;while(!id||used.has(id))id='import-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);used.add(id);seen.add(sig);result[k].push({...x,id});}
   if(result[k].length>limits[k])throw Error('После объединения превышен лимит '+(k==='plan'?'100 уроков.':'30 подборок.')+' Сначала освободите место или выберите другой файл.');
  }
  const recent=new Map();for(const x of [...current.history,...incoming.history])if(!recent.has(x.id)||recent.get(x.id).time<x.time)recent.set(x.id,x);
  result.history=[...recent.values()].sort((a,b)=>b.time-a.time).slice(0,50);return result;
 }
 function write(storage,data){
  const previous=Object.fromEntries(Object.values(keys).map(k=>[k,storage.getItem(k)]));
  try{for(const[k,key]of Object.entries(keys))storage.setItem(key,JSON.stringify(data[k]));}
  catch(error){for(const[k,v]of Object.entries(previous))try{if(v===null)storage.removeItem(k);else storage.setItem(k,v);}catch{}throw error;}
 }
 const api={normalize,merge,write};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LabBackup=api;
})(typeof window!=='undefined'?window:globalThis);
