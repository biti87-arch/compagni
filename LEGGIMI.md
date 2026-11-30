# Compagni e Cavalcature

App della Collana per i compagni naturali e le cavalcature speciali: fonti di classe e d'archetipo cumulabili (Vol. 2), Bestiario dei compagni naturali con ricerca e acquisto, scheda calcolata del compagno (PF divisi in Fatica e Ferita, CA, TS, attacchi, abilità, talenti selvatici), modificatori temporanei e permanenti con cambio di taglia, gestione in gioco (danni, cure, Rifiatare).

## Scaricare l'app
Nella pagina **Releases** del repository:
- **Android**: il file `Compagni-N.apk` (release `v1.0.N`). Scaricalo dal telefono e aprilo per installarlo.
- **Windows**: release `win-1.0.N`, versione *portatile* (doppio clic, niente installazione) o *installazione*.

Le app si ricompilano da sole a ogni aggiornamento del ramo `main`.

## Come si aggiorna quando cambiano i manuali
1. Bestiario: `python3 sorgenti/parse_bestiario.py` (dal .docx del Bestiario in `sorgenti/docx/`, oggi la v2.5.1; le correzioni ai dati vanno in `sorgenti/correzioni.json`) → `sorgenti/bestiario.json`
2. Talenti: `python3 sorgenti/parse_talenti.py` (dal .docx del Vol. 5 – Libro dei Talenti in `sorgenti/docx/`, oggi la 3.0.1: Talenti Selvatici, Addestratore, Richiamo naturale; correzioni non ancora nel manuale in `CORREZIONI`) → `sorgenti/talenti.json`
3. Fonti di classe: `sorgenti/fonti.json`, scritto a mano dal Vol. 2 (oggi la 2.5.21: cercare «compagno animale», «opzione Compagno naturale», «cavalcatura speciale», «livello effettivo da druido»)
4. `python3 sorgenti/build.py` → `www/index.html`

Il generatore del Bestiario in .docx (`sorgenti/docx_bestiario/`) è fermo alla v2.5 (archivio): dalla v2.5.1 il Bestiario si corregge con la skill collana-docx e l'app lo legge dal .docx.
Icone e splash: `python3 sorgenti/icona/genera_icone.py`.

## Decisioni di design
Vedi `Compagni_app_design_v2.md`.
