(function(){
'use strict';
const root=document.querySelector('#food-session'),review=window.SpotlightFoodReview;
const vocab={
 burgers:['бургеры','2a6d11284bd431d1'],chips:['картофель фри','44c1b3d5f153f157'],
 apples:['яблоки','610a4430d0b8e32e'],bananas:['бананы','00256530f6ee9a7e'],
 sandwiches:['бутерброды','e71dd0778a2aa113'],chocolate:['шоколад','bf412d6aa1c57212'],eggs:['яйца','0f84eeca3e8fc478'],
 'ice cream':['мороженое','8bf74e731a859212'], milk:['молоко','73cb10035e905331'],
 'orange juice':['апельсиновый сок','ad5cefb60d304b46']
};
const quick=['burgers','chips','apples','bananas','sandwiches'];
const sceneLine='Can I have an ice cream, please?';
const counterLine='Here you are!';
const mode=new URLSearchParams(location.search).get('mode');
let phase='',deck=[],ind=0,correct=0,misses=new Set(),choice=[],usedHelp=false,solved=false,dialogStep=0,hideText=false;
const E=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;if(cls)a.className=cls;return a};
const B=(txt,fn,cls='fp-btn')=>{let b=E('button',txt,cls);b.type='button';b.addEventListener('click',fn);return b};
const A=(txt,href,cls='fp-btn fp-outline')=>{const a=E('a',txt,cls);a.href=href;return a};
const status=()=>{const p=E('p',null,'fp-status');p.setAttribute('role','status');return p};
const pictures=(w,extra='')=>{const im=E('img',null,'fp-image '+extra);im.src='/anna-lesson-lab/spotlight-2/assets/art-v2/art-'+vocab[w][1]+'.svg';im.alt=vocab[w][0];im.width=200;im.height=156;return im};
const english=(w,cls='fp-en')=>{const t=E('span',w,cls);t.lang='en';return t};
function mix(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function stop(){window.SpotlightAudio?.stop()}
function focus(el){el.tabIndex=-1;el.focus()}
function say(w,line,rate=.8){return window.SpotlightAudio?.say(w,line,rate)}
function panel(title,small,description,active=true){
 stop();const p=E('section',null,'fp-panel');
 const h=E('h1',title);
 p.append(E('span',small,'fp-kicker'),h);
 if(description)p.append(E('p',description,'fp-intro'));
 root.replaceChildren(p);if(active)focus(h);
 return p;
}
function actions(...items){const a=E('div',null,'fp-actions');a.append(...items);return a}
function showReviewButton(){
 const s=review.state();
 if(!s.pending.length)return null;
 return A((s.ready.length?'Повторить сегодня':'Повторить завтра')+' · '+s.pending.length,'/anna-lesson-lab/spotlight-2/food-practice.html?mode=review');
}
function intro(){
 const p=panel('Названия продуктов за 5 минут','ЧАСТЬ 1 · УРОК 5a · С. 48–49','Послушай пять слов. Затем найди продукты по картинкам.',false);
 const hero=E('div',null,'fp-hero-art');for(const w of ['apples','sandwiches','burgers'])hero.append(pictures(w));
 const a=actions(B('Начать занятие',()=>start('learn',quick),'fp-btn fp-primary'));
 const rb=showReviewButton();if(rb)a.append(rb);
 const rest=E('details',null,'fp-details');rest.append(E('summary','Выбрать другое задание'),actions(A('Карточки урока','/anna-lesson-lab/spotlight-2/part1.html?unit=5a'),A('Обычные упражнения','/anna-lesson-lab/spotlight-2/part1.html?unit=5a#exercise-hub'),A('10 заданий после темы','/anna-lesson-lab/spotlight-2/part1.html?unit=5a#revision-pack'),A('Мини-диалог «В кафе»','/anna-lesson-lab/spotlight-2/food-practice.html?mode=dialog')));
 p.append(hero,a,rest);
}
function start(next,list){
 phase=next;deck=[...list];ind=0;correct=0;misses=new Set();
 if(phase==='learn')teaching();else quiz();
}
function teaching(){
 const w=deck[ind],p=panel('Послушай и повтори','ШАГ 1 ИЗ 3 · СЛОВО '+(ind+1)+' ИЗ '+deck.length);
 const line=status(),card=E('div',null,'fp-learn');
 card.append(pictures(w),english(w),E('span',vocab[w][0],'fp-translation'));
 p.append(card,actions(B('Послушать',()=>say(w,line),'fp-btn fp-primary'),B('Медленнее',()=>say(w,line,.60),'fp-btn fp-outline'),B(ind+1<deck.length?'Следующее слово':'К заданию с картинками',()=>{if(++ind<deck.length)teaching();else start('test',mix(quick))},'fp-btn fp-forward')),line);
}
function quiz(){
 const w=deck[ind];choice=mix([w,...mix(quick.concat(['eggs','chocolate']).filter(x=>x!==w)).slice(0,2)]);
 usedHelp=false;solved=false;
 const name=phase==='review'?'Повтори трудные слова':phase==='retry'?'Попробуй ещё раз':'Послушай и найди продукт';
 const tag=phase==='review'?'ПОВТОРЕНИЕ':phase==='retry'?'ШАГ 3 ИЗ 3':'ШАГ 2 ИЗ 3';
 const p=panel(name,tag+' · '+(ind+1)+' ИЗ '+deck.length,'Включи звук и нажми на подходящую картинку.');
 const audio=status(),feedback=status(),hint=E('div',null,'fp-hint');hint.hidden=true;
 const slow=B('Медленнее',()=>say(w,audio,.58),'fp-btn fp-outline');
 const clues=B('Не слышу: показать слово',()=>giveHint(true),'fp-small');
 const grid=E('div',null,'fp-options');
 const next=B(ind+1<deck.length?'Следующее задание':'Посмотреть итог',()=>{if(!solved)return;if(++ind<deck.length)quiz();else finish()},'fp-btn fp-forward');next.hidden=true;
 p.append(actions(B('Послушать',()=>say(w,audio),'fp-btn fp-primary'),slow),audio,grid,feedback,hint,actions(clues,next));
 for(const candidate of choice){
  const button=B('',()=>answer(candidate,button),'fp-option');button.append(pictures(candidate));grid.append(button);
 }
 function giveHint(readOnly=false){
  if(solved)return;
  usedHelp=true;misses.add(w);if(phase!=='retry')review.setMiss(w);
  if(hint.hidden){
   hint.replaceChildren(pictures(w,'fp-hint-img'));
   const copy=E('div',null,'fp-hint-copy');copy.append(E('strong','Подсказка: выбери такую картинку.'));
   if(readOnly){copy.append(document.createElement('br'),english(w,'fp-inline-en'))}
   else copy.append(actions(B('Послушать медленно',()=>say(w,audio,.58),'fp-btn fp-outline')));
   hint.append(copy);hint.hidden=false;
  }else if(readOnly&&!hint.querySelector('.fp-inline-en'))hint.querySelector('.fp-hint-copy').append(document.createElement('br'),english(w,'fp-inline-en'));
 }
 function answer(candidate,button){
  if(solved)return;
  if(candidate!==w){
   button.classList.add('fp-wrong');button.disabled=true;
   feedback.textContent='Не тот продукт. Посмотри на подсказку и попробуй снова.';
   feedback.className='fp-status fp-fix';giveHint();return;
  }
  solved=true;if(!usedHelp)correct++;
  if(phase!=='retry')review.complete(w,!usedHelp,phase);
  button.classList.add('fp-right');
  for(const b of grid.querySelectorAll('button'))b.disabled=true;
  feedback.textContent=usedHelp?'Получилось с подсказкой!':'Верно с первой попытки!';
  feedback.className='fp-status fp-ok';clues.hidden=true;hint.hidden=true;next.hidden=false;next.focus();
 }
}
let justTested=null;
function finish(){
 const outcome={correct,total:deck.length,weak:[...misses]};
 if(phase==='test'){
   justTested=outcome;review.result(outcome);
   if(misses.size){const p=panel('Разберём трудные слова','ШАГ 3 ИЗ 3','Ты уже почти закончил. Попробуем ещё раз только то, в чём была ошибка.');p.append(actions(B('Повторить сейчас',()=>start('retry',outcome.weak),'fp-btn fp-primary'),B('Оставить на завтра',()=>showResult(outcome,false),'fp-btn fp-outline')));return}
 }
 showResult(phase==='retry'?(justTested||outcome):outcome,phase==='review');
}
function showResult(r,isReview){
 const p=panel(isReview?'Повторение закончено':'Занятие закончено',isReview?'ТРУДНЫЕ СЛОВА':'ГОТОВО · УРОК 5a');
 p.append(E('p','С первой попытки: '+r.correct+' из '+r.total+'.','fp-score'));
 if(r.weak.length){
  const s=review.state(),assist=E('div',null,'fp-report');
  assist.append(E('strong',s.persistent?'На следующее занятие:':'Эти слова стоит повторить:'),E('p','Слова, где понадобилась подсказка:'));
  const words=E('div',null,'fp-word-list');for(const w of r.weak){const x=E('div',null,'fp-word-chip');x.append(english(w,'fp-inline-en'),E('span',vocab[w][0]));words.append(x)}
  assist.append(words);p.append(assist);
  if(!s.persistent)p.append(E('p','Этот браузер не сохранил результат. Повтори сейчас или запиши слова.','fp-intro'));
 }else p.append(E('p',isReview?'С этими словами ты справился без подсказок.':'Все картинки выбраны без подсказок.','fp-intro'));
 const a=actions(A('К теме «Еда и напитки»','/anna-lesson-lab/spotlight-2/part1.html#food-now','fp-btn fp-primary'),A('Мини-диалог «В кафе»','/anna-lesson-lab/spotlight-2/food-practice.html?mode=dialog'));
 const rb=showReviewButton();if(rb)a.append(rb);
 p.append(a);
}
function reviewMenu(){
 const s=review.state();
 const p=panel('Трудные слова','ПОВТОРЕНИЕ УРОКА 5a',s.ready.length?'Сегодня можно ещё раз послушать эти слова и найти картинки.':s.pending.length?'Слова уже сохранены. Завтра они появятся в повторении. Можно потренироваться и сейчас.':'Здесь появятся слова, в которых ты ошибся или попросил подсказку.',false);
 if(s.pending.length){
  const art=E('div',null,'fp-hero-art');for(const w of s.ready.length?s.ready:s.pending)art.append(pictures(w));
  p.append(art,actions(B(s.ready.length?'Начать повторение':'Повторить сейчас',()=>start(s.ready.length?'review':'retry',s.ready.length?s.ready:s.pending),'fp-btn fp-primary')));
 }
 p.append(actions(A('Начать занятие по продуктам','/anna-lesson-lab/spotlight-2/food-practice.html')));
}
function dialog(){
 const p=panel(dialogStep?'Попроси мороженое':'В кафе','МИНИ-ДИАЛОГ · УРОК 6a · С. 52–53',dialogStep?'Послушай реплики, а затем сам попроси мороженое.':'Ты в кафе. Выбери на картинке мороженое.',false);
 const audio=status(),feedback=status();
 if(!dialogStep){
  const grid=E('div',null,'fp-options');
  for(const w of ['milk','ice cream','orange juice']){
   const b=B('',()=>{if(w==='ice cream'){dialogStep=1;dialog();focus(root.querySelector('h1'))}else{feedback.textContent='Это не мороженое. Найди рожок.';b.disabled=true;b.classList.add('fp-wrong')}},'fp-option');
   b.append(pictures(w));grid.append(b);
  }p.append(grid,feedback);
 }else{
  const img=pictures('ice cream','fp-dialog-image'),body=E('div',null,'fp-conversation');
  for(const [role,line,ru]of [['Ты',sceneLine,'Можно мне мороженое, пожалуйста?'],['Продавец',counterLine,'Пожалуйста, вот ваше мороженое.']]){
   const speech=E('article',null,'fp-bubble');
   speech.append(E('strong',role));
   if(!hideText)speech.append(english(line,'fp-inline-en'),E('span',ru));
   else speech.append(E('span',role==='Ты'?'Попроси мороженое по памяти.':'А теперь послушай ответ.'));
   speech.append(B('Послушать',()=>say(line,audio,.72),'fp-btn fp-outline'));body.append(speech);
  }
  p.append(img,body,actions(B(hideText?'Показать реплики':'Сказать без подсказки',()=>{hideText=!hideText;dialog();focus(root.querySelector('h1'))},'fp-btn fp-primary'),A('К уроку «Любимая еда и напитки»','/anna-lesson-lab/spotlight-2/part1.html?unit=6a')),audio);
 }
}
if(mode==='review')reviewMenu();else if(mode==='dialog')dialog();else if(mode==='picture')start('test',mix(quick));else intro();
})();
