(() => {
 'use strict';
 const base = new URL('.',document.currentScript.src);
 const chunks=['offline-window-fixed-1.bin','offline-window-fixed-2.bin'];
 const expected='6efc438bfed44b5837a93d86de26a7aaa9066a495cab5e2f0e6f231662125403';
 const filename='Порт слов — Большая экспедиция.html';
 let ready=null,pending=null;
 function text(message,btn){const s=btn?.parentElement?.querySelector('[data-port-download-status]')||document.querySelector('[data-port-download-status]');if(s){s.textContent=message;s.style.display='block';s.style.marginTop='6px';}}
 async function assemble(){
   const responses=await Promise.all(chunks.map(x=>fetch(new URL(x,base))));
   if(responses.some(x=>!x.ok)) throw Error('Не удалось получить игровой файл');
   const parts=await Promise.all(responses.map(x=>x.arrayBuffer()));
   const blob=new Blob(parts,{type:'text/html;charset=utf-8'});
   if(blob.size!==4873628)throw Error('Размер файла не совпал');
   const hash=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
   const hex=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
   if(hex!==expected)throw Error('Проверка целостности не пройдена');
   return URL.createObjectURL(blob);
 }
 function save(url,btn){
   const a=document.createElement('a');a.href=url;a.download=filename;a.className='button secondary';a.style.display='block';a.style.marginTop='6px';a.textContent='Сохранить готовый HTML';
   const existing=document.querySelector('[data-port-ready-link]');
   if(existing)existing.remove();
   a.dataset.portReadyLink='';
   if(btn)btn.after(a);else {const card=document.getElementById('card');(card||document.body).append(a)}
   a.click();
   text('Файл готов. Если скачивание не началось, нажмите «Сохранить готовый HTML».',btn);
 }
 window.downloadPortOriginal=async function(btn){
   if(btn)btn.disabled=true;
   text('Подготавливаем автономный файл…',btn);
   try{if(!ready){pending=pending||assemble();ready=await pending}save(ready,btn)}
   catch(error){pending=null;const msg='Не удалось скачать игру. Попробуйте ещё раз: '+error.message;text(msg,btn);if(!btn)alert(msg)}
   finally{if(btn)btn.disabled=false}
 };
 document.addEventListener('click',event=>{const btn=event.target.closest('[data-port-download]');if(!btn)return;event.preventDefault();window.downloadPortOriginal(btn);});
})();