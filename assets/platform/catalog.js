(() => {
 'use strict';const L=window.Lab,$=id=>document.getElementById(id),form=$('catalogFilters');if(!form)return;
 const isLibrary=document.body.dataset.catalog==='library';let counts=null;
 if(!isLibrary){
  const advanced=document.createElement('details');advanced.className='catalog-advanced';
  const summary=document.createElement('summary');summary.textContent='Дополнительные фильтры';advanced.append(summary);
  const fieldsGrid=document.createElement('div');fieldsGrid.className='catalog-advanced-grid';advanced.append(fieldsGrid);
  const more=['subject','topic','author','work','format','lesson','sort'];
  const params=new URLSearchParams(location.search);
  more.forEach(id=>{const control=$(id),label=control?.closest('label');if(label)fieldsGrid.append(label);});
  advanced.open=more.some(id=>params.has(id)&&params.get(id)&&id!=='sort')||['name','popular'].includes(params.get('sort'));
  form.insertBefore(advanced,form.querySelector('.filter-footer'));
  // An active filter hidden inside the disclosure is always signalled.
  function activeCount(){const n=more.filter(id=>$(id)?.value&&!(id==='sort'&&$(id).value==='new')).length;summary.textContent='Дополнительные фильтры'+(n?' · '+n+' выбрано':'');}
  form.addEventListener('input',activeCount);form.addEventListener('reset',()=>setTimeout(activeCount,0));setTimeout(activeCount,0);
 }

 const base=L.materials.filter(m=>!isLibrary||m.library);
 const norm=s=>String(s).toLocaleLowerCase('ru').replace(/ё/g,'е').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const fields=['q','grade','subject','topic','author','work','kind','format','lesson','sort','favorites'];
 function values(k){return [...new Set(base.flatMap(m=>k==='kind'?[m.kind,...(m.types||[])]:k==='formats'?(m.formats||[]):Array.isArray(m[k])?m[k]:[m[k]]).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'ru'));}
 [['subject','subject'],['topic','topic'],['author','authors'],['work','works'],['kind','kind'],['format','formats']].forEach(([id,k])=>values(k).forEach(v=>{const o=L.el('option',v);o.value=v;$(id).append(o);}));
 const params=new URLSearchParams(location.search);if(!params.has('sort'))$('sort').value='new';fields.forEach(id=>{if(id==='favorites')$(id).checked=params.get(id)==='1';else if(params.has(id))$(id).value=params.get(id);});
 function selected(){return Object.fromEntries(fields.map(id=>[id,id==='favorites'?$(id).checked:$(id).value]));}
 function render(){const s=selected(),favorite=L.getFavorites(),query=norm(s.q),grades=[];
 const text=query.replace(/(?:^|\s)([2-9])\s*(?:класс(?:а|е|ов)?|кл)(?=\s|$)/gu,(_,grade)=>{grades.push(Number(grade));return ' ';});
 const words=text.split(/\s+/).filter(Boolean);
 let found=base.filter(m=>grades.every(g=>m.grades.includes(g))&&words.every(w=>norm([m.title,m.topic,m.description,m.subject,m.kind,...(m.types||[]),m.searchText||'',...(m.lessonNumbers||[]).map(n=>'урок '+n),...m.keywords,...m.authors,...m.works].join(' ')).includes(w))&&(!s.grade||m.grades.includes(Number(s.grade)))&&(!s.subject||m.subject===s.subject)&&(!s.topic||m.topic===s.topic)&&(!s.author||m.authors.includes(s.author))&&(!s.work||m.works.includes(s.work))&&(!s.kind||m.kind===s.kind||(m.types||[]).includes(s.kind))&&(!s.format||(m.formats||[]).includes(s.format))&&(!s.kind||!s.format||m.kind===s.kind||m.downloads.some(d=>d.kind===s.kind&&(d.format||'')===s.format))&&(!s.lesson||(m.lessonNumbers||[]).includes(Number(s.lesson)))&&(!s.favorites||favorite.has(m.id)));
 const alpha=(a,b)=>a.title.localeCompare(b.title,'ru');found.sort(s.sort==='popular'&&counts?(a,b)=>(L.popularity(b,counts)??-1)-(L.popularity(a,counts)??-1)||alpha(a,b):s.sort==='new'?(a,b)=>(Date.parse(b.updatedAt||b.publishedAt||'')||0)-(Date.parse(a.updatedAt||a.publishedAt||'')||0)||alpha(a,b):alpha);
 $('results').replaceChildren(...found.map(m=>{const card=L.card(m);if(counts){const n=L.popularity(m,counts);if(n!==null)card.querySelector('.card-body').append(L.el('p','Нажатий на скачивание: '+new Intl.NumberFormat('ru-RU').format(n),'note'));}return card;}));
 $('resultCount').textContent='Найдено: '+found.length+' из '+base.length;$('empty').hidden=found.length>0;
 const url=new URL(location.href);fields.forEach(id=>{const v=s[id];if(v&&!(id==='sort'&&v==='new'))url.searchParams.set(id,id==='favorites'?'1':v);else url.searchParams.delete(id);});history.replaceState(null,'',url);
 $('sortHint').textContent=s.sort==='popular'?(counts?'По сумме учтённых нажатий на скачивание; это не оценка качества материала.':'Статистика недоступна; материалы расположены по названию.'):s.sort==='new'?'По дате обновления карточки в каталоге.':'';
 }
 let timer;form.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(render,100);});form.addEventListener('submit',e=>{e.preventDefault();render();});form.addEventListener('reset',()=>{setTimeout(()=>{$('sort').value='new';render();},0);});document.addEventListener('lab:favorites',render);render();
 L.count().then(x=>{counts=x;render();}).catch(()=>{if($('sort').value==='popular')render();});
})();
