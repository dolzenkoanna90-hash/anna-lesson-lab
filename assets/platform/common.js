/* Shared UI. Materials and downloads stay public; local storage is optional. */
(() => {
 'use strict';
 const root=new URL('../../',document.currentScript.src);
 const api='https://ifyocedyuatrojbnyoem.supabase.co';
 const key='sb_publishable_tltSGgHSM1Tl48e7uJginQ_GC11AU4y';
 const materials=window.LAB_MATERIALS||[];
 const validIds=new Set(materials.map(m=>m.id));
 let favorites=new Set(),history=[];
 try{const x=JSON.parse(localStorage.getItem('aya-favorites-v1'));if(Array.isArray(x))favorites=new Set(x.filter(id=>validIds.has(id)));}catch{}
 try{const x=JSON.parse(localStorage.getItem('aya-history-v1'));if(Array.isArray(x))history=x.filter(e=>e&&validIds.has(e.id)&&Number.isFinite(e.time)).slice(0,50);}catch{}
 function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
 function url(p){return new URL(p,root).href;}
 function saveFavorites(){try{localStorage.setItem('aya-favorites-v1',JSON.stringify([...favorites]));return true;}catch{return false;}}
 function paint(){document.querySelectorAll('[data-favorite]').forEach(b=>{const on=favorites.has(b.dataset.favorite);b.setAttribute('aria-pressed',String(on));b.textContent=on?'♥ В избранном':'♡ В избранное';});}
 function favoriteButton(id){const b=el('button','','favorite');b.type='button';b.dataset.favorite=id;b.setAttribute('aria-label','Избранное: '+(materials.find(m=>m.id===id)?.title||id));b.setAttribute('aria-pressed',String(favorites.has(id)));b.textContent=favorites.has(id)?'♥ В избранном':'♡ В избранное';return b;}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-favorite]');if(!b||!validIds.has(b.dataset.favorite))return;const id=b.dataset.favorite;if(favorites.has(id))favorites.delete(id);else favorites.add(id);const saved=saveFavorites();paint();document.dispatchEvent(new CustomEvent('lab:favorites',{detail:{ids:[...favorites],saved}}));if(!saved){const s=document.querySelector('[data-storage-status]');if(s)s.textContent='Избранное доступно до закрытия страницы: браузер не разрешил сохранение.';}});
 document.addEventListener('click',e=>{const a=e.target.closest('[data-open-material]');if(!a)return;const id=a.dataset.openMaterial;if(!validIds.has(id))return;history=[{id,time:Date.now()},...history.filter(x=>x.id!==id)].slice(0,50);try{localStorage.setItem('aya-history-v1',JSON.stringify(history));}catch{}});
 async function copy(value){try{await navigator.clipboard.writeText(value);return true;}catch{const t=el('textarea');t.value=value;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();return ok;}}
 document.querySelectorAll('[data-share]').forEach(b=>b.addEventListener('click',async()=>{const value=b.dataset.share||location.href.split('?')[0];try{if(navigator.share){await navigator.share({title:document.title,url:value});return;}}catch(e){if(e.name==='AbortError')return;}b.textContent=await copy(value)?'Ссылка скопирована':'Не удалось скопировать ссылку';}));
 document.querySelectorAll('[data-qr]').forEach(box=>{if(window.QRCode)new QRCode(box,{text:box.dataset.qr,width:176,height:176,correctLevel:QRCode.CorrectLevel.M});});

 const gameMap=window.LAB_GAME_ACTIONS||{};
 function gameOpen(m,g){
  const a=el('a',g.onlineLabel||'Играть онлайн','btn');a.href=url(g.online);a.dataset.openMaterial=m.id;a.dataset.gameOnline=m.id;
  a.setAttribute('aria-label',(g.onlineLabel||'Играть онлайн')+': '+m.title);return a;
 }
 function gameDownload(m,g){
  const name=g.downloadLabel||'Скачать';
  if(g.special==='port'){
   const a=el('button',name,'btn secondary');a.type='button';a.dataset.portDownload='';a.dataset.gameDownload=m.id;
   a.setAttribute('aria-label',name+': '+m.title);
   a.addEventListener('click',()=>{if(!window.downloadPortOriginal)location.href=url(g.download);});
   return a;
  }
  const a=el('a',name,'btn secondary');a.href=url(g.download);a.download=m.title.replace(/[<>:"/\\|?*]/g,'').trim()+'.html';a.dataset.gameDownload=m.id;a.dataset.platformDownload='';
  a.setAttribute('aria-label',name+': '+m.title);return a;
 }
 function downloadStatus(g){if(g.special==='port'){const s=el('span',undefined,'note');s.dataset.portDownloadStatus='';s.setAttribute('role','status');return s;}return null;}
 function enhancePassport(){
  const actions=document.querySelector('main > .passport-grid .actions'),open=actions?.querySelector('[data-open-material]');
  if(!open)return;
  const m=materials.find(x=>x.id===open.dataset.openMaterial),g=m&&gameMap[m.id];if(!g)return;
  const oldHref=open.href;aSet();
  function aSet(){open.href=url(g.online);open.textContent=g.onlineLabel||'Играть онлайн';open.dataset.gameOnline=m.id;open.setAttribute('aria-label',open.textContent+': '+m.title);}
  // Preserve other existing controls and package URLs; replace only the primary pair.
  if(!actions.querySelector('[data-game-download]')){
   const d=gameDownload(m,g),status=downloadStatus(g);open.after(d);if(status)d.after(status);
  }
  actions.classList.add('game-quick-actions');
  if(m.kind==='Комплект для урока'&&oldHref!==open.href){const old=el('a','Открыть комплект','btn secondary');old.href=oldHref;actions.append(old);}
 }
 function card(m){const a=el('article',undefined,'material-card');const cover=el('a',undefined,'card-cover');cover.href=url('catalog/'+m.id+'/');const img=el('img');img.src=url(m.cover);img.alt=m.title;img.loading='lazy';img.width=600;img.height=375;cover.append(img);a.append(cover);const f=favoriteButton(m.id);f.classList.add('card-save');a.append(f);const body=el('div',undefined,'card-body');const chips=el('div',undefined,'chips');[m.subject,m.grades.length?m.grades.join(', ')+' кл.':'Для учителя',m.kind].forEach(t=>chips.append(el('span',t,'chip')));body.append(chips);const h=el('h2'),link=el('a',m.title);link.href=cover.href;h.append(link);body.append(h,el('p',m.description));const actions=el('div',undefined,'actions'),g=gameMap[m.id];if(g){actions.classList.add('game-card-actions');actions.append(gameOpen(m,g),gameDownload(m,g));const status=downloadStatus(g);if(status)actions.append(status);const details=el('a','Подробнее и QR-код','game-details-link');details.href=cover.href;actions.append(details);}else{const open=el('a','Открыть материал →','btn'),b=el('a','Подробнее','btn secondary');open.href=url(m.url);open.dataset.openMaterial=m.id;open.setAttribute('aria-label','Открыть материал: '+m.title);b.href=cover.href;actions.append(open,b);}body.append(actions);a.append(body);return a;}
 async function counters(){const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),8000);let r;try{r=await fetch(api+'/rest/v1/site_counters?select=counter_key,total',{headers:{apikey:key},cache:'no-store',signal:abort.signal});}finally{clearTimeout(timer);}if(!r.ok)throw Error('Статистика недоступна');const rows=await r.json();if(!Array.isArray(rows))throw Error('Некорректный ответ статистики');return new Map(rows.filter(r=>Number.isSafeInteger(Number(r.total))&&Number(r.total)>=0).map(r=>[r.counter_key,Number(r.total)]));}
 let countPromise;
 const count=()=>countPromise||(countPromise=counters());
 function popularity(m,counts){const keys=[...new Set(m.downloads.map(d=>'download:'+d.path))];const values=keys.filter(k=>counts.has(k)).map(k=>counts.get(k));return values.length?values.reduce((a,b)=>a+b,0):null;}
 document.querySelectorAll('[data-download-count]').forEach(node=>{count().then(rows=>{const n=rows.get('download:'+node.dataset.downloadCount);node.textContent=n===undefined?'Пока нет учтённых нажатий':new Intl.NumberFormat('ru-RU').format(n)+' нажатий на скачивание';}).catch(()=>node.textContent='Статистика временно недоступна');});
 const clicks=new Map();document.addEventListener('click',e=>{const a=e.target.closest('a[download][data-platform-download]');if(!a||e.defaultPrevented||location.hostname!=='dolzenkoanna90-hash.github.io')return;const u=new URL(a.href);if(u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;const p=decodeURIComponent(u.pathname.slice(root.pathname.length)),now=Date.now();if(now-(clicks.get(p)||0)<1500)return;clicks.set(p,now);fetch(api+'/rest/v1/rpc/increment_counter',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({p_key:'download:'+p}),keepalive:true}).catch(()=>{});},{passive:true});
 const features=window.LAB_CONFIG?.cloud?fetch(api+'/rest/v1/platform_features?select=feature,enabled',{headers:{apikey:key}}).then(r=>r.ok?r.json():[]).then(rows=>Object.fromEntries(rows.map(x=>[x.feature,x.enabled===true]))).catch(()=>({})):Promise.resolve({});
 window.Lab={root,api,key,materials,el,url,card,copy,favoriteButton,paint,count,popularity,features,getFavorites:()=>new Set(favorites),getHistory:()=>history.slice()};
 enhancePassport();
 paint();
})();
