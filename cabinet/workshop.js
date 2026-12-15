(() => {
 'use strict';
 const $=id=>document.getElementById(id),L=window.Lab,bank=window.WorkshopLessons,
     roomIds=['lesson','schedule','shelf','account'], files=['Конспект','Рабочий лист','Ключ для учителя'],
     downloadLabels=['конспект','лист ученика','ключ'], fallback='assets/covers/trainer-tablet-pastel.webp';
 const url=p=>new URL('../'+p,document.baseURI).href;
 const materialIds=['mumu-usadba-5','folklore-6','sud-nad-chatskim-9','slovoobrazovatelnaya-laboratoriya-6',
  'morfemika-game','lexikon-keeper-5','syntax-detective-game','word-keepers-6','lexical-detective','styles-6','ice-gifts-24',
  'oge-primer-kommentariy','frazeologizmy-oge','vpr-5','vpr-6','vpr-7','vpr-8','oge','trainer-builder'];
 const options=[
  {id:'slovomorye-5-6',title:'Словоморье',subject:'Русский язык',grades:[5,6],url:'games/slovomorye/',cover:'assets/covers/slovomorye-cover.webp',description:'Пять островов по русскому языку. Выберите класс и нужный раздел на карте.'},
  {id:'dictation-code-5',title:'Словарный диктант с кодом',subject:'Русский язык',grades:[5],url:'games/dictation-code/',cover:'assets/covers/dictation-code-cover.webp',description:'Два раунда словарного диктанта с удвоенными согласными.'},
  ...(L?.materials||[]).filter(m=>materialIds.includes(m.id))
 ];
 const selectLabel=id=>$(id).selectedOptions[0]?.textContent||'';
 const byId=id=>options.find(m=>m.id===id);
 const selected=()=>bank.find(b=>b.id===$('example').value);
 const choose=(id,value,text)=>$(id).add(new Option(text,value));
 const showRoom=()=>{
  const requested=location.hash.slice(1),active=roomIds.includes(requested)?requested:
   (['cloudAccount','cloudSync','authForm','backupTitle','exportLocal'].includes(requested)?'account':
   (['planDate','planForm','planList'].includes(requested)?'schedule':
   (['collectionList','saved','recent'].includes(requested)?'shelf':'lesson')));
  roomIds.forEach(id=>$(id).hidden=id!==active);
  document.querySelectorAll('#deskNav a').forEach(el=>{
   if(el.hash==='#'+active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
  });
 };
 window.addEventListener('hashchange',()=>{showRoom();if(roomIds.includes(location.hash.slice(1)))window.scrollTo(0,0)});
 showRoom();
 const updateArt=()=>{
  const item=byId($('resource').value),b=selected(),own=!b;
  $('sampleCover').src=url(item?.cover||fallback);
  $('sampleGrade').textContent=$('grade').value+' класс · '+$('duration').value+' минут';
  $('sampleTag').textContent=item?'Материал к уроку':own?'Свой урок':'Вопрос для начала';
  $('previewName').textContent=item?.title||b?.title||$('topic').value.trim()||'Ваша тема';
  $('sampleDesc').textContent=item?(item.id===b?.res?b.use:item.description||'Откройте материал и выберите фрагмент для работы в классе.'):
   b?.intro||'Добавьте свой текст или примеры. После сборки отредактируйте этапы урока, задания и критерии проверки.';
  $('openMaterial').hidden=!item;
  if(item){
   $('openMaterial').href=url(item.url);
   $('openMaterial').dataset.openMaterial=item.id;
  } else $('openMaterial').removeAttribute('href');
 };
 const updateResource=()=>{
  const b=selected(),own=!b;
  $('customTopic').hidden=!own;
  $('topic').required=own;
  $('resource').replaceChildren();
  choose('resource','','Без дополнительного материала');
  const matched=options.filter(m=>m.grades.includes(Number($('grade').value))&&m.subject===selectLabel('subject'));
  if($('subject').value==='lit')matched.push(...options.filter(m=>m.id==='trainer-builder'));
  matched.forEach(m=>choose('resource',m.id,m.title));
  if(b?.res&&matched.some(m=>m.id===b.res))$('resource').value=b.res;
  updateArt();
 };
 function refresh(){
  $('example').replaceChildren();
  bank.filter(t=>t.grade===Number($('grade').value)&&t.sub===$('subject').value).forEach(t=>choose('example',t.id,t.title));
  choose('example','own','Своя тема…');
  updateResource();
 }
 ['subject','grade'].forEach(id=>$(id).addEventListener('change',refresh));
 $('example').onchange=updateResource;
 ['resource','duration'].forEach(id=>$(id).onchange=updateArt);
 $('topic').oninput=()=>{$('topic').setCustomValidity('');updateArt()};
 $('sampleCover').onerror=()=>{if(!$('sampleCover').src.endsWith(fallback))$('sampleCover').src=url(fallback)};
 refresh();
 function ownTopic(){
  const topic=$('topic').value.trim(),lit=$('subject').value==='lit';
  return {id:'own',title:topic,grade:+$('grade').value,sub:$('subject').value,text:$('source').value.trim(),
   intro:'Что вы уже знаете по теме «'+topic+'»? Приведите пример и сформулируйте один вопрос.',
   goal:lit?'Обосновать собственное прочтение эпизода с опорой на две детали текста.':'Показать изучаемое явление на двух примерах и обосновать решение своими словами.',
   rule:lit?'Выдвиньте тезис. Покажите, какую роль играет конкретная деталь и как она подтверждает вашу мысль.':'Назовите признак, по которому можно узнать изучаемое явление. Проверьте его на двух примерах и сформулируйте вывод.',
   tasks:lit?[
     ['Какой вопрос ставит этот фрагмент перед читателем? Выделите две значимые детали.','Ученик формулирует вопрос по содержанию и указывает две разные детали фрагмента.'],
     ['Выберите одну деталь и объясните, как она помогает понять героя, ситуацию или настроение.','Ответ называет деталь и объясняет её роль, не ограничиваясь повторением текста.'],
     ['Сформулируйте ответ на свой вопрос. Подкрепите его второй деталью и свяжите её с выводом.','В ответе есть тезис, подтверждение и объяснение связи. Возможны разные обоснованные трактовки.']
   ]:[
     ['Найдите или подберите два примера по теме урока. Обозначьте значимые части.','Оба примера соответствуют теме, в каждом выделен существенный признак.'],
     ['Сравните примеры: что у них общего и в чём они различаются? Объясните ход рассуждения.','Ученик называет общее основание сравнения и объясняет хотя бы одно различие.'],
     ['Составьте собственный пример. Объясните, как проверить, что он подходит к теме.','Самостоятельный пример раскрывает изученное явление; дано проверяемое обоснование.']
   ],
   check:lit?'Какую деталь нельзя убрать, не изменив смысла фрагмента? Почему?':'Назовите один признак, который поможет распознать изученное явление в новом примере.',
   key:lit?'Указана деталь и объяснено её значение для понимания фрагмента.':'Назван существенный признак, приведён подходящий пример.',
   home:lit?'Выберите другой эпизод произведения. Запишите тезис и две детали, которые его подтверждают.':'Найдите два новых примера по теме. Объясните каждый, используя изученный способ проверки.'};
 }
 function assemble(){
  const b=selected()||ownTopic(),m=byId($('resource').value),mode=$('method').value,duration=+$('duration').value;
  const type=selectLabel('method'),subject=selectLabel('subject'),custom=b.id==='own';
  const times=duration===45?[4,6,9,10,10,6]:[3,5,8,9,10,5];
  const start='Обсудите вопрос: '+b.intro;
  const passage=b.text?'Прочитайте материал рабочего листа.':'Подберите с классом два примера по теме и запишите их на доске.';
  const pair='В парах выполните задания 1 и 2. Сравните объяснения. Если ответы не совпали, найдите основание для выбора.';
  const interact=m?(m.id===b.res?b.use:m.id==='trainer-builder'?'До урока подготовьте в конструкторе одно упражнение по теме. Предложите выполнить его и объяснить выбор.':'Заранее выберите в материале «'+m.title+'» одно задание по теме. Обсудите ответы в парах и проверьте обоснования.'):'Пары обмениваются ответами. Каждая пара задаёт соседям один уточняющий вопрос и вместе с ними исправляет неточность.';
  const separate='Задание 3 выполните самостоятельно. Если нужна опора, дайте начало фразы: «Я считаю так, потому что…». Тем, кто справился раньше, предложите другой пример.';
  const structure=mode==='new'?[
   ['Проблемный вопрос',start],['Наблюдение',passage+' Предложите найти две детали и высказать предположение.'],
   ['Открытие нового',b.rule+' Обсудите задание 1. Какой признак помог ответить?'],
   ['Первая проба','Выполните задание 2 в парах. '+interact],['Самостоятельная работа',separate]
  ]:mode==='text'?[
   ['До чтения',start],['Первое чтение',passage+' Озаглавьте материал. Чем объясняется выбор заголовка?'],
   ['Медленное чтение','Выполните задание 1. Отметьте слова, без которых ответ был бы неясен. '+b.rule],
   ['Обсуждение','Выполните задание 2 с опорой на текст. '+interact],['Письменный ответ',separate]
  ]:[
   ['Разминка',start],['Вспоминаем изученное',passage+' Попросите сформулировать вывод. Ориентир для учителя: '+b.rule],
   ['Работа в парах',pair],[m?'Практика с материалом':'Взаимопроверка',interact],['Самостоятельная работа',separate]
  ];
  structure.push(['Мини-проверка и итог','Ответьте на вопрос самопроверки без подсказки. Обсудите ответ и закончите фразу «Теперь я могу объяснить…». Запишите домашнее задание.']);
  return {title:b.title,source:b.text,goal:b.goal,grade:b.grade,subject,type,duration,resource:m||null,custom,
   stages:structure.map(([name,body],i)=>({name,body,time:times[i]})),home:b.home,
   tasks:b.tasks.map(([q,a])=>({q,a})),check:b.check,key:b.key};
 }
 let draft=null,part=0,dirty=false;
 function row(label,parent,key,max=2200){
  const n=document.createElement('label'),t=document.createElement('textarea');
  n.textContent=label;t.value=parent[key];t.maxLength=max;t.rows=2;t.spellcheck=true;
  const fit=()=>{t.style.height='auto';t.style.height=Math.min(380,Math.max(60,t.scrollHeight+3))+'px'};
  t.oninput=()=>{parent[key]=t.value;dirty=true;fit()};
  n.append(t);$('docFields').append(n);fit();
 }
 function addSource(){row('Текст или примеры для разбора',draft,'source',3500)}
 function render(){
  $('docFields').replaceChildren();
  for(const el of document.querySelectorAll('[data-part]'))el.setAttribute('aria-pressed',String(+el.dataset.part===part));
  for(const id of ['download','downloadBottom'])$(id).textContent='Скачать '+downloadLabels[part]+' · DOCX';
  $('editorNotice').textContent=draft.custom?'Свой шаблон: уточните задания и критерии под вашу тему. '+(part===1?'В лист ученика ответы не попадут.':''):['Можно менять текст каждого этапа. Время уже распределено.','Текст общий для конспекта и листа. Меняете задание? Сверьте и ключ.','Ответы для учителя скачиваются отдельно от листа ученика.'][part];
  if(part===0){
   row('Цель урока',draft,'goal');addSource();
   if(draft.resource){
    const link=document.createElement('a');link.className='resource-callout';link.href=url(draft.resource.url);link.target='_blank';link.rel='noopener';link.textContent='Открыть: '+draft.resource.title;$('docFields').append(link);
   }
   draft.stages.forEach((s,i)=>row((i+1)+'. '+s.name+' · '+s.time+' мин',s,'body'));
   row('Домашнее задание',draft,'home');
  }
  if(part===1){
   addSource();draft.tasks.forEach((t,i)=>row('Задание '+(i+1),t,'q'));row('Самопроверка',draft,'check');
  }
  if(part===2){
   draft.tasks.forEach((t,i)=>row((i+1)+'. '+t.q,t,'a'));row('Самопроверка. '+draft.check,draft,'key');
  }
 }
 function edit(){
  $('setup').hidden=true;$('editor').hidden=false;
  $('docTitle').value=draft.title;$('planInfo').textContent=draft.subject+' · '+draft.grade+' класс · '+draft.duration+' мин';
  render();$('editor').scrollIntoView({block:'start'});
 }
 $('lessonForm').onsubmit=e=>{
  e.preventDefault();
  if(!selected()&&!$('topic').value.trim()){$('topic').setCustomValidity('Введите тему урока.');$('topic').reportValidity();return}
  if(dirty&&!confirm('Заменить внесённые правки новым комплектом? Прежние правки не сохранятся.'))return;
  draft=assemble();part=0;dirty=false;edit();
 };
 $('docTitle').oninput=()=>{draft.title=$('docTitle').value;dirty=true;$('docTitle').setCustomValidity('')};
 $('changeSettings').onclick=()=>{$('setup').hidden=false;$('editor').hidden=true;$('resume').hidden=false;$('lessonForm').scrollIntoView({block:'start'})};
 $('resume').onclick=edit;
 document.querySelectorAll('[data-part]').forEach(e=>e.onclick=()=>{part=Number(e.dataset.part);render()});
 function valid(){
  if(!draft.title.trim()){$('docTitle').setCustomValidity('Введите тему урока.');$('docTitle').reportValidity();return false}
  return true;
 }
 function download(){
  if(!valid())return;
  const list=[],add=(kind,body,href)=>list.push({kind,body,href});
  add('Title',draft.title.trim());
  add('Meta',files[part]+' · '+draft.subject+' · '+draft.grade+' класс'+(part===0?' · '+draft.type+' · '+draft.duration+' мин':''));
  if(part===0){
   add('Heading1','Цель урока');add('Normal',draft.goal);
   add('Heading1','Материалы');add('Normal',draft.resource?'Лист ученика, ключ, тетрадь и устройство с браузером.':'Лист ученика, ключ и тетрадь.');
   if(draft.resource)add('Link','Открыть: '+draft.resource.title,url(draft.resource.url));
   if(draft.source.trim()){add('Heading1','Материал для разбора');add('Normal',draft.source)}
   draft.stages.forEach((s,i)=>{
    add('Heading1',(i+1)+'. '+s.name+' · '+s.time+' мин');add('Normal',s.body);
   });
   add('Heading1','Самопроверка');add('Normal',draft.check);
   add('Heading1','Домашнее задание');add('Normal',draft.home);
  }else if(part===1){
   if(draft.source.trim()){add('Heading1','Прочитайте');add('Normal',draft.source)}
   draft.tasks.forEach((t,i)=>{add('Heading1','Задание '+(i+1));add('Normal',t.q);add('Rule','');add('Rule','');if(i===2)add('Rule','')});
   add('Heading1','Самопроверка');add('Normal',draft.check);add('Rule','');add('Rule','');
  }else{
   draft.tasks.forEach((t,i)=>{add('Heading1','Задание '+(i+1));add('Question',t.q);add('Normal',t.a)});
   add('Heading1','Самопроверка');add('Question',draft.check);add('Normal',draft.key);
   add('Heading1','Как проверить');add('Normal','В каждом ответе отметьте отдельно верную мысль и её обоснование. Принимайте другие точные формулировки. Если есть ошибка, попросите ученика найти нужную деталь и повторить задание.');
  }
  try{
   const blob=window.WorkshopWord(list),a=document.createElement('a'),object=URL.createObjectURL(blob);
   a.href=object;a.download=files[part]+' — '+draft.grade+' класс — '+draft.title.trim().replace(/[\\/:*?"<>|\x00-\x1f]/g,'').slice(0,58)+'.docx';
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(object),45000);
   $('editorNotice').textContent=files[part]+': файл DOCX сформирован. На телефоне сохраните его в «Файлы».';
  }catch(e){$('editorNotice').textContent='Не удалось создать файл. Откройте кабинет в Safari или Chrome и повторите попытку.'}
 }
 $('download').onclick=$('downloadBottom').onclick=download;
 $('toPlan').onclick=()=>{
  if(!valid())return;
  if(!$('cancelPlanEdit').hidden){alert('Сначала завершите редактирование записи в разделе «План уроков».');return}
  if(($('planTitle').value||$('planNotes').value||$('planMaterial').value)&&!confirm('Заменить данные несохранённой записи в плане? Сохранённые уроки не изменятся.'))return;
  const s=draft.resource,n=new Date();
  const urlText=s?['Материал: '+s.title,url(s.url)]:[];
  $('planTitle').value=(draft.grade+' класс · '+draft.title).slice(0,160);
  $('planMaterial').value=s&&L.materials.some(m=>m.id===s.id)?s.id:'';
  $('planNotes').value=[draft.subject+' · '+draft.type+' · '+draft.duration+' мин',...urlText,'Цель: '+draft.goal,...draft.stages.map((s,i)=>(i+1)+'. '+s.name+' ('+s.time+' мин)'),'Домашнее задание: '+draft.home].join('\n').slice(0,2000);
  if(!$('planDate').value)$('planDate').value=new Date(n.getTime()-n.getTimezoneOffset()*60000).toISOString().slice(0,10);
  location.hash='schedule';showRoom();$('planDate').focus();
  $('localStatus').textContent='Проверьте дату и нажмите «Добавить урок». В плане сохранится краткая запись. Документы скачайте на вкладке «Урок».';
 };
 document.addEventListener('lab:auth',()=>{if(window.LabAccount?.getUser?.())document.querySelector('.login-link').textContent='Мой аккаунт'});
 L?.features.then(f=>{if(!f.teacher_cloud){document.querySelector('.login-link').hidden=true;document.querySelector('#deskNav a[href="#account"]').lastChild.nodeValue='Записи'}});
})();
