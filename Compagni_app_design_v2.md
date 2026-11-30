# App COMPAGNI E CAVALCATURE — DESIGN DOC v2

v2 (30/11/2026): riallineamento al **Vol. 5 – Libro dei Talenti 3.0**, al **Bestiario dei compagni naturali v2.5.1** e al **Vol. 2 – Classi 2.5.21** (sezione «RIALLINEAMENTO AL VOL. 5»). Il resto della v1 vale dove la v2 non lo cambia.

Repo: `biti87-arch/compagni` · Piattaforme: HTML → Android (APK) → Windows · Architettura come le app Sigillatore, Necrarca e Convocatore.

## STATO LAVORO

| Fase | Stato |
|---|---|
| Analisi fonti (Bestiario, Vol. 2, Vol. 3, Vol. 1) | ✅ |
| Incongruenze 1–8 | ✅ confermate 26/09/2026 |
| Regole di calcolo A–K | ✅ confermate 26/09/2026 |
| Cumulo delle fonti + Ottimo Compagno (L–M) | ✅ confermate 26/09/2026 |
| Estrazione Bestiario in JSON (dal PDF) | ✅ prima versione: 122 schede |
| Bestiario in .docx corretto (Collana) | ✅ v2.5 generato da `bestiario.json` (36 pagine); dalla v2.5.1 il .docx si corregge con collana-docx e l'app lo legge (il generatore `docx_bestiario/` resta fermo alla v2.5, archivio) |
| Correzioni Vol. 2 ("ma non conta") | ✅ 14 frasi + rimando al Bestiario, anche nei 9 manuali singoli (`sorgenti/correzioni_vol2/sostituisci.py`) |
| Correzione Vol. 1 (segni della tabella taglie) | ⬜ |
| Fonti di classe in `fonti.json` | ✅ 33 fonti (classi e archetipi) con restrizioni, scarti, resistenze e note (Vol. 2 2.5.21) |
| Motore di calcolo del compagno | ✅ verificato su tutte le fonti × livelli × creature ammesse (nessun errore) |
| Interfaccia HTML (mobile-first) | ✅ v1 da provare (Padrone, Bestiario, Compagno, In gioco) |
| Build Android + Windows | ✅ configurati (Capacitor, Electron, workflow GitHub); prima release al push del 27/09/2026 |
| Riallineamento Vol. 5 3.0, Bestiario v2.5.1, Vol. 2 2.5.21 (v2) | ✅ 30/11/2026 (decisioni di Massy del 30/11) |

## FONTI DATI

| Fonte | Contenuto | Uso nell'app |
|---|---|---|
| Bestiario dei compagni naturali v2.5.1 (.docx in `sorgenti/docx/`) | Tabella del compagno 1°–20°, privilegi, ritrovamento, 122 schede (91 animali, 17 parassiti, 14 vegetali); rarità = colore del nome | `bestiario.json` (`parse_bestiario.py`; legge anche il PDF della v2.5) |
| Vol. 2 Classi 2.5.21 | Classi e archetipi che danno compagno o cavalcatura | `fonti.json` (a mano) |
| Vol. 5 Libro dei Talenti 3.0 (.docx in `sorgenti/docx/`) | Talenti Selvatici (25), Addestratore (Compagni e cavalcature), Richiamo naturale (Druido) | `talenti.json` (`parse_talenti.py`) |
| Vol. 3 Miscellanea | Bardature | costanti del motore (`BARD`) |
| Vol. 1 Regole 2.5 | Punti Ferita/Fatica, Rifiatare, modificatori di taglia | costanti del motore |

I JSON si rigenerano con gli script in `sorgenti/`; le correzioni ai dati del manuale stanno in `sorgenti/correzioni.json`, non nel codice.

## FONTI DEL COMPAGNO

| Fonte | Dal | Livello effettivo | Tipi ammessi |
|---|---|---|---|
| Druido (Legame con la natura) | 1° | pieno | tutti |
| ↳ Cantore degli alberi | 1° | +2 | vegetali |
| ↳ Druido della piaga | 1° | pieno | parassiti |
| Ranger (Legame del cacciatore) | 4° | −3 | domestico, serpente, felino piccolo |
| ↳ Falconiere | 1° | −3 (metà PF fino al 3°) | Uccello rapace gigante |
| ↳ Signore della sella | 1° ordinanza, 4° compagno | −3, pieno dall'8° | come Ranger |
| ↳ archetipi ambientali, Predatore selvaggio | 4° | −3 | + Addestratore |
| Erudito (ricerca Addestratore) | 4° | −3 (−1 con Simbiosi) | domestico |
| ↳ Naturalista | 1° | pieno | tutti |
| Barbaro: Cane rabbioso | 1° | pieno | tutti |
| Barbaro: Furia in sella | 1° ordinanza, 5° speciale | pieno | domestico |
| Inquisitore: Custode del serraglio | 1° | pieno | domestico |
| Inquisitore: Equites | 1° ordinanza, 5° speciale | pieno | domestico |
| Paladino: Destriero divino | 5° | pieno | domestico · 11° RD 10/male, RE (acido, elettricità, freddo) 15 · 15° RI 11 + liv. |
| ↳ Campione | 1° ordinanza | — | cammello, cane, cavallo, delfino, pony |
| Guardia nera: Destriero sacrilego | 5° | pieno | domestico · 11° RD 10/bene, RE (freddo, fuoco) 15 · 15° RI 11 + liv. |
| ↳ Cavaliere nero (v2) | 1° cavalcatura assegnata, 5° Destriero sacrilego | pieno | assegnata: cammello, cane, cavallo, pony (niente delfino) · 5° Addestramento nelle bardature medie bonus, Zoccoli +1d6 · come il Destriero sacrilego |
| Cavaliere: Cavalcaonde | 1° | pieno | acquatico + Ippocampo gigante · Addestratore (ambienti acquatici) |
| Cavaliere del Nuovo mondo | 1° | pieno | lucertoloide, dinosauro · 9° taglia +1 · 14° Devozione primordiale |
| Ricognitore, Cavaliere leggero, Cavaliere pesante | 1° | pieno | domestico |
| Ammazzamostri: Inseguitore | 1° | pieno | domestico cavalcabile, niente Condividere incantesimi |
| Marzialista: Cacciatore bataar | 1° | pieno | domestico |
| Nobile: Cavaliere errante | 7° | pieno | domestico cavalcabile, +2 For/Cos, niente Condividere incantesimi |

Esclusi: Destriero fantomatico (Ritualista), Cavalca eidolon (app Convocatore), famigli, guardia del corpo del Nobile.

## INCONGRUENZE NEI SORGENTI

| # | Tema | Esito |
|---|---|---|
| 1 | Tabella taglie | ✅ **Rettifica 27/09**: il Vol. 1 con immagini è corretto (Grande: Volare −2, BMC/DMC +2; Enorme −4/+3; Mastodontica −6/+4). L'errore è solo nella copia "senza immagini" su Drive. App e Bestiario usano i valori della versione con immagini |
| 2 | Punti Fatica: punto dispari | ✅ Va ai Punti Ferita (Vol. 1). Da correggere anche la decisione F dell'app Convocatore |
| 3 | Cumulo dei livelli | ✅ Si cumulano **tutte** le fonti di compagno o cavalcatura. Nel Vol. 2 "funziona (ma non conta) come" diventa "funziona come" |
| 4 | Bardatura | ✅ Il privilegio dà il talento Addestramento nelle bardature leggere |
| 5 | Struzzo "solo Hatamoto" | ✅ Restrizione tolta, diventa domestico |
| 6 | Riassunto dei tipi | ✅ Rigenerato dai tipi delle schede; nomi allineati alle schede |
| 7 | Bisonte = copia dell'Alce | ✅ For 14, Des 10, Cos 12, Int 3, Sag 11, Car 4 |
| 8 | Refusi e rimando al "Libro dei compagni naturali" | ✅ Corretti nel .docx |

## REGOLE DI CALCOLO

| # | Tema | Decisione |
|---|---|---|
| A | Livello minimo | Sotto 1 si usa la riga del 1° |
| B | Fonti "(ma non conta)" senza scarto | Livello di classe pieno |
| C | PF | 8 al 1° DV + 5 per DV successivo + Cos × DV; campo manuale. Metà Ferita e metà Fatica (dispari ai Ferita). Riserva per Rifiatare = DV |
| D | Attacchi | Tutti al BAB; primari For (×1,5 se unico), secondari −5 e ½ For; al 9° con meno di 3 attacchi il primario si ripete a −5 |
| E | CD | 10 + ½ DV + caratteristica indicata |
| F | Avanzamento 4°/7° | Avanzamento della creatura oppure +2 Des e +2 Cos |
| G | Cavalcatura d'ordinanza | Scheda al 1° livello, senza Legame né Condividere incantesimi |
| H | Cavalcatura titanica | Modificatori di taglia + dadi di danno di un passo + For/Cos; Devozione primordiale = +6 contro ammaliamento, +3 Tempra e Riflessi |
| I | Abilità | Punti dalla tabella (+ Int se ≥ 10), gradi max = DV, +3 di classe, +8 per le velocità speciali |
| J | Talenti | Numero dalla tabella; menu dei Talenti Selvatici con requisiti; campo libero; talenti bonus automatici |
| K | Talenti del padrone | Richiamo naturale (+2 a una caratteristica), Addestratore (+1 TS); non si scelgono entrambi, salvo se uno viene da un privilegio (v2). Ottimo compagno è un talento selvatico del compagno (v2) |
| L | Più fonti insieme | ✅ Spunte per ogni fonte; livelli effettivi sommati; la creatura deve essere ammessa da tutte le fonti spuntate |
| M | Ottimo compagno | ✅ v2: talento selvatico (Vol. 5 3.0, era «Legame speciale»): +4 livelli fino al livello del personaggio. La spunta del padrone della v1 è tolta |

## STRUTTURA DELL'APP

1. **Padrone**: fonti spuntabili con livello di classe, livello del personaggio, talenti (Richiamo naturale, Addestratore) → livello effettivo.
2. **Bestiario**: creature ammesse, filtri per tipo, taglia, habitat e rarità; ricerca e acquisto (insediamento, probabilità, costo).
3. **Compagno**: scheda calcolata (PF Fatica/Ferita, CA con bardatura, TS, attacchi, BMC/DMC, velocità, abilità, talenti, aumenti, bonus della fonte).
4. **In gioco**: contatore PF, riserva per Rifiatare, stampa della scheda.

## NOTE DI IMPLEMENTAZIONE (v1)

- Talenti generici con effetto calcolato: Arma accurata, Arma focalizzata, Robustezza, Schivare, Iniziativa migliorata, Riflessi fulminei, Tempra possente, Volontà di ferro (Attacco poderoso come testo); nomi del Vol. 5 dalla v2. Altri talenti: campo libero.
- Talenti selvatici con effetto calcolato: Attacco naturale migliorato (passo di dado sull'attacco scelto), Armatura naturale migliorata (+1 CA naturale per ogni volta, v2), Attento (+2 Percezione), Ottimo compagno (+4 livelli; era Legame speciale), Massiccio (taglia +1 per BMC/DMC), Multiattacco. Requisiti controllati e segnalati.
- Attacchi a distanza (sputi, spine) al BAB + Destrezza.
- PF: riposo di 8 ore = Fatica piena e +DV Punti Ferita; Rifiatare = 1d8 senza bonus dalla riserva di DV dadi, con tasto per ritirare una volta (oggetti o capacità).
- Guardia nera, Destriero sacrilego: RD 10/bene (confermato da Massy il 27/09/2026; corretto anche in Vol. 2 e manuale singolo).

## MODIFICATORI (v2, 27/09/2026)

- Pannello "Modificatori" (tasto nella scheda Compagno e in In gioco) con due gruppi: **temporanei** (incantesimi, effetti) e **permanenti** (oggetti magici). Ogni modificatore si attiva e disattiva.
- Campi: CA, CA di contatto e CA impreparato (separate), tiri per colpire, danni, Tempra, Riflessi, Volontà, BMC, DMC, velocità (su terreno), iniziativa, taglia in passi (anche più di uno, anche negativi), caratteristiche dovute alla taglia (For/Des/Cos, a mano) e altre caratteristiche.
- La taglia ricalcola in automatico dadi di danno (su e giù), modificatori di taglia a tiri, CA, BMC/DMC, Furtività e Volare, e spazio/portata.
- In gioco mostra CA, contatto, impreparato, TS, BMC, DMC, iniziativa, velocità e tutti gli attacchi con gli effetti (es. "più Sbilanciare").

## RIALLINEAMENTO AL VOL. 5 (v2, 30/11/2026)

Decisioni di Massy del 30/11/2026 (chat della Fase 5 del Vol. 5, app Compagni e Cavalcature). Confronto completo in `Confronto_Compagni_Vol5.tsv` (Collana/Output/App_Compagni_Vol5/).

**Talenti** (`parse_talenti.py` dal Vol. 5 3.0: voci riconosciute dal segnalibro `tal_…`, nome senza il tipo e tipo in un campo a parte, così gli id restano quelli della v1)
- Talenti selvatici: 25 (prima 26). **Legame speciale → Ottimo compagno** (stesso talento: nel Vol. 5 2.5 aveva quel nome); **tolti** Addestramento nelle bardature leggere (resta talento bonus del privilegio Bardatura) e Dirompente (nel Vol. 5 è un talento di combattimento, Guerriero 6°); **nuovo** Armatura naturale migliorata (si può scegliere più volte, +1 CA naturale ogni volta, requisiti armatura naturale e Costituzione 13 controllati).
- Requisiti del Vol. 5: «Devozione / Eludere (capacità del compagno naturale…)» riconosciuti come i vecchi «Privilegio di classe …»; Costituzione controllata.
- `CORREZIONI` del parser: tolta da Ottimo compagno la frase «Gli effetti di Ottimo compagno e del talento selvatico Legame speciale non si cumulano tra loro.» (punto aperto del Vol. 5); il parser avvisa quando il manuale la contiene già.
- Talenti del padrone: Addestratore (gli 8 ambienti del Vol. 5) e Richiamo naturale (requisito: privilegio che fornisce un compagno naturale) si escludono a vicenda (Speciale del Vol. 5): avviso se spuntati entrambi, salvo se uno viene da un privilegio. Addestratore vale per chiunque abbia un compagno (la nota «solo con un archetipo» è tolta); se lo dà una fonte, la scheda lo dice. Richiamo naturale dato da Cantore degli alberi (vegetali) e Druido della piaga (parassiti): campo `richiamo` della fonte (prima `talentiPadrone`, mai letto).
- **Migrazione** all'apertura, su tutti i personaggi salvati (chiave `compagni-cavalcature-v1` invariata): `legame_speciale` → `ottimo_compagno`; la vecchia spunta «Ottimo Compagno» del padrone diventa il talento del compagno (se non c'è già); Dirompente e Addestramento nelle bardature leggere tolti dai talenti scelti. Gli avvisi restano in cima alla scheda finché non si preme «Ho capito».
- Nomi dei talenti generici come nel Vol. 5 (maiuscola solo alla prima parola).
- **Ottimo compagno e multiclasse** (Massy, 30/11): il +4 arriva fino al **livello del personaggio in tutte le classi**, anche quelle che non danno il compagno (Barbaro 4 / Druido 4: compagno di 4° → 8°). Il campo «Livello del personaggio (tutte le classi)» del Padrone lo indica; se è vuoto vale la somma delle fonti, e quando questo frena Ottimo compagno la scheda del padrone e quella del compagno chiedono di scriverlo. La scheda del padrone mostra il calcolo (livello effettivo + aumento = risultato, massimo il livello del personaggio).
- **Tema scuro** (Massy, 30/11): scheda Padrone, riquadro «Aspetto»: Automatico (come il dispositivo), Chiaro, Scuro; salvato a parte (`compagni-cavalcature-tema`), vale per tutti i personaggi; i colori scuri sono quelli già nel CSS (`data-theme="dark"`), che sul telefono non si attivavano perché la WebView si presenta in tema chiaro.
- Talenti di «Compagni e cavalcature» del Vol. 5 diversi da Addestratore (29: Compagno celestiale, Cavalcabestie, Compagno parassita, Cavaliere di lupi, Falconeria…): **non in questa versione** (funzioni nuove, da progettare: punto aperto).

**Bestiario v2.5.1** (`parse_bestiario.py` dal .docx: paragrafi del `document.xml`, nome della creatura a 13 pt con il colore della rarità; esclusivi scritti «Nome — solo X, archetipo del …»)
- Dati identici alla v2.5 salvo: tag in MAIUSCOLO dopo «effetti di» (18 schede); Uccelli rapaci giganti con Attacco in volo come capacità (non più talento bonus).
- `correzioni.json` vuoto: le 9 correzioni della v1 sono nel manuale. PDF della v2.5 tolto dal repo (il parser lo legge ancora, con pymupdf).

**Fonti** (`fonti.json`, Vol. 2 2.5.21, 33 fonti): nuova **Guardia nera — Cavaliere nero** (campo nuovo `ordinanzaNomi`: elenco delle cavalcature d'ordinanza della fonte, qui senza delfino; il motore usa quello generale se manca); Cavalcaonde con Addestratore; nota del Cacciatore bataar sui talenti selvatici; le altre 30 confermate.
- Segnalato, non deciso: gli archetipi ambientali del Ranger danno Addestratore con ambienti che il Vol. 5 non ha («ambienti freddi o montani», «zone brulle, pianure e montagne calde», «zone costiere e oceani»): punto aperto del Vol. 2; nell'app conta solo la nota.
