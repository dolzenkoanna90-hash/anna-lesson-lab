# -*- coding: utf-8 -*-
"""One-time import from the existing homepage; never overwrites the registry."""
import json,re
from pathlib import Path
from html.parser import HTMLParser
ROOT=Path(__file__).resolve().parents[1]
class Cards(HTMLParser):
 def __init__(self):super().__init__();self.cards=[];self.cur=None;self.field=None
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if t=='article' and 'game-grid' in a.get('class',''):self.cur={'id':a.get('id'),'links':[],'texts':[],'cover':None}
  if not self.cur:return
  if t=='img' and not self.cur['cover']:self.cur['cover']=a.get('src')
  if t=='a':self.cur['links'].append({k:v for k,v in a.items() if k in ['href','download']})
  if t in ['h3','p']:self.field=t;self.cur['texts'].append([t,a.get('class',''),''])
 def handle_data(self,d):
  if self.cur and self.field:self.cur['texts'][-1][2]+=d
 def handle_endtag(self,t):
  if t==self.field:self.field=None
  if t=='article' and self.cur:self.cards.append(self.cur);self.cur=None
def plain(s):
 s=re.sub(r'<(script|style)\b[^>]*>.*?</\1>','',s,flags=re.S|re.I)
 return re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',s)).strip()
def item(id,title,subject,grades,topic,kind,url,cover,description,downloads=None,**kw):
 return dict(id=id,title=title,subject=subject,grades=grades,topic=topic,kind=kind,url=url,cover=cover,description=description,downloads=downloads or [],authors=[],works=[],keywords=[],library=False,offline='Сведения об автономной версии приведены на странице материала.',goal=description,instructions=['Откройте материал и выберите нужный раздел.','Обсудите с учениками ход решения и объяснение ответа.'],updatedAt=None,sourceCommit='a5af34aa1806d619de7d0abbd8efa1c638b6eefb',**kw)
def file(path,label=None):return {'path':path,'label':label or 'Скачать '+path.rsplit('.',1)[-1].upper()}
out=ROOT/'data/materials.json'
if out.exists():raise SystemExit('Registry exists; edit it directly instead of importing again.')
p=Cards();p.feed((ROOT/'index.html').read_text());data=[]
topics={'sud-nad-chatskim-9':'Горе от ума','ustny-rasskaz-5':'Развитие речи','snowman-orthography-5':'Орфография','ice-gifts-24':'Морфемика и орфография','mumu-usadba-5':'Муму','word-keepers-6':'Лексика','lexikon-keeper-5':'Лексика и фразеология','slovoobrazovatelnaya-laboratoriya-6':'Словообразование','night-before-christmas-5':'Ночь перед Рождеством','bunny-game':'Творчество Пушкина','fairy-game':'Сказки Пушкина','folklore-6':'Фольклор','styles-6':'Стили речи','syntax-detective-game':'Синтаксис','morfemika-game':'Морфемика','oge':'Подготовка к ОГЭ','lexical-detective':'Лексика'}
descriptions={'sud-nad-chatskim-9':'Ролевая игра по комедии «Горе от ума»: роли, литературные улики, бланк вердикта, ключи и критерии.','ustny-rasskaz-5':'Сюжетные картинки, план урока, лист ученика, ключи и интерактивная тренировка.','snowman-orthography-5':'Разгадайте слова с орфограммами в приставках и корнях и соберите снеговика.','ice-gifts-24':'Вставляйте пропущенные буквы, помогайте пингвину расколоть лёд и открыть подарки.','mumu-usadba-5':'Исследуйте усадьбу, восстановите события рассказа и обсудите судьбы героев.','word-keepers-6':'Отличайте архаизмы от историзмов и исследуйте изменения словарного состава языка.','lexikon-keeper-5':'Исследуйте волшебный архив слов и пройдите лексический маршрут своего класса.','slovoobrazovatelnaya-laboratoriya-6':'Исследуйте способы образования слов и объясняйте свой выбор.','night-before-christmas-5':'Литературная экспедиция по всей повести Гоголя: герои, события, причины поступков и смысл финала.','bunny-game':'Повторите «Дубровского», «Узника», «Зимнюю дорогу» и «Песнь о вещем Олеге».','fairy-game':'Повторите сказки «О мёртвой царевне…», «О царе Салтане…» и «О рыбаке и рыбке».','folklore-6':'Интерактивная практика по фольклору с памяткой и проверкой.','styles-6':'Памятка и интерактивные задания по стилям речи.','syntax-detective-game':'Находите подлежащее и сказуемое, разбирайте предложения и объясняйте выбор.','morfemika-game':'Исследуйте состав слова в сказочном морфемном приключении.','oge':'Авторские тренировочные вопросы, объяснения и работа над ошибками.','lexical-detective':'Находите значение слова в контексте, различайте архаизмы, историзмы и неологизмы.'}
for c in p.cards:
 links=[a for a in c['links'] if a.get('href')];url=links[0]['href']
 id=c['id'] or ('oge' if url.startswith('oge-2027') else 'lexical-detective')
 if id not in topics:continue
 eyebrow=next((x[2] for x in c['texts'] if x[1]=='eyebrow'),'');title=next(x[2] for x in c['texts'] if x[0]=='h3')
 subject='Литература' if 'Литература' in eyebrow else 'Русский язык'
 grades=[5,6] if '5–6' in eyebrow else [5] if '5 класс' in eyebrow else [6] if '6 класс' in eyebrow else [9] if '9 класс' in eyebrow else []
 if id in ['folklore-6','styles-6','lexical-detective']:grades=[6]
 if id=='folklore-6':subject='Литература'
 if id=='oge':grades=[9];title='Навигатор ОГЭ-2027'
 if id=='lexical-detective':title='Лексический детектив'
 kind='Тренажёр' if id in ['folklore-6','styles-6','lexical-detective'] else 'Материалы ОГЭ' if id=='oge' else 'Комплект для урока' if id=='ustny-rasskaz-5' else 'Интерактивная игра'
 d=item(id,title,subject,grades,topics[id],kind,url,c['cover'],descriptions[id],[file(a['href']) for a in links if 'download'in a])
 if d['downloads']:d['offline']='Скачайте '+('ZIP, распакуйте архив и откройте HTML в браузере.' if any(a['path'].endswith('.zip') for a in d['downloads']) else 'HTML и откройте его в браузере. На мобильном устройстве используйте браузер с поддержкой JavaScript.')
 if id=='sud-nad-chatskim-9':d.update(library=True,minutes=12,authors=['А. С. Грибоедов'],works=['Горе от ума'],instructions=['Разделите класс на обвинение, защиту и присяжных.','Найдите реплики из действия II, явления 2.','Обоснуйте вывод цитатами и заполните бланк вердикта.'],offline='Сценарий можно сохранить через меню печати браузера в PDF. Прямого PDF-файла на сайте нет.')
 if id=='ustny-rasskaz-5':d.update(library=True,minutes=45)
 if id in ['bunny-game','fairy-game']:d['authors']=['А. С. Пушкин'];d['works']=['Дубровский','Узник','Зимняя дорога','Песнь о вещем Олеге'] if id=='bunny-game' else ['Сказка о мёртвой царевне и о семи богатырях','Сказка о царе Салтане','Сказка о рыбаке и рыбке']
 if id=='mumu-usadba-5':d.update(authors=['И. С. Тургенев'],works=['Муму'])
 if id=='night-before-christmas-5':d.update(authors=['Н. В. Гоголь'],works=['Ночь перед Рождеством'],minutes=25)
 data.append(d)
add=[
 item('ustny-plan','Устный рассказ: план урока и задания','Русский язык',[5],'Развитие речи','Конспект урока','materials/ustny-rasskaz-5/Plan_uroka.html','materials/ustny-rasskaz-5/Kartinki_dlya_rasskaza.jpg','Урок развития речи по сюжету «Один зонт на двоих», ученический лист и ответы.',[file('materials/ustny-rasskaz-5/Plan_uroka_45_min_i_zadaniya.docx'),file('materials/ustny-rasskaz-5/Plan_uroka.html')],minutes=45),
 item('pushkin-memo','Сказки Пушкина: памятка и ответы','Литература',[5],'Сказки Пушкина','Памятка','downloads/pushkin-fairy-tales-5.pdf','assets/fairy/fairy-tales-cover.jpg','Памятка с ответами и рекомендациями к игре «Зайчик в сказках Пушкина».',[file('downloads/pushkin-fairy-tales-5.pdf')]),
 item('gogol-teacher','Ночь перед Рождеством: инструкция учителю','Литература',[5],'Ночь перед Рождеством','Методические рекомендации','games/night-before-christmas-5-teacher.html','assets/covers/night-before-christmas-5.svg','Подготовка, работа с командами, оценивание и ключи к литературной игре.',[file('games/night-before-christmas-5-teacher.html'),file('games/night-before-christmas-5-keys.html','Ключи и критерии HTML')]),
 item('frazeologizmy-oge','Фразеологизмы в контексте','Русский язык',[9],'Фразеология','Материалы ОГЭ','oge-2027/trainers/frazeologizmy-01.html','assets/covers/oge-2027-study.webp','Авторские задания на понимание значения фразеологизма и его границ в тексте.',[file('oge-2027/trainers/frazeologizmy-01.html')],taskCount=15),
 item('trainer-builder','Конструктор тренажёров','Русский язык',[5,6,7,8,9],'Инструменты учителя','Инструмент','trainer-builder/','assets/covers/trainer-workshop.webp','Создавайте HTML-тренажёры из собственных заданий.'),
 item('prompt-builder','Конструктор промптов для урока','Русский язык',[5,6,7,8,9],'Нейросети в образовании','Авторские промпты','prompt-builder/','assets/covers/prompt-workspace-photo.webp','Составьте запрос для нейросети с учётом предмета, класса, темы и формата результата.'),
 item('prompts','Проверка и создание учебных материалов с ИИ','Русский язык',[5,6,7,8,9],'Нейросети в образовании','Авторские промпты','index.html#prompts','assets/covers/prompt-dialog-pastel.webp','Авторские запросы для подготовки содержания и проверки HTML-тренажёра.'),
 item('trainer-demo','Как создать мини-тренажёр','Русский язык',[5,6,7,8,9],'Инструменты учителя','Обучающее видео','assets/create-trainer-demo.mp4','assets/covers/trainer-workspace-photo.webp','Видеодемонстрация ввода вопроса, выбора ответа, проверки и скачивания HTML.',[file('assets/create-trainer-demo.mp4')]),
 item('trainer-example','Мой лексический тренажёр: пример HTML','Русский язык',[6],'Лексика','Тренажёр','examples/moy-trenazher.html','assets/covers/lexical-mystery.webp','Скачиваемый пример лексического мини-тренажёра.',[file('examples/moy-trenazher.html')]),
 item('ryzhiy','Рыжий нарушитель','Русский язык',[6],'Приставки ПРЕ- и ПРИ-','МультУроки','multuroki/#ryzhiy','multuroki/media/ryzhiy.webp','Обсудите неполноту действия в словах «приоткрыть» и «приподнять».',[file('multuroki/media/ryzhiy.mp4')]),
 item('zamok','Замок на странице','Русский язык',[5,6],'Ударение и значение слова','МультУроки','multuroki/#zamok','multuroki/media/zamok.webp','Обсудите, как ударение различает за́мок и замо́к.',[file('multuroki/media/zamok.mp4')])]
for a in add:
 if a['kind'] in ['Конспект урока','Памятка','Методические рекомендации','Авторские промпты']:a['library']=True
data+=add
for path in sorted((ROOT/'spotlight-2').glob('*.html')):
 if path.name in ['index.html','part1.html','part2.html']:continue
 s=path.read_text();title=re.search(r'<title>(.*?)</title>',s,re.S).group(1).split('·')[0].strip()
 data.append(item('spotlight-'+path.stem,title,'Английский язык',[2],'Spotlight 2','Интерактивные карточки',str(path.relative_to(ROOT)),'assets/covers/trainer-tablet-pastel.webp','Слова и упражнения из существующего раздела «Моя английская копилка».'))
for d in data:
 d['keywords']=[d['topic'],d['subject'],*d['authors'],*d['works']]
out.parent.mkdir(exist_ok=True);out.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print('Created registry:',len(data))
