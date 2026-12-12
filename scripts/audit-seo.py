#!/usr/bin/env python3
"""Check static SEO metadata and local sitemap targets without external dependencies."""
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote
from xml.etree import ElementTree as ET
ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://dolzenkoanna90-hash.github.io/anna-lesson-lab/'
class Metadata(HTMLParser):
    def __init__(self):
        super().__init__(); self.fields = {}; self.done = False
    def handle_starttag(self, tag, attrs):
        if self.done: return
        attrs = dict(attrs)
        if tag == 'body': self.done = True
        if tag == 'meta': self.fields[attrs.get('name', attrs.get('property', ''))] = attrs.get('content', '')
        if tag == 'link' and attrs.get('rel') == 'canonical': self.fields['canonical'] = attrs.get('href', '')
def local_target(url):
    path = unquote(urlparse(url).path.removeprefix('/anna-lesson-lab/'))
    target = ROOT / path
    return target / 'index.html' if url.endswith('/') else target
errors = []; checked = 0
for file in sorted(ROOT.rglob('*.html')):
    source = file.read_text()
    if source.startswith('google-site-verification:'): continue
    parser = Metadata(); parser.feed(source); checked += 1
    for key in ('description', 'canonical', 'og:title', 'og:description', 'og:url', 'og:type', 'og:image'):
        if not parser.fields.get(key): errors.append(f'{file.relative_to(ROOT)}: missing {key}')
    for key in ('canonical', 'og:image'):
        value = parser.fields.get(key, '')
        if value.startswith(BASE) and not local_target(value).is_file(): errors.append(f'{file.relative_to(ROOT)}: missing target {value}')
ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
urls = [e.text for e in ET.parse(ROOT / 'sitemap.xml').findall('.//s:loc', ns)]
if len(urls) != len(set(urls)): errors.append('Duplicate sitemap URLs')
for url in urls:
    if not url.startswith(BASE) or not local_target(url).is_file(): errors.append('Missing sitemap target: ' + url)
    if url in (BASE + 'admin/', BASE + 'cabinet/'): errors.append('Private utility page in sitemap: ' + url)
print(json.dumps({'html_pages': checked, 'sitemap_urls': len(urls), 'errors': errors}, ensure_ascii=False, indent=2))
raise SystemExit(bool(errors))
