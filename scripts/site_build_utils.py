"""Non-destructive metadata and sitemap helpers for the site generators."""
import html
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit, quote
from xml.etree import ElementTree as ET

BASE = 'https://dolzenkoanna90-hash.github.io/anna-lesson-lab/'
DEFAULT_IMAGE = BASE + 'assets/brand/homepage-preview-desktop.webp'

def page_path(url):
    if not url.startswith(BASE):
        return None
    parts = urlsplit(url)
    if parts.query or parts.fragment:
        return None
    rel = unquote(parts.path[len(urlsplit(BASE).path):])
    if not rel or rel.endswith('/'):
        rel += 'index.html'
    return rel if '..' not in Path(rel).parts and not rel.startswith('/') else None

def public_path(root, rel):
    # The original archive is preserved byte for byte; teacher keys and
    # private entry points are not search landing pages.
    if (not rel or not rel.endswith('.html') or
        rel.startswith(('admin/', 'cabinet/', 'downloads/')) or
        rel.endswith('-key.html') or rel.startswith('google')):
        return False
    file = root / rel
    if not file.is_file():
        return False
    head = file.read_text(encoding='utf-8').split('</head>', 1)[0]
    return not bool(re.search(r'<meta\b[^>]*\bname=["\']robots["\'][^>]*\bcontent=["\'][^"\']*noindex', head, re.I))

def update_sitemap(root, paths):
    target = root / 'sitemap.xml'
    previous = set()
    if target.exists():
        previous = {node.text for node in ET.parse(target).iter()
                    if node.tag.endswith('}loc') and node.text}
    candidates = set(paths)
    # New standalone material landings can be published between inventory refreshes.
    candidates.update(p.relative_to(root).as_posix()
                      for p in (root / 'materials').glob('*/index.html'))
    candidates.update(p for u in previous if (p := page_path(u)))
    urls = sorted({BASE + quote(p[:-10] if p.endswith('index.html') else p, safe='/')
                   for p in candidates if public_path(root, p)})
    target.write_text('<?xml version="1.0" encoding="UTF-8"?>\n'
                      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                      + ''.join('<url><loc>' + html.escape(u) + '</loc></url>' for u in urls)
                      + '</urlset>\n', encoding='utf-8')
    return urls

def add_metadata(source, path):
    """Fill missing fields without changing existing metadata or page body."""
    if '</head>' not in source:
        return source
    head, tail = source.split('</head>', 1)
    match = re.search(r'<title>(.*?)</title>', head, re.S | re.I)
    if not match:
        return source
    title = html.unescape(re.sub('<[^>]+>', '', match.group(1))).strip()
    desc = re.search(r'<meta\b[^>]*\bname=["\']description["\'][^>]*\bcontent=["\']([^"\']*)', head, re.I)
    description = html.unescape(desc.group(1)) if desc else title + ' — бесплатный образовательный материал в Интерактивной мастерской Анны Яковлевны.'
    canonical = BASE + quote(path[:-10] if path.endswith('index.html') else path, safe='/')
    image = BASE + 'assets/covers/trainer-tablet-pastel.webp' if path.startswith('vpr/trainers/') else DEFAULT_IMAGE
    entries = [('name', 'description', description), ('property', 'og:title', title),
               ('property', 'og:description', description), ('property', 'og:url', canonical),
               ('property', 'og:type', 'website'), ('property', 'og:image', image),
               ('name', 'twitter:card', 'summary_large_image')]
    extra = ''
    if not re.search(r'<link\b[^>]*\brel=["\']canonical["\']', head, re.I):
        extra += '<link rel="canonical" href="' + html.escape(canonical, quote=True) + '">'
    for attr, key, value in entries:
        if not re.search(r'<meta\b[^>]*\b' + attr + r'=["\']' + re.escape(key) + r'["\']', head, re.I):
            extra += f'<meta {attr}="{key}" content="{html.escape(value, quote=True)}">'
    return head + extra + '</head>' + tail
