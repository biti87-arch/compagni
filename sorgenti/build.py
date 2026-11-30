"""Genera l'app a partire da template.html, motore.js e dai dati JSON.
Uso: python3 sorgenti/build.py [percorso_versione_web]
- scrive www/index.html (app Android/Windows, font locali, funziona offline)
- se indicato, scrive anche la versione web (documento completo con i font di Google Fonts, per l'artifact).
Ogni segnaposto deve comparire una volta sola; nei dati «</» diventa «<\\/» (un «</script» chiuderebbe il blocco)."""
import json, sys, os, re
R = os.path.dirname(os.path.abspath(__file__))
t = open(os.path.join(R, 'template.html'), encoding='utf8').read()
mini = lambda f: json.dumps(json.load(open(os.path.join(R, f), encoding='utf8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
motore = open(os.path.join(R, 'motore.js'), encoding='utf8').read()
assert '</script' not in motore.lower()
for segno, valore in (('__MOTORE__', motore), ('__BESTIARIO__', mini('bestiario.json')), ('__FONTI__', mini('fonti.json')),
                      ('__TALENTI__', mini('talenti.json')), ('__VOL2__', mini('vol2.json'))):
    assert t.count(segno) == 1, segno
    t = t.replace(segno, valore)
fonts = re.compile(r'<link rel="preconnect"[^>]*>\n<link rel="preconnect"[^>]*>\n<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>')
assert fonts.search(t)
body = fonts.sub('<link rel="stylesheet" href="vendor/fonts.css">\n<link rel="icon" href="icona.png">', t)
head = '''<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
'''
i = body.index('<div class="wrap">')
out = head + body[:i] + '</head>\n<body>\n' + body[i:] + '\n</body>\n</html>\n'
if len(sys.argv) > 1:   # versione web (artifact): documento completo con i font di Google
    j = t.index('<div class="wrap">')
    open(sys.argv[1], 'w', encoding='utf8').write(head + t[:j] + '</head>\n<body>\n' + t[j:] + '\n</body>\n</html>\n')
open(os.path.join(R, '..', 'www', 'index.html'), 'w', encoding='utf8').write(out)
print('ok', len(out))
