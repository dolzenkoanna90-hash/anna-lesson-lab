(function(){
'use strict';
const stops=[
 {name:'Арктические пустыни',icon:'❄', tone:'#dceffb', cue:'Каменистые острова и лёд', words:'Холода и короткое лето → растительность редкая, встречаются мхи и лишайники.', question:'Почему растений мало даже там, где нет сплошного льда?',answer:'Короткое холодное лето оставляет растениям мало времени для роста.'},
 {name:'Тундра',icon:'☁',tone:'#e2ecf5',cue:'Низкие растения и заболоченные места',words:'Многолетняя мерзлота близко к поверхности → вода в некоторых местах задерживается над мёрзлым слоем.',question:'Как низкий рост помогает растениям?',answer:'Ближе к земле ветер слабее, а зимой растения может укрыть снег.'},
 {name:'Леса',icon:'♠',tone:'#dbefdd',cue:'Обширные лесные пространства',words:'В таёжных лесах преобладают хвойные деревья. Южнее, где позволяют условия, больше смешанных и широколиственных лесов.',question:'Почему не любой хвойный лес на фото доказывает, что перед нами тайга?',answer:'Хвойные деревья растут не только в тайге. Важны и другие признаки, в том числе место на карте.'},
 {name:'Степи',icon:'🌾',tone:'#f6ebc8',cue:'Открытые пространства с травами',words:'Воды мало, а летом часто сухо → в характерном пейзаже преобладают травы, например ковыль.',question:'Какой признак надёжнее: один ковыль на фото или сочетание сухого климата, травяного покрова и места на карте?',answer:'Несколько признаков вместе надёжнее одного растения.'},
 {name:'Пустыни и полупустыни',icon:'☀',tone:'#f7e3ca',cue:'Разреженный растительный покров',words:'Мало осадков → растения распределены редко. На песках корни помогают удерживать грунт.',question:'Как выпас слишком большого числа животных может усилить перенос песка?',answer:'Растений становится меньше, их корни хуже удерживают песок, и его легче переносит ветер.'},
 {name:'Черноморское побережье',icon:'≈',tone:'#d6eef0',cue:'Субтропики на части побережья Кавказа',words:'Море смягчает климат, а горы ослабляют влияние холодных ветров. Теплолюбивые растения встречаются здесь, но не на всём побережье Чёрного моря.',question:'Достаточно ли увидеть пальму у здания, чтобы назвать природную зону?',answer:'Нет. Пальму могли посадить. Сравни климат, положение на карте и естественную растительность.'}
];
const routes=[
 {name:'С запада на восток',title:'Урал — ориентир на физической карте', labels:['Восточно-Европейская равнина','Уральские горы','Западно-Сибирская равнина','Среднесибирское плоскогорье'],sub:['К западу от Урала','Горный пояс','К востоку от Урала','Дальше к востоку'],kinds:['hill','mount','flat','plateau'],memory:'Запомни: равнина → Урал → равнина → плоскогорье. Проверь порядок по атласу.'},
 {name:'Путь воды',title:'От Онежского озера до Финского залива',labels:['Онежское озеро','Свирь','Ладожское озеро','Нева','Финский залив'],sub:['Отсюда вытекает Свирь','Река','Сюда впадает Свирь','Река','Сюда впадает Нева'],kinds:['lake','river','lake','river','bay'],memory:'Запомни ритм: озеро → река → озеро → река → залив.'}
];
function routePicture(kind){
 const map={flat:'landscape-plain',hill:'landscape-plain',mount:'urals',plateau:'landscape-plain',lake:'lake-outlet',river:'lake-outlet',bay:'bay'};
 return window.WorldObservation.cards([map[kind]],['Пример рельефа или водоёма']);
}
function routeBody(i){const r=routes[i];return `<h4>${r.title}</h4>${routePicture(i?'river':'mount')}<ol class="atlas-flow">${r.labels.map((x,j)=>`<li><b>${x}</b><small>${r.sub[j]}</small></li>`).join('')}</ol><p class="atlas-memory">${r.memory}</p><small>Это схема порядка объектов, а не карта и не разрез местности в масштабе.</small>`;}
function ice(i){return window.WorldObservation.presentation('russia-zones').render(i?8:7);}
function stop(i){const z=stops[i];return (window.WorldObservation?.presentation('russia-zones')?.render(i)||'')+`<div class="atlas-stop" style="--zone-tone:${z.tone}"><span hidden aria-hidden="true">${z.icon}</span><div><h4>${z.name}</h4><b>${z.cue}</b><p>${z.words}</p></div></div>${i===4?`<p class="atlas-chain">Слишком сильный выпас → растений меньше → ветер легче переносит песок.</p>`:''}<details class="atlas-why"><summary>${z.question}</summary><p>${z.answer}</p></details>`;}
function row(items,attr){return items.map((x,i)=>`<button type="button" data-${attr}="${i}" aria-pressed="${i===0}">${x.name}</button>`).join('');}
function markup(mode){
 if(!mode)return '';
 const shared='<p class="atlas-eyebrow">ПОСМОТРИ И ОБЪЯСНИ</p>';
 return mode==='routes'?`<section class="atlas">${shared}<div class="atlas-controls" aria-label="Выбери маршрут">${row(routes,'atlas-route')}</div><div data-atlas-view aria-live="polite">${routeBody(0)}</div><small>Справка: <a href="https://old.bigenc.ru/geography/text/3660472">Большая российская энциклопедия: Сибирь</a>.</small></section>`:
 `<section class="atlas">${shared}<h4>Шесть остановок</h4><p>Выбери место, найди два признака, затем ответь на вопрос. Остановки не образуют строгой полосы на карте: зоны меняются и с запада на восток.</p><div class="atlas-controls" aria-label="Природные зоны">${row(stops,'atlas-stop')}</div><div data-atlas-view aria-live="polite">${stop(0)}</div><div class="atlas-extra"><h4>Где больше морского льда?</h4><div class="atlas-controls" aria-label="Время года">${row([{name:'Конец зимы'},{name:'Конец лета'}],'atlas-ice')}</div><div data-ice-view aria-live="polite">${ice(0)}</div></div><small>Справка: <a href="https://bigenc.ru/t/natural_ecosystems">Большая российская энциклопедия: природные экосистемы</a>; <a href="https://nsidc.org/learn/parts-cryosphere/sea-ice/quick-facts-about-sea-ice">NSIDC: морской лёд</a>.</small></section>`;
}
function bind(root){
 const a=root.querySelector('.atlas');if(!a)return;
 for(const [which,target,draw] of [['route','[data-atlas-view]',routeBody],['stop','[data-atlas-view]',stop],['ice','[data-ice-view]',ice]]){
  const b=[...a.querySelectorAll('[data-atlas-'+which+']')];b.forEach((v,i)=>v.addEventListener('click',()=>{b.forEach(k=>k.setAttribute('aria-pressed',String(k===v)));a.querySelector(target).innerHTML=draw(i);}));
 }
}
function presentation(mode){
 if(mode==='routes')return {names:routes.map(r=>r.name),render:i=>'<ol class="board-flow">'+routes[i].labels.map((x,j)=>'<li>'+x+'</li>').join('')+'</ol>'};
 if(mode==='zones')return {names:['Природные зоны','Морской лёд зимой','Морской лёд летом'],render:i=>i?ice(i-1):'<ol class="atlas-flow">'+stops.map(z=>'<li style="background:'+z.tone+'"><span aria-hidden="true">'+z.icon+'</span> '+z.name+'</li>').join('')+'</ol>'};
 return null;
}
window.NatureAtlas={markup,bind,presentation};
})();
