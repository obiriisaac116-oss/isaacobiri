#!/usr/bin/env python3
"""Site checks: local references exist, image budget, manifest icons exist.
Run locally or in CI. Exits non-zero on failure."""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
failures = []

# 1) Local href/src refs in HTML exist (query/fragment stripped, documents/ skipped: private, git-ignored)
for page in ['index.html', 'cv.html', 'project.html', 'admin.html', '404.html']:
    text = (ROOT / page).read_text(encoding='utf-8')
    for ref in re.findall(r'(?:href|src)="([^"]+)"', text):
        if ref.startswith(('http://', 'https://', 'mailto:', 'tel:', 'data:', '#')) or '${' in ref:
            continue
        path = ref.split('?')[0].split('#')[0]
        if not path or path.startswith('documents/'):
            continue
        if not (ROOT / path).exists():
            failures.append(f'{page}: missing local ref {ref}')

# 2) Images referenced in site-data.js exist and respect the size budget
data_text = (ROOT / 'site-data.js').read_text(encoding='utf-8')
for img in sorted(set(re.findall(r'"(images/[^"]+)"', data_text))):
    f = ROOT / img
    if not f.exists():
        failures.append(f'site-data.js: missing image {img}')
    elif f.stat().st_size > 350_000:
        failures.append(f'site-data.js: {img} is {f.stat().st_size//1024}KB (>350KB budget) — downscale it')

# 3) Manifest icons + referenced assets exist
manifest = json.loads((ROOT / 'manifest.webmanifest').read_text(encoding='utf-8'))
for icon in manifest.get('icons', []):
    if not (ROOT / icon['src']).exists():
        failures.append(f"manifest: missing icon {icon['src']}")
for shot in manifest.get('screenshots', []):
    if not (ROOT / shot['src']).exists():
        failures.append(f"manifest: missing screenshot {shot['src']}")

# 4) No inline event handlers on public pages (CSP script-src 'self' depends on this)
for page in ['index.html', 'cv.html', 'project.html']:
    text = (ROOT / page).read_text(encoding='utf-8')
    if re.search(r'\son(click|error|load)=', text):
        failures.append(f'{page}: inline event handler found (move to JS listeners)')

if failures:
    print('FAIL')
    for f in failures:
        print(' -', f)
    sys.exit(1)
print('All site checks passed.')
