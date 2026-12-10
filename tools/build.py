#!/usr/bin/env python3
"""December 11 deck kit: check, preview and assemble.

Standard library only. Run from anywhere.

  python3 build.py check    REPO_DIR            # list problems in presentation.html + notes.md
  python3 build.py preview  REPO_DIR [OUT.html] # one self-contained file to look at (kit, notes, pictures inlined)
  python3 build.py assemble OUT_DIR PART...     # the final deck: PART is REPO_DIR or REPO_DIR:file.html:notes.md

A part is presentation.html with its notes in notes.md, in the repo's top folder.
Pictures live in persona/ and diagrams/, videos in recordings/.
"""
import base64, html, mimetypes, os, re, shutil, sys

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TYPES = ['title', 'walk-in', 'timeline', 'divider', 'question', 'own-question', 'persona', 'video', 'statement',
         'then-now', 'points', 'diagram', 'photo', 'principles', 'all15', 'end']
ALLOWED_CLASSES = {'cg', 'en', 'accent', 'kicker', 'then', 'now'}
VIDEO_LIMIT = 25 * 1024 * 1024
PREFIXES = {'ID', 'CD', 'RP', 'RG', 'FS', 'NV', 'DR', 'WB', 'GM'}
REC_NAME = re.compile(r'^([A-Z]{2})-(\d+)-[a-z0-9_]+(?:-[a-z0-9_]+)*\.(mov|mp4|m4v)$')

SECTION_RE = re.compile(r'<section\b([^>]*)>(.*?)</section>', re.S | re.I)
ATTR_RE = lambda name: re.compile(r'\b' + re.escape(name) + r'\s*=\s*"([^"]*)"', re.I)
SRC_RE = re.compile(r'(<(?:img|video|source)\b[^>]*?\bsrc\s*=\s*")([^"]+)(")', re.I)


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def attr(tag_attrs, name, default=None):
    m = ATTR_RE(name).search(tag_attrs)
    return html.unescape(m.group(1)) if m else default


def parse_part(repo, file='presentation.html', notes='notes.md'):
    path = os.path.join(repo, file)
    if not os.path.exists(path):
        sys.exit('No %s in %s' % (file, repo))
    doc = read(path)
    body = re.search(r'<body\b([^>]*)>', doc, re.I)
    body_attrs = body.group(1) if body else ''
    main = re.search(r'<main\b[^>]*>(.*)</main>', doc, re.S | re.I)
    inner = main.group(1) if main else ''
    sections = [(m.group(1), m.group(2)) for m in SECTION_RE.finditer(inner)]
    notes_path = os.path.join(repo, notes)
    notes_md = read(notes_path) if os.path.exists(notes_path) else None
    return {'repo': repo, 'file': file, 'doc': doc, 'body_attrs': body_attrs, 'inner': inner,
            'sections': sections, 'notes_md': notes_md, 'notes_file': notes}


def parse_notes(md):
    out, cur = [], None
    for line in (md or '').replace('\r', '').split('\n'):
        m = re.match(r'^##\s+(.*)$', line)
        if m:
            cur = {'head': m.group(1).strip(), 'body': []}
            out.append(cur)
        elif cur is not None and not re.match(r'^\s*<!--.*-->\s*$', line):
            cur['body'].append(line)
    return [{'head': n['head'], 'text': '\n'.join(n['body']).strip()} for n in out]


def check(part):
    """Return a list of problems, in plain words."""
    p, repo = [], part['repo']
    doc = part['doc']
    if re.search(r'<style\b', doc, re.I):
        p.append('The file has a <style> block. Remove it: the look comes from the kit only.')
    if re.search(r'\sstyle\s*=', part['inner'], re.I):
        p.append('Some slides have style="…". Remove it: the kit ignores it.')
    if re.search(r'<script\b', part['inner'], re.I):
        p.append('There is a <script> inside the slides. Remove it.')
    if 'mne-2026-deck-kit' not in doc:
        p.append('The file does not load the kit (kit.css and kit.js from mne-2026-deck-kit). Copy the <head> from the starter file.')
    if not part['sections']:
        p.append('No slides found. Each slide is a <section data-type="…"> inside <main id="deck">.')
    for i, (a, body) in enumerate(part['sections'], 1):
        t = attr(a, 'data-type', '')
        if t not in TYPES:
            p.append('Slide %d: unknown type "%s". Use one of: %s.' % (i, t, ', '.join(TYPES)))
        if t == 'question':
            try:
                n = int(attr(a, 'data-principle', ''))
                assert 1 <= n <= 15
            except Exception:
                p.append('Slide %d: a question slide needs data-principle="1" to "15".' % i)
        if t in ('question', 'own-question') and 'class="cg"' not in body:
            p.append('Slide %d: the question in Crnogorski is missing (<p class="cg">).' % i)
        if t == 'persona' and '<h2' not in body:
            p.append('Slide %d: the persona needs a name in <h2>.' % i)
        if t == 'points' and body.count('<li') > 5:
            p.append('Slide %d: %d points. Five at most: split the slide.' % (i, body.count('<li')))
        for cls in re.findall(r'class\s*=\s*"([^"]*)"', body):
            bad = [c for c in cls.split() if c not in ALLOWED_CLASSES]
            if bad:
                p.append('Slide %d: class "%s" is not in the kit. Use only: %s.' % (i, ' '.join(bad), ', '.join(sorted(ALLOWED_CLASSES))))
        for m in SRC_RE.finditer(body):
            src = m.group(2)
            if re.match(r'^(https?:|data:)', src):
                if src.startswith('http'):
                    p.append('Slide %d: %s is on the internet. Put the file in the repo and link to it there.' % (i, src))
                continue
            f = os.path.join(repo, src)
            if not os.path.exists(f):
                p.append('Slide %d: %s is not in the repo yet.' % (i, src))
            elif src.lower().endswith(('.mov', '.mp4', '.m4v', '.webm')) and os.path.getsize(f) > VIDEO_LIMIT:
                p.append('Slide %d: %s is over 25 MB. Record a shorter one.' % (i, src))
    rec_dir = os.path.join(repo, 'recordings')
    used = set(m.group(2) for _, b in part['sections'] for m in SRC_RE.finditer(b))
    for other in os.listdir(repo):
        if other.endswith('.html') and other != part['file'] and other != 'preview.html':
            used |= set(m.group(2) for m in SRC_RE.finditer(read(os.path.join(repo, other))))
    if os.path.isdir(rec_dir):
        for f in sorted(os.listdir(rec_dir)):
            if f.startswith('.') or f.lower().endswith('.md'):
                continue
            m = REC_NAME.match(f)
            if f == 'outro.mp4' or f == 'outro.mov':
                pass
            elif not m or m.group(1) not in PREFIXES:
                p.append('recordings/%s: rename it. Use PREFIX-number-words, like ID-1-confirm-address.mov: '
                         'your service prefix (%s), a number, then a few lowercase words with hyphens, no spaces.' % (f, ', '.join(sorted(PREFIXES))))
            if 'recordings/' + f not in used:
                p.append('recordings/%s is in the repo but on no slide.' % f)
    notes = parse_notes(part['notes_md']) if part['notes_md'] is not None else None
    if notes is None:
        p.append('There is no %s. Every slide needs speaker notes.' % part['notes_file'])
    else:
        n, s = len(notes), len(part['sections'])
        if n != s:
            p.append('%s has %d slide headings (## …), the file has %d slides. One heading per slide, in order.' % (part['notes_file'], n, s))
        for i, nt in enumerate(notes, 1):
            m = re.match(r'(\d+)', nt['head'])
            if m and int(m.group(1)) != i:
                p.append('Notes heading "%s" should be number %d.' % (nt['head'], i))
            if not nt['text'] or re.fullmatch(r'\[.*\]', nt['text'], re.S):
                p.append('Slide %d: the notes are still the placeholder. Write what the speaker says.' % i)
    return p


def data_uri(path):
    mt = mimetypes.guess_type(path)[0] or 'application/octet-stream'
    if path.endswith('.svg'):
        mt = 'image/svg+xml'
    with open(path, 'rb') as f:
        return 'data:%s;base64,%s' % (mt, base64.b64encode(f.read()).decode())


IMG_SVG_RE = re.compile(r'<img\b[^>]*?\bsrc\s*=\s*"([^"]+\.svg)"[^>]*>', re.I)


def inline_svgs(body, repo):
    """Diagram SVGs go into the page as <template data-k-svg>, so the kit can light up their arrows.
    The picture still works if the kit can't: it falls back to the image."""
    def sub(m):
        src = m.group(1)
        f = os.path.join(repo, src)
        if re.match(r'^(https?:|data:)', src) or not os.path.exists(f):
            return m.group(0)
        svg = read(f)
        svg = re.sub(r'<\?xml[^>]*\?>|<!DOCTYPE[^>]*>|<!--.*?-->', '', svg, flags=re.S)
        svg = re.sub(r'<script\b.*?</script>', '', svg, flags=re.S | re.I)
        svg = re.sub(r'\son\w+\s*=\s*"[^"]*"', '', svg)
        return '<template data-k-svg>%s</template>' % svg.strip()
    return IMG_SVG_RE.sub(sub, body)


def kit_inline(fonts_inline):
    css = read(os.path.join(KIT, 'kit.css'))
    if fonts_inline:
        css = re.sub(r'url\((fonts/[^)]+)\)', lambda m: 'url(%s)' % data_uri(os.path.join(KIT, m.group(1))), css)
    js = read(os.path.join(KIT, 'kit.js'))
    return '<style data-kit>\n%s\n</style>' % css, '<script>\n%s\n</script>' % js.replace('</script', '<\\/script')


def with_notes(sections, notes_md):
    notes = parse_notes(notes_md)
    out = []
    for i, (a, body) in enumerate(sections):
        text = notes[i]['text'] if i < len(notes) else ''
        a = re.sub(r'\sdata-notes\s*=\s*"[^"]*"', '', a)
        a += ' data-notes="%s"' % html.escape(text, quote=True)
        out.append((a, body))
    return out


def page(title, body_attrs, sections_html, head_extra, script):
    return ('<!DOCTYPE html>\n<html lang="sr-Latn-ME">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>%s</title>\n%s\n</head>\n'
            '<body%s>\n<main id="deck">\n%s\n</main>\n%s\n</body>\n</html>\n') % (html.escape(title), head_extra, body_attrs, sections_html, script)


def preview(part, out):
    css, js = kit_inline(fonts_inline=True)
    secs = with_notes(part['sections'], part['notes_md'] or '')
    repo = part['repo']

    def inline(m):
        src = m.group(2)
        f = os.path.join(repo, src)
        if not re.match(r'^(https?:|data:)', src) and os.path.exists(f) and not src.lower().endswith(('.mov', '.mp4', '.m4v', '.webm')):
            return m.group(1) + data_uri(f) + m.group(3)
        return m.group(0)
    body = '\n'.join('<section%s>%s</section>' % (a, SRC_RE.sub(inline, inline_svgs(b, repo) if attr(a, 'data-type', '') == 'diagram' else b)) for a, b in secs)
    title = re.search(r'<title>(.*?)</title>', part['doc'], re.S)
    doc = page((title.group(1) if title else 'Preview') + ' · preview', part['body_attrs'], body, css, js)
    with open(out, 'w', encoding='utf-8') as f:
        f.write(doc)
    return out


def assemble(out_dir, parts):
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(os.path.join(out_dir, 'fonts'), exist_ok=True)
    for f in os.listdir(os.path.join(KIT, 'fonts')):
        shutil.copy(os.path.join(KIT, 'fonts', f), os.path.join(out_dir, 'fonts', f))
    css, js = kit_inline(fonts_inline=False)
    all_secs, notes_md, problems = [], ['# Presenter notes · December 11\n\nOne heading per slide, in running order.\n'], []
    txt = []
    n = 0
    for part in parts:
        name = os.path.basename(os.path.normpath(part['repo'])).replace('mne-2026-', '')
        tag = name + ('' if part['file'] == 'presentation.html' else '-' + os.path.splitext(part['file'])[0])
        problems += ['[%s] %s' % (tag, x) for x in check(part)]
        team = attr(part['body_attrs'], 'data-team', '')
        who = attr(part['body_attrs'], 'data-speakers', '')
        notes_md.append('\n---\n\n# %s%s\n' % (team or tag, (' · ' + who) if who else ''))
        txt.append('\n' + '=' * 60 + '\n' + ('%s%s' % (team or tag, (' · ' + who) if who else '')).upper() + '\n' + '=' * 60 + '\n')
        pnotes = parse_notes(part['notes_md'] or '')

        def move(m, tag=tag, repo=part['repo']):
            src = m.group(2)
            if re.match(r'^(https?:|data:)', src):
                return m.group(0)
            f = os.path.join(repo, src)
            dest = os.path.join('media', tag, src)
            if os.path.exists(f):
                os.makedirs(os.path.dirname(os.path.join(out_dir, dest)), exist_ok=True)
                shutil.copy(f, os.path.join(out_dir, dest))
            return m.group(1) + dest.replace(os.sep, '/') + m.group(3)

        for i, (a, b) in enumerate(with_notes(part['sections'], part['notes_md'] or '')):
            n += 1
            if team and 'data-team=' not in a:
                a += ' data-team="%s"' % html.escape(team, quote=True)
            if who and 'data-speakers=' not in a:
                a += ' data-speakers="%s"' % html.escape(who, quote=True)
            a += ' data-part="%s"' % tag
            if attr(a, 'data-type', '') == 'diagram':
                b = inline_svgs(b, part['repo'])
            all_secs.append('<!-- %d · %s -->\n<section%s>%s</section>' % (n, tag, a, SRC_RE.sub(move, b)))
            text = pnotes[i]['text'] if i < len(pnotes) else ''
            t = attr(a, 'data-type', '')
            notes_md.append('## %d · %s\n\n%s\n' % (n, t, text or '(no notes)'))
            mm = (re.search(r'<h1[^>]*>(.*?)</h1>', b, re.S) or re.search(r'<h2[^>]*>(.*?)</h2>', b, re.S)
                  or re.search(r'<p class="cg"[^>]*>(.*?)</p>', b, re.S) or re.search(r'<span class="cg"[^>]*>(.*?)</span>', b, re.S) or re.search(r'<p(?: [^>]*)?>(.*?)</p>', b, re.S))
            screen = re.sub(r'<[^>]+>', '', re.sub(r'</span>\s*<span[^>]*>', ' / ', mm.group(1))) if mm else ''
            screen = html.unescape(re.sub(r'\s+', ' ', screen)).strip()
            pr = attr(a, 'data-principle', '')
            media = SRC_RE.search(b)
            bits = []
            if pr: bits.append('principle %s' % pr)
            if screen: bits.append(screen if len(screen) <= 110 else screen[:107].rsplit(' ', 1)[0] + '…')
            if t == 'video' and media: bits.append('▶ ' + os.path.basename(media.group(2)))
            ph = (not text) or re.fullmatch(r'\[.*\]', text, re.S)
            body_txt = '(no notes yet)' if ph else '\n'.join('    ' + ln for ln in text.splitlines())
            txt.append('\n%d · %s\n  On screen: %s\n\n%s\n' % (n, t, ' · '.join(bits) or '—', body_txt))
    doc = page('December 11 · Šta ako…?', ' data-final="1"', '\n\n'.join(all_secs), css, js)
    with open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(doc)
    with open(os.path.join(out_dir, 'presenter-notes.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(notes_md))
    import time
    stamp = time.strftime('%H:%M %A %d %B %Y', time.localtime())
    with open(os.path.join(out_dir, 'presenter-notes.txt'), 'w', encoding='utf-8') as f:
        f.write('DECEMBER 11 · PRESENTER NOTES\n%d slides, in running order. Assembled %s.\n[click] means press the arrow key.\n' % (n, stamp) + ''.join(txt))
    return n, problems


def main(argv):
    if len(argv) < 3 or argv[1] not in ('check', 'preview', 'assemble'):
        print(__doc__)
        return 2
    cmd = argv[1]
    if cmd in ('check', 'preview'):
        part = parse_part(argv[2])
        probs = check(part)
        print('%d slides · %d notes headings' % (len(part['sections']), len(parse_notes(part['notes_md'] or ''))))
        if probs:
            print('%d to fix:' % len(probs))
            for x in probs:
                print('  - ' + x)
        else:
            print('No problems found.')
        if cmd == 'preview':
            out = argv[3] if len(argv) > 3 else os.path.join(argv[2], 'preview.html')
            print('Preview written: ' + preview(part, out))
            print('Videos are not inside the preview. They play in the viewer and in the final deck.')
        return 0
    out_dir, parts = argv[2], []
    for spec in argv[3:]:
        bits = spec.split(':')
        parts.append(parse_part(bits[0], *(bits[1:] or [])))
    n, probs = assemble(out_dir, parts)
    print('Assembled %d slides from %d parts into %s' % (n, len(parts), out_dir))
    for x in probs:
        print('  - ' + x)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
