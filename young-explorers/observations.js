(function(){
'use strict';
const e=x=>String(x).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const base=new URL('.',document.currentScript.src||location.href);
const assets=window.OBSERVATION_INLINE||{};
const observations={
 ...{"plant-root": ["Целое растение в разрезе почвы", "Видны листья, стебель и разветвлённые корни"], "globe-lit": ["Глобус при боковом освещении", "Лампа освещает одну сторону глобуса, противоположная остаётся в тени"], "map-ruler": ["Линейка на плане", "Длину на плане измеряют линейкой и пересчитывают по масштабу"], "outdoor-temp": ["Уличный термометр", "Образец прибора; точное значение для задания указано отдельно"], "caterpillar": ["Гусеница", "Личинка бабочки, вид сбоку на листе"], "chrysalis": ["Куколка", "Куколка бабочки под веточкой"], "apple-blossom": ["Цветок яблони", "Белые лепестки цветка на ветке яблони"], "apple-cut": ["Яблоко в разрезе", "Внутри плода видны семена"], "fish-side": ["Рыба сбоку", "Видны тело, хвост и плавники"], "power-line": ["Линия электропередачи", "Опоры и провода линии электропередачи"], "time-objects": ["Часы и старые записи", "Время измеряют, а даты событий записывают"], "home-budget": ["Как планируют расходы", "Тетрадь для расходов и монеты на столе"], "school-crossing": ["Переход возле школы", "Разметка перехода и дорожные знаки на улице"], "float-wood": ["Дерево на поверхности", "Деревянный брусок плавает у поверхности воды"], "sink-stone": ["Камешек на дне", "Камешек на дне прозрачного сосуда с водой"], "float-cork": ["Пробка на поверхности", "Пробка держится у поверхности воды"], "liquid-glass": ["Жидкая вода", "Прозрачный сосуд с водой"], "ice-glass": ["Лёд", "В прозрачном сосуде хорошо видны кубики льда"], "lab-sand": ["Песок", "Образец песка в ёмкости"], "lab-salt": ["Соль", "Образец соли в ёмкости"], "lab-sugar": ["Сахар", "Образец сахара в ёмкости"], "bean-thriving": ["Растение в хорошем состоянии", "Листья фасоли держатся, стебель не поник"], "bean-wilted": ["Поникшее растение", "Стебель и листья фасоли поникли"], "pond-clear": ["Пруд", "Пример пруда с водными растениями"], "pond-algae": ["Загрязнённый пруд", "Пример пруда с водорослями и мусором"], "heart-lungs": ["Сердце и лёгкие", "Учебная модель: лёгкие расположены по обе стороны от сердца"], "soap-hands": ["Мытьё рук", "Мыло помогает удалить грязь с рук"], "seatbelt": ["Ремень безопасности", "Перед поездкой ремень следует пристегнуть"], "forest-safety": ["Прогулка по лесу", "Группа детей отдыхает вместе со взрослым"], "paper-factory": ["Производство бумаги", "Пример промышленной линии обработки бумаги"], "week-planner": ["План на неделю", "Разворот недельного планера помогает следить за порядком дней"], "public-budget": ["На что нужны общие средства", "Школа — пример общественной потребности"], "water-tower": ["Водонапорная башня", "Один из объектов системы водоснабжения"], "medieval-helmet": ["Средневековый шлем", "Учебная иллюстрация музейного образца, не снимок события"], "landscape-plain": ["Равнинный пейзаж", "Равнинная местность с небольшими перепадами высот"], "lake-outlet": ["Озеро и река", "Пример перехода от широкого озера к речному руслу"], "bay": ["Морской залив", "Пример залива: часть моря вдаётся в сушу"]},
 'puddle-before':['До дождя','Небольшая лужа у бордюра'],
 'puddle-after':['После дождя','Та же лужа увеличилась, но бордюр и листья остались на месте'],
 'bean-before':['Сначала','Тот же росток фасоли с двумя семядолями'],
 'bean-after':['Через несколько дней','Над семядолями появился настоящий лист'],
 'stone':['Камень','Камень на влажном мху'],
 'bean-parts':['Корень, стебель и листья','У целого растения видны и подземная, и надземная части'],
 'ladybug':['Божья коровка','У божьей коровки три пары ног. Усики не считаем.'],
 'spider':['Паук','У паука четыре пары ходильных ног'],
 'condensation':['Холодный стакан','На наружной стенке стакана видны мелкие капли воды'],
 'lake-sun':['Водоём в солнечный день','Спокойная вода в озере. Водяной пар над ним невидим.'],
 'lake-rain':['Дождь над водоёмом','Падающие капли оставляют круги на поверхности воды'],
 'soil-loose':['Рыхлая почва','Тёмная влажная область проходит глубже в рыхлом образце'],
 'soil-packed':['Уплотнённая почва','На поверхности уплотнённого образца осталось больше воды'],
 'shadow-low':['Свет ниже','От вертикального предмета вытянулась длинная тень'],
 'shadow-high':['Свет выше','Вертикальный предмет остался на месте, но тень короче'],
 'glass-straight':['Стакан держат прямо','Перевёрнутый стакан, в верхней части которого салфетка и воздух'],
 'glass-tilted':['Стакан наклонили','Из наклонённого перевёрнутого стакана в воду выходят пузырьки'],
 'park-winter':['Снег и голые ветки','В парке лежит снег; у лиственных деревьев нет листьев'],
 'park-spring':['Молодые листья','В том же парке появились молодые листья, снега уже нет'],
 'park-autumn':['Пожелтевшие листья','В том же парке листья меняют цвет и падают на землю'],
 'grass':['Трава','Зелёные стебли травы на лугу'],
 'grasshopper':['Кузнечик','Зелёный кузнечик: длинные усики и крупные задние ноги'],
 'frog':['Лягушка','Лягушка у кромки пруда'],
 'tundra':['Тундра','Открытое пространство: низкие растения, деревьев не видно'],
 'taiga':['Тайга','Много высоких хвойных деревьев, внизу мох'],
 'arctic':['Арктика летом','Лёд, каменистые берега и прохладное море','expedition/media/seasons/z0-s1.jpg'],
 'steppe':['Степь','Открытое пространство, где много трав','expedition/media/seasons/z4-s1.jpg'],
 'desert':['Пустыня и полупустыня','На песчаной поверхности мало растений','expedition/media/seasons/z5-s1.jpg'],
 'coast':['Черноморское побережье','Расположенный у моря город на фоне гор','expedition/media/seasons/z6-s1.jpg'],
 'arctic-winter':['Арктика зимой','Пример зимнего арктического пейзажа','expedition/media/seasons/z0-s3.jpg'],
 'arctic-summer':['Арктика летом','Пример летнего арктического пейзажа','expedition/media/seasons/z0-s1.jpg'],
 'urals':['Уральские горы','Горные склоны и долина Урала','media/audit/urals.jpg']
};
function src(n){let rel=observations[n][2]||'media/observations/'+n+'.webp';return assets[n]||new URL(rel,base).href;}
function cards(keys,labels,opts={}){
 return '<div class="observation-set" data-count="'+keys.length+'">'+keys.map((n,i)=>{
 const d=observations[n];return '<figure class="observation"><img decoding="async" src="'+e(src(n))+'" alt="'+e(d[1])+'"><figcaption>'+e(labels?.[i]||d[0])+'</figcaption></figure>';
 }).join('')+'</div>'+(opts.illustrated===false?'':'<small class="observation-note">Учебная иллюстрация</small>');
}
const sets={
 nature:{names:['Лужа до и после','Росток до и после','Камень'],questions:['Лужа стала больше после дождя. Значит ли это, что она живая?','Какая новая часть появилась у ростка?','Камень намок. Стал ли он от этого живым?'],frames:[['puddle-before','puddle-after'],['bean-before','bean-after'],['stone']]},
 plant:{names:['Растение целиком','Росток в почве'],questions:[null,'Почему у ростка в горшке не видно корней?'],frames:[['plant-root'],['bean-before','bean-after']]},
 legs:{names:['Сравнить','Божья коровка','Паук'],frames:[['ladybug','spider'],['ladybug'],['spider']]},
 water:{names:['Капли на стакане','Водоём','Дождь'],questions:[null,'Куда постепенно уходит вода с поверхности водоёма?','Что происходит, когда капли в облаке становятся достаточно крупными?'],frames:[['condensation'],['lake-sun'],['lake-rain']]},
 soil:{names:[],frames:[['soil-loose','soil-packed']]},
 seasons:{names:['Сравнить наблюдения','Ещё один сезон'],labels:[['Наблюдение 1','Наблюдение 2'],['Наблюдение 3']],frames:[['park-winter','park-spring'],['park-autumn']]},
 food:{names:[],frames:[['grass','grasshopper','frog']]},
 zones:{names:[],frames:[['tundra','taiga']]},
 shadow:{names:['Источник ниже','Источник выше','Сравнить'],frames:[['shadow-low'],['shadow-high'],['shadow-low','shadow-high']]},
 air:{names:['Стакан прямо','Стакан наклонён'],frames:[['glass-straight'],['glass-tilted']]},
 'russia-relief':{names:['Горы и равнины','Путь воды'],frames:[['urals'],['lake-outlet']]},
 'russia-zones':{names:['Тундра и побережье','Арктика','Тундра','Тайга','Степь','Полупустыня','Черноморское побережье','Морской лёд зимой','Морской лёд летом'],questions:[null,'Что на этом снимке мешает растениям расти?','Какие растения хорошо видны в тундре?','Что отличает таёжный лес от тундры?','Что видно на большом открытом пространстве степи?','Почему на песке так мало растений?','Достаточно ли одного снимка, чтобы определить климат?','Что сравнить, чтобы выяснить, как меняется площадь морского льда?','Что сравнить, чтобы выяснить, как меняется площадь морского льда?'],frames:[['tundra','coast'],['arctic'],['tundra'],['taiga'],['steppe'],['desert'],['coast'],['arctic-winter'],['arctic-summer']]}
};
function presentation(id,fallback){
 const d=sets[id];
 if(!d)return null;
 return {names:d.names,questions:d.questions,render:i=>{
   const keys=d.frames[i];
   if(!keys?.length) return fallback?.render(id==='russia-relief'?i:i-6)||'';
   const content=cards(keys,d.labels?.[i],{illustrated:!keys.every(n=>observations[n][2])})+(id==='food'?'<small class="observation-note">Фото кузнечика: <a href="https://commons.wikimedia.org/wiki/File:Tettigonia_viridissima_MK.jpg">Miloskostic123, CC0</a></small>':'');
   return id==='russia-relief'?content+(fallback?.render(i)||''):content;
 }};
}
const extension={
 weather:{names:[],frames:[['outdoor-temp'],['ice-glass'],['liquid-glass']]},
 earth:{names:[],frames:[['globe-lit'],['globe-lit'],['globe-lit']]},
 scale:{names:[],frames:[['map-ruler'],['map-ruler'],['map-ruler']]},
 tilt:{names:[],frames:[['globe-lit'],['globe-lit']]}
};
Object.assign(sets,extension);
function label(value){return '<p class="observation-value">'+e(value)+'</p>';}
function labFrame(id,i,caption,temperatureOverride){
 if(id==='plant')return '<figure class="plant-observation"><div class="plant-observation-view"><img src="'+e(src('plant-root'))+'" alt="'+e(observations['plant-root'][1])+'"><span class="plant-focus" data-part="'+i+'" aria-hidden="true"></span></div><figcaption>'+e(caption||['Корень','Стебель','Лист'][i])+' · Учебная иллюстрация</figcaption></figure>';
 if(['weather','earth','scale'].includes(id)){
 const cues={weather:['−5 °C','0 °C','+5 °C'],earth:['Точка входит в свет','Точка на освещённой стороне','Точка на тёмной стороне'],scale:['1 см = 100 м','2 см = 200 м','3 см = 300 м']};
 if(id==='earth')return '<figure class="plant-observation"><div class="plant-observation-view"><img src="'+e(src('globe-lit'))+'" alt="Глобус освещён с одной стороны"><span class="globe-focus" data-part="'+i+'" aria-hidden="true"></span></div><figcaption>'+e(cues[id][i])+'</figcaption></figure>';
 if(id==='weather'){
  const temperature=temperatureOverride ?? [-5,0,5][i], reading=(temperature>0?'+':temperature<0?'−':'')+Math.abs(temperature)+' °C', y=t=>187-t*10, level=y(temperature), liquid=temperature<0?'#2168a5':'#b6263b';
  const ticks=Array.from({length:31},(_,n)=>{const t=15-n, major=t%5===0;return '<path d="M56 '+y(t)+'H'+(major?73:64)+'" stroke="'+(t===0?'#233a56':'#526b85')+'" stroke-width="'+(major?2:1)+'"/>';}).join('');
  return '<div class="weather-comparison">'+cards(['outdoor-temp'],['Как выглядит прибор'])+'<div class="weather-readout" role="img" aria-label="Температура '+e(reading)+'"><svg viewBox="0 0 124 369" width="124" height="369" aria-hidden="true" style="grid-column:1/-1;max-width:100%;height:auto;margin:auto;display:block"><rect x="34" y="22" width="18" height="327" rx="9" fill="#e1e9ee" stroke="#526b85" stroke-width="2"/><circle cx="43" cy="351" r="13" fill="#e1e9ee" stroke="#526b85" stroke-width="2"/><rect x="38" y="'+level+'" width="10" height="'+(351-level)+'" fill="'+liquid+'" data-temperature="'+temperature+'"/><circle cx="43" cy="351" r="8" fill="'+liquid+'"/>'+ticks+'<g font-size="15" font-weight="700" fill="#233a56"><text x="79" y="42">+15</text><text x="79" y="92">+10</text><text x="79" y="142">+5</text><text x="79" y="192">0</text><text x="79" y="242">−5</text><text x="79" y="292">−10</text><text x="79" y="342">−15</text><text x="79" y="24" font-size="12">°C</text></g></svg>'+label(reading)+'</div></div>';
 }
 return cards(sets[id].frames[i],['Линейка и план'])+label(cues[id][i]);
 }

 const map={nature:['puddle-before','bean-before','stone'],water:['lake-sun','condensation','lake-rain'],soil:['soil-loose','soil-packed'],legs:['ladybug','spider']};
 if(id==='nature' && i<2) return presentation('nature').render(i);
 const key=map[id]?.[i];
 return key?cards([key]):null;
}
window.WorldObservation={cards,presentation,labFrame,label,src};
})();
