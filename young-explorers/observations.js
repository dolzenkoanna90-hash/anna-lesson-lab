(function(){
'use strict';
const e=x=>String(x).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const base=new URL('.',document.currentScript.src||location.href);
const assets=window.OBSERVATION_INLINE||{};
const observations={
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
 plant:{names:['Растение целиком','Росток в почве'],questions:[null,'Почему у ростка в горшке не видно корней?'],frames:[['bean-parts'],['bean-before','bean-after']]},
 legs:{names:['Сравнить','Божья коровка','Паук'],frames:[['ladybug','spider'],['ladybug'],['spider']]},
 water:{names:['Капли на стакане','Водоём','Дождь'],questions:[null,'Куда постепенно уходит вода с поверхности водоёма?','Что происходит, когда капли в облаке становятся достаточно крупными?'],frames:[['condensation'],['lake-sun'],['lake-rain']]},
 soil:{names:[],frames:[['soil-loose','soil-packed']]},
 seasons:{names:['Сравнить наблюдения','Ещё один сезон'],labels:[['Наблюдение 1','Наблюдение 2'],['Наблюдение 3']],frames:[['park-winter','park-spring'],['park-autumn']]},
 food:{names:[],frames:[['grass','grasshopper','frog']]},
 zones:{names:[],frames:[['tundra','taiga']]},
 shadow:{names:['Источник ниже','Источник выше','Сравнить'],frames:[['shadow-low'],['shadow-high'],['shadow-low','shadow-high']]},
 air:{names:['Стакан прямо','Стакан наклонён'],frames:[['glass-straight'],['glass-tilted']]},
 'russia-relief':{names:['Горы и равнины','Путь воды'],frames:[['urals'],[]]},
 'russia-zones':{names:['Тундра и побережье','Арктика','Тундра','Тайга','Степь','Полупустыня','Черноморское побережье','Морской лёд зимой','Морской лёд летом'],questions:[null,'Что на этом снимке мешает растениям расти?','Какие растения хорошо видны в тундре?','Что отличает таёжный лес от тундры?','Что видно на большом открытом пространстве степи?','Почему на песке так мало растений?','Достаточно ли одного снимка, чтобы определить климат?','Что сравнить, чтобы выяснить, как меняется площадь морского льда?','Что сравнить, чтобы выяснить, как меняется площадь морского льда?'],frames:[['tundra','coast'],['arctic'],['tundra'],['taiga'],['steppe'],['desert'],['coast'],[],[]]}
};
function presentation(id,fallback){
 const d=sets[id];
 if(!d)return null;
 return {names:d.names,questions:d.questions,render:i=>{
   const keys=d.frames[i];
   if(!keys?.length) return fallback?.render(id==='russia-relief'?i:i-6)||'';
   const content=cards(keys,d.labels?.[i],{illustrated:!keys.every(n=>observations[n][2])})+(id==='food'?'<small class="observation-note">Фото кузнечика: <a href="https://commons.wikimedia.org/wiki/File:Tettigonia_viridissima_MK.jpg">Miloskostic123, CC0</a></small>':'');
   return id==='russia-relief'?content+(fallback?.render(0)||''):content;
 }};
}
function labFrame(id,i){
 const map={nature:['puddle-before','bean-before','stone'],water:['lake-sun','condensation','lake-rain'],soil:['soil-loose','soil-packed'],legs:['ladybug','spider']};
 if(id==='nature' && i<2) return presentation('nature').render(i);
 const key=map[id]?.[i];
 return key?cards([key]):null;
}
window.WorldObservation={cards,presentation,labFrame};
})();
