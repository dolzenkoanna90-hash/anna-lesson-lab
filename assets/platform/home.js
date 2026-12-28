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
  shelf.replaceChildren(...recent.map((m,i)=>{
    const card=node('a',null,'recent-card');card.href=m.url;
    const cover=node('div',null,'recent-cover'),img=node('img');img.src=localPath(m.cover)||fallback;img.alt='';img.decoding='async';if(i>1)img.loading='lazy';
    img.addEventListener('error',()=>{if(!img.src.endsWith(fallback))img.src=fallback;},{once:true});cover.append(img);
    const grades=(m.grades||[]).filter(Number.isFinite),grade=grades.length===1?grades[0]+' класс':grades.length>1?grades.join(', ')+' классы':'';
    const meta=[date.format(new Date(asDate(m))),m.subject,grade].filter(Boolean).join(' · ');
    const action=m.kind==='Интерактивная игра'?'Открыть игру →':'Открыть материал →';
    card.append(cover,node('span',meta),node('b',m.title),node('small',action));return card;
  }));
})();
