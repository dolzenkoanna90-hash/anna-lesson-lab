(function () {
'use strict';
const D=window.VISUAL_LAB,esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const label=(x,y,s,fill='#153047',size=20)=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700">${s}</text>`;
const line=(p,c='#174b75',w=5)=>`<path d="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const rect=(x,y,w,h,c,r=10)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
const pale='#d8edf6',dark='#153047',green='#147c57',gold='#fbc854',blue='#167bb3';
const scenes={
plant:i=>rect(0,165,420,80,'#ead3b7',0)+line('M207 171V73',i===1?'#ffbf43':green,i===1?13:8)+line('M207 162v40m0-28-30 33m30-25 29 31m-29-18-8 23',i===0?'#975123':'#684e3b',i===0?8:4)+`<path d="M209 113Q167 117 150 86Q187 70 209 113M208 133Q249 135 267 103Q230 92 208 133" fill="${i===2?'#ffb739':green}" stroke="${green}" stroke-width="4"/>`+circle(207,68,16,'#db668b')+circle(207,68,6,gold)+label(210,34,'Лист, стебель, корень')+label(96,193,'Почва',dark,17),
legs:i=>{const starts=i?[66,76,86,97]:[87,110,133], ends=i?[63,91,131,167]:[76,116,155];return starts.map((y,n)=>{const t=ends[n];return line(`M190 ${y}L162 ${t-10}l-35 10 M230 ${y}L258 ${t-10}l35 10`,dark,6)+circle(127,t,6,gold)+circle(293,t,6,gold)}).join('')+(i?circle(210,131,35,'#6d5680'):circle(210,120,48,'#c54849'))+circle(210,i?81:76,i?27:20,dark)+(i?'':line('M210 91v73',dark,3)+circle(192,113,6,dark)+circle(227,120,7,dark)+circle(193,142,6,dark))+label(210,216,i?'4 + 4 = 8':'3 + 3 = 6')},
weather:i=>{const y=[161,118,75][i];return rect(152,42,35,153,'#fff')+rect(158,y,23,190-y,'#bc3344',4)+circle(170,191,25,'#bc3344')+[5,0,-5].map((n,j)=>{const h=75+j*43;return line(`M195 ${h}h21`,dark,3)+label(245,h+6,n>0?'+5':n===0?'0':'−5',dark,18)}).join('')+label(343,y+6,['−5 °C','0 °C','+5 °C'][i])},
nature:i=>i===0?rect(84,166,252,36,'#c59569')+line('M210 168V85',green,8)+`<path d="M210 112Q151 110 151 65Q198 67 210 112M210 133Q262 128 269 87Q230 87 210 133" fill="${green}"/>`+label(210,226,'Росток растёт и развивается',dark,16):i===1?`<path d="M122 170l19-68 77-31 64 31 28 66-39 18H145Z" fill="#828c9d"/>`+line('M141 102l63 30 78-30',pale,4)+label(210,221,'Камень может менять форму',dark,16):`<ellipse cx="210" cy="153" rx="129" ry="38" fill="#84cddd"/>`+line('M77 109l13-24m43 23 14-24m64 24 13-24m57 25 13-24m49 24 13-24',blue,6)+label(210,220,'Дождь добавляет воду',dark,16),
water:i=>rect(0,173,420,72,'#90cfe8',0)+line('M85 193q15-12 30 0t30 0m140 6q15-12 30 0t30 0',blue,4)+(i?circle(198,64,23,'#fff')+circle(223,52,30,'#fff')+circle(249,68,24,'#fff')+rect(181,62,91,23,'#fff'):circle(309,59,30,gold))+(i===0?line('M205 157V81m-12 13 12-13 12 13',blue,6):i===1?[187,202,220,238,256].map(x=>circle(x,96+(x%3)*8,4,blue)).join(''):line('M194 105v48m-9-9 9 9 9-9 M236 106v49m-9-9 9 9 9-9',blue,5))+label(210,226,['Вода испаряется','В облаке — капли или лёд','Дождь возвращает воду'][i],dark,17),
soil:i=>rect(87,93,246,102,i?'#976649':'#bc885d')+Array.from({length:24},(_,j)=>circle(108+j%8*29,113+Math.floor(j/8)*28,i?3:7,'#ead3b7')).join('')+line(i?'M160 82q50-18 102 0M212 82v23':'M211 61v99m-12-13 12 13 12-13',blue,7)+label(210,222,i?'Вода задержалась сверху':'Вода прошла глубже',dark,17),
earth:i=>rect(0,0,420,245,'#163245',0)+circle(63,115,36,gold)+line('M110 87h40m-40 28h40m-40 28h40','#ffda72',3)+circle(263,115,71,'#264d69')+`<path d="M263 44a71 71 0 0 0 0 142Z" fill="#66c5a1"/>`+circle([255,211,311][i],[68,103,135][i],9,gold)+label(210,222,['Точка входит в свет','Точка на освещённой стороне','Точка на тёмной стороне'][i],'#fff',17),
scale:i=>{const end=76+90*(i+1);return rect(58,92,304,45,'#fff',8)+line('M76 115h270','#98aeb9',5)+line(`M76 115H${end}`,blue,9)+[0,1,2,3].map(n=>line(`M${76+90*n} 93v43`,dark,2)+label(76+90*n,164,String(n),dark,16)).join('')+circle(76,115,7,gold)+circle(end,115,8,gold)+label(211,66,'Сантиметры на плане')+label(211,215,`${i+1} см на плане = ${(i+1)*100} м на местности`,dark,16)}
};
function svg(d,i){return window.WorldObservation?.labFrame(d.id,i)|| `<svg class="vl-model" viewBox="0 0 420 245" role="img" aria-label="${esc(d.steps[i][1]+'. '+d.steps[i][2])}">${rect(0,0,420,245,pale,0)}${scenes[d.id](i)}</svg>`}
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
