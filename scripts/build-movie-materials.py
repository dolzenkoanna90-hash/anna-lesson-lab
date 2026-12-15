# -*- coding: utf-8 -*-
import json,html,re
from pathlib import Path
from site_build_utils import add_metadata
ROOT=Path(__file__).resolve().parents[1]
works={
 'ryzhiy':{
  'title':'Неполнота действия: приставка ПРИ-','grade':6,
  'rule':'В словах «приоткрыть», «приподнять», «присесть» приставка ПРИ- может обозначать неполноту действия. Значение определяем в контексте.',
  'questions':[
   ['Значение приставки','Что значит «приоткрыть дверь»?',['Открыть немного','Открыть настежь','Закрыть на ключ'],0,'ПРИ- обозначает неполноту действия: открыть немного.'],
   ['Контекст','Какое действие описано: «Егор чуть-чуть поднял край занавески»?',['Приподнял','Перепрыгнул','Привязал'],0,'Приподнять — поднять немного. Значение задаёт контекст «чуть-чуть».'],
   ['Сравнение','В каком слове ПРИ- обозначает приближение?',['Приехать','Приоткрыть','Приподнять'],0,'Приехать — прибыть к месту. Не у каждой приставки ПРИ- значение неполноты действия.'],
   ['Объяснение','Выберите верное рассуждение.',['В слове «приоткрыть» ПРИ- означает неполное действие.','Любое слово с ПРИ- обозначает неполное действие.','«Открыть» и «приоткрыть» всегда полностью совпадают по смыслу.'],0,'Значение приставки нужно устанавливать в конкретном слове и контексте.']
  ],
  'tasks':['Сравните «открыть» и «приоткрыть». Запишите, что изменилось в значении действия.','Дополните: приподнять — поднять __________; приоткрыть — открыть __________.','Распределите слова по значениям приставки: приехать, приоткрыть, приподнять. Значения: приближение; неполнота действия.','Составьте два предложения: одно со словом «открыть», другое — со словом «приоткрыть». Покажите разницу ситуаций.'],
  'keys':['Приоткрыть — открыть немного.','Немного; немного.','Приближение — приехать. Неполнота действия — приоткрыть, приподнять.','Принимаются связные предложения, в которых видна разница между полным и неполным открыванием.']
 },
 'zamok':{
  'title':'Ударение и значение слова','grade':5,
  'rule':'Ударение может различать значения слов с одинаковым написанием: за́мок — крепость, замо́к — запирающее устройство. Выбрать значение помогает контекст.',
  'questions':[
   ['Контекст','Как прочитать слово в предложении «На холме стоял старинный замок»?',['за́мок','замо́к','Возможен только безударный вариант'],0,'Речь о крепости: ударение на первом слоге — за́мок.'],
   ['Контекст','Как прочитать слово в предложении «Ключ подошёл к замку»?',['к замку́','к за́мку','В слове нет ударения'],0,'Ключ указывает на запирающее устройство: замо́к, к замку́.'],
   ['Контекст','Как прочитать слово в словосочетании «географический атлас»?',['а́тлас','атла́с','атласы́'],0,'Сборник географических карт — а́тлас. Атла́с — ткань.'],
   ['Объяснение','Что помогает выбрать ударение и значение в слове «замок»?',['Контекст','Только количество букв','Только первая буква'],0,'Контекст показывает, идёт ли речь о крепости или запирающем устройстве.']
  ],
  'tasks':['Поставьте ударение: «На холме стоял старинный замок». «Ключ повернулся, и замок открылся».','Поставьте ударение: «Мы открыли географический атлас». «Платье сшили из блестящего атласа».','Объясните, какие слова в каждом предложении помогли выбрать значение.','Составьте два собственных предложения со словами «замок» в разных значениях. Поставьте ударения.'],
  'keys':['За́мок; замо́к.','А́тлас; атла́са.','Примеры опор: на холме, старинный; ключ, открылся; географический; платье, сшили.','Принимаются предложения с однозначным контекстом: крепость и запирающее устройство.']
 }
}
registry=json.loads((ROOT/'data/materials.json').read_text())
for id,w in works.items():
 dir=ROOT/'multuroki/worksheets';dir.mkdir(exist_ok=True)
 style='body{max-width:780px;margin:30px auto;padding:0 24px;font:18px/1.6 Georgia,serif;color:#203d60}h1{font-size:30px}li{margin:22px 0}.line{height:42px;border-bottom:1px solid #aeb8c6}button,a{font:inherit;margin:8px 12px 8px 0}details{margin-top:30px}@media print{body{margin:0;color:#000;font-size:14pt}button,nav,details{display:none}}'
 s='<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+w['title']+'</title><style>'+style+'</style></head><body><nav><a href="../">← МультУроки</a><button onclick="print()">Распечатать / сохранить PDF</button></nav><h1>'+w['title']+'</h1><p>'+str(w['grade'])+' класс · Имя ____________________</p><p>'+w['rule']+'</p><ol>'+''.join('<li>'+html.escape(t)+'<div class="line"></div></li>' for t in w['tasks'])+'</ol><details><summary>Учителю: ответы</summary><ol>'+''.join('<li>'+html.escape(t)+'</li>' for t in w['keys'])+'</ol></details></body></html>'
 (dir/(id+'.html')).write_text(add_metadata(s,f'multuroki/worksheets/{id}.html'))
 # Compact, independent reinforcement: all resources embedded in one file.
 questions=json.dumps(w['questions'],ensure_ascii=False).replace('<','\\u003c')
 js=r'''const box=document.getElementById('tasks'),DATA=__DATA__;let wrong=new Set(),done=new Set();function draw(ids){box.replaceChildren();ids.forEach(id=>{const t=DATA[id],s=document.createElement('section'),h=document.createElement('h2'),p=document.createElement('p');h.textContent=t[1];s.append(h);const order=[0,1,2].sort(()=>Math.random()-.5);order.forEach(i=>{const b=document.createElement('button');b.textContent=t[2][i];b.onclick=()=>{s.querySelectorAll('button').forEach(x=>x.disabled=true);const ok=i===t[3];b.style.background=ok?'#dceede':'#f6dfdf';p.textContent=(ok?'Верно. ':'Правильный ответ: '+t[2][t[3]]+'. ')+t[4];if(ok)wrong.delete(id);else wrong.add(id);done.add(id);document.getElementById('status').textContent='Разобрано: '+done.size+' из '+DATA.length+'. Ошибок для повторения: '+wrong.size;};s.append(b);});s.append(p);box.append(s);});}document.getElementById('repeat').onclick=()=>draw([...wrong]);document.getElementById('again').onclick=()=>{wrong.clear();done.clear();draw(DATA.map((t,i)=>i));document.getElementById('status').textContent='';};draw(DATA.map((t,i)=>i));'''.replace('__DATA__',questions)
 practice=ROOT/'multuroki/practice';practice.mkdir(exist_ok=True)
 style2='body{max-width:850px;margin:auto;padding:24px;color:#203d60;background:#f7f3ed;font:18px/1.6 system-ui}section{padding:24px;border:1px solid #d5deea;background:#fff;border-radius:20px;margin:20px 0}h1{font:34px Georgia}h2{font-size:23px}button{display:block;width:100%;padding:14px;text-align:left;background:#edf3fb;color:#203d60;font:inherit;border:1px solid #a8bbd4;border-radius:12px;margin:10px 0;min-height:44px}button:focus-visible,a:focus-visible{outline:3px solid #7854a0;outline-offset:3px}button:disabled{opacity:1}a{color:inherit}'
 (practice/(id+'.html')).write_text(add_metadata('<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+w['title']+' — закрепление</title><style>'+style2+'</style></head><body><a href="../">← МультУроки</a><h1>'+w['title']+'</h1><p>'+w['rule']+'</p><div id="tasks"></div><p id="status" role="status"></p><button id="repeat">Повторить ошибки</button><button id="again">Начать заново</button><script>'+js+'</script></body></html>',f'multuroki/practice/{id}.html'))
 m=next(m for m in registry if m['id']==id)
 paths=[f'multuroki/worksheets/{id}.html',f'multuroki/practice/{id}.html']
 m['downloads']=[d for d in m['downloads'] if d['path'] not in paths]+[{'path':paths[0],'label':'Рабочий лист HTML / печать PDF'},{'path':paths[1],'label':'Интерактивное закрепление HTML'}]
 m['instructions']=['Перед просмотром предложите предположить, как слово меняет действие или значение.','Посмотрите мультфильм и обсудите выбранное правило.','Выполните интерактивное закрепление или распечатайте рабочий лист.']
 m['goal']=w['rule'];m['offline']='Скачанное видео MP4, рабочий лист и HTML-закрепление можно использовать без сети.'
 p=ROOT/'multuroki/index.html';s=p.read_text();marker='data-extra="'+id+'"'
 if marker not in s:
  pos=s.index('</article>',s.index('<article id="'+id+'"'))
  block='<div '+marker+' class="actions"><a href="worksheets/'+id+'.html" download>Рабочий лист HTML ↓</a><a href="practice/'+id+'.html">Интерактивное закрепление →</a><a href="../catalog/'+id+'/">Паспорт и QR-код →</a></div>'
  s=s[:pos]+block+s[pos:];p.write_text(s)
(ROOT/'data/materials.json').write_text(json.dumps(registry,ensure_ascii=False,indent=2)+'\n')
print('Added worksheets and reinforcement for two published movies.')
