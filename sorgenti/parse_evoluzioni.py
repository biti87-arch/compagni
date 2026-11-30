"""Evoluzioni da 1 punto (Convocatore) e aspetti animali (Inquisitore — Custode del serraglio) dal Vol. 2 – Classi.
Uso: python3 sorgenti/parse_evoluzioni.py [percorso_docx]  →  sorgenti/vol2.json
Servono ai talenti Compagno evoluto (evoluzioni da 1 punto, tranne Cavalcatura e Portata) e Bestia totemica (aspetti).
Qui ci sono solo i testi: i numeri degli effetti calcolati stanno nel motore (motore.js)."""
import glob, html, json, os, re, sys, unicodedata, zipfile
R = os.path.dirname(os.path.abspath(__file__))
DOCX = sys.argv[1] if len(sys.argv) > 1 else sorted(glob.glob(os.path.join(R, 'docx', 'Vol. 2 - Classi*.docx')))[-1]
ESCLUSE = {'Cavalcatura', 'Portata'}   # Compagno evoluto: «diversa da Balzare, Cavalcatura o Portata»


def slug(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]+', '_', ''.join(c for c in s if not unicodedata.combining(c))).strip('_')


x = zipfile.ZipFile(DOCX).read('word/document.xml').decode('utf8').split('<w:body>')[1]
x = re.sub(r'<w:tbl>.*?</w:tbl>', '', x, flags=re.S)
P = [t for t in (html.unescape(''.join(re.findall(r'<w:t(?: [^>]*)?>([^<]*)</w:t>', p))).strip()
                 for p in re.findall(r'<w:p[ >].*?</w:p>', x, flags=re.S)) if t]

i = P.index('Evoluzioni da 1 punto') + 1
fine = next(k for k in range(i, len(P)) if P[k].startswith('Evoluzioni da 2'))
evoluzioni, cur = [], None
for t in P[i:fine]:
    if len(t) < 45 and not t.endswith('.') and not re.match(r'(Requisiti|Speciale|Sostituzione)', t):
        nome = re.sub(r'\s*\((Sop|Str|Mag)\)$', '', t)
        cur = {'id': slug(nome), 'nome': nome, 'requisiti': '', 'testo': '', 'speciale': ''}
        evoluzioni.append(cur); continue
    m = re.match(r'(Requisiti|Speciale):\s*(.*)$', t)
    campo, testo = (m.group(1).lower(), m.group(2)) if m else ('testo', t)
    cur[campo] = (cur[campo] + ' ' + testo).strip()
assert len(evoluzioni) == 34, len(evoluzioni)
for e in evoluzioni:   # «Requisiti: Evoluzione X. L'eidolon ottiene …» nello stesso paragrafo
    m = re.match(r'(.*?\.)\s+(L.eidolon .*)$', e['requisiti'])
    if m and not e['testo']:
        e['requisiti'], e['testo'] = m.group(1), m.group(2)
evoluzioni = [e for e in evoluzioni if e['nome'] not in ESCLUSE]

i = P.index('Aspetto animale (Sop)') + 1
aspetti = []
for t in P[i:i + 20]:
    m = re.match(r'(Falco|Gatto|Ghepardo|Lince|Lupo|Orso|Pipistrello|Rospo|Scimmia|Serpente|Topo|Toro):\s*(.*)$', t)
    if m:
        aspetti.append({'id': slug(m.group(1)), 'nome': m.group(1), 'testo': m.group(2)})
assert len(aspetti) == 12, len(aspetti)

json.dump({'fonte': os.path.basename(DOCX)[:-5], 'evoluzioni': evoluzioni, 'aspetti': aspetti},
          open(os.path.join(R, 'vol2.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(evoluzioni), 'evoluzioni da 1 punto,', len(aspetti), 'aspetti')
