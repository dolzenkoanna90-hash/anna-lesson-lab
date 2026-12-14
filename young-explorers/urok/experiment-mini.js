(function(){
'use strict';
const text=(x,y,t,opts='')=>`<text x="${x}" y="${y}" ${opts}>${t}</text>`;
const frame=(title,inside)=>`<svg class="mini-art" viewBox="0 0 480 244" role="img" aria-label="${title}"><rect width="480" height="244" fill="#e2f3ff" rx="14"/><g font-size="18" fill="#163545" font-family="system-ui,sans-serif" font-weight="650">${inside}</g></svg>`;
const line=(d,color,width=4,opt='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${opt}/>`;
function shadow(i){
 const [x,y,end]=i?[115,35,192]:[76,89,413];
 return frame(i?'Высокий свет и короткая тень':'Низкий свет и длинная тень',
 '<rect x="26" y="202" width="428" height="18" rx="8" fill="#9bbfa4"/>'+
 line(`M152 200H${end}`,'#64738b',10)+line(`M${x} ${y}L152 114L${end} 200`,'#b1660b',3,'stroke-dasharray="5 5"')+
 '<rect x="146" y="114" width="12" height="88" rx="4" fill="#174e39"/>'+
 `<circle cx="${x}" cy="${y}" r="19" fill="#fbc452"/>`+
 text(x+25,y+5,'Источник света')+text(169,147,'Карандаш')+text(i?214:277,190,i?'Короткая тень':'Длинная тень'));
}
function air(i){
 const cup='M140 83H272L285 190M127 190L140 83';
 let shape=i?
 '<path d="M148 168 198 73 316 109 292 209" fill="#e4f7ff" stroke="#14637e" stroke-width="6"/><path d="M154 156 292 107 316 109 292 209 148 168Z" fill="#77c5e9" opacity=".92"/><path d="M198 73 316 109 292 209M148 168 198 73" fill="none" stroke="#14637e" stroke-width="5"/><path d="M209 92 240 101" stroke="#816376" stroke-width="9" stroke-linecap="round"/><g fill="white" stroke="#226b90" stroke-width="2"><circle cx="145" cy="155" r="7"/><circle cx="131" cy="131" r="9"/><circle cx="111" cy="107" r="7"/></g>'+
 text(82,86,'Пузырьки')+text(308,188,'Вода входит')+text(248,69,'Салфетка намокает'):
 '<path d="M140 83H272L285 191H127Z" fill="#effaff"/><path d="M132 166H280L285 191H127Z" fill="#77c5e9"/>'+
 line(cup,'#14637e',6)+'<path d="M181 103h47" stroke="#efb84a" stroke-width="10" stroke-linecap="round"/>'+
 text(164,145,'Воздух')+text(291,109,'Салфетка сухая');
 return frame(i?'Наклон стакана: пузырьки выходят, вода поднимается':'Стакан прямо: воздух внутри, бумага сухая',
 '<rect x="29" y="130" width="422" height="88" rx="15" fill="#77c5e9"/>'+shape+text(61,202,'Вода'));
}
function tilt(i){
 const globe=(cx,active,north)=>{
  const cY=128, color=active?'#1b8c83':'#72a7b4', axis=`M${cx-26} 193l52-130`;
  return `<circle cx="${cx}" cy="${cY}" r="52" fill="${color}" stroke="${active?'#174e55':'#437485'}" stroke-width="3"/>`+line(axis,'#142a43',4)+
  line(`M${cx-42} 109l84 36`,'#fff',3)+
  text(cx+33,68,'С')+text(cx-44,200,'Ю')+
  `<circle cx="${cx+(north?20:-20)}" cy="${north?96:161}" r="7" fill="#fbc452" stroke="#54351e" stroke-width="2"/>`;
 };
 return frame(i?'Декабрь. Южное полушарие наклонено к Солнцу':'Июнь. Северное полушарие наклонено к Солнцу',
 globe(98,!i,true)+globe(382,!!i,false)+'<circle cx="240" cy="124" r="29" fill="#fbc452"/>'+
 line('M205 124h-34m8-6-8 6 8 6 M275 124h34m-8-6 8 6-8 6','#aa5921',3)+
 text(240,84,'Солнце','text-anchor="middle"')+text(98,223,'Июнь','text-anchor="middle"')+text(382,223,'Декабрь','text-anchor="middle"'));
}
const MODELS={
 shadow:{kind:'shadow',draw:shadow,choices:['Низко','Высоко'],prompt:'Поставь свет ниже, затем выше. Как изменится тень?',records:['Низкий свет: лучи идут ближе к поверхности, тень длиннее.','Высокий свет: лучи падают круче, тень короче.'],extra:'На улице можно найти солнечный полдень по короткой тени одного столба. Он не обязательно совпадает с 12:00 на часах. Смотри только на тень, не на Солнце.',source:['Университет Небраски: наблюдения за тенями','https://astro.unl.edu/downloads/codebase/Donations6.html']},
 air:{kind:'air',draw:air,choices:['Держим прямо','Наклоняем'],prompt:'Сначала предскажи, намокнет ли бумага. Потом наклони стакан в модели.',records:['Воздух остаётся в стакане. Вода входит лишь немного и не доходит до бумаги.','Пузырьки воздуха выходят. Вода поднимается выше. Если она дойдёт до бумаги, та намокнет.'],extra:'Подводный водолазный колокол использует похожий принцип: внутри перевёрнутого купола остаётся воздух. В опыте со стаканом мы наблюдаем принцип, а не проверяем, безопасно ли дышать под водой.'},
 tilt:{kind:'tilt',draw:tilt,choices:['Июнь','Декабрь'],prompt:'Проверь, какой полюс наклонён к Солнцу. Направление оси одинаковое в обоих положениях.',records:['Июнь: в Северном полушарии лето, в Южном зима. Северное полушарие получает больше солнечного света за сутки.','Декабрь: в Северном полушарии зима, в Южном лето. Теперь больше света за сутки получает Южное полушарие.'],extra:'На широте Северного полярного круга и севернее бывают дни, когда Солнце не заходит. В то же время на крайнем юге Земли может продолжаться полярная ночь.',source:['NASA: почему меняются сезоны','https://spaceplace.nasa.gov/seasons/en/']}
};
function visual(d,i){return window.WorldObservation?.presentation(d.kind)?.render(i)||d.draw(i)}
function content(d,i){return visual(d,i)+'<p class="mini-result">'+d.records[i]+'</p>'}
function markup(mode){
 const d=MODELS[mode];if(!d)return '';
 return `<section class="mini-experiment" data-mini-kind="${mode}"><h3>Сделай прогноз и проверь на модели</h3><p>${d.prompt}</p><div class="mini-controls" aria-label="Условия опыта">${d.choices.map((n,i)=>`<button type="button" data-mini-option="${i}" aria-pressed="${!i}">${n}</button>`).join('')}</div><div class="mini-view" aria-live="polite">${content(d,0)}</div><small>${d.kind?'Иллюстрации помогают сравнить положения; повторите наблюдение в классе.':'Условная схема, не в масштабе.'}</small><details><summary>Где это встречается в жизни?</summary><p>${d.extra}</p>${d.source?`<p><a href="${d.source[1]}">${d.source[0]}</a></p>`:''}</details></section>`;
}
function bind(root){
 const panel=root.querySelector('.mini-experiment');if(!panel)return;const d=MODELS[panel.dataset.miniKind];const b=[...panel.querySelectorAll('[data-mini-option]')];
 b.forEach((x,i)=>x.onclick=()=>{b.forEach(y=>y.setAttribute('aria-pressed',String(x===y)));panel.querySelector('.mini-view').innerHTML=content(d,i)});
}
window.ClassroomMini={markup,bind,picture:id=>{const d=MODELS[id];return d?{names:d.choices,render:i=>content(d,i)}:null}};
})();
