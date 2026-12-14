/* Contextual photographs and original educational diagrams. */
(function(){'use strict';
const D=LEARNING_VISUALS,E=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const find=id=>PHOTOS.find(p=>p.id===id)||OBSERVATION_PHOTOS.find(p=>p.id===id);
function figure(v){if(!v)return '';const diagram=v.kind==='diagram',obs=v.kind==='observation';return `<figure class="learning-figure ${diagram?'learning-diagram':'learning-photo'}"><button class="learning-zoom" data-visual-src="${E(v.src)}" data-visual-alt="${E(v.alt||v.name)}" aria-label="Увеличить: ${E(v.name||v.caption)}"><img src="${E(v.src)}" alt="${E(v.alt||v.name)}" loading="lazy" decoding="async"><span aria-hidden="true">⤢ Увеличить</span></button><figcaption><small>${diagram?'УЧЕБНАЯ СХЕМА':obs?'УЧЕБНАЯ ИЛЛЮСТРАЦИЯ':'ФОТОГРАФИЯ'}</small><b>${E(diagram?v.caption:v.name)}</b>${obs?`<p>${E(v.caption)}</p>`:!diagram?`<details class="learning-info"><summary>Описание и источник</summary><p>${E(v.caption)}</p><a href="${E(v.source)}" target="_blank" rel="noopener">${E(v.credit)}</a> · <a href="${E(v.licenseUrl||v.source)}" target="_blank" rel="noopener">${E(v.license)}</a></details>`:''}</figcaption></figure>`}
function group(v,compact=false){
 if(!v)return '';
 const used=new Set(),photos=(v.photos||[]).map(find).filter(p=>p&&!used.has(p.src)&&used.add(p.src));
 const related=(v.relatedPhotos||[]).map(find).filter(p=>p?.source);
 if(v.kind==='photoGroup'){
  const paths=new Set();const unique=photos.filter(p=>!paths.has(p.src)&&paths.add(p.src));
  return '<div class="learning-visuals '+(compact?'learning-compact':'')+'">'+unique.map(figure).join('')+'</div>'+(v.visualCue?'<p class="learning-related">'+E(v.visualCue)+'</p>':'');
 }
 const scheme=v.kind==='diagram', keep=scheme&&((!photos.length&&(!v.relatedPhotos?.length||v.useDiagram==='expand'))||v.useDiagram==='always');
 const secondary=scheme&&!keep&&v.useDiagram==='expand'?'<details class="learning-scheme"><summary>Как это работает: учебная схема</summary>'+figure(v)+'</details>':'';
 const links=related.length?'<p class="learning-related">Снимки для дополнительного просмотра: '+related.map(p=>'<a href="'+E(p.source)+'" target="_blank" rel="noopener">'+E(p.name)+'</a>').join(', ')+'</p>':'';
 return '<div class="learning-visuals '+(compact?'learning-compact':'')+'">'+photos.map(figure).join('')+(keep||!scheme?figure(v):'')+secondary+'</div>'+links;
}
function cover(id,alt){const p=find(id);return p?`<img class="learning-cover" src="${E(p.src)}" alt="${E(alt||p.name)}" loading="lazy">`:''}
window.WorldVisuals={topic:(id,c)=>group(D.topics[id],c),project:id=>group(D.projects[id]),chapter:id=>cover(D.chapters[id]?.photo,D.chapters[id]?.alt),quiz4:id=>group(D.quiz4[id],true),lesson4:id=>group(D.lessons4[id]),lessonCover:id=>cover(D.lessons4[id]?.photos[0]),hub:id=>cover(D.hubs[id]),photoCover:id=>cover(id),sound:id=>figure(find(D.sounds[id]))};
let dialog;document.addEventListener('click',e=>{const b=e.target.closest('[data-visual-src]');if(!b)return;if(!dialog){dialog=document.createElement('dialog');dialog.className='learning-lightbox';dialog.innerHTML='<div class="learning-lightbox-tools"><button data-visual-close aria-label="Закрыть изображение">✕ Закрыть</button><button data-visual-size aria-pressed="false">Рассмотреть детали</button></div><div class="learning-lightbox-scroll"><img alt=""></div><p></p>';document.body.append(dialog);dialog.querySelector('[data-visual-close]').onclick=()=>dialog.close();dialog.querySelector('[data-visual-size]').onclick=e=>{const zoom=dialog.classList.toggle('learning-full-size');e.currentTarget.setAttribute('aria-pressed',String(zoom));e.currentTarget.textContent=zoom?'Вместить изображение':'Рассмотреть детали'};dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})}dialog.classList.remove('learning-full-size');dialog.querySelector('[data-visual-size]').setAttribute('aria-pressed','false');dialog.querySelector('[data-visual-size]').textContent='Рассмотреть детали';dialog.querySelector('img').src=b.dataset.visualSrc;dialog.querySelector('img').alt=b.dataset.visualAlt;dialog.querySelector('p').textContent=b.dataset.visualAlt;dialog.showModal()});
})();
