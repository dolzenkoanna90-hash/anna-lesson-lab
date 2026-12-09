/* Public aggregate statistics. Download clicks, not verified completed saves. */
(() => {
  'use strict';
  const base='https://ifyocedyuatrojbnyoem.supabase.co/rest/v1';
  const apiKey='sb_publishable_tltSGgHSM1Tl48e7uJginQ_GC11AU4y';
  const headers={apikey:apiKey,'Content-Type':'application/json'};
  const root='/anna-lesson-lab/';
  const counts=new Map();
  const labels=new Map();
  const format=new Intl.NumberFormat('ru-RU');
  const visits='site_visits';
  let loaded=false;
  let reading=false;
  function show(key,n){
    if(!Number.isSafeInteger(n)||n<0)return;
    n=Math.max(n,counts.get(key)||0);
    counts.set(key,n);
    (labels.get(key)||[]).forEach(el=>{el.textContent=format.format(n);});
  }
  function register(key,el){
    if(!labels.has(key))labels.set(key,[]);
    labels.get(key).push(el);
    if(counts.has(key))show(key,counts.get(key));
    else if(loaded)show(key,0);
  }
  function keyFor(a){
    try{
      const u=new URL(a.href,location.href);
      if(u.origin!==location.origin||!u.pathname.startsWith(root))return null;
      const path=u.pathname.slice(root.length);
      return /^[a-zA-Z0-9_./-]{1,250}$/.test(path)?'download:'+path:null;
    }catch{return null;}
  }
  function scan(){
    document.querySelectorAll('a[download]:not([data-counter-bound])').forEach(a=>{
      const key=keyFor(a);
      if(!key)return;
      a.dataset.counterBound='true';
      a.dataset.counterKey=key;
      const badge=document.createElement('span');
      badge.className='material-download-count';
      badge.title='Число нажатий кнопки скачивания с момента подключения статистики';
      badge.append('Скачиваний: ');
      const value=document.createElement('span');value.textContent='—';
      badge.append(value);a.append(badge);
      register(key,value);
    });
  }
  async function read(){
    if(reading)return;reading=true;
    try{
      const res=await fetch(base+'/site_counters?select=counter_key,total',{headers,cache:'no-store'});
      if(!res.ok)throw Error('HTTP '+res.status);
      const rows=await res.json();
      rows.forEach(r=>show(r.counter_key,Number(r.total)));
      loaded=true;
      labels.forEach((els,key)=>{if(!counts.has(key))show(key,0);});
    }catch{}finally{reading=false;}
  }
  async function increment(key){
    if(location.hostname!=='dolzenkoanna90-hash.github.io')return false;
    try{
      const res=await fetch(base+'/rpc/'+(window.LAB_CONFIG?.analytics?'increment_platform_counter':'increment_counter'),{method:'POST',headers,body:JSON.stringify(window.LAB_CONFIG?.analytics?{p_key:key,p_source:counterSource(),p_session:counterSession()}:{p_key:key}),keepalive:true});
      if(!res.ok)throw Error('HTTP '+res.status);
      show(key,Number(await res.json()));
      return true;
    }catch{return false;}
  }
  function counterSource(){const q=new URLSearchParams(location.search);const source=(q.get('utm_source')||'').toLowerCase();if(source==='instagram')return 'instagram';try{const h=new URL(document.referrer).hostname;if(/(^|\.)(instagram\.com|l\.instagram\.com)$/.test(h))return 'instagram';if(/(^|\.)(google\.[a-z.]+|yandex\.[a-z]+)$/.test(h))return 'search';if(h&&h!==location.hostname)return 'referral';}catch{}return 'direct';}
  function counterSession(){try{let id=sessionStorage.getItem('aya-session-id');if(!id){id=crypto.randomUUID();sessionStorage.setItem('aya-session-id',id);}return id;}catch{return '';}}
  const lastClicks=new Map();
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[download]');
    if(!a||e.defaultPrevented)return;
    const key=keyFor(a);if(!key)return;
    const now=Date.now();
    if(now-(lastClicks.get(key)||0)<1500)return;
    lastClicks.set(key,now);void increment(key);
  },{passive:true});
  async function visit(){
    let last=0;
    try{last=Number(sessionStorage.getItem('aya-counter-visit')||0);}catch{}
    if(Date.now()-last<30*60*1000)return;
    if(await increment(visits)){
      try{sessionStorage.setItem('aya-counter-visit',String(Date.now()));}catch{}
    }
  }
  function init(){
    const css=document.createElement('style');css.textContent='.material-download-count{display:block;font-size:.73rem;font-weight:400;line-height:1.2;margin-top:.25em;opacity:.85;white-space:nowrap} .aya-site-stat{color:inherit;line-height:1.5;margin-top:8px;font-size:.9rem}.aya-site-stat strong{font-variant-numeric:tabular-nums;color:inherit}';document.head.append(css);
    const footer=document.querySelector('footer');
    if(footer){const stat=document.createElement('div');stat.className='aya-site-stat';stat.append('Посещений мастерской: ');const v=document.createElement('strong');v.textContent='—';stat.append(v);stat.title='Посещения главной страницы: один учтённый визит за 30 минут в одной вкладке';(footer.firstElementChild||footer).append(stat);register(visits,v);}
    scan();
    new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
    void read();void visit();
    window.addEventListener('focus',read);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();