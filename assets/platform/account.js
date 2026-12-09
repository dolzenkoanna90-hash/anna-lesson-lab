(() => {
 'use strict';const L=window.Lab,$=id=>document.getElementById(id);let session=null,user=null;
 try{session=JSON.parse(sessionStorage.getItem('aya-auth-v1'));}catch{}
 const authHeaders=()=>({apikey:L.key,'Content-Type':'application/json',...(session?.access_token?{Authorization:'Bearer '+session.access_token}:{})});
 async function request(path,options={}){const r=await fetch(L.api+path,{...options,headers:{...authHeaders(),...(options.headers||{})}});let d;try{d=await r.json();}catch{}if(!r.ok)throw Error(d?.msg||d?.message||d?.error_description||'Не удалось выполнить запрос. Проверьте подключение и повторите.');return d;}
 function remember(s){session=s;try{if(s)sessionStorage.setItem('aya-auth-v1',JSON.stringify(s));else sessionStorage.removeItem('aya-auth-v1');}catch{}}
 async function current(){if(!session?.access_token)return null;try{user=await request('/auth/v1/user');return user;}catch{if(session.refresh_token){try{remember(await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:session.refresh_token})}));user=await request('/auth/v1/user');return user;}catch{}}remember(null);user=null;return null;}}
 function message(s){const n=$('authStatus');if(n)n.textContent=s;}
 function authUI(){if($('authForm'))$('authForm').hidden=!!user;if($('signedIn')){$('signedIn').hidden=!user;const t=$('signedIn').querySelector('[data-user]');if(t)t.textContent=user?.email||'';}}
 if($('authForm'))$('authForm').addEventListener('submit',async e=>{e.preventDefault();const button=e.submitter;const signup=button?.value==='signup';const email=$('email').value.trim(),password=$('password').value;if(password.length<10){message('Используйте пароль не короче 10 символов.');return;}const buttons=[...$('authForm').querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);try{const s=await request(signup?'/auth/v1/signup?redirect_to='+encodeURIComponent(L.url('cabinet/')):'/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})});$('password').value='';if(s.access_token){remember(s);user=await current();authUI();message('Вход выполнен.');document.dispatchEvent(new Event('lab:auth'));}else message('Проверьте почту и подтвердите регистрацию, затем войдите.');}catch(err){message(err.message);}finally{buttons.forEach(b=>b.disabled=false);}});
 // Handle the implicit email-confirmation callback without keeping tokens in URLs.
 const hash=new URLSearchParams(location.hash.slice(1));if(hash.has('access_token')){remember({access_token:hash.get('access_token'),refresh_token:hash.get('refresh_token')});history.replaceState(null,'',location.pathname+location.search);}
 if($('logout'))$('logout').onclick=async()=>{try{await request('/auth/v1/logout',{method:'POST'});}catch{}remember(null);user=null;authUI();message('Вы вышли из аккаунта. Локальные записи остаются в этом браузере.');document.dispatchEvent(new Event('lab:auth'));};
 window.LabAccount={request,current,getUser:()=>user};
 current().then(()=>{authUI();document.dispatchEvent(new Event('lab:auth'));});
})();
