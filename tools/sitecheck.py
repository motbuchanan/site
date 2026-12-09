#!/usr/bin/env python3
"""
SITECHECK v1.0 · Dec 4 2026
Runs on every upload to motbuchanan/site (GitHub Actions, .github/workflows/check.yml)
and can be run by hand: python3 tools/sitecheck.py [repo_folder]

Fails (red X on the commit) when:
  1. any inline <script> in a public page, or any .js file, has a JavaScript syntax error
  2. a page or file it points to is missing (src, href, poster, and the home screen's app cards)
  3. a file is over 25 MB (GitHub's web uploader drops it without saying so)
  4. a page's version stamps disagree (<meta name="build"> vs VC_CFG), or the home screen's four stamps disagree
  5. an em dash shows up in a public page

Warns (still green) when a video is over 20 MB (too big to post).
Pages that are not part of the public site are skipped (see SKIP).
"""
import json, os, re, subprocess, sys, tempfile

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..'))
SKIP = ('.git/', '.github/', 'tools/', 'field-journal-mot/', 'roughcut/', 'measureup/', 'elly/', 'hiddenboard/',
        'lab/dither.html', 'lab/foil-maker.html', 'lab/bird-foil.html', 'about.html', 'links.html',
        'boardgames.html', 'cards.html')
DASH = re.compile(r'—|&mdash;|\\u2014')
errors, warnings = [], []

def rel(p): return os.path.relpath(p, ROOT).replace(os.sep, '/')
def skipped(r): return any(r == s or r.startswith(s) for s in SKIP)

def node_check(code, label):
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as t:
        t.write(code); name = t.name
    try:
        r = subprocess.run(['node', '--check', name], capture_output=True, text=True)
        if r.returncode:
            msg = next((l for l in r.stderr.splitlines() if 'Error' in l), r.stderr.strip()[:200])
            line = re.search(r':(\d+)\n', r.stderr)
            errors.append('%s: JavaScript error%s: %s' % (label, ' near script line ' + line.group(1) if line else '', msg))
    finally:
        os.unlink(name)

def local_target(page, ref):
    ref = ref.split('#')[0].split('?')[0].strip()
    if not ref or re.match(r'^(https?:|mailto:|tel:|data:|blob:|javascript:|about:|//|#)', ref) or '${' in ref or '+' in ref or '{' in ref:
        return None
    base = ROOT if ref.startswith('/') else os.path.dirname(page)
    path = os.path.normpath(os.path.join(base, ref.lstrip('/')))
    if os.path.isdir(path): path = os.path.join(path, 'index.html')
    if not os.path.splitext(path)[1] and not os.path.exists(path) and os.path.exists(path + '.html'):
        path = path + '.html'          # GitHub Pages serves /app/pocket-shark from pocket-shark.html
    return path

pages, jsfiles = [], []
for d, dirs, files in os.walk(ROOT):
    dirs[:] = [x for x in dirs if x not in ('.git',)]
    for f in files:
        p = os.path.join(d, f); r = rel(p)
        size = os.path.getsize(p)
        if size > 25 * 1024 * 1024 and not r.startswith('.git/'):
            errors.append('%s: %.1f MB is over the 25 MB upload limit' % (r, size / 1048576))
        elif f.endswith('.mp4') and size > 20 * 1024 * 1024:
            warnings.append('%s: %.1f MB video is over 20 MB (too big to post)' % (r, size / 1048576))
        if skipped(r): continue
        if f.endswith('.html'): pages.append(p)
        elif f.endswith('.js'): jsfiles.append(p)

for p in jsfiles:
    with open(p, encoding='utf-8', errors='replace') as fh:
        node_check(fh.read(), rel(p))

for p in pages:
    r = rel(p)
    with open(p, encoding='utf-8', errors='replace') as fh:
        s = fh.read()
    # 1. inline scripts
    for i, m in enumerate(re.finditer(r'<script([^>]*)>(.*?)</script>', s, re.S)):
        attrs, code = m.group(1), m.group(2)
        if 'src=' in attrs or not code.strip(): continue
        t = re.search(r'type=["\']([^"\']+)', attrs)
        if t and t.group(1) not in ('text/javascript', 'module', 'application/javascript'): continue
        node_check(code, '%s (script %d)' % (r, i + 1))
    # 2. missing files from markup
    for m in re.finditer(r'''(?<=[\s])(?:src|href|poster)=["']([^"']+)["']''', s):
        target = local_target(p, m.group(1))
        if target and not os.path.exists(target):
            errors.append('%s: points to %s, which is not in the repo' % (r, m.group(1)))
    # 4. version stamps
    meta = re.search(r'<meta name="build" content="([^"]*)"', s)
    vc = re.search(r'window\.VC_CFG=\{v:"([^"]*)"', s)
    if meta and vc and meta.group(1) != vc.group(1):
        errors.append('%s: version stamps disagree: meta build "%s", VC_CFG "%s"' % (r, meta.group(1), vc.group(1)))
    # 5. em dashes
    n = len(DASH.findall(s))
    if n: errors.append('%s: %d em dash%s' % (r, n, '' if n == 1 else 'es'))

# home screen: four stamps and every app card's files
home = os.path.join(ROOT, 'index.html')
if os.path.exists(home):
    s = open(home, encoding='utf-8').read()
    stamps = {
        'meta build': re.search(r'<meta name="build" content="v?([\d.]+)', s),
        'footer tagline': re.search(r'class="tagline">[^<]*?v([\d.]+)', s),
        'Settings badge': re.search(r'id="updBadge">v?([\d.]+)', s),
        'About number': re.search(r'id="verNum">v?([\d.]+)', s),
        'Software Update number': re.search(r'id="verNum2">v?([\d.]+)', s),
    }
    found = {k: (m.group(1) if m else None) for k, m in stamps.items()}
    if len(set(v for v in found.values() if v)) > 1 or None in found.values():
        errors.append('index.html: home version stamps disagree: ' + ', '.join('%s %s' % (k, v) for k, v in found.items()))
    i = s.find('var APPINFO=')
    if i >= 0:
        try:
            info, _ = json.JSONDecoder().raw_decode(s[i + len('var APPINFO='):])
            for key, card in info.items():
                refs = list(card.get('shots', [])) + [x for x in card.get('files', []) if not x.startswith('http')]
                tr = card.get('trailer') or {}
                refs += [x for x in (tr.get('src'), tr.get('poster')) if x]
                if not key.startswith('http'): refs.append(key)
                for ref in refs:
                    target = local_target(home, ref)
                    if target and not os.path.exists(target):
                        errors.append('index.html: the %s card points to %s, which is not in the repo' % (card.get('name', key), ref))
        except ValueError as e:
            errors.append('index.html: APPINFO could not be read (%s)' % e)

print('SITECHECK: %d page(s), %d script file(s) checked' % (len(pages), len(jsfiles)))
for w in warnings: print('WARN  ' + w)
for e in errors: print('FAIL  ' + e)
print('SITECHECK: %d problem(s), %d warning(s)' % (len(errors), len(warnings)))
sys.exit(1 if errors else 0)
