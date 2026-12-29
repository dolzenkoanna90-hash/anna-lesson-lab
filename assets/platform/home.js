(() => {'use strict';function reveal(){if(!location.hash)return;try{const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));const fold=target?.closest('details.legacy-games-fold');if(fold){fold.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}}catch{}}window.addEventListener('hashchange',reveal);reveal();})();

/* The published catalogue is the single source of truth for the homepage shelf. */
(() => {
  'use strict';
  const shelf=document.getElementById('recent-published');
  if(!shelf||!Array.isArray(window.LAB_MATERIALS))return;
  const asDate=m=>Date.parse(m.updatedAt||m.publishedAt||'');
  const localPath=value=>{
    if(typeof value!=='string'||!value.trim())return null;
    try{const u=new URL(value,location.href);return u.protocol===location.protocol&&u.origin===location.origin&&u.pathname.startsWith(new URL('.',location.href).pathname)?value:null;}catch{return null;}
  };
  const seen=new Set(),recent=window.LAB_MATERIALS.filter(m=>m&&m.title&&localPath(m.url)&&Number.isFinite(asDate(m)))
      .sort((a,b)=>asDate(b)-asDate(a)||a.title.localeCompare(b.title,'ru'))
      .filter(m=>{const key=new URL(m.url,location.href).href;if(seen.has(key))return false;seen.add(key);return true;}).slice(0,6);
  if(!recent.length)return;
  const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;};
  const date=new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'2-digit',timeZone:'Europe/Moscow'});
  const fallback='assets/covers/trainer-tablet-pastel.webp';
  const gameMap=window.LAB_GAME_ACTIONS||{};
  function gameActions(m,g){
   const actions=node('div',null,'recent-game-actions');
   const open=node('a',g.onlineLabel||'Играть онлайн','recent-play');open.href=g.online;open.dataset.gameOnline=m.id;
   open.setAttribute('aria-label',open.textContent+': '+m.title);
   let dl;
   if(g.special==='port'){dl=node('button',g.downloadLabel||'Скачать','recent-download');dl.type='button';dl.dataset.portDownload='';dl.addEventListener('click',()=>{if(!window.downloadPortOriginal)location.href=g.download;});}
   else{dl=node('a',g.downloadLabel||'Скачать','recent-download');dl.href=g.download;dl.download=m.title.replace(/[<>:"/\\|?*]/g,'').trim()+'.html';dl.dataset.platformDownload='';}
   dl.dataset.gameDownload=m.id;dl.setAttribute('aria-label',dl.textContent+': '+m.title);
   actions.append(open,dl);if(g.special==='port'){const status=node('span',null,'recent-download-status');status.dataset.portDownloadStatus='';status.setAttribute('role','status');actions.append(status);}
   return actions;
  }
  shelf.replaceChildren(...recent.map((m,i)=>{
    const g=gameMap[m.id],card=node(g?'article':'a',null,'recent-card');if(!g)card.href=m.url;
    const cover=node('div',null,'recent-cover'),img=node('img');img.src=localPath(m.cover)||fallback;img.alt='';img.decoding='async';if(i>1)img.loading='lazy';
    img.addEventListener('error',()=>{if(!img.src.endsWith(fallback))img.src=fallback;},{once:true});cover.append(img);
    const grades=(m.grades||[]).filter(Number.isFinite),grade=grades.length===1?grades[0]+' класс':grades.length>1?grades.join(', ')+' классы':'';
    const meta=[date.format(new Date(asDate(m))),m.subject,grade].filter(Boolean).join(' · ');
    const action=m.kind==='Интерактивная игра'?'Открыть игру →':'Открыть материал →';
    if(g){
      const coverLink=node('a',null,'recent-cover-link');coverLink.href='catalog/'+m.id+'/';coverLink.setAttribute('aria-label','Подробнее и QR-код: '+m.title);coverLink.append(cover);
      const titleLink=node('a',null,'recent-title-link');titleLink.href=coverLink.href;titleLink.append(node('b',m.title));
      card.append(coverLink,node('span',meta),titleLink,gameActions(m,g));
    }else card.append(cover,node('span',meta),node('b',m.title),node('small',action));
    return card;
  }));
  // The expanded legacy shelf has the same two primary actions.
  const norm=p=>{try{return new URL(p,location.href).pathname.replace(/\/$/,'');}catch{return '';}};
  for(const card of document.querySelectorAll('#games article.game-grid')){
    const hrefs=new Set([...card.querySelectorAll('a[href]')].map(a=>norm(a.href)));
    const m=window.LAB_MATERIALS.find(x=>gameMap[x.id]&&(hrefs.has(norm(x.url))||hrefs.has(norm(gameMap[x.id].online))));
    const g=m&&gameMap[m.id];if(!g)continue;
    const target=card.querySelector('.actions');if(!target)continue;
    const prior=[...target.children],known=new Set([norm(m.url),norm(g.online),norm(g.download)]);
    for(const d of m.downloads||[])if(/\.zip$/i.test(d.path||''))known.add(norm(d.path));
    const saved=prior.filter(e=>!(e.matches('a[href]')&&known.has(norm(e.href)))&&!e.matches('[data-port-download],[data-port-download-status]'));
    const actions=gameActions(m,g);actions.querySelectorAll('.recent-play').forEach(e=>e.className='button');actions.querySelectorAll('.recent-download').forEach(e=>e.className='button outline');
    target.replaceChildren(...actions.children,...saved);
  }
})();
