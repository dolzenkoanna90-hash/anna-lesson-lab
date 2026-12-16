(function(){
'use strict';
const D=window.LESSON_CARDS,$=s=>document.getElementById(s), esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const requested=new URLSearchParams(location.search).get('mode');
let d=D[0], mode=requested==='pupil'?'pupil':'lesson';
const boardMode=requested==='board', pupilEntry=requested==='pupil';
document.body.classList.toggle('board-mode',boardMode); document.body.classList.toggle('pupil-entry',pupilEntry);
const offline=document.body.classList.contains('offline-copy');
const mark=(i)=>String.fromCharCode(1040+i);
const fromHash=()=>D.find(x=>'#'+x.id===location.hash);
function href(x){return '#'+x.id}
function face(){
 const saved=fromHash(); if(saved)d=saved;
 if(boardMode){ClassroomBoard.plan(d,$('card'));return;}
 $('grades').innerHTML=[1,2,3,4].map(g=>`<a class="btn" href="${href(D.find(x=>x.g===g))}" ${g===d.g?'aria-current="true"':''}>${g} класс</a>`).join('');
 $('cardList').innerHTML=`<label for="topic-pick">Тема урока</label><select id="topic-pick">${D.filter(x=>x.g===d.g).map(x=>`<option value="${esc(x.id)}" ${x===d?'selected':''}>${esc(x.t)}</option>`).join('')}</select>`;
 $('topic-pick').onchange=e=>{location.hash=e.target.value;};
 const imageModel=!d.mini&&!d.atlas&&WorldObservation.presentation(d.id);
 const stages=[['Спроси класс',d.ask],['Покажи',d.show],['Пусть дети попробуют',d.do],['Запишите вывод',d.out]];
 $('card').innerHTML=`<article class="paper"><div class="card-title"><div><p class="tag">${d.g} КЛАСС · ${d.time} МИНУТ</p><h2 id="topic" tabindex="-1">${esc(d.t)}</h2><p>${esc(d.goal)}</p></div><div class="actions"><button id="print" type="button">Распечатать задания</button></div></div>
 ${!pupilEntry?`<div class="card-share"><a class="btn" href="?mode=board#${d.id}">На экран класса</a>${offline?'':`<a class="btn" href="?mode=pupil#${d.id}">Задания для ученика</a>`}</div>`:''}
 <div class="switch" aria-label="Режим карточки"><button type="button" data-view="lesson" aria-controls="teacher" aria-pressed="true">План урока</button><button type="button" data-view="pupil" aria-controls="pupil" aria-pressed="false">Закрепление</button></div>
 ${ClassroomMini.markup(d.mini)}<section id="teacher">${NatureAtlas.markup(d.atlas)}<p class="materials"><b>Что подготовить:</b> ${esc(d.materials)}</p><ol class="stages">${stages.map(([h,v])=>`<li><h3>${h}</h3><p>${esc(v)}</p></li>`).join('')}</ol><div class="scheme"><b>Опора для доски</b>${imageModel?`<details class="card-observation"><summary>Открыть иллюстрации</summary>${imageModel.render(0)}${d.id==='nature'?imageModel.render(1):''}</details>`:''}<ol class="${d.arrows?'arrows':''}">${d.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${d.model&&!offline?`<a class="btn" href="../#visual-${d.id}">Открыть интерактивную модель</a>`:(d.id==='zones'||d.atlas==='zones')&&!offline?'<a class="btn" href="../expedition/index.html">Открыть экспедицию по природным зонам</a>':''}</div>
 ${d.levels?`<details class="levels"><summary>Задания трёх уровней</summary><ul>${d.levels.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`:''}<details><summary>Ключ для учителя</summary><ol>${d.qs.map(q=>`<li><b>${mark(q[2])}.</b> ${esc(q[3])}</li>`).join('')}</ol><p><b>Задание 4. Возможный ответ:</b> ${esc(d.key)}</p></details></section>
 <section id="pupil" hidden><p class="print-only">Имя ______________________________ &nbsp; Дата ______________</p><h3>Проверь себя</h3>${imageModel?`<details class="card-observation"><summary>Вспомнить по иллюстрации</summary>${imageModel.render(0)}</details>`:''}<p>В каждом вопросе выбери один ответ. Если ошибёшься, попробуй ещё раз.</p>
 ${d.qs.map((q,i)=>`<fieldset data-q="${i}"><legend>${i+1}. ${esc(q[0])}</legend><div class="options">${q[1].map((v,j)=>`<button type="button" data-a="${j}">${mark(j)}. ${esc(v)}</button>`).join('')}</div><p class="print-only">${q[1].map((v,j)=>`${mark(j)}. ${esc(v)}`).join(' · ')}</p><p class="feedback" aria-live="polite"></p></fieldset>`).join('')}
 <div class="free"><h3>4. Объясни своими словами</h3><p>${esc(d.open)}</p><label class="screen-only">Мой вывод<textarea rows="3" maxlength="1000"></textarea></label><div class="write print-only" aria-hidden="true"></div><details class="screen-only"><summary>Сверь свой вывод</summary><p>${esc(d.key)}</p></details></div></section></article>`;
 const buttons=[...document.querySelectorAll('[data-view]')];
 function switchTo(v){mode=v;$('teacher').hidden=v!=='lesson';$('pupil').hidden=v!=='pupil';buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===v)))}
 buttons.forEach(b=>b.onclick=()=>switchTo(b.dataset.view));switchTo(mode);NatureAtlas.bind($('card'));ClassroomMini.bind($('card'));if(pupilEntry){$('teacher').remove();document.querySelector('.switch').remove();}
 $('print').onclick=()=>window.print();
 document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{
   const qset=b.closest('[data-q]'),q=d.qs[Number(qset.dataset.q)], yes=Number(b.dataset.a)===q[2],f=qset.querySelector('.feedback');
   qset.querySelectorAll('[data-a]').forEach(x=>{x.classList.toggle('right',x===b&&yes);x.classList.toggle('wrong',x===b&&!yes)});
   f.textContent=(yes?'Верно. ':'Пока нет. ')+q[3]+(yes?'':' Попробуй ещё раз.');f.dataset.result=yes?'right':'wrong';
 });
}
window.addEventListener('hashchange',()=>{mode=pupilEntry?'pupil':'lesson';face(); $('topic')?.focus({preventScroll:true})});
face();
})();
