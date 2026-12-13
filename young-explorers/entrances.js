(function(){
'use strict';
const root=document.getElementById('lesson-entrance');if(!root)return;
const E=x=>String(x).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const catalog=window.LESSON_CARDS,roleButtons=[...root.querySelectorAll('[data-entry-role]')],pick=root.querySelector('#entry-grade'),list=root.querySelector('#entry-lessons');
let role='teacher';
function draw(){
 const grade=Number(pick.value),teacher=role==='teacher', items=catalog.filter(x=>x.g===grade);
 root.querySelector('#entry-help').textContent=teacher?'Выберите тему: время и материалы видны сразу.':'Нажми на тему, чтобы сразу начать.';
 roleButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.entryRole===role)));
 list.innerHTML=items.map(d=>{
   const base='urok/', id='#'+d.id;
   return teacher?`<article class="entry-card"><p class="entry-time">${d.time} мин</p><h3>${E(d.t)}</h3><p><b>Что нужно:</b> ${E(d.materials)}</p><div class="entry-links"><a href="${base+id}">План урока</a><a href="${base+'?mode=board'+id}">На экран класса</a></div></article>`:`<a class="entry-card entry-student" href="${base+'?mode=pupil'+id}"><strong>${E(d.t)}</strong><span>Открыть задание</span></a>`;
 }).join('');
}
roleButtons.forEach(b=>b.onclick=()=>{role=b.dataset.entryRole;draw()});
pick.onchange=draw;draw();
})();
