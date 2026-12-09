# -*- coding: utf-8 -*-
"""Preserve legacy routes while linking the new platform and adding metadata."""
import json,re,html,runpy
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
BASE='https://dolzenkoanna90-hash.github.io/anna-lesson-lab/'
runpy.run_path(str(ROOT/'scripts/build-sections.py'))
runpy.run_path(str(ROOT/'scripts/build-vpr.py'))
p=ROOT/'index.html';s=p.read_text()
if 'platform-search-home' not in s:
 s=s.replace('<a href="#series">Направления</a>','<a href="catalog/">Каталог</a>',1)
 s=s.replace('<div class="nav-popover">','<div class="nav-popover"><a href="catalog/">Умный каталог материалов</a><a href="library/">Методическая копилка</a><a href="vpr/">Навигатор ВПР · 5–8 классы</a><a href="cabinet/">Мой кабинет</a><a href="about/">Об авторе и сотрудничестве</a><a href="feedback/">Отзывы и предложения</a>',1)
 s=s.replace('href="#games">Открыть игры','href="catalog/">Открыть каталог',1)
 s=s.replace('href="#ustny-rasskaz-5"><span class="series-tile-copy">','href="library/"><span class="series-tile-copy">',1)
 s=s.replace('Популярные <em>разработки</em>','Для вашего <em>урока</em>',1)
 s=s.replace('href="#games">Весь каталог','href="catalog/">Весь каталог',1)
 quick='''<section id="platform-search-home" class="shell section" aria-labelledby="platform-search-title"><div style="padding:24px;border:1px solid #d5deea;border-radius:24px;background:#e8f1fb"><p class="eyebrow">Материал для вашего урока</p><h2 id="platform-search-title">Найдите нужное <em>за несколько кликов</em></h2><form action="catalog/" method="get" style="display:flex;flex-wrap:wrap;gap:12px;align-items:end"><label style="display:grid;gap:6px;flex:1;min-width:210px">Тема или произведение<input style="font:inherit;padding:12px;border:1px solid #abbdd3;border-radius:12px;min-height:44px;width:100%" type="search" name="q" placeholder="Пушкин, орфография, устный рассказ"></label><label style="display:grid;gap:6px">Класс<select style="font:inherit;padding:12px;border:1px solid #abbdd3;border-radius:12px;min-height:44px" name="grade"><option value="">Все</option><option>5</option><option>6</option><option>7</option><option>8</option><option>9</option></select></label><button class="button" type="submit">Найти материалы →</button></form><div class="actions" style="margin-top:16px"><a class="button outline" href="library/">Методическая копилка</a><a class="button outline" href="catalog/?favorites=1">Избранное</a><a class="button outline" href="vpr/">ВПР · 5–8 классы</a><a class="button outline" href="cabinet/">План уроков</a></div></div></section>'''
 start=s.index('<section class="shell bento-series');s=s[:start]+quick+s[start:]
 target='<div class="game-cards-rows" aria-label="Игры и готовые комплекты к урокам">'
 s=s.replace(target,'<p><a class="button" href="catalog/">Каталог с поиском и фильтрами →</a></p><details class="legacy-games-fold"><summary style="cursor:pointer;min-height:44px;padding:12px 0">Посмотреть игры на этой странице</summary>'+target,1)
 start=s.index('<section id="games"');end=s.index('</section>',start);s=s[:end]+'</details>'+s[end:]
 s=s.replace('</body>','<script defer src="assets/platform/home.js"></script></body>')
 s=s.replace('<footer class="shell">','<footer class="shell"><div><a href="about/">Об авторе</a> · <a href="feedback/">Обратная связь</a> · <a href="privacy/">О данных</a></div>',1)
p.write_text(s)
# Material passports link back to the existing movies and provide independent shareable URLs.
p=ROOT/'multuroki/index.html';s=p.read_text()
if 'catalog/ryzhiy' not in s:
 s=s.replace('<h2 id="ryzhiy-title">','<p><a href="../catalog/ryzhiy/">Паспорт выпуска, QR-код и материалы →</a></p><h2 id="ryzhiy-title">')
 s=s.replace('<h2 id="zamok-title">','<p><a href="../catalog/zamok/">Паспорт выпуска, QR-код и материалы →</a></p><h2 id="zamok-title">')
p.write_text(s)
# Add accurate generic descriptions based on each existing page title. Do not edit game logic.
inventory=json.loads((ROOT/'repository-inventory.json').read_text())
paths=set(p for p,size in inventory if p.endswith('.html'))|set(str(p.relative_to(ROOT)) for base in ['multuroki/practice','multuroki/worksheets'] for p in (ROOT/base).rglob('*.html'))
for path in sorted(paths):
 p=ROOT/path
 if not p.exists():continue
 s=p.read_text();title=re.search(r'<title>(.*?)</title>',s,re.S|re.I)
 if not title:continue
 title=html.unescape(re.sub('<[^>]+>','',title.group(1))).strip();canonical=BASE+(path[:-10] if path.endswith('index.html') else path)
 add=''
 if not re.search(r'<link[^>]+rel=[\"\x27]canonical',s,re.I):add+='<link rel="canonical" href="'+canonical+'">'
 if not re.search(r'<meta[^>]+name=[\"\x27]description',s,re.I):add+='<meta name="description" content="'+html.escape(title+' — бесплатный образовательный материал в Интерактивной мастерской Анны Яковлевны.',quote=True)+'">'
 if 'property="og:title"' not in s:add+='<meta property="og:title" content="'+html.escape(title,quote=True)+'">'
 if 'property="og:url"' not in s:add+='<meta property="og:url" content="'+canonical+'">'
 if 'property="og:type"' not in s:add+='<meta property="og:type" content="website">'
 s=s.replace('</head>',add+'</head>',1);p.write_text(s)
allpaths=paths|set(str(p.relative_to(ROOT)) for base in ['catalog','library','about','feedback','vpr','privacy'] for p in (ROOT/base).rglob('*.html'))
urls=sorted(set(BASE+(p[:-10] if p.endswith('index.html') else p) for p in allpaths))
(ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+html.escape(u)+'</loc></url>' for u in urls)+'</urlset>\n')
# Seed the permitted identifiers, without resetting any existing counter.
registry=json.loads((ROOT/'data/materials.json').read_text());q=lambda x:"'"+x.replace("'","''")+"'"
seed='\n-- BEGIN GENERATED REGISTRY\n'+''.join('insert into public.platform_materials(id,kind) values('+q(m['id'])+','+q(m['kind'])+') on conflict(id) do update set kind=excluded.kind;\n' for m in registry)
seed+=''.join('insert into platform_private.counter_registry(counter_key,material_id) values('+q('download:'+d['path'])+','+q(m['id'])+') on conflict(counter_key) do nothing;\n' for m in registry for d in m['downloads'])+'-- END GENERATED REGISTRY\n'
p=ROOT/'supabase/migrations/20261209_platform.sql';sql=p.read_text();sql=re.sub(r'\n-- BEGIN GENERATED REGISTRY.*?-- END GENERATED REGISTRY\n','',sql,flags=re.S);p.write_text(sql.replace('commit;',seed+'commit;'))
print('Linked homepage, preserved legacy routes, updated metadata and sitemap:',len(urls),'URLs')
