"""Talenti per l'app dal Vol. 5 – Libro dei Talenti 3.0.2 (.docx in sorgenti/docx/).
Uso: python3 sorgenti/parse_talenti.py [percorso_docx]  →  sorgenti/talenti.json
- selvatici: la sezione «Talenti Selvatici» (Cap. 5);
- padrone: tutta la sezione «Talenti dei Compagni e delle cavalcature» (31 voci, gruppo «cc»), più Richiamo naturale
  (Talenti del Druido), Cavaliere dell'ippogrifo (Talenti del Ranger) e Cavalcatura ridotta (combattimento).
Ogni voce del Vol. 5 comincia con un paragrafo con il segnalibro «tal_…»; il nome è senza il tipo
(«Ghermire», tipo «mostruosi»), così gli id dei dati salvati non cambiano.
Le correzioni decise ma non ancora nel manuale stanno in CORREZIONI, in fondo."""
import glob, html, json, os, re, sys, unicodedata
R = os.path.dirname(os.path.abspath(__file__))
DOCX = sys.argv[1] if len(sys.argv) > 1 else sorted(glob.glob(os.path.join(R, 'docx', 'Vol. 5 - Libro dei Talenti*.docx')))[-1]

# (nome, campo, testo da togliere o sostituire, nuovo testo): decisioni non ancora nel Vol. 5
CORREZIONI = [
    # vuoto dal Vol. 5 3.0.1 (frase di Ottimo compagno tolta nel manuale)
]


def slug(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]+', '_', ''.join(c for c in s if not unicodedata.combining(c))).strip('_')


def paragrafi(path):
    import zipfile
    x = zipfile.ZipFile(path).read('word/document.xml').decode('utf8').split('<w:body>')[1]
    x = re.sub(r'<w:tbl>.*?</w:tbl>', '', x, flags=re.S)
    out = []
    for p in re.findall(r'<w:p[ >].*?</w:p>', x, flags=re.S):
        st = re.search(r'<w:pStyle w:val="([^"]+)"', p)
        bm = re.search(r'<w:bookmarkStart [^>]*w:name="(tal_[^"]+)"', p)
        t = html.unescape(''.join(re.findall(r'<w:t(?: [^>]*)?>([^<]*)</w:t>', p))).strip()
        if t:
            out.append((st.group(1) if st else '', bm.group(1) if bm else '', t))
    return out


P = paragrafi(DOCX)


def voce(i):
    """Voce che comincia al paragrafo i (segnalibro tal_…); finisce alla voce o al titolo successivo."""
    m = re.match(r'(.*?)(?: \(([^)]*)\))?$', P[i][2])
    v = {'id': slug(m.group(1)), 'nome': m.group(1), 'tipo': m.group(2) or '', 'descrizione': '', 'requisiti': '',
         'testo': [], 'normale': '', 'speciale': ''}
    j = i + 1
    while j < len(P) and not P[j][1] and not P[j][0].startswith('Heading'):
        t = P[j][2]
        for et, campo in (('Requisiti:', 'requisiti'), ('Normale:', 'normale'), ('Speciale:', 'speciale')):
            if t.startswith(et):
                v[campo] = t[len(et):].strip(); break
        else:
            if not v['descrizione'] and not v['requisiti'] and not v['testo']:
                v['descrizione'] = t
            else:
                v['testo'].append(t)
        j += 1
    v['testo'] = ' '.join(v['testo'])
    return v


inizio = next(i for i, p in enumerate(P) if p[0].startswith('Heading') and p[2] == 'Talenti Selvatici')
fine = next(i for i in range(inizio + 1, len(P)) if P[i][0].startswith('Heading'))
selvatici = [voce(i) for i in range(inizio, fine) if P[i][1]]
inizio = next(i for i, p in enumerate(P) if p[0].startswith('Heading') and p[2] == 'Talenti dei Compagni e delle cavalcature')
fine = next(i for i in range(inizio + 1, len(P)) if P[i][0].startswith('Heading'))
padrone = [dict(voce(i), gruppo='cc') for i in range(inizio, fine) if P[i][1]]
for nome in ('Richiamo naturale', "Cavaliere dell'ippogrifo", 'Cavalcatura ridotta (combattimento)'):
    i = [k for k, p in enumerate(P) if p[1] and p[2] == nome]
    assert len(i) == 1, ('voce non trovata o doppia', nome, i)
    padrone.append(dict(voce(i[0]), gruppo='altro'))

tutte = {v['nome']: v for v in selvatici + padrone}
for nome, campo, da, a in CORREZIONI:
    if da in tutte[nome][campo]:
        tutte[nome][campo] = tutte[nome][campo].replace(da, a).strip()
    else:
        print('CORREZIONE GIÀ NEL MANUALE (toglierla da CORREZIONI):', nome, campo)

json.dump({'fonte': os.path.basename(DOCX)[:-5], 'selvatici': selvatici, 'padrone': padrone},
          open(os.path.join(R, 'talenti.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(selvatici), 'selvatici,', len(padrone), 'del padrone (' + str(sum(v['gruppo'] == 'cc' for v in padrone)) + ' della sezione)')
