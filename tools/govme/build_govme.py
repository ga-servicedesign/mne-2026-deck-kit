"""Build the public gov.me copy for the December 11 QR code.

Writes mne-2026-deck-kit/govme/: a start card (index.html), a copy of the
front door with no JMBG field, and the teams' v2.2 services with real
contact details swapped for made-up ones. Every page is noindex.
"""
import re, shutil, sys
from pathlib import Path

ROOT = Path('/home/claude')
OUT = ROOT / 'mne-2026-deck-kit' / 'govme'
NOINDEX = '<meta name="robots" content="noindex, nofollow">'

SERVICES = {
    'move-home': ['move-back-home', 'renew-id-card', 'choose-a-doctor'],
    'register-rental': ['register-rental-property', 'register-guests'],
    'welcome-baby': ['get-financial-support', 'book-a-nurse-visit', 'choose-a-doctor'],
}

SWAPS = [  # real contacts out, made-up ones in
    ('marko@gmail.com', 'marko@primjer.me'),
    ('kabinet@fzocg.me', 'kontakt@primjer.me'),
    ('+382 20 404 101', '+382 20 000 000'),
    # Register Rental's guests service points at the old v2.1 property file
    ('href="register-rental-property_v2-1.html', 'href="../register-rental-property/register-rental-property_v2-2.html'),
]

TEST_VALUES = {  # public copy: card fields and the ID-card PIN come filled in and locked
    'card-name': 'ZORAN', 'card': '4242 4242 4242 4242', 'card-exp': '12/30', 'cvv': '123',
    'rp-cnum': None, 'rp-cexp': None, 'rp-ccvc': None, 'rp-cname': None,
    'rp-rcnum': None, 'rp-rcexp': None, 'rp-rccvc': None, 'rp-rcname': None,
    'rg-gcnum': None, 'rg-gcexp': None, 'rg-gccvc': None, 'rg-gcname': None,
    'pin': '1234',
}
TEST_NOTES = {  # a warning above the first locked field of each kind
    ('card', 'rp-cnum', 'rp-rcnum', 'rg-gcnum'): ('Test kartica je već upisana. Ne unosite pravu karticu.',
                                                  'Тест картица је већ уписана. Не уносите праву картицу.',
                                                  'A test card is already filled in. Don’t enter a real card.'),
    ('pin',): ('Test PIN je već upisan. Ne unosite pravi PIN.',
               'Тест ПИН је већ уписан. Не уносите прави ПИН.',
               'A test PIN is already filled in. Don’t enter a real PIN.'),
}

def lock_test_values(t):
    def fix(m):
        tag, name = m.group(0), m.group(1)
        value = TEST_VALUES[name]
        tag = re.sub(r'\sautocomplete="[^"]*"', '', tag)
        if value is not None:
            tag = re.sub(r'\svalue="[^"]*"', '', tag)
            tag = tag.replace(f'name="{name}"', f'name="{name}" value="{value}"', 1)
        return tag.replace(f'name="{name}"', f'name="{name}" readonly autocomplete="off"', 1)
    names = '|'.join(re.escape(n) for n in TEST_VALUES)
    t = re.sub(r'<input\b[^>]*\bname="(' + names + r')"[^>]*>', fix, t)
    for fields, (cg, cy, en) in TEST_NOTES.items():
        for f in fields:
            i = t.find(f'name="{f}"')
            if i < 0:
                continue
            g = t.rfind('<div class="group', 0, i)
            note = '<p class="hint"><strong>' + L(cg, cy, en) + '</strong></p>\n'
            t = t[:g] + note + t[g:]
    return t

def noindex(t):
    if 'name="robots"' in t:
        return t
    return t.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + NOINDEX, 1)

def services():
    for team, svcs in SERVICES.items():
        for s in svcs:
            src = ROOT / f'mne-2026-{team}' / s / f'{s}_v2-2.html'
            t = src.read_text()
            for a, b in SWAPS:
                t = t.replace(a, b)
            t = lock_test_values(t)
            t = noindex(t)
            dst = OUT / team / s / src.name
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_text(t)

def L(cg, cy, en):
    return f'<span data-l="cg">{cg}</span><span data-l="cy">{cy}</span><span data-l="en">{en}</span>'

SIGNIN = (
    '<p class="caption">' + L('Prijavite se na gov.me', 'Пријавите се на gov.me', 'Sign in to gov.me') + '</p>\n'
    '<h1>' + L('Nastavite kao test građanin', 'Наставите као тест грађанин', 'Continue as a test citizen') + '</h1>\n'
    '<p>' + L('Ovo je javni prototip, pa ovdje ne unosite JMBG. Prijavićemo vas kao test građanina Marka Markovića.',
              'Ово је јавни прототип, па овдје не уносите ЈМБГ. Пријавићемо вас као тест грађанина Марка Марковића.',
              'This is a public prototype, so you don’t type a JMBG here. We’ll sign you in as the test citizen Marko Marković.') + '</p>\n'
    '<button class="btn" type="button" data-gm-quick>' + L('Nastavite', 'Наставите', 'Continue') + '</button>'
)

QUICK = """<script>
// Public copy: one button signs in as the test citizen, no JMBG and no code.
window.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-gm-quick]');
  if (!t) return;
  e.preventDefault(); e.stopImmediatePropagation();
  var next = '';
  try { next = JSON.parse(sessionStorage.getItem('GM:next')) || ''; } catch (x) {}
  try {
    sessionStorage.setItem('GM:state', JSON.stringify({ jmbg: '1403984210013', who: 'marko', codeIx: 0, signedIn: true }));
    sessionStorage.setItem('GM:next', '""');
  } catch (x) {}
  location.hash = next || 'GM-0';
  location.reload();
}, true);
</script>
"""

GM3 = {  # life event page -> its services, in list order
    'GM-3.1': ['move-home/renew-id-card/renew-id-card_v2-2.html', 'move-home/choose-a-doctor/choose-a-doctor_v2-2.html'],
    'GM-3.2': ['welcome-baby/get-financial-support/get-financial-support_v2-2.html',
               'welcome-baby/book-a-nurse-visit/book-a-nurse-visit_v2-2.html',
               'welcome-baby/choose-a-doctor/choose-a-doctor_v2-2.html'],
    'GM-3.3': ['register-rental/register-rental-property/register-rental-property_v2-2.html',
               'register-rental/register-guests/register-guests_v2-2.html'],
}

def front_door():
    t = (ROOT / 'mne-2026-shared/front-door/gov-me_v2-2.html').read_text()
    a = t.index('<div class="group" data-required data-check="digits" data-digits="13">')
    b = t.index('data-gm-act="jmbg"', a)
    b = t.index('</button>', b) + len('</button>')
    t = t[:a] + SIGNIN + t[b:]
    for gm, links in GM3.items():
        s = t.index(f'id="{gm}"')
        e = t.index('</section>', s)
        sec = t[s:e]
        items = iter(links)
        sec = re.sub(r'<li>(<span data-l="cg">.*?)</li>', lambda m: f'<li><a href="{next(items)}">{m.group(1)}</a></li>', sec)
        t = t[:s] + sec + t[e:]
    t = t.replace('</body>', QUICK + '</body>', 1)
    assert 'gm-jmbg"' not in t.split('<script')[0], 'JMBG field still in the page'
    (OUT / 'gov-me.html').write_text(noindex(t))

def start_card():
    fd = (ROOT / 'mne-2026-shared/front-door/gov-me_v2-2.html').read_text()
    svg = re.search(r'<span class="logo emblem"[^>]*>(<svg.*?</svg>)', fd, re.S).group(1)
    t = (ROOT / 'mne-2026-deck-kit/tools/govme/start-card.html').read_text().replace('<!--EMBLEM-->', svg)
    (OUT / 'index.html').write_text(t)

if __name__ == '__main__':
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    services(); front_door(); start_card()
    left = [str(p) for p in OUT.rglob('*.html') if re.search(r'gmail\.com|fzocg\.me"?<|404 101|kabinet@', p.read_text())]
    print('real contacts left:', left or 'none')
    print('\n'.join(sorted(str(p.relative_to(OUT)) for p in OUT.rglob('*.html'))))
