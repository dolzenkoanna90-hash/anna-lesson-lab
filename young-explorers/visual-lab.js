(function () {
'use strict';
const D=window.VISUAL_LAB,esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
function svg(d,i){return window.WorldObservation.labFrame(d.id,i,d.steps[i][0]);}
let active=null;
const results=new Map();
const opener=topic=>{const d=D.find(x=>x.topic===topic);return d?`<button type="button" class="vl-jump" data-visual-topic="${d.id}">Разобрать на модели: ${esc(d.title)}</button>`:''};
function page(grade,id){
 const set=D.filter(x=>x.grade===grade);
 const d=set.find(x=>x.id===id)||set[0];active=d.id;
 const main=document.getElementById('main');
 main.innerHTML=`<section class="vl" aria-labelledby="vl-title"><div class="vl-head"><div><div class="eyebrow">ЛАБОРАТОРИЯ ОБЪЯСНЕНИЙ · ${grade} КЛАСС</div><h2 id="vl-title">Наглядные объяснения</h2><p>Посмотри модель, предскажи ответ и проверь себя. Потом попробуй то же на знакомом примере.</p></div>${grade>=1?`<a class="vl-jump" href="urok/#${d.id}">Карточка для урока и закрепления</a>`:""}<button type="button" data-visual-back>К темам класса</button></div>
 <div class="vl-pick" aria-label="Выбор модели">${set.map(x=>`<button type="button" aria-pressed="${x===d}" data-vl-lesson="${x.id}">${esc(x.title)}</button>`).join('')}</div>
 <article class="vl-card"><h3>${esc(d.title)}</h3><p>${esc(d.intro)}</p><div class="vl-layout"><div><div class="vl-frame">${svg(d,0)}</div><div class="vl-steps" aria-label="Состояния модели">${d.steps.map((s,i)=>`<button type="button" aria-pressed="${i===0}" data-vl-step="${i}">${esc(s[0])}</button>`).join('')}</div></div><div class="vl-reading" aria-live="polite" aria-atomic="true"><strong>${esc(d.steps[0][1])}</strong><p>${esc(d.steps[0][2])}</p><small>${window.WorldObservation?.labFrame(d.id,0)?'Сравни детали на иллюстрациях':'Учебная схема, не в масштабе'}</small></div></div>
 <div class="vl-check"><h4>Проверь себя</h4><p>${esc(d.q)}</p><div class="vl-options">${d.options.map((s,i)=>`<button type="button" data-vl-answer="${i}">${esc(s)}</button>`).join('')}</div><p class="vl-feedback" role="status"></p></div>
 <div class="vl-do"><h4>Попробуй сам</h4><p>${esc(d.attempt)}</p><p class="vl-starter"><strong>Начни вывод так:</strong> ${esc(d.note)}</p></div>
 <ol class="vl-print">${d.steps.map(s=>`<li><strong>${esc(s[1])}.</strong> ${esc(s[2])}</li>`).join('')}</ol></article></section>`;
 const feedback=main.querySelector('.vl-feedback');
 function respond(i){
   const yes=i===d.correct;
   main.querySelectorAll('[data-vl-answer]').forEach(b=>{const current=Number(b.dataset.vlAnswer)===i;b.classList.toggle('vl-correct',current&&yes);b.classList.toggle('vl-wrong',current&&!yes)});
   feedback.textContent=yes?'Верно. '+d.why:'Пока нет. Сравни состояния модели и попробуй ещё раз.';
   feedback.dataset.state=yes?'right':'wrong';
 }
 if(results.has(d.id))respond(results.get(d.id));
 main.querySelectorAll('[data-vl-answer]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.vlAnswer);results.set(d.id,i);respond(i)});
 main.querySelectorAll('[data-vl-step]').forEach(b=>b.onclick=()=>{
   const i=Number(b.dataset.vlStep), block=main.querySelector('.vl-reading');
   main.querySelector('.vl-frame').innerHTML=svg(d,i);
   block.querySelector('strong').textContent=d.steps[i][1];
   block.querySelector('p').textContent=d.steps[i][2];
   main.querySelectorAll('[data-vl-step]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 });
 main.querySelectorAll('[data-vl-lesson]').forEach(b=>b.onclick=()=>{page(grade,b.dataset.vlLesson); main.querySelector('[data-vl-lesson][aria-pressed=true]').focus()});
}
window.WorldVisualLab={presentation:id=>{const d=D.find(x=>x.id===id);return d?{names:d.steps.map(x=>x[0]),render:i=>svg(d,i)}:null},page,opener,gradeFor:id=>D.find(d=>d.id===id)?.grade,active:()=>active};
})();
