"""Regression tests for the non-destructive static rebuild helpers."""
import tempfile
import unittest
from pathlib import Path
from site_build_utils import BASE, add_metadata, update_sitemap

class BuildUtilsTest(unittest.TestCase):
    def test_sitemap_preserves_existing_public_links(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for path in ('index.html', 'oge-2027/trainers/example.html', 'catalog/new/index.html',
                         'admin/index.html', 'cabinet/index.html', 'downloads/original.html',
                         'vpr/diagnostics/test-key.html', 'hidden/index.html'):
                p = root / path
                p.parent.mkdir(parents=True, exist_ok=True)
                robots = '<meta name="robots" content="noindex,follow">' if path.startswith('hidden/') else ''
                p.write_text('<html><head><title>Test</title>'+robots+'</head><body></body></html>')
            initial = update_sitemap(root, ['index.html', 'oge-2027/trainers/example.html'])
            self.assertEqual(len(initial), 2)
            result = update_sitemap(root, ['catalog/new/index.html', 'admin/index.html',
                                            'cabinet/index.html', 'downloads/original.html',
                                            'vpr/diagnostics/test-key.html', 'hidden/index.html',
                                            'does-not-exist.html'])
            self.assertEqual(set(result), set(initial) | {BASE+'catalog/new/'})
            self.assertEqual(result, update_sitemap(root, []))

    def test_sitemap_discovers_new_material_landings_without_inventory_refresh(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for path, robots in (
                ('materials/new/index.html', ''),
                ('materials/private/index.html', '<meta name="robots" content="noindex">'),
                ('materials/new/teacher-key.html', ''),
                ('downloads/new/index.html', ''),
            ):
                target = root / path
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text('<head><title>Test</title>'+robots+'</head>')
            self.assertEqual(update_sitemap(root, []), [BASE+'materials/new/'])
            self.assertEqual(update_sitemap(root, []), [BASE+'materials/new/'])

    def test_metadata_keeps_body_and_existing_description(self):
        original = '<html><head><title>Правило &amp; пример</title><meta name="description" content="Точное описание"></head><body><script>let n=1;</script></body></html>'
        new = add_metadata(original, 'vpr/trainers/5.html')
        self.assertEqual(original.split('</head>')[1], new.split('</head>')[1])
        self.assertIn('property="og:description" content="Точное описание"', new)
        self.assertIn('assets/covers/trainer-tablet-pastel.webp', new)
        self.assertEqual(new, add_metadata(new, 'vpr/trainers/5.html'))

if __name__ == '__main__':
    unittest.main()
