"""Validate published archive originals, catalogue IDs and preserved routes."""
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / 'data/lesson-archive-2026-2027.json').read_text())
materials = json.loads((root / 'data/materials.json').read_text())
by_id = {m['id']: m for m in materials}
assert len(by_id) == len(materials), 'Duplicate catalogue ID'
for original in manifest['originals']:
    path = root / original['path']
    assert path.is_file(), f'Missing original: {path}'
    assert path.stat().st_size == original['bytes'], f'Wrong size: {path}'
    assert hashlib.sha256(path.read_bytes()).hexdigest() == original['sha256'], f'Changed original: {path}'
    card = by_id[original['catalogId']]
    assert original['grade'] in card['grades'], f'Wrong grade: {card["id"]}'
    assert original['path'] in {d['path'] for d in card['downloads']}, f'Unlisted original: {path}'
for old in manifest['previousRoutes']:
    current = by_id[old['id']]
    assert current['url'] == old['url'], f'Changed route: {old["id"]}'
    assert set(old['downloads']) <= {d['path'] for d in current['downloads']}, f'Lost download: {old["id"]}'
for card in materials:
    assert (root / f'catalog/{card["id"]}/index.html').is_file(), f'Missing card: {card["id"]}'
    for relative in [card['url'], card['cover']] + [d['path'] for d in card['downloads']]:
        path = root / relative.split('#')[0]
        assert path.exists(), f'Broken link: {relative}'
print(f'OK: {len(manifest["originals"])} unchanged originals, {len(materials)} cards, {len(manifest["previousRoutes"])} preserved routes.')
