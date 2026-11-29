# Bauplan 887 und Module (verbindlich)

Stand 01.11.2026. Grundlage: 886-Stand `7e23e157`. Dieser Plan gilt für beide Arbeitsbäume.
Was hier steht, wird gebaut. Was sichtbar wäre, wird nur im Funk vorgeschlagen (CLAUDE.md, Regel 3).

| Strang | Baum | Zweig | liefert | Commit-Präfix |
|---|---|---|---|---|
| LIVE | `/home/user/dmx-live` | `live-haenger` | Fassung 887 (alter Aufbau) | `WIP 887 live: …` |
| MODUL | `/home/user/dmx-module` | `module-umbau` | Vite-Grundlage und erste Module (nächste freie Nummer nach 887) | `WIP Modul: …` |

Xander, wörtlich: „Der Livestream ist das Wichtigste, weil der am meisten hängt.“ Daraus folgt: LIVE geht vor.
Wenn sich beide um Chromium, Platte oder Zeit streiten, gewinnt LIVE.

---

## 0. Feste Regeln für beide Stränge

1. **Nur im eigenen Baum arbeiten.** Nie pushen, denn die Sicherung `/tmp/claude-0/sicherung.sh` lädt alle 2 min jeden
   Arbeitsstand hoch. Nie den Verlauf umschreiben (kein rebase, amend oder reset auf geteilte Commits). Andere Zweige
   nicht anfassen. Lesen ist erlaubt (`git show live-haenger:app.js`), schreiben nicht. `SYNQUENZER.html` und den Zweig
   `dirigent-synth` nie anfassen.
2. **Früh und oft committen, mindestens alle 30 min und nach jedem grünen Teilschritt.** Ungesicherte Arbeit über
   20 min gibt es nicht. Der Pre-Commit-Haken baut `min/` und die Stempel. `min/` und die Stempel nie von Hand bearbeiten.
3. **Kein Supabase.** Messen nur gegen Attrappen. Die Sparsamkeit der Fassung 885 und die Zählung von `885-sparsam`
   dürfen nicht schlechter werden.
4. **Chromium nur über die Sperre:** `flock /tmp/claude-0/chrom.lock <befehl>`. Playwright über
   `require("/tmp/claude-0/node_modules/playwright")`, Chromium aus `/opt/pw-browsers/chromium`, Schalter
   `--no-proxy-server`. Kurzer TMPDIR: `/tmp/claude-0/t-live` bzw. `/tmp/claude-0/t-modul`.
   - MODUL hält die Sperre höchstens 10 min am Stück (kleine Sondenreihen), damit LIVE nicht verhungert.
   - Lange Messreihen macht MODUL nur, wenn LIVE gerade nicht misst.
5. **Messen:** verschränkt gegen die Vorfassung, Median, A/A-Rauschgrenze (`werkzeug/ladezeit-messen.js --gegen/--aa`).
   Ein Gewinn zählt erst über der Rauschgrenze. Ergebnisse liegen unter
   `/tmp/claude-0/-home-user-Deutsch-Mit-Xander/3dee9a82-acfe-58e0-bbb5-49b0760fb918/scratchpad/m887/<strang>/`.
6. **Platte (~17 GB frei):** keine Vollkopie des Baums. Vergleichsstände mit `git archive <commit> <pfade>`, danach
   löschen. npm nur mit `--prefix` im eigenen Baum, und erst wenn `node_modules/` in `.gitignore` steht.
7. **Nichts Sichtbares ohne Freigabe.** Aussehen, Größe und Bedienung bleiben, wie Xander sie festgelegt hat.
   - Nie ein Neuladen mitten im Klassenzimmer.
   - Ton und WebRTC (Funk 310) nicht berühren. Sonden `884-ton310`, `884-leitung` und `885-praesenz` bleiben grün.
8. **Die Fassungsnummer setzt nur die Auslieferung im Hauptbaum** (`node werkzeug/fassung-setzen.js 887`). Die Stränge
   lassen `DMA_VERSION` stehen. Im 886-Baum steht dort noch „885“.
9. **Logbuch:**
   - LIVE schreibt seinen 887-Abschnitt in `SPIELSYSTEM.md`.
   - MODUL schreibt bis zu seiner ersten Auslieferung NUR in dieses Dokument (Abschnitt 7, „Logbuch Modul“). Zwei
     Anhänge ans Ende derselben Datei würden beim Einmischen kollidieren.
10. **Zwischenstände für Xander:** Nach jeder Stufe meldet der Strang eine Zeile mit Messwert („L1 grün: Chatzeile
    180 → 70 ms, Blockade 96 → 30 %“). Der Dirigent gibt sie in den Funk weiter.
11. **Einmischen:** Nur `git merge`, kein rebase. Bei Konflikten in `min/` oder den Stempeln in `index.html` wird mit
    `node werkzeug/fassung-setzen.js --nur-stempel` neu gebaut, nie von Hand gemischt. Danach `node --check` auf alle
    geänderten `.js` und die Sonden der Fassung.

### 0.1 Erster Commit in BEIDEN Bäumen: Sonden prüfen den eigenen Baum

55 Sonden haben den Hauptbaum fest eingetragen (49× `const WURZEL = "…"`, 4× `const W = "…"`, 1× ohne Leerzeichen,
`pruefe-tutor-stuecke.js` mit zwei festen Pfaden). In `dmx-live` und `dmx-module` prüfen sie still den HAUPTBAUM und
melden damit falsches Grün.

Beide Stränge führen GENAU diesen Befehl aus. Ein Probelauf ergab 55 Dateien, `node --check` bei allen 55 ohne Fehler.
Weil die Änderungen auf beiden Seiten byte-gleich sind, gibt es beim späteren Einmischen keinen Konflikt.

```sh
sed -i -E 's#^const (WURZEL|W) ?= ?"/home/user/Deutsch-Mit-Xander";#const \1 = process.env.WURZEL || require("path").join(__dirname, "..");#; s#"/home/user/Deutsch-Mit-Xander/#require("path").join(__dirname, "..") + "/#g' werkzeug/pruefe-*.js
grep -rn '/home/user/Deutsch-Mit-Xander' werkzeug/pruefe-*.js   # muss leer sein
```

Commit-Text: `WIP 887 live: Sonden prüfen den eigenen Baum` bzw. `WIP Modul: Sonden prüfen den eigenen Baum`.

---

## 1. Kritische Prüfung der vier Analysen (Stichproben im Code, 886-Stand)

| Behauptung | Nachgesehen | Ergebnis |
|---|---|---|
| Jede Chatzeile schreibt den ganzen Verlauf neu | `livechat.js:2900–2983`; Aufruf in `nachrichtAnhaengen` bei **7634** (7611 ist der Funktionskopf); `CHAT_VERLAUF = 20000` (Z. 105) | **bestätigt.** `JSON.stringify(schlank)` geht ins Lager, zusätzlich 300 Zeilen in den localStorage, beides bei jeder Zeile |
| Doppelprüfung mit O(n) | `zustand.nachrichten.some(id)` in `nachrichtAnhaengen` | **bestätigt** |
| Jede Meldung zeichnet alles | `melden()` → `lage()` kopiert `nachrichten.slice()` (Z. 651ff). Der Zuhörer in `app.js:70255` ruft für jede Art außer „plaetze“ `renderLiveChat()` | **bestätigt** |
| Fotos stehen in jeder Zeile | `profilbilderEinsetzen` (Z. 2189), `bildKuerzen`/`bildEinsetzen` (Z. 6141ff) | **bestätigt.** Fürs SENDEN gibt es den Fingerabdruck `bildH` + `bildLager` schon. Maßnahme 1b nutzt diesen Weg, ohne einen neuen zu erfinden |
| Auto-Blätter synchron vorab gemalt | `app.js:57948` drawImage auf 16×16 (Fassung 811); `lcAuto3dVorladen` holt alle Arten im Abstand von 1,5 s (Z. 58658) | **bestätigt** |
| Spieltakt schreibt localStorage | `spiel.js:16771ff`: 2× `setItem` pro Takt, dazu 14 Pflege-Funktionen nacheinander | **bestätigt** |
| eval und synchrones XHR in app.js | `app.js:39` `dmaTeilAuswerten`, `dmaTeilSofort` Z. ~295 | **bestätigt** |
| supabase-js ungepinnt | `index.html:444` `@supabase/supabase-js@2` | **bestätigt** |
| Haken schluckt Fehler | `.git/hooks/pre-commit`: `node werkzeug/fassung-setzen.js --nur-stempel >/dev/null && git add index.html min; exit 0`, gemeinsam für alle Bäume | **bestätigt.** Er ruft das `fassung-setzen.js` des JEWEILIGEN Baums. MODUL kann das Werkzeug also ändern, ohne den Haken-Text anzufassen |
| 49 Sonden mit festem Hauptbaum | grep | **berichtigt: 55 Dateien** (siehe 0.1) |
| Walkie wird einzeln nachgeladen | `index.html:1127` `dmaWalkieLaden` mit Rückfall bei Fehler | **bestätigt.** Das ist der ideale erste Modul-Pilot |

**Wertungen und Berichtigungen:**

- **Hauptursache Livestream:** Die Analyse LIVE trägt, ihr Nachbau passt zu den Felddaten. Die Feld-INP auf
  `#livechatArea`/`lc-platz`/`#tutorReiter` sind reine Wartezeit auf den Hauptfaden, keine teuren Handler. Deshalb
  steht Maßnahme 1 (chatSichern) an erster Stelle.
- **Module beheben die Hänger nicht.** Darin sind sich alle vier Analysen einig. Ein Vite-Bau allein ist 0,99× so groß
  wie heute. Gewinn bringen nur Aufteilen, Laden bei Bedarf, Code-Cache statt `eval` und kleinere Updates. Darum läuft
  LIVE im alten Aufbau und wird nicht auf die Module warten.
- **Auto-Blätter (LIVE-Maßnahme 3), Speicher:** Alle Blätter dauerhaft als `ImageBitmap` halten heißt etwa 92 MB fest
  belegt. Auf einem 4-GB-Telefon mit WebRTC-Video kann das die WebView abschießen, und dann ist das Klassenzimmer weg.
  Darum wird zuerst mit `img.decode()` dekodiert: abseits des Hauptfadens, der Speicher bleibt wie heute. Ein
  ImageBitmap gibt es nur für den laufenden Auftritt, danach folgt `close()`.
- **chatSichern (LIVE-Maßnahme 1a):** Auch der localStorage-Teil (300 Zeilen) muss ohne Fotos geschrieben werden, sonst
  bleibt er bei Foto-Autoren teuer.
- **Ausgabeordner:** Die Analyse MODUL schlägt `m/` vor, die Analyse BETRIEB `bau/`. **Entscheidung: `bau/`.** Kein
  Name beginnt mit `_` oder `.`, Jekyll veröffentlicht ihn also. Das Manifest liegt als `bau/manifest.json` NICHT in
  `.vite/`.
- **`package.json` darf KEIN `"type": "module"` haben.** Sonst behandelt Node alle `werkzeug/*.js` als ES-Module, und
  sämtliche Sonden (`require`) brechen. Die Vite-Einstellungen stehen deshalb in `vite.config.mjs`.
- **Version von supabase-js:** Die Analysen nennen 2.117.3 bzw. 2.118.0. Gepinnt wird genau die Fassung, die jsDelivr am
  Bautag für `@2` ausliefert (`curl -sI …@2/dist/umd/supabase.js`, Weiterleitung lesen). Sie kommt ins Logbuch.
- **Nicht in 887**, weil Verbindung und Ton berührt sind oder etwas sichtbar würde:
  - Realtime `worker:true` und „Raumverkehr in Stufen“ aus der Analyse LEISTUNG (Nr. 6 und Nr. 1): später, mit
    Ton-Sonde.
  - Folgende Punkte nur als Vorschlag im Funk: Film-Kontext (Nr. 6), Deko-Animationen (Nr. 7), Sprechring (Nr. 9) und
    Verlauf erst beim Hochrollen (Nr. 2b).
- **Pilot aus app.js (tutor/betonung):** Die Funktionen liegen über die ganze Datei verstreut (Z. 6950 … 100954).
  Machbar, aber nicht der schnellste Anfang. Erster Pilot ist deshalb `rueckfrage.js`: eine ganze Datei mit eigenem
  Lader und eingebautem Rückfall.

---

## 2. Strang LIVE → Fassung 887 (alter Aufbau)

**Ziel:** Der Dauerhänger bei Chat-Flut verschwindet, Eingaben antworten ohne Wartezeit, und das Betreten des Raums
blockiert nicht mehr sekundenlang. Alles bleibt unsichtbar, die Supabase-Abfragen werden gleich viele oder weniger.

**Reihenfolge:** L0 → L1 → L7 → L6 → L4 → L2 → L3 → L5. Jede Stufe bekommt einen eigenen Commit, eine eigene Sonde und
eine Messung gegen 886.

### L0. Grundlinie
- Zuerst Befehl 0.1 ausführen und committen.
- Danach die Werkzeuge aus `scratchpad/m887/livestream/` (`lsh.js`, `mikro.js`, `spur.js`, `ana.js`) auf den Baum
  `dmx-live` richten.
- Die 886-Grundlinie einmal festhalten: 7 000 Zeilen, 6 andere im Raum, Flut von 1 Zeile/s für 20 s, CPU 4× und 6×,
  ohne Fotos und mit Fotos (3 von 30 Autoren).
- Gemessen werden: Blockade-Anteil, längster Rahmen, Wartezeit eines Tipps, Kosten je Zeile und je Verlauf-Seite.

### L1. chatSichern vom Empfang entkoppeln (größter Hebel)
- `chatSichernBald()` ersetzt an allen Aufrufstellen den direkten Aufruf: `nachrichtAnhaengen` (7634) sowie die
  Stellen 6765, 7902, 7945 und 8284.
  - Es setzt eine Marke „schmutzig“ und plant einen Lauf per `requestIdleCallback({timeout: 5000})`, ersatzweise
    `setTimeout`.
  - Zwischen zwei echten Läufen liegen mindestens 20 s.
- **Sofort und synchron** läuft `chatSichern()` bei `pagehide`, `visibilitychange → hidden`, in `verlassen()` (8540,
  bzw. dem bestehenden Aufruf 8609), in `chatLeeren` und beim Raumwechsel. `pruefVerlaufSetzen` bleibt sofort.
- **Fotos einmal:**
  - In der gespeicherten Zeile (Lager UND localStorage-300) wird ein `data:image` in `n.bild` durch `bildH`
    (`bildFinger`) ersetzt.
  - Das Foto selbst geht je Autor und `bildH` einmal über `lagerEinmal` ins Lager, unter dem Schlüssel
    `"chatbild:" + bildH`.
  - Beim Lesen wird es wieder eingesetzt. Das alte Format mit dem Foto in der Zeile bleibt lesbar.
- **Doppelprüfung:** ein Kennungs-Set neben `zustand.nachrichten`. Wechselt die Array-Referenz, wird das Set neu
  aufgebaut (Wächter `set.quelle !== zustand.nachrichten`). So muss nicht jede Ersetz-Stelle angefasst werden.
- Der `lagerGelesen`-Schutz bleibt unverändert: kein Überschreiben vor dem Lesen.
- **Neue Sonde `werkzeug/pruefe-887-sichern.js`:**
  - (a) Bei einer Flut läuft chatSichern höchstens 1× in 20 s.
  - (b) Nach `pagehide` enthalten Lager und localStorage alle Zeilen.
  - (c) Nach dem Neuladen ist der Verlauf vollständig, die Fotos sind wieder da, Sprachnachrichten und Bilder kommen
    aus dem Lager.
  - (d) Ein Speicherstand im 886-Format wird richtig gelesen.
  - (e) Gegenprobe gegen 886 ist rot.
- **Mitlaufen** müssen alle Sonden zu Verlauf, Lager, Sprachnachrichten und Bildern sowie `884-leitung`,
  `885-praesenz` und `885-sparsam`.
- **Ziel bei CPU 4×:**
  - eine Zeile ≤ 90 ms (heute 178 ms ohne Fotos, 587 ms mit Fotos)
  - Blockade in der Flut ≤ 35 % (heute 79–96 %)
  - kein Rahmen über 300 ms

### L7. supabase-js pinnen (eine Zeile, Stabilität)
- In `index.html:444` wird `@2` durch die am Bautag ausgelieferte Fassung ersetzt.
- Sonden: `884-leitung`, `885-praesenz`, `884-ton310`, `885-sparsam`.

### L6. Feldmessung schärfen
- **`messung.js`, `loafObs` (Z. 369ff):** Je Long Animation Frame werden die 3 längsten Skripte festgehalten, mit
  `invoker`, `invokerType`, `sourceURL@charPosition` und Dauer. Dazu kommen `blockingDuration`, `renderStart` und
  `styleAndLayoutStart`.
- **`raumBauen` (Z. 422ff):** zusätzlich die Zahl der Verlaufzeilen, die Zeichenzahl der letzten Sicherung und die
  Zahl der Sicherungen pro Minute.
- Alles läuft in derselben Sendung, ohne zusätzliche Anfrage. Die Größenbremse gilt, Inhalte werden keine
  mitgeschickt.

### L4. Auto-Blätter ohne Ruck
- **Vorab-Malen ersetzen:** Statt des synchronen Vorab-Malens (`app.js:57948`) läuft
  `Promise.all(bilder.map(i => i.decode()))`.
  - Das dekodiert abseits des Hauptfadens, der Speicher bleibt wie heute.
  - Ohne `decode` gilt der alte Weg, aber nur in einer Leerlauf-Pause.
- **Im Auftritt (`lcAuftrittAuto3d`, Schleife Z. 58238):**
  - Vor dem ersten Bild werden die nötigen Blätter per `createImageBitmap` vorbereitet, asynchron und mit höchstens
    250 ms Warten. Gelingt das nicht, zeichnet der Auftritt wie heute.
  - Nach dem Auftritt folgt `close()`.
- **Unverändert bleiben:** der Vorlade-Plan, welche Arten wann geladen werden, und die Blattgröße. Halbe Blätter für
  Telefone wären sichtbar, das geht nur als Vorschlag.
- **Neue Sonde `werkzeug/pruefe-887-auto.js`:**
  - Das Vorladen erzeugt bei CPU 4× keinen Langläufer über 100 ms (heute 1 130 ms).
  - Der Auftritt startet nicht später als bei 886 (innerhalb der Rauschgrenze).
  - Erstes und mittleres Bild sind pixelgleich mit 886.

### L2. Verlauf schlank verarbeiten (Maßnahme 2a, unsichtbar)
- `verschmelzen` (2486) wird ein Merge zweier sortierter Listen statt `concat` + Sortieren.
- **Nach Hintergrund-Seiten** (`verlaufRestHolen` 7862) kein volles `melden()` mehr. Stattdessen `melden("aeltere")`:
  Der Zuhörer frischt dann nur Zahl und Knopf der älteren Zeilen auf.
- **`verlaufFrischHolen` (7907)** hängt nur neue Zeilen an.
- Seiten werden in Leerlauf-Stücken verarbeitet. Gesichert wird nur über L1.
- **NICHT bauen:** Das Vorholen bis 20 000 Zeilen bleibt (2b ist ein Vorschlag im Funk).
- **Sonden:** Doppelzeilen, Bildzwillinge, `ZUSATZ_FELDER`, Hochrollen/`lcAeltereLaden`.
- **Ziel:** je Verlauf-Seite ≤ 120 ms bei CPU 4× (heute 237–390 ms, mit Fotos 1,45 s).

### L3. Neue Zeile nur anhängen, Zeichnen pro Bild bündeln
- **Eigene Meldeart:** `empfangen("text")` und `nachrichtAnhaengen` melden `melden("zeile")`.
- **Zuhörer** (`app.js:70255`): Bei „zeile“ zeichnet er nur `livechatChatAuffrischen`, nicht Plätze, großes Bild und
  Streifen.
- **Bündeln:** Alle Meldungen eines Bildes werden per `requestAnimationFrame` zu EINEM Zeichnen zusammengefasst.
  - Ist eine Meldung ohne Art dabei, folgt ein volles `renderLiveChat()`.
  - Bei `document.hidden` wird nur eine Marke gesetzt, gezeichnet wird beim Zurückkommen.
- Die Marke wird nur für neue oder geänderte Zeilen gebildet.
- `lcNachUnten` läuft einmal pro Bild, ohne direkt nach dem Schreiben zu lesen.
- **Sonden:** alle Chat-Sonden, `livechatEffekteAb`, Lehrer-Zustand, Aufgabe/Bezug, Bilder aus dem Lager, Halten am
  Ende beim Rollen. Wo eine Sonde direkt nach dem Ereignis ins DOM sieht, wird ein Bild gewartet. Die Sonde wird dafür
  nicht abgeschwächt.
- **Ziel:** eine Zeile ≤ 40 ms bei CPU 4×.

### L5. Spieltakt entschärfen
- In `zeichnen()`/`schmuck()`/den LP-Bögen (`spiel.js:6007/6086/6233`) erst alle Maße lesen, dann alle Stile
  schreiben. Stile nur bei Änderung setzen.
- `localStorage.setItem(dma_spiel_dabei/raum)` nur bei Änderung.
- **DOM-Pflege** (zeichnen … schnellZeichnen) nur, wenn sich das Zeichen aus Stand, Plätzen und Sichtbarkeit geändert
  hat oder das Klassenzimmer sichtbar ist.
- **Unverändert:** `abrufen()` und das ganze Netzverhalten (`885-sparsam`).
- **Erhalten bleiben müssen:** flüchtige Klassen (`sp-feuert`, Tierreaktionen), `platzWaechter` und alle
  `pruefe-spiel*`.

### Schnitt und Übergabe
- **Lieferpunkt A (Mindest-887):** L0 + L1 + L7 + L6 grün und gemessen. Ist 886 schon auf main und brauchen L4/L2/L3/L5
  danach mehr als 3 h, liefert der Dirigent A sofort als 887. Der Rest folgt dann als 888.
- **Lieferpunkt B (volles 887):** zusätzlich L4 und L2. L3 und L5 kommen nur mit, wenn sie bis dahin grün sind, sonst
  in 888.
- **Übergabe:**
  - zuerst den finalen 886-Commit per `git merge` einmischen (Stempel neu bauen, siehe 0.11)
  - alle Sonden der Stufen + `885-sparsam`, `885-rueckkehr`, `885-swvorladen`, `884-notweg`, `884-leitung`,
    `885-praesenz`, `884-ton310` laufen lassen
  - den 887-Abschnitt in `SPIELSYSTEM.md` schreiben
  - einen Prüfbericht mit Messtabelle (886 gegen 887, Median, Rauschgrenze, CPU 4×/6×, ohne/mit Fotos)
- Ausgeliefert wird im Hauptbaum.

---

## 3. Strang MODUL → Vite-Grundlage und erste Module

**Schnitt gegen LIVE:**
- MODUL fasst bis zum Einmischen von 887 diese Dateien NICHT an: `livechat.js`, `spiel.js`, `messung.js`,
  `filmspieler.js`, `klassenzimmer.js`, `livechat.css`.
- In `app.js` sind diese Bereiche gesperrt: `lcAuto3d*` (Z. 57900–58700), `livechatChatAuffrischen`, `lcAmEndeHalten`,
  `lcNachUnten`, `renderLiveChat` (Z. 67800–69400) und der LiveChat-Zuhörer (Z. 70200–70300).
- Vor jedem Commit, der `app.js` berührt: `git diff 7e23e157 live-haenger -- app.js` lesen, um Überschneidungen
  auszuschließen. Das ist nur Lesen.

### M0. Sicherung zuerst
- `.gitignore` bekommt `node_modules/` (die Zeile `.claude/` bleibt). Committen, BEVOR irgendein `npm install` läuft.
  Sonst landen rund 32 MB in `claude/sicherung-module`.
- Befehl 0.1 ausführen. Beides committen.

### M1. Gerüst (ohne Verhaltensänderung)
- **Pakete:**
  - `package.json` mit `"private": true`, OHNE `"type"`.
  - `npm install --prefix /home/user/dmx-module --save-dev --save-exact vite@6.3.5`
  - `package-lock.json` committen.
- **`vite.config.mjs`:**
  - Allgemein: `base: "./"`, `publicDir: false`.
  - `build`:
    - Ausgabe: `outDir: "bau"`, `emptyOutDir: false`, `manifest: "manifest.json"` (also `bau/manifest.json`).
    - Ziel und Verkleinern: `target: "es2020"`, `modulePreload: { polyfill: false }`, `minify: "esbuild"`,
      `sourcemap: false`.
  - `rollupOptions`:
    - `input` = jede Datei in `src/*.js` als eigener Eingang.
    - `preserveEntrySignatures: "strict"`, `treeshake: { moduleSideEffects: true }`.
    - `output.entryFileNames "[name]-[hash].js"`, `chunkFileNames "t-[name]-[hash].js"`,
      `assetFileNames "t-[name]-[hash][extname]"`.
    - `onwarn`: `EMPTY_BUNDLE`, `MISSING_EXPORT`, `CIRCULAR_DEPENDENCY` und `EVAL` werfen einen Fehler.
- **Flacher Graph (gegen die Hash-Kaskade):**
  - Eingänge importieren einander nicht statisch.
  - Geteilt wird über die bestehende window-Brücke (`window.LiveChat`, `Backend`, `DMA_*`).
  - Laden bei Bedarf geht über den Namen aus `DMA_MODUL`, nicht über `import("./x.js")` im Aufrufer.
  - Kleine Helfer kommen lieber doppelt in jedes Stück als in einen gemeinsamen Kern.
- **`werkzeug/fassung-setzen.js --nur-stempel`** wird erweitert. Der Haken-Text bleibt unverändert.
  - (a) Eine Prüfsumme über `src/**`, `vite.config.mjs` und `package-lock.json` wird mit `bau/quelle.json` verglichen.
    Gebaut wird nur bei einer Änderung, mit `node_modules/.bin/vite build`.
  - (b) Aus `bau/manifest.json` entsteht die Zeile `window.DMA_MODUL = {"rueckfrage":"bau/rueckfrage-XXXXXXXX.js",…}`
    direkt hinter `DMA_STEMPEL`.
  - (c) `git add bau index.html` übernimmt das Werkzeug selbst.
  - (d) Bei einem Baufehler bleiben der alte `bau/` und das alte `DMA_MODUL` stehen, es gibt eine laute Meldung auf
    stderr und Rückgabe ≠ 0. Ohne Vite (kein `node_modules`) gilt dasselbe.
  - (e) Aufräumen: Gelöscht wird nur, was keines der letzten 3 Manifeste aus git mehr nennt.
  - `min/` bleibt bis zum Ende des Umbaus bestehen.
- **`sw.js`:**
  - Neue Regel für `bau/*-[A-Za-z0-9_-]{8}.(js|css|json)`: erst aus dem Speicher, sonst aus dem Netz, OHNE
    SHA-1-Nachrechnen.
  - Je Grundname höchstens 2 Generationen.
  - Die Konstanten-Namen (`KASTEN`, `SEITE`, „draussen“) bleiben.
  - Die Sonden `885-swvorladen` und `885-rueckkehr` werden um Fälle für `bau/` erweitert.
- **Sonden:**
  - `werkzeug/pruefe-887-bau.js` prüft:
    - keine Eingangsdatei ist leer
    - kein Name beginnt mit `_` oder `.`
    - Manifest, `DMA_MODUL` und Dateien stimmen überein
    - die Stücke der letzten 3 Fassungen sind vorhanden
    - beim Start gibt es keine 404
    - `src`-Prüfsumme = `bau/quelle.json` (fängt einen Commit, bei dem der Bau fehlgeschlagen ist)
    - Kaskaden-Test: eine 1-Zeilen-Änderung benennt nur ihr eigenes Stück um
  - `werkzeug/pruefe-887-bruecke.js` (Brückenwächter):
    - Geprüft wird nach dem Laden in drei Fällen: als Gast, mit Konto und mit offenem Klassenzimmer, jeweils mit `min`
      und mit `?quelle`.
    - Die window- und globalen const-Namen müssen eine Obermenge von `werkzeug/bruecke-liste.json` bleiben.
    - Die Reihenfolge stimmt, und es gibt keinen `pageerror`.
  - `werkzeug/quelle-lesen.js`: liefert die „logische Datei“ (z. B. `app.js` + `src/app/**`). Die Sonden, die
    Quelltext lesen, stellen erst um, wenn etwas aus ihrer Datei umzieht.

### M2. Pilot: `rueckfrage.js` (Walkie) als Modul
- `src/rueckfrage.js` ist der Inhalt der IIFE als Modulkörper, 1:1. Die window-Exporte bleiben (`window.Rueckfrage` …).
- **`dmaWalkieLaden` in `index.html` (Z. 1127):**
  - Steht `DMA_MODUL.rueckfrage` und kein `?quelle`, gilt `s.type = "module"; s.src = <bau-Datei>`.
  - Mit `?quelle` wird `src/rueckfrage.js` als natives Modul geladen.
  - `onerror` führt zum klassischen `min/rueckfrage.js` und von dort zur Quelle, so wie heute. Der Walkie hat damit
    immer einen Rückweg.
- Die klassische Datei bleibt eine Fassung lang als Rückfall liegen.
- **Sonden:** alle `pruefe-*rueckfrage*`/Walkie-Sonden, `pruefe-887-bau`, `pruefe-887-bruecke`, `884-notweg`,
  `885-sparsam`.
- **Messung:** Fälle kalt, wieder und sw gegen 886 (es darf nicht langsamer werden).
- **Damit ist das Muster einmal von Anfang bis Ende erprobt:** Haken, Bau, Lader, SW, `?quelle`, Rückfall, Sonden.
- **Lieferbar** als erste Modul-Fassung (nächste freie Nummer nach 887).
- **Übergabe (MODUL, gilt für jede Modul-Fassung):**
  1. `node werkzeug/pruefe-887-bau.js` (B und S) muss grün sein, VOR jeder Auslieferung und vor jedem Einmischen.
     Grund: Der Haken vor dem Commit meldet einen gescheiterten Vite-Bau nur auf stderr und lässt den Commit durch
     (der Haken-Text bleibt für alle Bäume gleich). B5 fängt einen solchen Commit.
  2. `node werkzeug/fassung-setzen.js <zahl>` bricht bei einem Baufehler oder auseinanderlaufendem Gleichlauf ab,
     BEVOR `DMA_VERSION` oder `fassung.json` sich ändern (Rückgabe 1, 887-bau B8).
  3. Mit Daten-Stücken (M3): `node werkzeug/pruefe-887-daten.js` grün.
  4. Danach die Sonden und die Messung der Stufe wie oben.

### M3. Übungsdaten als JSON (echter Gewinn für schwache Geräte)
- **Neues Werkzeug** `werkzeug/daten-bauen.js`:
  - Es erzeugt aus der unveränderten JS-Quelle `bau/daten/<name>-<hash>.json`.
  - Ein Tiefenvergleich prüft, dass nichts verloren geht. Bearbeitet wird weiter die JS-Quelle.
  - Die Einträge kommen in `DMA_MODUL`.
- **Reihenfolge:**
  1. `data-uebungen.js` (6,1 MB, nach Kategorie geteilt, geladen nur die gebrauchte Kategorie)
  2. `vokabeln/*.js`
  3. `kalender/*.js`
  4. die übrigen reinen `data-*.js`
- **Ausgenommen:** `data-lesetexte` (Bau-Funktion), `data-exercises` und `data-vocab` (Code).
- Geholt wird per `fetch`, das Parsen läuft mit `JSON.parse`. Die Nutzer warten auf ein Promise (`ladeDatenteil`,
  `wortschatzNachziehen`).
- **Gemessen** (Node, Parsen): JS → JSON 2,4× (`data-uebungen`), 7× (`vokabeln/alltag`), 2,9× (`kalender`).
- **Sonden:** alle Übungs-, Wortschatz- und Kalender-Sonden. Neue Sonde `pruefe-887-daten.js`: JSON = Quelle,
  Kategorie lädt einzeln.
- **Ergebnis 01.11. (Logbuch Modul): JSON ist im Browser LANGSAMER als das Skript** (Chromium, CPU 4×; eine Kategorie
  kalt +15 ms, wieder +27 ms; ganze Datei +647/+787 ms; mit Service Worker dasselbe). Das Skript wird beim Laden
  nebenher übersetzt und ab dem dritten Laden aus dem Code-Speicher genommen, JSON nicht. **M3 als JSON entfällt.**
- **M3b (vom Dirigenten freigegeben, gebaut im Zweig `module-umbau` ab 19b63a53, Logbuch Abschnitt 7): nach Kategorie teilen, aber als SKRIPT.** Der Hebel
  ist nicht das Format, sondern die Menge: „Lernen“ wartet heute auf die ganze Sammlung (6,0 MB, 1,2 MB gepackt:
  4G ~1,1 s, 3G ~6 s Leitung, dazu 262 ms Ausführen bei CPU 4× mit einem Langläufer von 75 ms). Die Übersicht
  braucht ohne gewählte Kategorie gar keine Aufgaben (nur `maxAvailable` der GEWÄHLTEN Kategorien liest die Sammlung);
  eine Kategorie wiegt gepackt 9 KB (Median) bis 86 KB (`it-alltag`) und braucht 31 ms kalt, 10 ms wieder.
  - Bau: aus `data-uebungen.js` je Kategorie eine Skript-Datei (erzeugt wie `min/`, Name aus dem Inhalt), Karte der
    Kategorien in `DMA_MODUL` (+1,3 KB gepackt in `index.html`) oder ein kleines Verzeichnis.
  - App: `ladeUebungen(ids)` lädt nur diese; `renderSetup` zeichnet sofort und lädt bei der Wahl; „Runde starten“
    wartet auf die gewählten. Ganze Sammlung weiter für Kalenderrücken (Tagesaufgabe), Wörterbuch-Erweiterung und
    `spiel.js` (gesperrt, lädt `data-uebungen.js` selbst).
  - Messen: neuer Fall „Übung öffnen“ (Tipp „Lernen“ → Karten; Wahl → Start) in `ladezeit-messen.js`, 4G/3G,
    kalt/wieder/sw, gegen die Vorfassung.
  - Platz: GitHub Pages steht bei 947,6 MB von 1 GB (Abschnitt 6, Nr. 6). Die geteilten Dateien kämen zur ganzen
    Datei dazu (einmal +6 MB; danach je Änderung nur die geänderten Kategorien, weil der Name aus dem Inhalt kommt).

### M4. app.js-Pilot: tutor + betonung
- Die Gruppen ziehen nach `src/app/tutor.js` bzw. `betonung.js`.
  - Helfer bekommt das Modul über `window.DMA_APP` (in app.js gesetzt und erst beim Aufruf gelesen).
  - Die Eingänge stellt `src/bruecke.js` unter dem alten Namen auf `window`, mit einer Prüfung, dass nichts
    überschrieben wird.
  - In app.js bleiben dünne Weiterleitungen.
- `teile-bauen.js` lässt die verschwundenen Namen von selbst weg.
- Erst nach M2, mit Brückenwächter und `quelle-lesen` für die betroffenen Sonden.
- **Stand 07.11.: gebaut auf `modul-m4`** (Logbuch Abschnitt 7). Start und Tutor-Öffnen gleich schnell (im Rauschen);
  ein Update nach einer Tutor-/Betonungs-Änderung kostet 7,9 statt 848 KB gz. **08.11.: Nachbesserung Runde 1
  eingebaut** (Notweg im Funkloch, fremde Funktion, Werkzeug und Strings, Warteschlange) – Sonden grün, Gegenproben
  auf d9637a22 und 2417165d rot. **08.11.: Nachbesserung Runde 2 eingebaut** (Helferwechsel 887 → dieser sw.js im
  Funkloch, Rückweg erst bei DOMContentLoaded) – Sonde 887-modul-app W auf d9637a22 grün, auf 542e4250 rot.

### M5. Stadt als eigene Vite-Seiten (dritter Agent möglich, sobald M1 steht)
- `stadt.html`/`stadt-leicht.html` werden Vite-Mehrseiten-Einträge. Die Packer `stadt-packen.js`/`leicht-packen.js`
  entfallen.
- Die Hauptseite ist dabei nicht berührt.
- Sonden: `pruefe-stadt-*`, `-844`, `?quelle=1`, Ladebild.
- **Voraussetzung (seit M5, Prüfung Runde 1):** Vite im Baum (`node_modules/`, `npm ci`). Seit M5 baut nur noch Vite die
  Stadt; die Packer liefen auch ohne `node_modules`. Fehlt Vite in einem git-Baum (der Hauptbaum hat bis heute kein
  `node_modules`), holt `werkzeug/modul-bauen.js` es beim nächsten Bau EINMAL mit `npm ci` (Fassungen aus
  `package-lock.json`, ≈ 34 MB, nicht in git) – so wie `fassung-setzen.js` esbuild für `min/` holt. Geht das nicht (kein
  Netz), bricht der Bau laut ab und nennt die geänderte Datei; der Haken lässt den Commit trotzdem durch (sein Text bleibt
  für alle Bäume), dann sofort `npm ci` und `node werkzeug/fassung-setzen.js --nur-stempel` nachholen.

---

## 4. Danach bis zum vollständigen Umbau (Reihenfolge verbindlich)

Jeder Schritt ist eine eigene Fassung und wird verschränkt gegen die Vorfassung gemessen. Der Brückenwächter muss grün
sein. Notweg und `?quelle` bleiben als Rückfall.

| # | Schritt | Voraussetzung | Kern |
|---|---|---|---|
| 5 | **887 einmischen** in `module-umbau` (`git merge main`) | 887 (und ggf. 888) live | Ab hier gilt der Klassenzimmer-Code mit den 887-Änderungen |
| 6 | **spiel.js → `src/spiel/`** | 5 | `dmaSpielLaden` ruft `import()`. Danach Aufteilen in einen Raum-Takt-Kern und die Inhalte als dynamische Stücke |
| 7 | **Klassenzimmer A: `livechat.js` 1:1 als Modul** | 5 | Gleicher Code, gleicher Platz in der Reihenfolge, window-Brücke. Sonden `884-leitung`, `885-praesenz`, `884-ton310` |
| 8 | **Klassenzimmer B: lc/livechat/kz aus app.js** in dünnen Scheiben nach `src/raum/` | 7 | 215 eigene Hüllvariablen ziehen mit, die 25 geteilten werden zu `raumZustand`. EINE asynchrone Grenze beim Öffnen und Zurückkehren (`import`), danach gibt es im Raum kein synchrones XHR und kein `eval` mehr (Code-Cache: −300…−500 ms je Öffnen auf dem schwachen Android). Die Scheibe mit der Grenze wird einzeln ausgeliefert |
| 9 | **Klassenzimmer C: Chat-Effekte** als je eigenes dynamisches Stück | 8 | Vorladen in der Ruhepause wie heute |
| 10 | **Startpfad:** core, bildverwaltung, data-vocab, quiz, baukasten, backend 1:1 als Module, supabase-js als eigenes gepinntes Stück `bau/supabase-*.js` | 9 | backend.js OHNE Logikänderung (Bremse 885, Start-Tor 886, `885-sparsam` 162 Prüfungen). Der Inline-Lader in `index.html` bleibt klassisch |
| 11 | **Rest von app.js** (Postfach, Freunde, Admin, Beta, Reise, Profil …) als dynamische Stücke. Danach `dmaTeil*`, `teile-bauen.js`, `app-teile.json` und `min/` stilllegen | 10 | Update-Download nur noch für echte Änderungen (885→886 heute 1 075 KB gz, mit Stücken etwa 290 KB) |
| 12 | **Brücke abbauen:** window-Namen, die kein klassisches Skript mehr liest, fallen weg | 11 | Was Sonden und Messung brauchen, bleibt |

Parallel und unabhängig: M5 Stadt. Ebenfalls unabhängig ist Kritisches CSS nach Bereichen (Analyse LEISTUNG, Nr. 5).
Dafür ist vorher ein Pixelvergleich je Ansicht Pflicht.

---

## 5. Zeitplan (ehrlich)

Geschätzt, nicht gemessen. Der Engpass ist die eine Chromium-Reihe (443 Browser-Sonden), nicht das Schreiben des Codes.
Dazu kommen das Wochenlimit und Freigaben von Xander. Die Daten nehmen an, dass ohne lange Pausen gearbeitet wird.

| Was | Arbeitszeit | fertig zum Ausliefern |
|---|---|---|
| 886 | Hauptbaum, letzte Prüfung | heute (01.11.) |
| **887 Lieferpunkt A** (L1 chatSichern + L7 + L6) | 4–6 h | **heute Nacht / 02.11. früh** |
| **887 voll** (+ L4 Auto, L2 Verlauf; L3/L5 wenn grün) | weitere 5–8 h | **02.11.** |
| 888 (L3/L5, falls nicht in 887) | 3–5 h | 02.–03.11. |
| M0 + M1 Gerüst, SW, Bau- und Brücken-Sonde | 1 Tag (parallel zu 887) | 02.11. |
| M2 Pilot Walkie → **erste Modul-Fassung** | ½ Tag | **03.11.** |
| M3 Übungsdaten JSON | 1–1½ Tage | 05.11. |
| M4 tutor/betonung; M5 Stadt (parallel) | je 1–2 Tage | 06.–07.11. |
| 6–7 Spiel und Klassenzimmer A | 2–3 Tage | ~11.11. |
| 8–9 Klassenzimmer B und C (mehrere Fassungen) | 1½–2 Wochen | ~22.11. |
| 10–12 Startpfad, Rest, Abschluss | 1 Woche | **~29.11.–06.12.** |

**Ganzer Umbau: 3½–5 Wochen, Ende November bis Anfang Dezember.** Der Livestream-Gewinn kommt mit 887 sofort und hängt
nicht am Umbau. Der zweite spürbare Gewinn im Raum kommt mit Schritt 8: kein `eval` und kein synchrones Nachladen mehr.

---

## 6. Vorschläge an Xander (brauchen sein Ja, werden NICHT gebaut)

1. Ältere Chatzeilen erst beim Hochrollen nachladen statt beim Betreten bis 20 000 vorzuholen. Das spart Abfragen und
   Rechenzeit; beim Hochrollen gibt es ein kurzes Nachladen.
2. Deko-Animationen (Wetter-Sterne, Tutor-Atmen, verdeckte Laufschrift) pausieren, solange das Klassenzimmer offen ist.
   Vorher wird das mit einer Gerätespur bestätigt.
3. Halb so große Auto-Blätter für Telefone (ein Viertel Speicher und Dekodierzeit).
4. Auf schwachen Geräten bei Szenen-Filmen keine Vollbild-Unschärfe.
5. Sprechring mit kurzer Mindesthaltezeit gegen Flattern.
6. `werkzeug/backup` (234 MB) aus der Veröffentlichung nehmen (Pages-Grenze 1 GB, heute 947,6 MB).

---

## 7. Logbuch Modul (bis zur ersten Modul-Auslieferung hier, danach in SPIELSYSTEM.md)

- 01.11. Bauplan festgelegt (dieses Dokument). Stichproben siehe Abschnitt 1. Der Sed-Befehl aus 0.1 wurde an einer
  Kopie geprüft: 55 Dateien, `node --check` 55/55 ohne Fehler.
- 01.11. **Modul-Umbau — Schritt 1 (M0, M1, M2): Vite-Grundlage und das Walkie als erstes Modul.** Zweig
  `module-umbau`, Grundlage 7e23e157 (886). Alles unsichtbar; Gäste und Schüler laden nichts anderes als bisher.
  - **M0:** `.gitignore` + `node_modules/` (eigener Commit vor jedem npm), dann Befehl 0.1: 55 Dateien, grep leer,
    `node --check` 55/55.
  - **M1 Gerüst:** `package.json` (privat, ohne `"type"`), `vite@6.3.5` und **`esbuild@0.28.2` exakt gepinnt**.
    Grund für esbuild oben: Vite bringt esbuild 0.25.12 mit; `require("esbuild")` in `fassung-setzen.js`,
    `teile-bauen.js`, `stadt-packen.js` … hätte sonst dieses gegriffen und `min/` anders verkleinert (neue Stempel für
    alle Dateien, jedes Gerät hätte alles neu geholt). Geprüft: `min/rueckfrage.js`, `core.js`, `quiz.js` mit dem
    gepinnten esbuild Byte für Byte gleich; `fassung-setzen.js` nimmt für `min/` nur 0.28.2 (Fassung geprüft).
    `vite.config.mjs` wie Plan (base `./`, outDir `bau`, Manifest `bau/manifest.json`, es2020, kein
    modulePreload-Polyfill, `[name]-[hash].js`, `preserveEntrySignatures: "strict"`, onwarn EMPTY_BUNDLE /
    MISSING_EXPORT / CIRCULAR_DEPENDENCY / EVAL = Baufehler; Eingänge = `src/*.js`, flacher Graph).
    `werkzeug/modul-bauen.js` (aus `fassung-setzen.js --nur-stempel`, Haken-Text unverändert): Prüfsumme über
    `src/**`, `vite.config.mjs`, `package-lock.json` gegen `bau/quelle.json`, gebaut nur bei Änderung, in einen
    leeren Ordner außerhalb des Baums, erst nach ganzem Erfolg nach `bau/` (Manifest zuletzt); Baufehler oder kein
    Vite → `bau/` und `DMA_MODUL` bleiben, laute Meldung, Rückgabe 2 (Stempel für `min/` trotzdem). `git add
    index.html min bau` macht das Werkzeug selbst (bei Rückgabe ≠ 0 fügt der Haken nichts mehr an – `min/` muss
    aber zu den Stempeln passen). Aufräumen nur, was weder das neue noch eines der letzten 3 Manifeste aus git nennt.
    `window.DMA_MODUL` steht direkt hinter `DMA_STEMPEL`; `DMA_STEMPEL` nennt jetzt auch `src/rueckfrage.js`
    (für `?quelle`). Ein Bau dauert 0,7 s.
  - **sw.js:** Regel für `bau/…-<8 Zeichen>.(js|css|json)` ohne Abfrage: zuerst aus `dma-dateien-1`, sonst Netz,
    ohne SHA-1; je Grundname (`bau/rueckfrage.js`) höchstens 2 Generationen (die zuletzt abgelegten). Konstanten
    unverändert.
  - **M2 Walkie als Modul:** `src/rueckfrage.js` = Körper der Hülle 1:1 (2 Leerzeichen weniger eingerückt,
    `return {` → `window.Rueckfrage = {`; „use strict“ bleibt). `dmaWalkieLaden`: mit `DMA_MODUL.rueckfrage`
    `<script type="module" src="bau/rueckfrage-CfC8vCNA.js">`, mit `?quelle` `src/rueckfrage.js` nativ; Fehler →
    der bisherige klassische Weg (min/ → Quelle); Browser ohne Module (`noModule` fehlt) → gleich klassisch. Bau:
    30 308 B (gz 11 327) gegen `min/rueckfrage.js` 30 344 B (gz 11 335) – gleich groß, wie erwartet (Module allein
    machen nichts kleiner, Abschnitt 1).
  - **Gleichlauf:** `rueckfrage.js` bleibt eine Fassung lang als Rückfall. **Bearbeitet wird ab jetzt
    `src/rueckfrage.js`**; den Rückfall schreibt `node werkzeug/quelle-lesen.js --klassisch rueckfrage.js >
    rueckfrage.js` (Rundreise Byte für Byte geprüft). Laufen beide auseinander, meldet es jeder Commit laut
    (Rückgabe 2) und 887-bau B6 ist rot.
  - **Neue Sonden:** `pruefe-887-bau.js` (B1–B9 ohne Browser, S im Browser) und `pruefe-887-bruecke.js`
    (Brückenwächter, Liste `werkzeug/bruecke-liste.json` aus 7e23e157: gast 353, konto 356, raum 357 Namen,
    Schnittmenge aus min/ und `?quelle`); `885-swvorladen` Prüfung 12 (bau/); `885-schlank` kennt das Modul
    (Muster `rueckfrage(-<hash>)?.js`, Teil F: Rückweg bau → min → Quelle, Teil Q zählt die Zeile `DMA_MODUL` wie
    `DMA_STEMPEL` nicht mit; ein Kommentar in index.html fiel dafür weg, Budget 6 500 Zeichen).
  - **M3-Vorarbeit:** `werkzeug/daten-bauen.js` (nur Prüfen; schreibt erst mit `--schreiben`): alle 76 Kandidaten
    JSON-fähig, Mischen/Ersetzen je Pfad erkannt, doppelter Tiefenvergleich (leeres window und fremder Vorbestand).
  - **Sonden (Stand 08:05 UTC, dieser Baum, über die Sperre, nacheinander):**
    - grün: `887-bau` B1–B10 + S (Gast/Betreiber min/`?quelle`/ohne Module); `887-bruecke` 18/18 (gast, konto, raum ×
      min/`?quelle`); `885-swvorladen` inkl. neuer Prüfung 12 und 11 (694 gleich wie mit altem sw.js);
      `885-schlank` Q A–G; `runde99-rueckfrage`; `walkie207-flug`; `884-notweg` („alles grün“); `884-vollbild` mit
      `?quelle` und `MIN=1` (nach Sonden-Berichtigung, s. u.); `884-diktat` `?quelle` (der ganze Lauf braucht > 10 min,
      daher geteilt; min/ steht noch aus); `885-sparsam` A–E, G, H, L, M, N, R, P, U, X3, X5, V, NT, SB, SM, SWa, SWc
      (90 Prüfungen, 0 rot; in Stücken, weil der ganze Lauf > 10 min braucht); `885-rueckkehr` R, K, G, F, T, Z, Y, W, N, S
      (0 rot).
    - **Gegenproben rot wie erwartet:** `887-bau` gegen 7e23e157: B 19 rot (u. a. B10 mit 55 Dateien), S 2 rot (Walkie
      klassisch statt Modul; die 3 übrigen roten S-Zeilen sind 404 für Bilder/Filme, die der Vergleichsordner nicht
      hatte); `887-bruecke` mit `BRUCH=Rueckfrage`: konto-min und konto-quelle rot („fehlt: Rueckfrage“);
      `885-swvorladen` gegen 7e23e157: Prüfung 12 dreimal rot.
    - **Rot, aber schon auf 886 rot (nicht durch den Umbau):** `694-leistung` 3a (min/spiel.js-Wettlauf, seit 884
      bekannt, steht in 885-swvorladen); `885-rueckkehr` B1 (CPU 4×, Zeitgrenze 1 220 ms: neu 1 323/1 236 ms, 886
      1 334 ms im selben Zeitraum – Rechner belastet).
    - **`884-vollbild` B2m war auch auf 886 rot** (gleiche Zahlen): die Funk-Attrappe der Sonde kannte das zweistufige
      Holen aus 885 NB1 (`.in("id", …)`) nicht, die „mittlere“ Leiste bekam nie ihren Text. Attrappe berichtigt
      (76c600b1), danach grün mit `?quelle` und `MIN=1`.
    - **Offen, nicht erklärt:** `885-rueckkehr` O, zweites „Öffnen ohne Helfer, Update“: auf diesem Stand in 2 von 4
      Durchgängen statt „sofort hinein + Blase“ ein Neuladen auf die neue Fassung (betreten auf Seite 2 nach 492 ms);
      auf 886 2 von 2 grün. Der Fall ist ein Wettlauf zwischen „betreten“ (~260 ms) und der Antwort von fassung.json
      (D = 250 ms); der Walkie-Lader läuft dort nicht (kein Betreiber), sw.js ist aus („ohne Helfer“) – einen Weg, auf
      dem der Umbau das ändert, sehe ich nicht. Verschränkte Wiederholung (je 2× neu/886) steht in `rest.sh`.
  - **Messung (CPU 4×, verschränkt, A = 886 = 7e23e157, B = dieser Stand):**
    - Walkie (Sonde 885-schlank M, 8 Paare, Datenbank 150 ms, Profil 300 ms) – vorher festgelegtes Maß „Reiter da“:
      mit Merker 1 878 → 1 867 ms (gepaart **+1 ms**, 4↓/4↑), ohne Merker 1 858 → 1 866 ms (**+7 ms**, 3↓/5↑). Erste
      Walkie-Abfrage +2/+4 ms, Datei geholt −17/+2 ms. **Nicht langsamer.**
    - Gast kalt (ladezeit-messen 4G, 5 Paare): bereit 1 758 → 1 945 ms, gepaart **+134 ms [−41…+332]** (4↑/1↓),
      DOMContentLoaded +129 [−44…+340]; Wissen-Tipp −39 [−153…+27]; Langläufer-Summe +53 [−241…+325]. **Nicht
      gesichert** (der Bereich enthält 0, Rauschgrenze für bereit bei 4G Gast kalt laut 886-Gesamtmessung ±100 ms).
      Für Gäste ändert sich nur index.html um ~0,5 KB (eine Zeile DMA_MODUL, ein Stempel, der längere Walkie-Lader, der
      für Gäste nie läuft) – einen Mechanismus für +130 ms gibt es nicht; auch der DCL der Walkie-Messung lag +109 ms
      (7↑/1↓). Bevor diese Fassung geliefert wird: A/A-Lauf und Wiederholung (`rest.sh`, Punkt 1). Bleibt B danach
      über der Rauschgrenze langsamer, wird M2 NICHT geliefert.
    - Fälle „wieder“ und „sw“ stehen noch aus (`rest.sh`).
  - **M3-Vormessung ohne Browser** (Node, frischer Prozess, min/data-uebungen.js 6,0 MB): Ausführen 151–170 ms,
    JSON.parse 69–87 ms. Im Browser noch nicht gemessen (Chromium hat für Skripte einen Code-Speicher, für JSON nicht) –
    deshalb noch NICHTS eingebaut; Messskript `scratchpad/m887/modul/m3-json-messen.js` (kalt/wieder, CPU 4×).
  - **Nicht angefasst:** app.js, livechat.js, spiel.js, messung.js, filmspieler.js, klassenzimmer.js, livechat.css,
    backend.js; `DMA_VERSION` bleibt 885. Logbuch hier statt in SPIELSYSTEM.md (Plan 0.9; der Auftragstext nannte
    SPIELSYSTEM.md, der verbindliche Plan sagt bis zur ersten Modul-Auslieferung dieses Dokument).
  - **Nachtrag:** `fassung-setzen.js` schreibt `index.html` nur noch, wenn sich etwas geändert hat (vorher bei jedem
    Commit – ein Server, der die Datei gerade an eine Sonde ausliefert, konnte eine halbe lesen).
  - **Chromium-Pause ab 08:05 UTC** auf Bitte des Dirigenten (LIVE-Schlussreihe 887). Restliche Läufe:
    `scratchpad/m887/modul/rest.sh` (ab ~09:30 UTC, ein Läufer, alles über die Sperre).
- 01.11. **Modul-Umbau — Schritt M3 (Übungsdaten als JSON): gemessen, NICHT eingebaut.** Grundlage fc5e3ae3.
  - **Schritt 0, Mängel aus der M2-Prüfung (8a3a027b):**
    - a) `window.DMA_MODUL` steht nicht mehr in einem eigenen `<script>`, sondern vorn im Block von `DMA_STEMPEL`:
      `<script>window.DMA_MODUL = {…};window.DMA_STEMPEL = {…};</script>` (der Prüfer maß beim Betreiber
      DOMContentLoaded +13…+19 ms, immer in derselben Richtung). Vorn, weil `sw.js` (auch die alten Helfer auf den
      Geräten) `DMA_STEMPEL` mit `/window\.DMA_STEMPEL = (\{[^\n]*?\});<\/script>/` liest – dahinter stünde
      `DMA_MODUL` mit im Fang, `JSON.parse` scheiterte, der Helfer hielte keine Datei mehr für gestempelt.
      `modul-bauen.zeileSetzen` zieht die alte eigene Zeile hinein; `fassung-setzen.js` lässt den Vorsatz stehen.
      887-bau B3 prüft die Stelle und dass sw.js die Liste weiter liest, B8 das Ersetzen.
    - b) Name aus dem Inhalt: `daten-bauen.js` benennt nach sha256 der GESCHRIEBENEN Bytes (base64url, 8 Zeichen),
      überschreibt nie einen Namen mit anderem Inhalt (Fehler), schreibt über eine Zwischendatei und rechnet
      zurückgelesen nach. 887-bau B11: jede Datei in `bau/daten/` heißt nach ihrem Inhalt (mit Gegenprobe: fremder
      Inhalt wird erkannt), kein Hash-Name unter `bau/` hatte in git je zwei Inhalte, Arbeitsbaum = git.
    - c) `fassung-setzen.js <zahl>` baut zuerst und bricht bei Vite-Baufehler oder Gleichlauf-Bruch ab, BEVOR
      `DMA_VERSION`/`fassung.json` sich ändern (Rückgabe 1; 887-bau B8 im Wegwerf-Ordner). Gegenprobe mit dem
      Werkzeug aus fc5e3ae3: setzt „9999“ trotz Baufehler (Rückgabe 2). Übergabe MODUL in Abschnitt 3 (nach M2):
      `pruefe-887-bau.js` vor jeder Auslieferung.
    - 887-bau B (ohne Browser) grün; Gegenprobe gegen fc5e3ae3 (Vergleichsbaum aus Verweisen): B3 Stelle, B8 Ersetzen
      und B8 echte Fassung rot (dazu B4/B11 „kein git“).
  - **Messung Format (Chromium, CPU 4×, Datei vom eigenen Server ohne Leitungsbremse, je Paar beide Arten im frischen
    Profil, Reihenfolge gedreht; kalt = 1. Laden, wieder = 3. Laden im selben Profil mit HTTP-Speicher und
    V8-Code-Speicher; Maß „Daten da“ = vom Anstoß bis die Werte auf window liegen; Skript
    `scratchpad/m887/modul/m3-json-messen2.js`, Ergebnisse `…/m3/`):**
    - eine Kategorie (`wortstellung`, 212 KB), 6 Paare: Skript kalt 31 ms (25…40), JSON (`fetch` + `json()`) 46 ms
      (35…62), gepaart **JSON +15 ms** (+4…+37, 6/6 langsamer); wieder Skript **10 ms** (6…16), JSON 37 ms (30…45),
      gepaart **JSON +27 ms** (+18…+39, 6/6). Langläufer keine.
    - ganze Datei (`min/data-uebungen.js`, 6,0 MB), 5 Paare: Skript kalt 262 ms (246…293), JSON 918 ms (851…930),
      gepaart **JSON +647 ms** (5/5); wieder Skript **63 ms**, JSON 850 ms, gepaart **+787 ms** (5/5). Dafür ohne
      Langläufer (Skript: einer, 75 ms kalt / 60 ms wieder).
    - **Ergebnis: JSON ist im Browser NICHT schneller, sondern langsamer** – kalt Faktor 0,68 (Kategorie) bzw. 0,29
      (ganz), wieder 0,26 bzw. 0,07. Der Node-Vorteil (2,4×) gilt im Browser nicht: das Skript wird beim Laden
      nebenher übersetzt (Streaming) und ab dem dritten Laden aus dem Code-Speicher genommen; für JSON gibt es beides
      nicht. Nach Plan 0.5 („ein Gewinn zählt erst über der Rauschgrenze“) und Auftrag wird M3 als JSON **nicht
      eingebaut**; `daten-bauen.js` bleibt ein Prüfwerkzeug (schreibt nur mit `--schreiben`, `bau/daten/` bleibt leer).
    - **Gegenproben zum Format (alle in derselben Richtung):** mit Service Worker (CacheStorage, wie `sw.js`): Kategorie
      kalt +20 ms (6/6), wieder +30 ms (Skript 9 ms, JSON 37 ms); ganz kalt +566 ms, wieder +846 ms. `text()` +
      `JSON.parse` statt `json()`: Kategorie kalt +24 ms, wieder +34 ms; ganz +649/+898 ms. Die Schritte 2 und 3 des
      Plans ebenso: `vokabeln/alltag.js` (437 KB) wieder Skript 15 ms, JSON 64 ms (+50 ms, 6/6; mit Helfer +49 ms),
      kalt +21 ms (−23…+51, nicht eindeutig; mit Helfer +49 ms, 5/5); `kalender/10.js` (625 KB) kalt +53 ms (6/6),
      wieder Skript 10 ms, JSON 89 ms (+78 ms, 6/6). Die Node-Zahlen des Plans (2,4×/7×/2,9× für JSON) gelten im
      Browser nicht. Damit entfallen auch M3 Schritt 2–4 (vokabeln, kalender, übrige `data-*`).
    - Auffällig: JSON zeigte bei der ganzen Datei keinen Langläufer (> 50 ms), das Skript einen (53–75 ms). Der Browser
      liest den Körper in vielen kleinen Aufgaben; der Hauptfaden ist trotzdem länger belegt (850–940 ms bis „Daten
      da“ gegen 57–300 ms).
  - **Der eigentliche Hebel ist die Menge, nicht das Format** → Vorschlag M3b in Abschnitt 3 (Kategorie als Skript;
    „Lernen“ wartet heute auf 1,2 MB gepackt, eine Kategorie 9–86 KB). Braucht das Ja des Dirigenten.
  - **Sonden Schritt 0 (über die Sperre, nacheinander):** `887-bau` B (ohne Browser) und S grün (Gast, Betreiber
    min/`?quelle`/ohne Module); `885-schlank` A–G grün, Q: der Knotenvergleich war rot – die Sonde nahm für den
    Vergleich mit BASIS „die Zeile DMA_MODUL“ heraus und erwischte jetzt den ganzen Stempel-Block (ein Knoten zu
    wenig); berichtigt (2c2b583c), nur noch eine EIGENE Zeile fällt weg – danach Q 16/16 grün. Dazu die beiden
    Sonden, die `DMA_STEMPEL` selbst aus `index.html` lesen: `876-start-schlank` 62/62, `858-ladeweg` 14/14 grün.
  - **Messung Schritt 0 a (A = fc5e3ae3, B = neu, verschränkt):** Betreiber (885-schlank M, CPU 4×, 8 Paare)
    DOMContentLoaded mit Merker 1 291 → 1 302 ms (gepaart −7, 4↓/4↑), ohne Merker 1 321 → 1 301 (−26, 5↓/3↑); Reiter
    da +28/+16 ms (Grenze der Sonde 100 ms, grün). Die +13…+19 ms der Prüfung sind damit nicht mehr in einer
    Richtung zu sehen. Gast kalt 4G (5 Paare): bereit 2 255 → 2 126 ms, gepaart −22 ms [−335…+454],
    DOMContentLoaded −15 [−320…+452], Wissen-Tipp +27 [−178…+167] – kein Unterschied über dem Rauschen; der Rechner
    war während des Laufs stark belegt (bereit 2,2 s statt 1,76 s im A/A-Lauf am Morgen, A/A-Grenze dort ±~60 ms).
  - **Nicht gelaufen und warum:** Übungs-, Wortschatz- und Kalender-Sonden und die Messung „Übung öffnen“ 4G/3G – an den
    Daten-Wegen hat sich nichts geändert (nichts eingebaut). Kommt M3b, gehören sie dazu (mit neuer Sonde
    `pruefe-887-daten.js` und neuem Messfall „Übung öffnen“).
- 07.11. **Modul-Umbau — M3b: Übungsdaten je Kategorie, als SKRIPT.** Zweig `module-umbau`, Grundlage d9637a22; der
  Zwischenstand vor dem Wochenlimit (5129e779, `werkzeug/uebungen-teilen.js`) ist aufgenommen. Für Xander unsichtbar:
  gleiche Karten, gleiche Texte, gleiche Bedienung – nur ohne die 1,2 MB Wartezeit beim Öffnen von „Lernen“.
  - **Bau:** `werkzeug/uebungen-teilen.js` (5129e779; dort stand U+2028/U+2029 roh im Suchmuster – Syntaxfehler,
    berichtigt) führt die UNVERÄNDERTE `data-uebungen.js` in einem leeren Sandkasten aus (nur `DMA_DATEN.ZUSATZ_FRAGEN`,
    jede Kategorie `[a-z0-9-]`, alles JSON-fähig – sonst kein Eintrag) und schreibt 90 Teile
    `bau/uebungen/<kategorie>-<hash>.js` (zusammen 6,1 MB, gepackt 1,21 MB; Median 10 KB, größter 84 KB) und das
    Verzeichnis `bau/uebungen-<hash>.js` (2,2 KB, gepackt 1,3 KB). Name = sha256 der geschriebenen Bytes (wie
    `daten-bauen.js`), nie ein Name mit anderem Inhalt; Tiefenvergleich Verzeichnis + Teile (umgekehrt ausgeführt) =
    Quelle, Wert für Wert und in der Reihenfolge der Schlüssel (die Tagesaufgabe hängt daran). `fassung-setzen.js`
    ruft es vor jedem Commit (0,75 s, nur bei geänderter Quelle oder geändertem Werkzeug) und setzt
    `DMA_MODUL.uebungen`; scheitert es, fällt der Eintrag weg (die Seite lädt die ganze Datei, nie falsche Daten),
    laut, Rückgabe 2; eine echte Fassung bricht ab. `modul-bauen.js` räumt `bau/uebungen*` nicht weg, ein Vite-Eingang
    „uebungen“ ist ein Baufehler. Die `sw.js`-Regel für `bau/` (Unterordner, ungefragt aus dem Speicher, 2 Generationen
    je Grundname) trägt schon – je Kategorie ein eigener Grundname. Aufräumen: nur, was weder das neue Verzeichnis noch
    einer der letzten 3 Commits mit Verzeichnis nennt.
  - **Seite:** `data-exercises.js` – `ladeUebungen(ids)` holt Verzeichnis + nur diese Teile (ohne ids: alle, für
    Kalenderrücken und Wörterbuch); `uebungenDa(ids)`; sind alle Teile da, steht `ZUSATZ_FRAGEN` wie bisher (Ereignis
    `dma-uebungen-ganz`, app.js setzt dann den Topf der Tagesaufgabe neu); `alleRohfragen()` liest weiter nur die
    ganze Sammlung (alles oder nichts, wie bisher). Rückfall auf die ganze Datei: `?quelle`, ohne min/
    (`dma-ohne-min`), Notweg (`dma-ganz` nennt `data-uebungen.js`), kein Eintrag in `DMA_MODUL`, ein Teil oder das
    Verzeichnis kommt nicht. `app.js` – Tipp auf „Lernen“, `renderSetup` und „Runde starten“ warten nur auf die
    GEWÄHLTEN Kategorien (ohne Wahl: auf nichts). Steht die Übersicht schon, bleibt sie beim Tipp auf eine Karte
    stehen (kein „wird geladen“ über den Karten), das Häkchen kommt sofort. Nach dem ersten Bild der Übersicht holt
    `uebungenVorladen` die übrigen Kategorien in Ruhepausen (Karten der Übersicht zuerst, höchstens 4 zugleich,
    `fetchPriority low`), solange „Lernen“ offen ist (Spiele, Wörterbuch, Artikel-Garten … lesen die Sammlung auch;
    bisher kam sie dort mit dem Tipp auf „Lernen“ ganz) und nicht im Klassenzimmer; sonst hält es an und macht beim
    nächsten Öffnen weiter.
  - **Drei Nebenwirkungen, gefunden mit dem neuen Messfall und behoben:** (1) `getBank()` jeder Kategorie liest
    Datenblöcke aus `min/data-exercises-teil.js` (88 KB gepackt); kam der Karten-Tipp, bevor sie da waren, holte die
    Seite sie SYNCHRON – auf dem alten Stand 0,2–0,3 s, neu 1,7 s gesperrter Hauptfaden, weil der Wortschatz
    (2,26 MB) jetzt gleichzeitig die Leitung füllt. Jetzt: ein gemeinsamer asynchroner Abruf (`dmaUebTextHolen`),
    beim Tipp auf „Lernen“ als erstes und mit hoher Priorität; `ladeUebungen(ids)` wartet darauf. (2) „Runde
    starten“ rief `wortschatzBereit()` – das steht im app-Stück rest2, das jetzt noch fehlte: SYNCHRON geholt,
    1,1–1,4 s gesperrt. Jetzt `dmaTeileFuer([wortschatzBereit, merkeZustand, renderQuestion])`: die Stücke dieser
    Funktionen über die Leitung abwarten (höchstens 8 s, dann wie bisher), „Lernen“ holt sie vor. (3) Die Leitung
    teilt sich gerecht auf alle laufenden Abrufe: auf 3G teilte sich der Karten-Tipp sie mit den 26 Wortschatz-Dateien,
    bis „Runde starten“ frei war, vergingen 13,9 s (alter Stand 2,2 s – nach 20 s „wird geladen“). Jetzt eine
    Reihenfolge: zuerst der Teil von data-exercises.js (dann erst der Wortschatz, `uebungenVorrang`, höchstens 3 s),
    die ersten 8 Karten gleich nach dem ersten Bild, die übrigen 82 Teile erst nach dem Wortschatz (auf ihn wartet
    „Runde starten“). Dieselben Bytes, nur in der Reihenfolge, in der sie gebraucht werden. **[Berichtigt in
    Nachbesserung 2: so nicht richtig – was vorgezogen wird, kommt früher, alles andere später als auf d9637a22; und die
    Reihenfolge griff auf 3G nicht, siehe unten.]** (Ein Zwischenstand, der den
    Wortschatz auch auf die 8 Karten warten ließ, machte 4G gesamt um 1 s schlechter – verworfen, d83b2ab6.)
  - **Platz (GitHub Pages):** +6,26 MB (`bau/uebungen/` 6 253 978 B, Verzeichnis 2 209 B, Merkzettel 109 B) →
    ≈ 954 von 1 000 MB. Danach je Änderung der Daten nur die geänderten Kategorien (+ 2 KB Verzeichnis); die ganze
    Datei bleibt als Rückfall und für `spiel.js`.
  - **Vierte Nebenwirkung (a2cafbbe): das Wörterbuch.** `extractExtendedVocabulary()` (Wörter aus den Übungstexten,
    „Sonstiges") merkt sich sein Ergebnis je Lernraum. War das Wörterbuch gebaut, bevor die Sammlung ganz da war, fehlten
    diese Wörter für die ganze Sitzung – das gab es schon auf d9637a22 (Fenster: bis die eine Datei kam), mit M3b ist das
    Fenster länger (die Teile kommen nach dem Wortschatz). Jetzt merkt es sich, ob es mit der ganzen Sammlung gebaut war;
    sonst wird es bei `dma-uebungen-ganz` (und damit das Wörterbuch) beim nächsten Gebrauch neu gebaut. Sonde
    887-daten B10 (früh gebaut → danach so viele Übungswörter wie in einer Seite, die erst alles abwartet).
  - **Weitere Prüfung: „Runde starten" wartet auf den ganzen Wortschatz.** Das ist nicht entbehrlich: quiz.js stuft
    JEDE Aufgabe auch nach den Wörtern darin ein (`wortNiveauKarte` aus `VocabData.WORDS`), die Niveau-Auswahl der Runde
    hängt also am Wortschatz. Darum bleibt das Warten (wie auf d9637a22); siehe „Offen".
  - **Endlauf 08.11. 01:42–03:10 UTC auf a2cafbbe (Code; d5a96a2f nur Logbuch), A = d9637a22, B = neu, verschränkt,
    Chromium CPU 4×, Gast, Tipp sofort, je Eintrag eine Sperre (nach der Prüfung der Auslieferung 887; Rechnerlast
    1,2–4,0 bei 4 Kernen). Ergebnisse `scratchpad/m887/modul/m3b/end/`, Zusammenfassung mit `m3b/zusammen.js`.**
    - **Vorher festgelegtes Maß:** „Lernen: Tipp → Karten" (darauf wartete „Lernen" heute 1,2 MB gepackt), daneben
      „Lernen-Tipp → Frage" (ganzer Weg bis zur ersten Frage).
    - **Rauschgrenze (A/A, derselbe Stand zweimal, 4G kalt, 6 Paare):** Lernen → Karten −8 ms [−124…1]; Karte → startklar
      −222 [−269…−57] (6/6 – dieses Maß hat eine feste Schieflage zwischen den beiden Herkünften, es entscheidet nichts);
      Runde starten −69 [−464…55]; Lernen-Tipp → Frage −573 [−793…0]; bereit +16 [−127…79].
    - **4G kalt, 6 Paare (Median A → B, gepaarter Median B−A [95 %]):**
      - **Lernen: Tipp → Karten 3 779 → 337 ms, −3 442 [−3 538…−3 400], 6/6, Faktor 11,2** (weit über der Rauschgrenze).
      - Karte: Tipp → startklar 520 → 410 ms, −115 [−161…104] – im Rauschen. **Berichtigt (Nachbesserung 1): zu
        günstig** – gemessen war nur „tiere", eine der ersten 8 vorgeladenen Karten. Für die übrigen 82 Kategorien wartet
        der Tipp länger (wortstellung, unten unter „Nachbesserung 1").
      - Runde starten: Tipp → Frage 442 → 2 067 ms, **+1 650 [1 339…1 767], 6/6 langsamer**: hier wartet jetzt der
        Wortschatz (2,26 MB), der früher während der 3,8 s „Lernen" mitkam (siehe „Weitere Prüfung" oben).
      - **Lernen-Tipp → Frage 5 098 → 3 100 ms, −2 065 [−2 126…−1 672], 6/6, Faktor 1,64**; ab Öffnen 6 514 → 4 435 ms
        (−2 109, Faktor 1,47).
      - synchron geholt 461 → 0 ms; längster Langläufer 389 → 246 ms (−132), Summe 1 514 → 932 ms (−526).
      - bereit 1 332 → 1 326 ms (−30 [−117…34]), KB bis bereit 646 → 647, KB 0–10 s +54 (Verzeichnis + Teile statt
        einer Datei), Anfragen 89 → 179.
    - **3G kalt, 4 Paare:** Lernen → Karten **20 039 → 279 ms (Faktor 72)**; Karte → startklar 2 173 → 3 462 ms
      (+1 279, 4/4: der Teil der Karte teilt sich die Leitung mit dem Wortschatz); Runde starten 2 392 → 13 832 ms
      (+11 440, 4/4: Wortschatz, ~11 s bei 1,6 Mbit/s); **Lernen-Tipp → Frage 24 973 → 17 807 ms (−7 155, 4/4,
      Faktor 1,40)**, ab Öffnen 29 142 → 22 015 ms (Faktor 1,32); synchron 4 114 → 0 ms. Langläufer-Summe 0–10 s
      399 → 668 ms (+280): bei A fiel das Ausführen der ganzen Sammlung erst nach 20 s, also aus dem Messfenster.
    - **4G wieder (3. Öffnen, Code-Speicher), 3 Paare:** Lernen → Karten 409 → 204 ms (−179, 3/3, Faktor 2,0);
      Lernen-Tipp → Frage 1 045 → 1 025 ms (−50 [−157…34], im Rauschen); längster Langläufer 115 → 149 ms (+28 [6…47],
      3/3 – klein, Summe +5). **3G wieder, 2 Paare:** Lernen → Karten 465 → 281 ms; gesamt 1 212 → 1 142 ms (−70);
      Karte +81 [1…161].
    - **Gast-Start (Standardfall, 4G):** kalt, 5 Paare: bereit 1 298 → 1 312 ms (+43 [−39…48], 4↑/1↓; innerhalb der
      Rauschgrenze ±100 ms bzw. A/A oben [−127…79]), erstes Bild −12, Wissen-Tipp +2, Klassenzimmer-Tipp −51 (5/5 –
      ohne Mechanismus, nicht beansprucht), Langläufer-Summe +12. wieder, 3 Paare: bereit −9 [−9…53], Wissen −38,
      Klassenzimmer +8 [3…27]. Für den Start kommen gepackt +2,0 KB dazu (min/data-exercises.js +1,4 KB,
      min/app.js +0,6 KB, index.html +32 B). **Kein Nachteil beim Start über der Rauschgrenze.**
    - **Ergebnis:** schneller, wo es zählt – „Lernen" steht sofort (4G 11×, 3G 72×), der ganze Weg bis zur ersten Frage
      ist auf 4G 2,1 s und auf 3G 7,2 s kürzer, nichts mehr synchron. Ehrlich: der Tipp auf „Runde starten" wartet jetzt
      auf den Wortschatz (4G +1,7 s, 3G +11,4 s bei sofortigem Tipp); wer sich die Übersicht ein paar Sekunden ansieht,
      merkt das nicht, weil der Wortschatz dabei im Hintergrund kommt. **Nachtrag (Nachbesserung 1):** diese Zahlen gelten
      für „tiere" (vorgeladen); für eine der 82 übrigen Karten wartet auch der Tipp auf die Karte länger (4G +0,5 s, 3G
      +1,5 s) und der ganze Weg ist kürzer um 4G 1,3–1,5 s (Faktor 1,33), 3G 7,3 s (Faktor 1,41) – siehe unten.
  - **Sonden (Endlauf, a2cafbbe, über die Sperre):**
    - `887-daten`: D1–D6 grün (ohne Browser), B1–B10 grün (42/42). **Gegenprobe d9637a22: 16 rot** (B2, B3, B4, B8,
      B9 „uebung"/„rest2", B10 „danach 0 statt 658"; dazu D: 10 rot, 07.11.). B5–B7 sind auf beiden grün (Ablauf,
      Rückfall, ?quelle/Notweg – sie prüfen, dass nichts kaputtgeht).
    - grün: `887-bau` (B ohne Browser und S), `887-bruecke`, `885-bereiche`, `885-stuecke`, `885-schlank` Q A–G,
      `885-swvorladen` (ohne 694), `853-beugung`, `galgenmaennchen`, `858-ladeweg`, `876-start-schlank`,
      `636-kein-italienisch`, `868-italienisch-nachladen`, `843-italienisch-nur-im-raum`, `betonung-uebung` (Ausgabe bis
      auf die Kennung gleich wie auf d9637a22), `mehrdeutige-aufgaben`, `betonung-regeln`. (Die Zählung „1 rot" bei
      betonung-uebung/843 im Läufer ist falsch: „BEFEHL" bzw. „SEITENFEHLER" enthält „FEHL".)
    - `884-notweg`: „alles grün" (379 s; die Zählung „4 rot" sind Überschriften mit „FEHLT"), wie am 07.11. auf
      d9637a22.
  - **Offen / Vorschläge:**
    1. **„Runde starten" ohne den ganzen Wortschatz (unsichtbar, größter Rest-Hebel):** quiz.js braucht `VocabData.WORDS`
       nur, um jede Aufgabe auch nach ihren Wörtern einzustufen (`wortNiveauKarte`). Das ließe sich beim Bau
       vorberechnen (ein Niveau je Aufgabe in den Teilen, `uebungen-teilen.js`); dann wartete die Runde nur noch auf den
       Wortschatz, wenn die Kategorie ihn wirklich liest (Wortschatz-Kategorien). 3G: −11 s beim Tipp, 4G −1,7 s.
       Braucht einen Gleichlauf-Prüfer (Niveau vorberechnet = Niveau zur Laufzeit) – eigener Schritt.
    2. Karten-Tipp auf 3G (+1,3 s): der Teil der Karte teilt sich die Leitung mit dem Wortschatz. Ein Zwischenstand,
       der den Wortschatz auf die ersten 8 Karten warten ließ, machte 4G gesamt 1 s schlechter (d83b2ab6, verworfen);
       mit Punkt 1 entfiele der Zielkonflikt.
    3. **Platz:** +6,26 MB → ≈ 954 von 1 000 MB. `min/data-uebungen.js` (6,0 MB, gepackt 1,22 MB) ist fast so groß wie
       die Quelle (6,5 MB, gepackt 1,23 MB); nähmen Rückfall und `spiel.js` die Quelle, wäre der Zuwachs ausgeglichen
       (betrifft `fassung-setzen.js`/Stempel, `spiel.js` gesperrt – nur nach Einmischen von 887 und mit Freigabe).
    4. `DMA_VERSION` unverändert (885); ausgeliefert wird erst über den Hauptbaum.
  - **Nachbesserung 1 (Prüfer, Runde 1), 08.11.: dc04b613 + a3add543 (Code), Sonde 887-daten B6/B11/B12.** Für Xander
    unsichtbar (keine neue Anzeige, gleiche Bedienung).
    1. **Duell-Wege warteten nicht auf die Aufgaben (wichtig).** „Annehmen" (Profil → Freunde) startete die Runde sofort
       mit `Quiz.startSession`, ohne `ladeUebungen(ids)` wie „Runde starten". Mit M3b fehlten dann nicht vorgeladene
       Kategorien (beim Prüfer: tiere/wortstellung/stil 0 Fragen – dann brach `renderQuestion` an `q.correct` ab –,
       artikel 106 statt 705). Den Grundfehler gab es schon auf d9637a22, wenn „Lernen" in der Sitzung nie offen war; M3b
       machte ihn nach einem kurzen Besuch zum Normalfall. Jetzt `duellRundeVorbereiten(ids)`: erst die Teile der
       Kategorien (und den Teil von data-exercises.js), dazu die app-Stücke der Runde über die Leitung (höchstens 8 s,
       dann wie bisher); ein zweiter Tipp währenddessen startet nichts doppelt. Der zweite genannte Weg
       (`renderChallengePicker` → `challengeErstellen`) ist im Code toter Zweig – `renderChallengePicker` wird nirgends
       aufgerufen, `friendChallengeTarget` nie gesetzt; „Freund herausfordern" läuft in Wirklichkeit über „Duell starten"
       in der Übersicht, also über den Knopf von „Runde starten", der schon wartet. Dort ist die Wartezeit trotzdem mit
       eingebaut (Vorsorge, falls der Zweig wieder angeschlossen wird).
    2. **Vorladen hörte nach einer Unterbrechung auf (wichtig).** „Anhalten" hieß bisher aufhören; weiter ging es nur über
       `renderSetup` oder einen neuen Tipp auf „Lernen" (beim Prüfer 40 s nach 3 s Bildschirm-aus: 4 von 90 Kategorien;
       daran hängen Wortblasen, Kanone, Wackelturm, die `fragenFuerNiveau`-Spiele, IT-Einstufung, Artikel-Garten,
       Wörterbuch-Erweiterung, offline der Rückfall). Jetzt heißt anhalten WARTEN: `darf()` wird alle 3 s, beim
       Zurückkommen der Seite (`visibilitychange`) und bei jedem neuen Aufruf wieder gefragt. Angestoßen wird es weiter nur
       aus „Lernen" (die Seite zeichnet „Lernen" beim Start unsichtbar vor – dort nichts holen); danach lädt es zu Ende,
       wo man auch ist, wie früher die eine Datei – außer bei verdeckter Seite, im Klassenzimmer/Raum (`ruheImRaum`) und in
       den ersten 8 s von „Wissen" (der Weg ins Klassenzimmer; dieselbe Frist wie beim Wortschatz). Fehlt am Ende ein
       Teil oder kommt das Verzeichnis nicht, holt es von selbst die ganze Datei (a3add543; vorher blieb die Sammlung in
       diesem Fall ohne Kartentipp halb). Der Weg über die ganze Datei (?quelle, Notweg, Rückfall) meldet jetzt auch
       `dma-uebungen-ganz` (Tagesaufgabe und Wörterbuch bauen dann neu, wenn sie vorher gebaut waren).
    3. **Sonden (über die Sperre, 08.11. 06:30–07:10 UTC):**
       - `887-daten` neu (a3add543): D 21/21, B1–B6 32/32, B7–B10 15/15, B11–B12 16/16 grün.
       - **B11** Duell annehmen (der echte Knopf, Backend als Attrappe in der Seite; wortstellung + stil): neu beide Fälle
         grün (beim Start 600/100 = ganz, Runde 10 Fragen). **Gegenprobe d9637a22:** „Lernen nie offen" rot (0/0, Runde
         0 Fragen, Seitenfehler „reading 'correct'" – der alte Grundfehler); „Lernen 1 s offen" dort grün (die ganze
         Datei kam). **edc48fc5 (vor der Nachbesserung): 4 rot** (beide Fälle 0/0 und Seitenfehler).
       - **B12** Vorladen nach Unterbrechung, ohne neuen Tipp auf „Lernen" (Bildschirm 3 s aus in „Lernen → Spiele",
         Profil, Wissen nach der 8-s-Frist, nach 12 s Klassenzimmer): neu alle 4 von selbst zu Ende (90/90, jeder Teil
         einmal); verdeckt, in den ersten 3 s von „Wissen" und 12 s im Klassenzimmer nichts Neues (0–3 Teile, nur die
         unterwegs). **Gegenprobe edc48fc5: 4/4 rot** (4 → 4, 8 → 8, 6 → 8, 8 → 8 von 90, nicht fertig); **d9637a22:
         4/4 rot** (keine Teile, nur die ganze Datei).
       - **B6** neu dazu: Rückfall beim Vorladen (nur „Lernen" offen, keine Karte): Teil `stil` 404 bzw. Verzeichnis 404 →
         von selbst die ganze Datei, Daten = Quelle; neu grün, **edc48fc5: 2 rot** („nicht fertig"), **d9637a22: 2 rot**
         (kein Teil angefragt; die ganze Datei kommt dort, aber ohne Teile und ohne `dma-uebungen-ganz`).
       - Bestehende Sonden der berührten Bereiche auf a3add543 (07:22–07:53 UTC): grün `galgenmaennchen`,
         `858-ladeweg`, `876-start-schlank`, `betonung-uebung`, `853-beugung`, `885-bereiche`, `885-stuecke`,
         `887-bruecke`, `887-bau`, `885-schlank`, `885-swvorladen`, `843-italienisch-nur-im-raum` (die Zählung „1 rot"
         bei betonung-uebung/843 sind die Überschriften „BEFEHL"/„SEITENFEHLER"), `884-notweg` „alles grün" (die
         Zählung „4 rot" sind Überschriften mit „FEHLT"). Kein Rot, also nichts gegen d9637a22 zu vergleichen.
    4. **Messung nach der Nachbesserung (a3add543, A = d9637a22, B = neu, verschränkt, Chromium CPU 4×, Gast, Tipp sofort;
       08.11. 07:05–07:40 UTC, Rechnerlast 3–4 bei 4 Kernen; `scratchpad/m887/modul/m3b/nb1/messung/`).**
       - **Karte, die NICHT unter den ersten 8 vorgeladenen ist (`--kategorie wortstellung`; so sind 82 der 90):**
         - 4G kalt, 6 Paare: **Karte: Tipp → startklar 565 → 1 178 ms, +523 [129…810], 5/6 langsamer** (Kreuzschätzer
           +557). Das ist der Teil der Karte, der sich die Leitung mit dem Wortschatz teilt; „Runde starten" bleibt so lange
           gesperrt, ohne Hinweis. Die A/A-Probe des Endlaufs hatte bei diesem Maß eine feste Schieflage von −222 ms
           zugunsten von B – der wahre Nachteil kann also eher größer sein. Runde starten 460 → 1 756 ms (+1 297, 6/6;
           Wortschatz). **Lernen-Tipp → Frage 5 248 → 3 939 ms, −1 285 [−1 861…−1 107], 6/6, Faktor 1,33**; ab Öffnen
           6 663 → 5 460 ms (Faktor 1,22); Lernen → Karten 3 817 → 386 ms (Faktor 9,9); längster Langläufer −88,
           Summe −461 ms.
         - 3G kalt, 4 Paare: **Karte 2 256 → 3 759 ms, +1 475 [994…1 788], 4/4 langsamer**; Runde starten 2 405 →
           13 642 ms (+11 245, 4/4: 13,6 s „Aufgaben werden geholt …", der Wortschatz); **Lernen-Tipp → Frage 25 160 →
           17 862 ms, −7 303 [−7 567…−6 814], 4/4, Faktor 1,41**; ab Öffnen 29 429 → 22 174 ms (Faktor 1,33); Lernen →
           Karten 20 053 → 307 ms (Faktor 65). Langläufer-Summe 0–10 s +169 ms (bei A fällt das Ausführen der ganzen
           Sammlung erst nach 20 s, also aus dem Fenster).
         - Der Prüfer kam unabhängig auf dasselbe (4G Karte 447 → 948, 3G 2 210 → 3 736; gesamt 4G Faktor 1,51, 3G 1,39).
           **Das Logbuch nannte oben nur „tiere" (vorgeladen, Karte im Rauschen) – für die Mehrzahl gilt diese Zahl.**
           Insgesamt bleibt es schneller, weil „Lernen" nicht mehr auf die ganze Sammlung wartet; der Tipp auf eine
           nicht vorgeladene Karte und „Runde starten" warten sichtbar länger als auf d9637a22.
       - **3G Gast-Start (Standardfall), mehr Paare:** 10 Paare gegen d9637a22, dazu 7 Paare A/A (derselbe Stand
         zweimal). Auf 3G hat das Werkzeug einen starken Reihenfolge-Effekt: innerhalb eines Laufs ist die zweite Seite
         rund 300–400 ms langsamer (A/A: B−A +371 ms, wenn A zuerst lief, −305 ms, wenn B zuerst lief). Weil bei ungerader
         Laufzahl A öfter zuerst läuft, verfälscht der einfache gepaarte Median; ausgewertet wird darum über Kreuz
         (Median B−A je Reihenfolge, Mittel der beiden; `nb1/kreuz.js`). **bereit: +66 [38…121] ms gegen d9637a22,
         A/A +33 [−5…84]**; erstes Bild +118 [67…135], A/A +71 [46…122]; Wissen-Tipp +25 (A/A −2); Klassenzimmer-Tipp
         −10 (A/A +2); ab Start bis Klassenzimmer +64 (A/A +50); Langläufer-Summe +38 (A/A +47). Abzüglich der A/A-
         Schieflage bleiben +33 ms (bereit) bzw. +47 ms (erstes Bild), innerhalb der Rauschgrenze; der Mechanismus ist
         klein (+2,4 KB gepackt bis bereit gegen d9637a22 ≈ 12 ms bei 1,6 Mbit/s). **Kein Nachteil über dem Rauschen gesichert; ein
         Rest von ~+30–50 ms ist nicht auszuschließen.** (Die früheren 3G-Zahlen −53/+79/+186 ms stammen aus je 2 Paaren
         ohne diese Kreuzauswertung.) Bei „Übung öffnen" ist der Effekt kleiner; über Kreuz nachgerechnet bleiben die
         Aussagen: Endlauf 4G (tiere) Lernen-Tipp → Frage −1 884 statt −2 065 ms (Faktor ≈ 1,59 statt 1,64), 3G −7 129
         statt −7 155; wortstellung 4G −1 457 statt −1 285, Karte +557 statt +523, Runde starten +1 203 statt +1 297.
    5. **Platz:** keine neuen Dateien (die Daten sind unverändert, `bau/uebungen/` bleibt gleich); geändert sind nur
       `data-exercises.js`, `app.js` und ihre `min/`-Stücke (gepackt +0,8 KB, davon bis „bereit" +0,4 KB:
       min/app.js +0,23, min/data-exercises.js +0,19). Weiter ≈ 954 von 1 000 MB.
    6. **Offen / Vorschläge (aktualisiert):**
       1. **„Runde starten" ohne den ganzen Wortschatz** bleibt der größte Rest-Hebel (nachgemessen 4G +1,2–1,3 s, 3G
          +11,2 s, 13,6 s „Aufgaben werden geholt …"). Neu gezählt (Node, `getBank()` aller 62 Kategorien des
          Deutsch-Raums): **in 41 Kategorien hat jede Aufgabe ein festes Niveau** – für sie liest quiz.js den Wortschatz
          zur Einstufung gar nicht (`questionLevel` nimmt `q.level`); nur 21 Kategorien haben Aufgaben ohne Niveau
          (zusammen 2 625 von 24 173, meist je ~100 eingebaute). Unter den 41 braucht „wortschatz" ihn trotzdem, weil es
          seine Aufgaben aus dem Wortschatz baut. Nächster Schritt (eigener Schritt mit Gleichlauf-Prüfer, unsichtbar): Niveau der 2 625 beim Bau
          vorberechnen oder nur für diese Kategorien warten; vorher prüfen, ob andere Teile der Runde (z. B. Betonung) den
          Wortschatz brauchen.
       2. **Karte, die nicht vorgeladen ist** (4G +0,5 s, 3G +1,5 s; „Runde starten" bleibt so lange ohne Hinweis
          gesperrt): der Teil teilt sich die Leitung mit dem Wortschatz. Unsichtbar denkbar: den Teil der getippten Karte
          vor die laufenden Wortschatz-Dateien ziehen – nicht gebaut, nicht gemessen. Ein Hinweis am Knopf wäre sichtbar
          → nur als Vorschlag. Mit Punkt 1 entfiele der Zielkonflikt.
       → **1 und 2 gebaut in Fassung 889** (SPIELSYSTEM.md, „Fassung 889 — „Runde starten“ ohne den ganzen Wortschatz“):
          die Runde wartet nur noch, wo die Aufgaben selbst aus dem Wörterbuch kommen (Wortschatz, Meine Wörter); für die
          20 Kategorien mit wortabhängiger Einstufung reicht ein Auszug (bau/wortniveau-*.js, 15,6 KB gepackt);
          Gleichlauf-Prüfer werkzeug/pruefe-889-runde.js. Zu 2: der Wortschatz lädt höchstens 4 Dateien zugleich (wartet
          jemand auf ihn – Wortschatz/Meine Wörter –, alle zugleich: VocabData.eilig), und satzbau.js kommt beim ersten
          „Lernen“ erst nach dem Teil von data-exercises.js (3G kalt: dort startet der Wortschatz ohnehin erst danach).
          Gemessen gegen 888 (je 6 Paare, kalt): Lernen-Tipp → erste Frage 4G −1,2 bis −2,0 s, 3G −12,2 bis −12,6 s;
          Karte → startklar 4G −0,3 bis −0,7 s, 3G −0,4 s. Offen bleibt dort u. a. der Auszug schon beim Kartentipp (3G
          plural noch ~0,5 s) und der Fund „Wortschatz – Alle Themen“ (minutenlang, schon in 888).
          **Nachbesserung Gesamt 1 (889):** der Fund ist behoben (gleiche Regel und Verteilung der Ablenker, getBank() ohne
          Thema 0,28 s); die Reihe hat eine Frist (12 s ohne fertige Datei → alle übrigen zugleich), transferSize 0 zählt
          als Speicher/Helfer, und „Runde starten“/Vokabelmeister holen den ganzen Wortschatz über wortschatzEilig()
          (im Raum bleibt die Reihe). SPIELSYSTEM.md „Fassung 889 — Nachbesserung Gesamt (Runde 1)“.
          **Nachbesserung Gesamt 2 (889):** die Reihe griff im Feld fast nie, sobald der Helfer (sw.js) die Seite steuert –
          durch ihn meldet Chromium transferSize 0 für jede Antwort, auch von der Leitung; alle Messungen davor liefen ohne
          Helfer. Jetzt sieht ladeWoerter unter dem Helfer in SEINEM Speicher nach (caches.match mit cacheName
          „dma-dateien-1“ je gestempelter Adresse): was dort liegt, geht sofort, der Rest in der Reihe; ohne Helfer wie
          bisher. Wörterbuch, Betonung im Text und Kompass holen den Wortschatz über wortschatzEilig(). Sonde
          werkzeug/pruefe-889-helfer.js (mit ?mit-sw), Messung MIT Helfer (ladezeit-messen.js --arten swerst,swzweit,sw):
          zweiter Besuch „Karte → startklar“ 4G −0,65 s, 3G −3,0 s gegen 9642d82f (6/6); erster Besuch nach der
          Übernahme gegen 9642d82f nicht gesichert anders (griff dort schon zum größten Teil); „wieder“ nirgends gesichert
          langsamer. SPIELSYSTEM.md „Fassung 889 — Nachbesserung Gesamt (Runde 2)“.
       3. Der Zweig `renderChallengePicker` (Duell aus einer Kategorie-Liste) ist nicht angeschlossen – nur gemeldet,
          nicht entfernt.
  - **Nachbesserung 2 (Prüfer, Runde 2), 08.11.: 37b7396f, 8fe71b0e, a2902a16 (Code, Sonde, Messwerkzeug).** Für
    Xander unsichtbar: keine neue Anzeige, gleiche Bedienung.
    1. **Wörterbuch blieb ohne Wortschatz stehen (wichtig).** Die Ursache war die vom Prüfer beschriebene. M3b startete
       den Wortschatz unter „Lernen“ erst nach dem Teil von data-exercises.js und danach noch einer Ruhepause. Solange
       hieß `VocabData.ladenLaeuft()` „nein“, und `wortschatzNachziehen()` meldete die Ansicht nicht zum Nachzeichnen
       an.
       - Jetzt steht der geplante Start in `wortschatzGeplant` (app.js, activateTab), und `wortschatzNachziehen()`
         hängt sich daran.
       - Den Grundfehler gab es schon auf d9637a22: Wer das Wörterbuch im selben Augenblick wie „Lernen“ öffnete,
         also vor der Ruhepause, sah 289 Einträge bis zum nächsten Öffnen (Sonde B13, auf d9637a22 rot). M3b hatte das
         Fenster von höchstens 1,5 s auf bis zu 4,5 s verlängert.
       - Dazu kommen die 658 Wörter aus den Übungstexten. Ist das Wörterbuch offen, während die Sammlung noch kommt,
         zeichnet es sich bei `dma-uebungen-ganz` neu (vorher erst beim nächsten Öffnen, auf d9637a22 nie).
       - **Neben-Fund dabei:** Jedes Neuzeichnen klappte eine schon geöffnete Beugungstabelle wieder zu. 853-beugung war
         auf 8fe71b0e rot (das Neuzeichnen kam jetzt wirklich), auf d9637a22 grün (dort kam es in diesem Ablauf nie).
         Jetzt zeichnet `dictNeuOhneZuklappen()` neu und lässt offene Tabellen mit ihrer Zeitform und die Schreibmarke
         stehen. Das gilt auch für das alte Nachzeichnen beim Eintreffen des Wortschatzes.
    2. **Wortschatz und Sammlung kamen später als auf d9637a22 (wichtig).** Drei Ursachen, alle behoben:
       - (a) Ruhepause und Vorrang liefen NACHEINANDER (Teil von data-exercises.js, dann bis 1,5 s Ruhepause). Jetzt
         laufen sie gleichzeitig ab dem Tipp, und der Wortschatz startet nach dem späteren der beiden.
       - (b) `nachVorrang` hieß „frei“, wenn der Wortschatz noch nicht lief. Deshalb luden die 82 Teile auf 3G
         gleichzeitig mit ihm. Jetzt wartet es auch auf den geplanten Start.
       - (c) Nach dem Wortschatz kamen die 82 Teile zu viert, mit einer Ruhepause zwischen jedem Teil. Bei 60 ms
         Rundreise nutzte das die Leitung nicht aus. Jetzt laden 8 zugleich ohne Pause dazwischen
         (`UEB_NACH`, data-exercises.js).
       - Die falschen Sätze sind berichtigt: im Code (data-exercises.js) und oben im Logbuch („Dieselben Bytes …“, „so
         schnell ganz da wie früher“).
       - **Was bleibt, ehrlich:**
         - Der Wortschatz ist auf 4G 0,17 s und auf 3G 1,2 s später ganz als auf d9637a22. Vor ihm kommen jetzt der
           Teil, die ersten 8 Karten und die Stücke für „Runde starten“, zusammen etwa 0,3 MB.
         - Die Sammlung ist auf 4G 1,2 s und auf 3G 5,3 s später ganz. Ursache: Das Vorladen der app-Stücke (Raum
           zuerst, app.js beim `load`) startet jetzt früher. Bisher hielt die eine 1,2-MB-Datei das `load`-Ereignis auf
           (Zeitleiste MESS_RES, `nb2/messung/diag-*.json`). Dafür sind die Raum-Stücke früher da: auf 4G 0,7 s, auf 3G
           3,4 s; die übrigen Stücke 0,9 s bzw. 2 s.
         - Das ist eine Frage des Vorrangs, nicht der Menge, und folgt Funk 255 (die Verbindung zu den anderen zuerst).
           Die Gegenrichtung (Raum-Stücke hinter die Sammlung, solange „Lernen“ offen ist) steht als Vorschlag unter
           Offen.
         - Die Kategorien der Übersicht kommen in ihrer Reihenfolge, deshalb sind die oft gewählten früher da: „artikel“
           auf 4G −0,12 s, auf 3G −2,4 s gegen d9637a22.
    3. **„Runde starten“ / Karte / „Annehmen“ warten ohne Hinweis (klein):** Ein Hinweis wäre sichtbar und wurde nicht
       gebaut (Vorschlag unten). Die Wartezeit ist kürzer geworden, siehe Messung: Karte auf 3G 4,0 → 2,5 s gegen
       943d15c6 (d9637a22 2,2 s), „Runde starten“ auf 3G 13,3 → 12,2 s.
    4. **„Dazu üben“/Lernweg zeigte kurz die alte Auswahl (klein):** Steht die Übersicht schon, bleibt sie beim Warten
       nur noch stehen, wenn ihr Bild zur Auswahl passt (`setupBildPasst`: gleicher Fokus-Hinweis, Häkchen = Auswahl,
       wie nach einem Tipp auf eine Karte). Sonst erscheint wie auf d9637a22 „Die Aufgaben werden geladen …“. Der Sprung
       zur Karte wartet darauf (`bringeZielNachOben`, bis 2,4 s).
    5. **Sonden** (über die Sperre, 08.11. 10:20–11:20 UTC). Die Gegenprobe hier ist 943d15c6, der Stand vor dieser
       Nachbesserung: Die Mängel 2–4 entstanden mit M3b, d9637a22 hatte sie nicht.
       - **887-daten neu** (Arbeitsbaum, 8fe71b0e/a2902a16): D 21/21, B1–B7 34/34, B8–B11 17/17, B12+B14 14/14,
         B13 8/8, B15–B17 grün, B10 auf a2902a16 grün.
         - B2 ist geschärft: vor dem Wortschatz höchstens 4 Teile zugleich, danach höchstens 8.
       - **B13 Wörterbuch** (Lernen und Wörterbuch im selben Augenblick / 1,5 s danach bei langsamem Teil / offen,
         während die Sammlung kommt, mit aufgeklappter Beugungstabelle):
         - neu: alle grün (289 → 41 267 = Vergleichsseite).
         - 943d15c6: 3 rot (289 → 289; 4 444 → 4 444; 40 609 → 40 609).
         - d9637a22: 1. Fall rot (289 → 289, der alte Grundfehler), die beiden anderen dort nicht zu treffen (kein so
           langes Fenster).
       - **B14 Reihenfolge** (Teil 2,8 s langsam, Start des Wortschatzes beim Ende der ersten Karten erst geplant):
         neu 8 Teile vor dem Ende des Wortschatzes (die ersten 8). 943d15c6: alle 90 Teile davor, rot. d9637a22: keine
         Teile, rot.
       - **B15 Start** (Ruhepause 1 s nachgestellt, Teil 1,2 s langsam): neu 1 229 ms ≤ 1 661 ms. 943d15c6: 2 228 ms,
         rot. d9637a22: 1 025 ms, grün (dort kein Warten auf den Teil).
       - **B16 nach dem Wortschatz:** neu höchstens 6 zugleich (HTTP/1.1 der Sonde: 6 Verbindungen), Sammlung
         2,1 s nach dem Wortschatz. 943d15c6: 4 zugleich, 21,4 s, rot. d9637a22: keine Teile, rot.
       - **B17 „Dazu üben“** (alle Teile 3 s langsam, vorher „Meine Wörter“ gewählt): neu sofort „wird geladen“,
         danach `wenn-ob` mit Fokus-Hinweis. 943d15c6: alte Wahl ohne Fokus-Hinweis, rot. d9637a22: dort nicht zu
         treffen (ganze Sammlung, Übersicht richtig).
       - **grün auf a2902a16:** `853-beugung` (auf 8fe71b0e rot, siehe 1.), `876-start-schlank` (der Rotlauf um 11:00
         war ein ungebautes min/ im Arbeitsbaum), `887-bau`, `885-bereiche`, `885-stuecke`, `885-schlank`,
         `885-swvorladen`, `885-praesenz`, `884-notweg` („alles grün“; die Zählung „4 rot“ sind Überschriften mit
         „FEHLT“), `betonung-uebung`, `runde24`, `runde25`, `galgenmaennchen`.
       - **grün auf 8fe71b0e** (der Unterschied zu a2902a16 ist nur das Neuzeichnen des Wörterbuchs): `887-bruecke`,
         `858-ladeweg`, `betonung-regeln`, `mehrdeutige-aufgaben`, `636-kein-italienisch`,
         `868-italienisch-nachladen`, `843-italienisch-nur-im-raum`.
       - Ergebnisse in `scratchpad/m887/modul/m3b/nb2/sonden/`.
    6. **Messung** (verschränkt, Chromium CPU 4×, Gast, Tipp sofort, Fall uebung mit Kategorie `wortstellung`, also
       einer der 82 nicht vorgeladenen; 08.11. 11:20–12:28 UTC, Rechnerlast 1–3,6 bei 4 Kernen;
       `scratchpad/m887/modul/m3b/nb2/messung/`, zusammengefasst mit `nb2/zusammen.js`).
       - Neue Marken in `ladezeit-messen.js` (alle ab dem Lernen-Tipp): Wortschatz startet / ganz, „artikel“ da,
         Sammlung ganz. Dazu MESS_RES=1, das die Abrufe im JSON behält.
       - **Rauschgrenze (A/A, derselbe Stand zweimal, 4G kalt, 6 Paare):** Lernen → Karten −5 [−136…22], Karte −41
         [−192…−1], Runde starten −8 [−238…142], Lernen-Tipp → Frage −14 [−612…88], Wortschatz ganz −50 [−623…76],
         „artikel“ −41 [−283…98], Sammlung ganz −36 [−187…99] ms. Erstes Bild −34 und Langläufer-Summe −167 (6/6): die
         bekannte Schieflage zwischen den beiden Herkünften, kein Maß, das entscheidet. 3G A/A (2 Paare): alle
         Übungsmaße innerhalb ±115 ms.
       - **4G kalt gegen d9637a22, 9 Paare** (Median A → B, gepaarter Median B−A [95 %], Vorzeichen):
         - Lernen: Tipp → Karten 3 791 → 369 ms (−3 422, 9/9, **Faktor 10,3**).
         - **Lernen-Tipp → Frage 5 075 → 3 022 ms (−2 091 [−2 189…−1 913], 9/9, Faktor 1,68)**; ab Öffnen 6 461 →
           4 397 ms (Faktor 1,47). Nach Nachbesserung 1 war es Faktor 1,33.
         - Karte: Tipp → startklar 536 → 968 ms (+413, 9/9).
         - Runde starten 421 → 1 206 ms (+736, 9/9, Wortschatz).
         - Wortschatz startet 230 → 653 ms (+434).
         - **Wortschatz ganz 2 769 → 3 018 ms (+174 [114…397], 9/9; vorher +1 294).**
         - **„artikel“ 3 663 → 3 577 ms (−124, 8/9 früher; vorher +1 079).**
         - **Sammlung ganz 3 663 → 4 874 ms (+1 173 [1 089…1 293], 9/9; vorher +2 961).**
         - Synchron geholt 463 → 0 ms; längster Langläufer 393 → 250 ms; Summe 1 462 → 1 103 ms.
       - **3G kalt gegen d9637a22, 6 Paare:**
         - Lernen → Karten 20 046 → 301 ms (Faktor 67).
         - **Lernen-Tipp → Frage 24 972 → 15 263 ms (−9 692 [−9 867…−9 579], 6/6, Faktor 1,64**; vorher 1,41); ab
           Öffnen Faktor 1,50.
         - Karte 2 199 → 2 454 ms (+271; vorher +1 475).
         - Runde starten 2 389 → 12 235 ms (+9 856, Wortschatz).
         - Wortschatz startet 168 → 2 962 ms (wartet auf den Teil, der sich die Leitung mit den Start-Resten teilt).
         - **Wortschatz ganz 14 015 → 15 236 ms (+1 189, 6/6; vorher +3 602).**
         - **„artikel“ 19 927 → 17 509 ms (−2 410, 6/6).**
         - **Sammlung ganz 19 927 → 25 209 ms (+5 290, 6/6; vorher +1 895).** Die Sammlung ist damit auf 3G später als
           vor der Nachbesserung. Ursache: Die Reihenfolge greift jetzt wie geplant, und dazwischen kommen die
           app-Stücke (Punkt 2).
         - Langläufer: längster 2 278 → 290 ms, Summe 4 989 → 974 ms; synchron 4 060 → 0 ms.
       - **Gegen 943d15c6 (vor dieser Nachbesserung):**
         - 4G, 6 Paare:
           - Sammlung ganz 5 880 → 5 103 ms (−724, 6/6).
           - „artikel“ −207 (6/6).
           - Wortschatz ganz −94 (5/6, im Rauschen).
           - Runde starten −122 und Lernen-Tipp → Frage −36: im Rauschen.
         - 3G, 4 Paare:
           - **Karte 4 036 → 2 504 ms (−1 508, 4/4, Faktor 1,61).**
           - Runde starten 13 331 → 12 181 ms (−1 167).
           - **Lernen-Tipp → Frage 17 879 → 15 210 ms (−2 633, 4/4, Faktor 1,18).**
           - **Wortschatz ganz 17 851 → 15 209 ms (−2 606, 4/4).**
           - Dafür „artikel“ 3 713 → 17 485 ms und Sammlung 21 842 → 25 176 ms (+3 300): Vorher luden die Teile wegen
             des Fehlers (b) gleichzeitig mit dem Wortschatz.
       - **4G wieder (3. Öffnen, Code-Speicher), 4 Paare gegen d9637a22:**
         - bereit +15 [−225…275] und Lernen-Tipp → Frage −45: im Rauschen.
         - Lernen → Karten −91 (4/4); Wortschatz ganz 979 → 695 ms (−284, 4/4).
         - **Sammlung ganz 336 → 1 385 ms (+1 032, 4/4):** Aus dem Speicher kam die eine Datei in einem Stück. Die Teile
           halten auch dort die Reihenfolge ein (Offen 4).
       - **Gast-Start (Fall kz, 4G kalt), 9 Paare gegen d9637a22, dazu A/A mit 3 Paaren:**
         - bereit +2 [−45…150] (A/A +13).
         - Wissen-Tipp −2 [−18…151] (A/A +2); Klassenzimmer-Knopf +28 [−44…59] (A/A +13 [0…66]).
         - Langläufer-Summe +5 [−143…145] (A/A −42).
         - **Kein Unterschied über dem Rauschen.** (Die ersten 3 Paare zeigten Wissen +33 und Langläufer +145, 3/3; mit
           9 Paaren verschwand das. Es war Rauschen bei Rechnerlast ~1,3–2.)
       - **Ergebnis:** Der Hauptweg ist schneller als nach Nachbesserung 1: auf 4G Faktor 1,68 statt 1,33, auf 3G 1,64
         statt 1,41. Der Wortschatz kommt fast wieder wie auf d9637a22 (4G +0,17 s, 3G +1,2 s statt +1,3/+3,6 s).
         Später als auf d9637a22 bleibt die GANZE Sammlung: 4G +1,2 s, 3G +5,3 s, wieder +1,0 s. Grund ist die
         Reihenfolge, nicht die Menge (Punkt 2, Offen 2/4). Die oft gewählten Kategorien („artikel“) sind früher da.
    7. **Platz:** keine neuen Dateien; `bau/uebungen/` bleibt gleich. Geändert sind `app.js`, `data-exercises.js` und
       ihre `min/`-Stücke.
       - Gepackt bis „bereit“ gegen 943d15c6: +0,44 KB (min/app.js +365 B, min/data-exercises.js +58 B, index.html
         +14 B).
       - Gegen d9637a22 zusammen +2,8 KB.
       - Weiter ≈ 954 von 1 000 MB.
    8. **Offen / Vorschläge:**
       1. **„Runde starten“ ohne den ganzen Wortschatz** bleibt der größte Rest-Hebel (3G jetzt 12,2 s „Aufgaben werden
          geholt …“, 4G 1,2 s). Siehe Nachbesserung 1, Offen 1: 41 Kategorien haben ein festes Niveau.
       2. **Vorrang Sammlung oder Raum-Stücke** (unsichtbar, eine Abwägung für den Dirigenten):
          - Solange „Lernen“ offen ist und das Vorladen läuft, könnten die app-Stücke (Raum, Rest, spiel.js) hinter die
            Teile warten.
          - Erwartet (nicht gebaut, nicht gemessen): Sammlung etwa wie auf d9637a22, Raum-Stücke 0,7 s (4G) bzw. 3 s (3G)
            später als jetzt, also so spät wie auf d9637a22.
          - Nicht gebaut, weil Funk 255 die Verbindung zu den anderen vorn sieht.
       3. **Ein Hinweis am Knopf** („Runde starten“, Karte, „Annehmen“), solange die Aufgaben noch kommen. Er wäre
          sichtbar und braucht Xanders Ja.
          - Unsichtbar denkbar (nicht gebaut, nicht gemessen): die 26 Wortschatz-Dateien höchstens zu sechst holen
            statt alle zugleich. Ein Karten-Tipp bekäme dann 1/7 statt 1/27 der Leitung, auf 3G geschätzt einige
            Sekunden weniger. Die Gesamtzeit bliebe gleich.
          - Das berührt data-vocab.js und alle Wortschatz-Wege: eigener Schritt mit eigener Sonde.
       4. **„wieder“ (3. Öffnen, alles im Speicher):** Die Sammlung ist dort später ganz, weil das Vorladen auch aus dem
          Speicher die Reihenfolge einhält (siehe Messung). Kam das Verzeichnis aus dem Speicher, könnte es ohne Warten
          laden (nicht gebaut).
- 07.11. **Modul-Umbau — Schritt M4 (app.js-Pilot: Tutor und Betonung als Modul).** Zweig `modul-m4`, Grundlage
  d9637a22. Fortsetzung zweier von Nutzungslimits abgebrochener Läufe (01.11.: Zwischenstand 896a6846, nur
  `betonungBeobachten()` als Funktion; 07.11. ~17 Uhr: Code, Sonden und Messung bis 04fa3f17 fertig, Logbuch und
  A/A der 4G-Ladezeit fehlten). Für Xander unsichtbar: Tutor und Betonung tun genau dasselbe wie vorher.
  - **Werkzeug `werkzeug/app-modul-ziehen.js`** (Gruppen in `werkzeug/app-gruppen/tutor.json`, `betonung.json`): nimmt
    die Deklarationen einer Gruppe von der obersten Ebene der app.js-Hülle samt Kommentar davor und schreibt sie
    Zeichen für Zeichen (2 Leerzeichen weniger eingerückt – **berichtigt 08.11.:** nicht in Strings, siehe
    Nachbesserung Runde 1) nach `src/app/<gruppe>.js`; lehnt ab, wenn ein Name fehlt,
    eine Deklaration halb dazugehört, das Modul eine VARIABLE von app.js liest oder app.js eine Variable der Gruppe.
    Tutor 44 Deklarationen (37 184 Zeichen), Betonung 17 (17 398 Zeichen). Anweisungen bleiben in app.js und rufen die
    Weiterleitung (gleiche Reihenfolge der Ohren am Dokument): die beiden Fokus-Ohren des Tutors stehen dafür in
    `tutorSchreibOhren()`, der Beobachter der Betonung in `betonungBeobachten()`.
  - **app.js:** 14 dünne Weiterleitungen, z. B. `function tutorRufen(bereich, nochmal) { return dmaModul("tutorRufen",
    arguments); }` (nur, was der Rest von app.js ruft); `dmaModul` ruft `window[name]` (**seit 08.11.:**
    `DMA_BRUECKE.fn[name]`, Nachbesserung Runde 1); fehlt das Modul, gibt es einen
    Ersatz (`tutorAn` → false, `tutorArt` → "comic", `betonungNachschlagen`/`…AusGrundform` → null) oder der Ruf wird
    gemerkt und nachgeholt (höchstens 500; seit 08.11. ohne Rufe mit einem Ereignis). `window.DMA_APP` = die 11 Helfer, die die Module brauchen (showToast,
    brDatei, applyStressToTree …); die Module lesen es erst beim Aufruf. Rückweg: ist die Brücke vor app.js nicht
    gelaufen (bau/ nicht ladbar), lädt app.js `src/bruecke.js` nach.
  - **`src/bruecke.js`** importiert beide Stücke (Vite: EIN Stück `bau/bruecke-CL1VLwwc.js`, 20 167 B, gz 7 889) und
    stellt die Eingänge unter dem alten Namen auf window – überschreibt nichts (`DMA_BRUECKE.konflikt`, laut auf der
    Konsole; app.js nimmt dann den Ersatz statt des fremden Codes – **das stimmte nur für einen fremden Wert, nicht
    für eine fremde Funktion; berichtigt 08.11.:** app.js ruft immer das eigene Modul aus `DMA_BRUECKE.fn`).
  - **index.html:** Eintrag `"@bruecke"` in der Liste der Startskripte VOR app.js – `type="module"` läuft in derselben
    defer-Reihe, also in fester Reihenfolge; mit `?quelle` oder wenn app.js aus der Quelle kommt (Notweg)
    `src/bruecke.js` nativ (**berichtigt 08.11.:** der Notweg nimmt jetzt auch bau/ – offline fielen dort sonst
    Betonung und Ohren aus; `src/` nur mit `?quelle` oder ohne Bau). Ein erster Entwurf mit Importkarte und eigenem Fehler-Lader machte 885-schlank Q rot
    (Kommentare 6 805 > 6 500 Zeichen, gepackt nur −4 684 B statt ≥ −5 000 B gegenüber vor K) – jetzt eine Zeile ohne
    Kommentar, Rückweg in app.js, Stempel nur für die Eingänge `src/*.js` (fassung-setzen.js; die Stücke in `src/app/`
    kommen über `import`). index.html gz +103 B gegenüber d9637a22.
  - **min/:** `teile-bauen.js` unverändert – es lässt Namen, die es in app.js nicht mehr findet, von selbst weg
    („nicht gefunden“); eine Änderung am Werkzeug hätte über die Kennung auch min/data-exercises*.js neu benannt
    (197 KB gz für jedes Gerät). Die gezogenen Namen stehen trotzdem nicht mehr in `app-teile.json` (teile/kern; Vermerk
    in kern_warum), die Weiterleitungen stehen in keiner Liste und bleiben so im Kern; `teile-messen.js` lässt
    Weiterleitungen beim Neu-Messen im Kern. min/app.js 746 579 → 733 198 B (gz 203 669 → 199 673), rest1/2/3/7 je
    0,5–1,1 KB gz kleiner.
  - **Update-Download (gerechnet, kein Rauschen):** eine Ein-Zeichen-Änderung am Tutor benannte auf d9637a22 alle 16
    app-Dateien neu (min/app.js + 15 Stücke über `dmaTeilPasst`): **848 361 B gz** (gzip -9). Jetzt nur
    `bau/bruecke-*.js`: **7 889 B gz (Faktor ~108)** – geprüft mit 887-bau B7 „Kaskade (Stück)“ (Änderung in
    src/app/tutor.js benennt nur bruecke um, rueckfrage und sonde-zwei bleiben). Änderungen anderswo in app.js kosten
    wie bisher.
  - **Platz (GitHub Pages, ≈948 MB von 1 GB):** alle Dateien im Baum zusammen +48 KB (2 212 703 278 → 2 212 751 350 B:
    src/app + bruecke + bau/bruecke + Sonde/Werkzeug, app.js und min/ kleiner). Jede spätere Tutor-Änderung legt ein
    neues bau/bruecke (~20 KB) dazu; `modul-bauen.js` räumt alles weg, was keines der letzten 3 Manifeste nennt.
  - **Browser ohne Module:** kein Rückfall wie beim Walkie nötig – app.js braucht schon auf d9637a22 ES2020 (612× `?.`),
    jeder Browser, der app.js ausführt, kann auch Module.
  - **Messung Start und „Tutor-Reiter öffnen“ (A = d9637a22, B = M4, verschränkt; Chromium, CPU 4×, Telefonfenster,
    eigener Server je Stand, je Paar frisches Profil auf der Platte: Laden 1 = kalt, Laden 3 = wieder mit
    V8-Code-Speicher; Maße in der Seite; Tutor über Tipp auf „Lernen“, dann echter Tipp auf 🎓 bis zum Bild, in dem
    Alex mit Text steht; Skript `scratchpad/m4/m4-messen.js`, Daten `…/m4/messung/`). Median A → B, gepaart B − A
    [95-%-Bereich], ↓/↑:**
    - Gast, 8 Paare: DOMContentLoaded kalt 595 → 621 ms, **+4 [−65…+56]** (4↓/4↑); wieder 574 → 589, **+23
      [−103…+63]** (2↓/6↑); app.js fertig kalt +4 [−64…+59], wieder +24 [−103…+64]; load kalt +12, wieder +23 (alle
      Bereiche enthalten 0). Tutor-Reiter öffnen kalt 79 → 76 ms, **−4 [−8…+6]** (6↓/2↑); wieder 74 → 69, **−5
      [−11…+2]** (5↓/3↑).
    - Konto (Betreiber, Datenbank 150 ms), 8 Paare: DOMContentLoaded kalt 602 → 613, **−16 [−96…+65]** (5↓/3↑);
      wieder 591 → 580, **−12 [−34…+5]** (6↓/2↑); Tutor-Reiter öffnen kalt 69 → 70, **−5 [−17…+11]**; wieder 74 → 71,
      **−2 [−6…+6]**.
    - **Rauschgrenze (A/A, derselbe Stand zweimal):** Gast 6 Paare DOMContentLoaded kalt −5 [−52…+115], wieder −22
      [−71…+35]; Reiter öffnen +5 [−11…+18] / −1 [−11…+6]. Konto 4 Paare DOMContentLoaded kalt −26 [−55…−13] – reines
      Rauschen trifft mit 4 Paaren „deutlich“ (4/4 auf einer Seite: 1 zu 8), wieder −22 [−47…+35].
  - **Ladezeit 4G (`ladezeit-messen.js`, Gast, 9 Mbit/s, CPU 4×, HTTP/2, Profil auf der Platte, Tipp sofort nach
    bereit; 5 Läufe verschränkt; `…/m4/messung/lz-gegen.*`). d9637a22 → M4, gepaart M4 − alt [Bereich], ↑/↓:**
    - kalt: bereit 1 334 → 1 357 ms, **+45 [−38…+88]** (4↑/1↓); DOMContentLoaded +46 [−35…+88]; erstes Bild 564 →
      552, −8; Wissen-Tipp → Bild 0 [−82…+192]; Sperrzeit (Σ Langläufer über 50 ms) 375 → 460, +68 [−30…+133] (4↑/1↓);
      über die Leitung bis bereit 646 → 650 KB, 64 → 65 Dateien (die Brücke).
    - wieder: bereit 680 → 675, +32 [−41…+80] (3↑/2↓); DOMContentLoaded +30 [−36…+76]; Wissen-Tipp +35 [−53…+66];
      Langläufer-Summe 408 → 321, **−97 [−169…−18] (0↑/5↓)**, Sperrzeit 165 → 121, −47 [−119…−18] (0↑/5↓).
    - Das Werkzeug nennt bei 0 von 68 Maßen „deutlich“; kalt und wieder zeigen in entgegengesetzte Richtungen (kalt
      eher langsamer, wieder weniger Langläufer). Rauschgrenze für bereit, 4G Gast kalt: ±100 ms (886-Gesamtmessung),
      ±~60 ms (A/A 01.11.).
    - **Eigener A/A-Lauf und zweite Reihe stehen noch aus**: der A/A-Lauf am 07.11. ~18 Uhr brach mit dem Nutzungslimit
      ab, danach hielt die Prüfung der Auslieferung 887 den Rechner (vorrang-887 ab 19:35). Bis dahin gilt: kein Maß
      über der Rauschgrenze; die −97 ms Langläufer „wieder“ (5/5) zählen erst nach dem A/A.
  - **Neue Sonde `pruefe-887-modul-app.js`:** A (ohne Browser) Gruppen im Modul und aus app.js verschwunden,
    Weiterleitungen = Exporte (14), Helfer in DMA_APP, Weiterleitungen in min/app.js echte Funktionen im Kern, kein
    gezogener Name mehr in min/app.js, Lader vor app.js, Rückweg in app.js, DMA_MODUL.bruecke = Manifest; B (gast min,
    gast ?quelle, konto min) Brücke läuft vor app.js, Tutor kommt (Tipp auf „Lernen“), „ד und 🎓, Betonung durch Tippen
    an/aus und nach dem Neuzeichnen wieder da, Ohren beim Schreiben, kein pageerror; K Konflikt (window.tutorAn schon
    da: nicht überschrieben, laut, Ersatz statt fremdem Code – seit 08.11. K1/K2 mit Wert und fremder Funktion); R Rückweg (bau/bruecke gesperrt → src/bruecke.js kommt,
    gemerkte Rufe nachgeholt, alles geht). **Grün: A 14/14, B 30/30, K 4/4, R 9/9. Gegenprobe d9637a22: A 9 rot, B1 6
    rot** (B2–B5 dort grün: dasselbe Verhalten wie vorher, so gewollt).
  - **Sonden umgestellt:** runde30, runde60, tutorbild62, betonung-regeln lesen `logisch("app.js")` (app.js +
    src/app/**, `quelle-lesen`); 885-stuecke zählt „kern“-Namen, die mit ihrer Gruppe ins Modul gezogen sind, dort;
    887-bau kopiert ganz src/ (B7 Kopie scheiterte sonst an `./app/tutor.js`) und prüft neu „wiederholbar je Eingang“
    und „Kaskade (Stück)“; 885-schlank Q kennt die Zeile „@bruecke“; 694-leistung zählt bau/-Module wie min/
    (885-swvorladen 11 war deshalb rot); 887-modul-app B2 tippt „Lernen“ (der allererste Aufbau ohne #… ruft activateTab
    nicht – der Tutor kommt dort auch auf d9637a22 nicht von selbst). Welche Sonden die gezogenen Namen lesen, per grep
    über alle 481 Sonden: 885-stuecke, 887-modul-app, betonung-regeln, runde30, runde60, tutor, tutorbild62 – alle oben.
  - **Sonden (Code-Stand 47b3e31b = 04fa3f17 ohne die 694-Sonde; verschränkt neu/alt = d9637a22, gebündelt über die
    Sperre):** grün und mit gleicher Ausgabe wie alt: 887-bau B (ohne Browser) und S, **887-bruecke 18/18
    (Brückenwächter)**, 885-schlank Q/A–G, 876-start-schlank, 885-swvorladen (alle Prüfungen; neu liegt in Prüfung 12
    zusätzlich bau/bruecke im Speicher des Helfers – beim Start geholt, wie gewollt), 885-stuecke, tutor (Ausgabe bis
    auf Zeitstempel gleich), tutorreiter, tutorstimme34, tutorbild62, tutor-stuecke, runde24, runde29, runde30,
    betonung-uebung, betonung-regeln, 766/771/772/773/882-aussprache; 783-aussprache grün (der Vergleichslauf auf
    d9637a22 fiel in die Zeit von vorrang-887 und steht aus). Rot auf beiden Ständen gleich (nicht durch
    M4): runde60 (3× Tondauer 0,00 s) und tutorfilm34 (Alphaspur) – ffmpeg fehlt auf dem Rechner. 887-bau B auf der
    Vergleichskopie: nur B4/B11 rot („kein git“, Kopie ohne .git).
  - **Ergebnis: am Start und beim Öffnen des Tutors weder schneller noch langsamer** – jeder Unterschied liegt in der
    Rauschgrenze (Faktor alt/neu: Tutor-Reiter öffnen 0,99–1,07, DOMContentLoaded 0,96–1,02, 4G bereit 0,98/1,01).
    Erwartet: am Start ändert sich nur, WO der Code steht (min/app.js −4 KB gz, Brücke +7,9 KB gz parallel geholt, beide
    aus dem Code-Speicher); auf d9637a22 lagen 49 der 61 Deklarationen im Kern von min/app.js, 12 (Betonung
    nachschlagen/setzen, tutorAnSetzen/ArtSetzen, Maske …) in rest-Stücken – jetzt alle in der Brücke. Der messbare
    Gewinn von M4 ist das Update: nach einer Änderung am Tutor oder an der Betonung holt jedes Gerät **7,9 KB statt 848
    KB gz (Faktor ~108)**. Nach der Regel „was nicht schneller ist, wird nicht ausgeliefert“ gilt: M4 macht die Seite
    nicht schneller, sondern künftige Updates kleiner; ob er allein oder mit den nächsten Gruppen (Abschnitt 4, Schritt
    11) ausgeliefert wird, entscheidet der Dirigent. Sichtbar ändert sich nichts.
  - **Offen:** der erste Tipp auf einen Textkasten holt weiter rest-Stücke synchron (applyStressToTree, ruleMarkWord und
    der Wortschatz liegen noch in app.js bzw. in min/app-teil-rest*) – das gehört zu Schritt 11, nicht zu M4. Brücke
    abbauen erst in Schritt 12. **Vor einer Auslieferung nachzuholen** (vorrang-887 hielt den Rechner von 19:35 bis
    mindestens 23:35): 4G-A/A dieses Stands (`node werkzeug/ladezeit-messen.js 4g <baum> --aa --arten kalt,wieder
    --laeufe 5 --ohne-spur`), eine zweite Reihe gegen d9637a22 und der Vergleichslauf 783 auf d9637a22. Die
    Vergleichskopie `/tmp/claude-0/t-m4/basis` (1,7 GB) ist gelöscht (Platte); für die Nachläufe neu mit `git archive
    d9637a22` bauen.
  - **Nachbesserung nach der Prüfung, Runde 1 (08.11., Code-Commit d9ea1fb1).** Für Xander unsichtbar (Aussehen,
    Größe, Bedienung gleich). Die Befunde des Prüfers, was daraus wurde:
    1. **Notweg im Funkloch (wichtig, Rückschritt gegen d9637a22).** Auf dem Notweg (`dma-ohne-min`/`dma-ganz`,
       app.js aus der Quelle) und mit `?quelle` lud index.html `src/bruecke.js`. Die Stücke `src/app/*.js` haben
       keinen `?v`-Stempel, sw.js legt sie nie ab (nur 10 min im HTTP-Speicher); ohne Leitung scheiterte die Brücke,
       der Rückweg in app.js an derselben Adresse ebenso: Betonung durch Tippen und die Schreib-Ohren fielen aus (auf
       d9637a22 gingen sie – dort standen sie in app.js). Gerade wer im Funkloch ist, landet im Notweg (ein
       min/-Stück scheitert, `dma-ohne-min` bleibt die ganze Fassung). **Behoben mit Weg (a):** die `@bruecke`-Zeile
       nimmt jetzt auch auf dem Notweg `bau/bruecke-*.js` – bau/ hängt nicht an min/, heißt nach seinem Inhalt und
       liegt im Speicher des Helfers (`bauHolen`); `src/bruecke.js` nur noch mit `?quelle` oder ohne Bau. Gleich lang
       wie vorher (885-schlank Q grün: gepackt −5 085 B). Nicht gewählt: (b) sw.js legt `src/**` ab – änderte den
       Helfer jedes Geräts, gebraucht nur für `?quelle` und den Rückweg; (c) Stempel für die Stücke – ginge nur über
       eine Importkarte (885-schlank Q, siehe oben) oder umgeschriebene `import`-Zeilen. **Bleibt (klein, offen):**
       mit `?quelle` (Schalter für Entwickler) und auf dem Rückweg (bau/ nicht ladbar) kommen die Stücke weiter ohne
       Stempel: offline geht dort die Betonung nicht, und bis zu 10 min nach einem Update kann dort ein neues
       `src/bruecke.js` mit einem alten Stück laufen.
    2. **Konflikt mit einer fremden Funktion (klein).** Die Behauptung „app.js nimmt dann den Ersatz statt des
       fremden Codes“ stimmte nur für einen fremden Wert: `dmaModul` rief jedes `window[name]`, das eine Funktion war
       (nachgestellt: fremdes `window.tutorBereichRufen` wurde gerufen). Jetzt legt `src/bruecke.js` jede Funktion in
       die eigene Tabelle `DMA_BRUECKE.fn` (auch bei Konflikt), `dmaModul` ruft nur von dort. Der fremde Wert bleibt
       auf window stehen (überschrieben wird weiter nichts), app.js ruft immer das eigene Modul.
    3. **Werkzeug und Strings (klein).** `app-modul-ziehen.js` rückte jede Zeile aus, auch Zeilen in mehrzeiligen
       Template-Literalen – das änderte den Inhalt eines Strings (innerHTML der Tutor-Bühne 2 578 → 2 504 Zeichen,
       nur Leerraum zwischen Elementen; Bildvergleich des Prüfers: kein Unterschied). Jetzt bleibt jede Zeile, die
       in einem String beginnt (Template-Teil oder String mit „\“ am Zeilenende), wie sie ist; neu
       `--pruefen <alte app.js>` vergleicht ein Modul Deklaration für Deklaration mit der alten app.js. Gegen
       d9637a22: **tutor 43 Deklarationen Zeichen für Zeichen gleich** (vorher 42, `tutorBuehne` anders), **betonung
       16 gleich**, je 1 neu (`tutorSchreibOhren`, `betonungBeobachten` – vor dem Ziehen aus Anweisungen gefasst,
       gewollt). `tutorBuehne` ist wieder genau wie in d9637a22.
    4. **Warteschlange ohne Ereignisse (klein).** `dmaModul` merkt sich keine Rufe mehr, die ein Ereignis tragen
       (`betonungTippen` hängt am Dokument, jeder Klick kam samt Ziel in die Schlange). Ein Tipp, solange die Brücke
       fehlt (nur auf dem Rückweg), bleibt ohne Wirkung, statt Sekunden später umzuschalten, und die Schlange hält
       keine Knoten fest. Auf dem normalen Weg und dem Notweg ist die Brücke vor app.js da – dort ändert sich nichts.
    5. **Sondenliste (klein).** 884-notweg gehört dazu (gelaufen, siehe unten); 887-modul-app prüft den Notweg jetzt
       selbst (N). Weiter lesen 63 Sonden die rohe app.js ohne `logisch()`; 6 davon haben „nicht enthalten“-Prüfungen
       (864-uhr-ohne-intl, 882-tafel-ordner-griff, runde15, runde22, runde80, tonschleifen) – keine nennt Tutor oder
       Betonung. Bei jeder weiteren Gruppe (Schritt 11) gehört dazu: per grep, welche Sonde ihre Namen nennt, und die
       auf `logisch()` umstellen.
    - **Größe und Platz:** bau/bruecke 20 167 → 20 278 B (gz 7 909 → 7 931); index.html gz 22 941 B (d9637a22:
      22 842); min/app.js 733 475 B (gz 199 719). Das nie ausgelieferte `bau/bruecke-CL1VLwwc.js` bleibt liegen
      (`modul-bauen.js` behält, was die letzten 3 Manifeste nennen), +20 KB. Alle Dateien im Baum: gegen 2417165d
      +35 760 B, gegen d9637a22 +96 105 B (vor diesem Logbuch-Absatz) – für GitHub Pages (≈948 MB) unerheblich.
    - **Messung (A = d9637a22 als schlanke Kopie, B = d9ea1fb1, verschränkt, CPU 4×, Telefonfenster; Daten
      `/tmp/claude-0/m4nb/mess/`). Median A → B, gepaart B − A [95-%-Bereich], ↓/↑, Faktor A/B:**
      - **Notweg** (Skript des Prüfers `scratchpad/m3b4/messen.js`: erst ein normaler Besuch, dann wie `dmaGanzLaden`
        `dma-ganz = ["app.js"]` und die Quelle vorab geholt; gemessen das Neuladen bei 4G, 60 ms / 9 Mbit/s),
        6 Paare: DOMContentLoaded 1. Neuladen 7 767 → 7 664 ms, **−90 [−206…+20]** (5↓/1↑, Faktor 1,013); 2. Neuladen
        7 751 → 7 700, **−25 [−74…+58]** (3↓/3↑, 1,007). A/A (d9637a22 gegen sich, 4 Paare): +45 [−104…+121] /
        +118 [−192…+132]. Vor der Nachbesserung (Prüfer, 4 Paare): +81 / +72. Im Rauschen – kein Verlust mehr.
      - **Start Gast** (`scratchpad/m4/m4-messen.js`, 6 Paare): DOMContentLoaded kalt 644 → 653, +6 [−25…+17]; wieder
        628 → 622, +7 [−139…+52]; Tutor-Reiter öffnen kalt 80 → 79, −11 [−24…+13]; wieder 71 → 68, +1 [−30…+21].
      - **Start Konto** (Betreiber, Datenbank 150 ms; 2 Reihen, 12 Paare): DOMContentLoaded kalt 673 → 633, −30
        [−121…+3] (9↓/3↑); **wieder 633 → 690, +37 [+4…+61] (3↓/9↑, „deutlich“)**; Tutor-Reiter öffnen kalt 87 → 76,
        −8 [−16…+8]; wieder 79 → 93, +10 [−14…+18]. Gegenprüfung des „deutlich“: A/A Konto (d9637a22 gegen sich, 6
        Paare) wieder +6 [−19…+100] bei Medianen 590 / 659 (69 ms Abstand OHNE Unterschied im Code); nur die
        Nachbesserung (2417165d → d9ea1fb1, 6 Paare) wieder +57 [−107…+178]; die erste M4-Reihe (07.11., 8 Paare)
        wieder −12 [−34…+5]. Die Reihen widersprechen sich – kein belegter Unterschied; Konto „wieder“ ist aber das Maß,
        das vor einer Auslieferung mit mehr Paaren (≥ 16) noch einmal gemessen gehört.
      - **4G, zweite Reihe gegen d9637a22** (`ladezeit-messen.js 4g … --gegen`, Gast, 5 Läufe; hier M4 − alt): kalt
        bereit 1 323 → 1 342, +15 [−147…+78] (4↑/1↓); erstes Bild 524 → 544, +32 [−56…+48]; Wissen Tipp → Bild
        233 → 396, +141 [−174…+182]; Sperrzeit 323 → 383, +60 [−106…+136]; wieder bereit 627 → 652, +91
        [−136…+151] (4↑/1↓); Wissen +4 [−4…+119]; Langläufer-Summe wieder 370 → 356 – die −97 (5/5) der ersten Reihe
        kamen nicht wieder (wie vermutet Rauschen). „Alte Spalte“ Wissen-Tipp → Knopf +62 / +56 (5/5) – laut Werkzeug
        mit dessen eigenen Pausen (Messfehler), im A/A dieselbe Spalte −1 [−258…+37] / −41 [−63…+84]. Das Werkzeug
        nennt 0 von 68 Maßen „deutlich“.
      - **4G-A/A (nachgeholt; M4 gegen sich, 5 Läufe):** Rauschgrenze kalt bereit ±109, Wissen ±234,
        Klassenzimmer-Knopf ±37, erstes Bild ±32; wieder bereit ±85, Wissen ±53, Knopf ±28, erstes Bild ±26. Kein Maß
        der beiden 4G-Reihen liegt darüber.
      - **Ergebnis:** die Nachbesserung behebt den Rückschritt im Funkloch und ist sonst unsichtbar; schneller wird
        dadurch nichts. Für M4 insgesamt bleibt es bei: Start und Tutor-Öffnen im Rauschen (Faktor alt/neu 4G bereit
        0,99 kalt / 0,96 wieder, Gast DOMContentLoaded 0,99 / 1,01, Notweg 1,01), der Gewinn ist das kleine Update
        (7,9 statt 848 KB gz nach einer Tutor-/Betonungs-Änderung).
    - **Sonden nach der Nachbesserung (Code d9ea1fb1; verschränkt: je Sonde erst M4, dann d9637a22 als schlanke Kopie,
      alles über die Sperre; Ausgaben `/tmp/claude-0/m4nb/aus-*`, `/tmp/claude-0/m4r2/`):**
      - **887-modul-app grün 75/75** (A 20, B 30, K 8, R 10, N 7). **Gegenprobe d9637a22: 29 rot** (A 14, B1 6, K 6,
        R 2, N 1 – dort gibt es keine Brücke; dass Betonung und Ohren dort offline gehen, ist der Ausgangsstand, den N
        für M4 verlangt). **Gegenprobe 2417165d (vor der Nachbesserung): 18 rot, genau die neuen Fälle** – A5 Notweg,
        Tabelle, Ereignis, `DMA_BRUECKE.fn` (4); A6 Werkzeug (2: Zeilen im Template-Literal um 2 Leerzeichen kürzer,
        kein `--pruefen`); B1 „0 in fn“ (3); K1/K2 (3: die fremde `tutorBereichRufen` wurde gerufen, „fremd gerufen:
        1“); R (1: ein Tipp vor der Brücke schaltete die Betonung später ein); N (5: keine Brücke, 0 markierte Silben,
        Ohren aus – der Rückschritt aus Befund 1).
      - **Gegenprüfung mit der Sonde des Prüfers** (`scratchpad/m3b4/wege.js`, unverändert; je Fall M4, dann
        d9637a22): **swnotweg** (Laden 1 und 2 mit Helfer, Laden 3 ohne Leitung) M4: Brücke aus bau/ (14 Namen),
        Betonung an (24 Silben), wieder, aus, Ohren ok – **genau wie d9637a22** (vor der Nachbesserung beim Prüfer:
        br=null, Betonung an=false, Ohren=false); der Tutor kommt offline auf beiden nicht. **konfliktfn** (fremde
        `window.tutorBereichRufen`) M4: Konflikt gemeldet, Tutor kommt, **fremd=0** (beim Prüfer vorher 1); d9637a22
        fremd=0. **notweg** (online) M4 und d9637a22: Tutor, Reiter, Ohren, Betonung (43) alles da.
        **ohnebau** (bau/bruecke gesperrt) M4: bau/ scheitert, `src/bruecke.js` kommt über den Rückweg, alles da.
        **quelle** M4: `src/bruecke.js` vor app.js, alles da. **min** M4: bau/bruecke vor min/app.js, alles da. Auf
        d9637a22 jeweils dasselbe Verhalten (ohne Brücke). Kein pageerror in den 12 Läufen.
      - **Grün und gleich wie auf d9637a22** (Ausgabe bis auf Zeiten und Hash-Namen gleich): 884-notweg 91/91 (A–O; G:
        `/app.js` genau einmal vom Server), 887-bruecke 19/19 (Brückenwächter), 885-schlank 43/43 (Q mit der Zeile
        „@bruecke“: gepackt −5 085 B), 876-start-schlank 62/62, 885-swvorladen 32/32 (Prüfung 12: bau/bruecke liegt im
        Speicher des Helfers), 885-stuecke 43/43, 887-bau 42/42 (auf der Kopie von d9637a22 37 ok, B4/B11 rot „kein
        git“ – Kopie ohne .git), tutor (gleich bis auf Zeitstempel), tutorreiter, tutorstimme34 10/10, tutorbild62 7/7,
        tutor-stuecke 6/6, runde24 32/32, runde29 32/32, runde30 78/78, betonung-uebung 17/17, betonung-regeln,
        766 10/10, 771 19/19, 772 17/17, 773 11/11, 882 8/8, **783 10/10 – der Vergleichslauf auf d9637a22 ist
        nachgeholt: gleich**. runde60 23/23 und tutorfilm34 31/31 sind jetzt auf beiden Ständen grün (am 07.11. auf
        beiden rot, weil ffmpeg fehlte – es ist inzwischen da).
      - **Rot auf beiden Ständen gleich (nicht durch M4):** 694-leistung 1 rot „beim erneuten Öffnen kommt KEINE
        gestempelte Datei mehr übers Netz“ (`min/spiel.js` – der bekannte spiel.js-Wettlauf aus 884, den
        885-swvorladen 11 als bekannt führt). Der erste Lauf von 885-schlank auf der d9637a22-Kopie brach nach 342 s ab
        (Rechner geteilt); der zweite verschränkte Lauf beider Stände war grün.
      - **Damit ist von der Liste „vor einer Auslieferung nachzuholen“ erledigt:** 4G-A/A, zweite 4G-Reihe, 783 auf
        d9637a22. Offen bleibt nur, was oben steht: Konto „wieder“ mit ≥ 16 Paaren, und (klein) `?quelle`/Rückweg
        offline ohne Stempel für `src/app/*`.
  - **Nachbesserung nach der Prüfung, Runde 2 (08.11., Code-Commit 9d82ff6f, Sonde 5230e92d).** Für Xander
    unsichtbar (Aussehen, Größe, Bedienung gleich). Die Befunde des Prüfers, was daraus wurde:
    1. **Helferwechsel im Funkloch (wichtig, Rückschritt gegen d9637a22).** Heute hat jedes Gerät den sw.js der
       Fassung 887 (origin/main). Der kennt die Regel für bau/ nicht: er legt nur Dateien mit `?v=` ab, bau/ geht an
       ihm vorbei ins Netz. Im Besuch mit dem Update auf diese Fassung kam die Brücke deshalb nur aus dem Netz; der neue
       Helfer übernimmt erst am Ende des Besuchs (controllerchange) und holt nichts vorab. Im nächsten Besuch ohne
       Leitung scheiterten `bau/bruecke-*.js` und der Rückweg `src/bruecke.js` – Betonung durch Tippen aus (0 Silben),
       Ohren aus, `tutorAn()` lieferte den Ersatz false (Einstellung zeigte den Tutor-Schalter aus), kein pageerror.
       Auf d9637a22 gingen Betonung (73 Silben) und Ohren (dort stand beides in min/app.js mit Stempel, also im
       Speicher). Einmal je Gerät, genau im Funkloch; heilte sich mit dem nächsten Besuch mit Leitung.
       **Behoben nach dem Vorschlag des Prüfers** (app.js, `dmaBauSichern`): War die Seite beim Start schon gesteuert,
       holt sie nach `controllerchange` und einmal in der Ruhepause (8 s nach load, `requestIdleCallback`) jede
       bau/-Datei, die sie geladen hat (Skript-Elemente und Resource Timing) und die in `dma-dateien-1` fehlt, einmal
       über den Helfer – `bauHolen` in sw.js legt sie ab. Liegt alles im Speicher (jeder Besuch nach dem Wechsel), geht
       keine Anfrage hinaus, es bleibt ein `caches.match` je Datei. Beim allerersten Besuch (noch kein Helfer beim
       Start) bleibt alles wie bisher. Die Ruhepause fängt den Fall, dass der Wechsel kam, bevor app.js zuhörte.
       Nicht gewählt: die bau/-Regel eine Fassung vor M4 ausliefern – hilft nur Geräten, die dazwischen online waren.
       **Sonde 887-modul-app W** (neu): der alte Helfer wird aus dem eigenen sw.js ohne die bau/-Regel nachgebildet –
       Byte für Byte der sw.js von origin/main (die Sonde vergleicht und meldet es); Laden 1 und 2 mit ihm, dann ein
       Besuch mit Leitung, in dem dieser sw.js übernimmt, dann ohne Leitung: Betonung (an, nach Neuzeichnen wieder,
       aus) und Ohren gehen, die Brücke liegt nach dem Wechsel im Speicher und kommt offline aus bau/. W1 wie im
       Betrieb, W2 ohne das Ohr für controllerchange (nachgestellt: Wechsel vor app.js – dann die Ruhepause).
       Dazu A7 (ohne Browser): Rückweg bei DOMContentLoaded, Sicherung nur mit Helfer beim Start, nach
       controllerchange und in der Ruhepause, derselbe Speichername wie `KASTEN` in sw.js.
    2. **Konto „wieder“ (klein, Messung).** Neue Reihe mit 16 Paaren A/A und 16 Paaren A/B, siehe Messung unten.
    3. **`?quelle` und Rückweg ohne Stempel für `src/app/*` (klein) – bleibt offen.** Mit Befund 1 behoben ist der
       Fall, der Geräte im Betrieb trifft (normaler Weg und Notweg holen bau/, und bau/ liegt jetzt auch nach dem
       Helferwechsel im Speicher). Ohne Stempel bleiben nur `?quelle` (Schalter für Entwickler) und der Rückweg, wenn
       bau/ mit Leitung nicht ladbar ist. Eine Abhilfe bräuchte entweder sw.js, das `src/**` ablegt (ändert den Helfer
       jedes Geräts für einen Fall, den im Betrieb fast niemand hat), oder Stempel in den `import`-Zeilen
       (Importkarte: 885-schlank Q, siehe oben; oder umgeschriebene Quelle). Vorschlag: mit Schritt 10/12, wenn bau/
       alles trägt und `src/` nur noch Quelle ist.
    4. **Reihenfolge in Safari (klein).** Auf dem Rechner gibt es kein WebKit. Unabhängig davon ist der Rückweg jetzt
       reihenfolgefest: er lädt `src/bruecke.js` erst bei DOMContentLoaded – dann ist jedes Modul der defer-Reihe
       gelaufen oder gescheitert. Läuft das Modul in einem Browser doch erst nach app.js, kommt so nicht zusätzlich die
       Quelle (vorher: Brücke doppelt, `src/` ohne Stempel); die Rufe bis dahin holt `nachholen` wie bisher nach. Sonde
       R prüft das jetzt (`src/bruecke.js` angefragt erst bei DOMContentLoaded, genau einmal: 193 / 194 ms).
       Neu `DMA_APP.brueckeVorher` (true = das Modul lief vor app.js) für die Prüfung auf dem Gerät. **Vor der
       Auslieferung einmal auf einem echten iPhone:** Safari-Web-Inspektor, Konsole `DMA_APP.brueckeVorher` → true,
       im Netzwerk keine Anfrage an `src/bruecke.js`.
    - **Größe und Platz:** min/app.js 733 475 → 734 730 B (gz 199 712 → 200 192, +480 B); app.js +3 374 B; bau/ und
      src/ unverändert (gleiche Brücke `bau/bruecke-CSGLwKEs.js`), index.html nur Stempel. Alle Dateien im Baum gegen
      542e4250 +13 654 B (Stand 5230e92d, vor diesem Logbuch-Absatz).
    - **Sonden (Code 9d82ff6f/5230e92d; verschränkt: je Sonde erst M4, dann d9637a22 als schlanke Kopie – für die
      Sonden mit `git show` mit eigenem `.git` über die Objekte des Hauptbaums –, alles über die Sperre; Ausgaben
      `/tmp/claude-0/m4r3/aus/`):**
      - **887-modul-app grün 97/97** (A 23, B 30, K 8, R 11, N 7, W 18). **Gegenprobe d9637a22: W grün** (W1/W2:
        Ausgangslage, offline Seite aus dem Helfer, Ohren, Betonung an/wieder/aus mit 24 Silben, kein pageerror – dort
        steht beides in app.js; die Brücken-Prüfungen entfallen, „Stand ohne Brücke“), A 17 rot (keine Brücke, kein
        A7). **Gegenprobe 542e4250 (vor dieser Nachbesserung): 15 rot** – W1/W2 je 6 (Brücke nach dem Wechsel nicht im
        Speicher, offline keine Brücke, Ohren aus, 0 Silben, Betonung nicht wieder, nicht aus: der Befund des Prüfers),
        A7 3; R neu 1 rot (`src/bruecke.js` angefragt bei 205 ms, DOMContentLoaded erst bei 228 ms).
      - **Grün und gleich wie auf d9637a22:** 887-bruecke 19/19 (Brückenwächter), 885-schlank 43/43 (Q mit der Zeile
        „@bruecke“), 876-start-schlank 62/62, 885-swvorladen 32/32 (9: Gerät mit dem alten Helfer 884 bekommt den
        neuen ohne Neuladen), 884-notweg 91/91, 885-stuecke 43/43, 885-schale 72/72, 887-bau 42/42 (auf der Kopie
        B4/B11 rot: „git-Baum nötig“, Kopie ohne Verlauf – wie in Runde 1).
      - **Rot auf beiden Ständen gleich (nicht durch M4):** 694-leistung „beim erneuten Öffnen kommt KEINE
        gestempelte Datei mehr übers Netz“ (`min/spiel.js`, der bekannte Wettlauf; 4 Läufe je Stand verschränkt:
        d9637a22 1× grün, 3× rot; M4 4× rot – alle Roten mit genau dieser einen Datei, keine Anfrage an bau/).
      - **Tutor, Betonung, Aussprache (alle 18 aus der Liste von Runde 1, verschränkt): grün, Ausgabe auf beiden
        Ständen gleich bis auf Zeiten, Zeitstempel und Hash-Namen** (maschinell verglichen): tutor, tutorreiter,
        tutorstimme34 10/10, tutorbild62 7/7, tutor-stuecke 6/6, runde24 32/32, runde29 32/32, runde30 78/78, runde60
        23/23, tutorfilm34 31/31, betonung-uebung 17/17, betonung-regeln, 766 10/10, 771 19/19, 772 17/17, 773 11/11,
        882-aussprache-z 8/8, 783 10/10.
    - **Damit:** alles Blockierende und Wichtige behoben (Befund 1), die kleinen Befunde 2 (Messung) und 4
      (Rückweg reihenfolgefest, Marke fürs iPhone) erledigt, Befund 3 begründet offen. **Vor einer Auslieferung bleibt:**
      einmal auf einem echten iPhone prüfen (`DMA_APP.brueckeVorher` true, keine Anfrage an `src/bruecke.js`); die
      leichte Neigung bei Konto „wieder“ (36 Paare +27 [−1…+50], p = 0,07) im Blick behalten – mit der nächsten Gruppe
      (Schritt 11) wird dasselbe Maß ohnehin wieder gemessen.
    - **Messung Konto (Befund 2; A = d9637a22 als schlanke Kopie, B = 9d82ff6f, `scratchpad/m4/m4-messen.js`, Betreiber,
      Datenbank 150 ms, CPU 4×, eigener Server je Stand mit max-age=600, ohne Helfer; je 4 Paare pro Sperre, A/B und
      A/A abwechselnd, 16 + 16 Paare; Daten `/tmp/claude-0/m4r3/mess/`). Median A → B, gepaart B − A [95-%-Bereich],
      ↓/↑, Vorzeichentest p (zweiseitig), Faktor A/B:**
      - **wieder: DOMContentLoaded 659 → 662 ms, +13 [−16…+40], 6↓/10↑, p = 0,45, Faktor 0,995**; app.js-Start +3
        [−18…+27]; app.js-Dauer +4 [−11…+32] (8↓/8↑); Tutor-Reiter öffnen −4 [−12…+8].
      - kalt: DOMContentLoaded 685 → 699, +16 [−64…+71], 6↓/10↑, p = 0,45, Faktor 0,98; app.js-Dauer −5 [−47…+23];
        Tutor-Reiter öffnen −2 [−15…+3].
      - **Rauschgrenze (A/A, d9637a22 gegen sich, 16 Paare):** wieder DOMContentLoaded +6 [−58…+77]; kalt +22
        [−50…+72]. Im A/A ist ein Maß „deutlich“, ohne Unterschied im Code: kalt app.js-Dauer +22 [+1…+42], 3↓/13↑,
        p = 0,02 (dazu Tutor-Reiter kalt +14 [+1…+38]) – bei 12 Maßen trifft reines Rauschen das allein.
      - **Mit allen früheren Paaren zusammen** (20 Paare des Bauers und des Prüfers auf d9ea1fb1, Code bis auf diese
        Nachbesserung gleich, + 16 neue = 36): wieder DOMContentLoaded +27 [−1…+50], 12↓/24↑, p = 0,07, Faktor 0,97;
        kalt −19 [−67…+16] (20↓/16↑). A/A zusammen (6 + 16 = 22 Paare): wieder +6 [−27…+77].
      - **Ergebnis:** kein belegter Verlust – die neue Reihe allein liegt mitten im Rauschen, und kalt zeigt in die
        andere Richtung. Über alle 36 Paare neigt „wieder“ zu etwa +1…+4 % (p = 0,07, nicht signifikant, innerhalb des
        A/A-Bereichs). Ausschließen lässt sich ein kleiner Preis beim Laden mit warmem Speicher (ein Modul mehr vor
        app.js: holen, übersetzen, verknüpfen) damit nicht; nach oben begrenzt auf etwa +50 ms bei CPU 4×. Schneller
        wird der Start durch M4 nicht – das stand schon so im Ergebnis oben; der Gewinn bleibt das kleine Update.

### M5 Stadt (Zweig `modul-stadt`, Grundlage fc5e3ae3; Commits f36468ab, d42f0348, 015c77df, fb22207d, b3143974, …; Prüfung Runde 1: 183b9512, fa914261, 8717eead, fbb3a64b, …; Runde 2: bfc356b8, …)

- 01.–07.11. **M5 — die Stadt als eigene Vite-Seiten.** Die leichte Stadt (die im Spiel) bleibt unsichtbar gleich. Die
  Baukasten-Stadt (`stadt.html`, im Spiel nicht verlinkt) ändert sich SICHTBAR, siehe „Fund“ (berichtigt in Prüfung
  Runde 1; vorher stand hier für beide „unsichtbar“). Sonst: dasselbe Ladebild, dasselbe
  `?quelle=1`, dieselben Adressen (`stadt.html`, `stadt-leicht.html`; `spiel.js` bettet die leichte Stadt unverändert
  ein). index.html, sw.js, app.js, livechat.js, spiel.js: Byte für Byte wie fc5e3ae3; `DMA_MODUL` nennt nur `rueckfrage`.
  - **Aufbau:**
    - `src/stadt.html`, `src/stadt-leicht.html` sind die Quellen der Seiten (Vite-Mehrseiten-Eingänge). Bearbeitet wird
      dort. `stadt.html`/`stadt-leicht.html` im Hauptordner sind gebaut wie `min/` (Hinweis direkt hinter dem doctype).
    - `vite.config.mjs`: `SEITEN` = die Listen der Packer (Reihenfolge gleich) und das Plugin `dma-seiten`. Der Eingang
      einer Seite ist ein erzeugtes Modul mit den Dateien in Reihenfolge, jede mit `?seite=<name>` – `stadt/boden.js`
      steckt so in beiden Seiten, kein gemeinsames Stück (flacher Graph). Hinter `modelle.js` folgt
      `window.STADT.GEBUENDELT = true`, dann die Modelle aus `modelle.js` (ausgeführt wie im Packer). Auto-Schau, Quests
      und Äcker: im Bündel die Vertretung, die Datei selbst als eigenes Stück (`bau/leicht-autoschau-…`,
      `leicht-quests-…`, `leicht-korn-…`, genannt in `window.LEICHT_*`). `LEICHT_STEMPEL` = Stempel von
      `stadt-leicht/bilder/verzeichnis.json` wie bisher (31e0a8453b). `experimental.renderBuiltUrl` schreibt in der Seite
      `bau/<datei>`. Bündel und Stücke müssen ohne import/export sein (sonst Baufehler).
    - Gebaute Seite: im Kopf `<link rel="modulepreload">` fürs Bündel und das Stilblatt aus `bau/`. Am Ende der Lader
      (Block SKRIPTE) und direkt dahinter das Bündel als festes `<script type="module" src>` (läuft wie bisher nach
      allen anderen Skripten; bis Prüfung Runde 2 schrieb der Lader es per `document.write`, siehe dort). Mit
      `?quelle=1` kommen die Quellen einzeln (`?t=`) und das Quell-Stilblatt statt des gebauten. Seit Prüfung Runde 1
      schreibt ein kleines Skript VOR den beiden festen Zeilen im Kopf mit `?quelle=1` gleich das Quell-Stilblatt; der
      Lader nimmt am Ende nur das gebaute weg (vorher kam das Quell-Stilblatt erst mit dem Lader).
    - `werkzeug/modul-bauen.js`: Die Prüfsumme umfasst auch alles, was eingeht (`bau/quelle.json` „eingaben“, 93
      Dateien: stadt/…, stadt-leicht/…, das Verzeichnis der Bilder). Eine Änderung dort baut beim nächsten Commit neu;
      vorher musste man die Packer von Hand rufen. Seiten kommen über `.neu` + Umbenennen in den Hauptordner. Eine im
      Hauptordner von Hand geänderte Seite gibt eine laute Meldung, nichts wird überschrieben, Rückgabe ≠ 0
      (887-stadt B8). `DMA_MODUL` nur aus `src/*.js`. `fassung-setzen.js` legt die gebauten Seiten mit `git add` an.
    - Die Vertretungen (`autoschau-laden.js`, `quests-laden.js`, `korn-laden.js`) holen ihr Stück als Modul
      (`s.type = "module"`). Vites Ausgabe hat kein `"use strict"` mehr (Module sind immer streng), klassisch geladen
      liefe sie locker. Nach einem Netzfehler bekommt der nächste Versuch der Auto-Schau eine eigene Adresse
      (`?wieder=n`, Prüfung Runde 1).
    - Die Packer `stadt-packen.js`/`leicht-packen.js` sind gelöscht (b3143974, nach dem Nachweis). Die Zwergbilder
      (`leicht-zwerg.py`, liefen im Packer mit) ruft jetzt `stadt-backen.js` am Ende. Achtung: PIL fehlt auf diesem
      Rechner, der Schritt meldet das nur, wie vorher im Packer. Die Aufruf-Zeilen der Sonden nennen `modul-bauen.js`.
    - Die alten `stadt/stadt.min.js` und `stadt-leicht/{leicht,autoschau,quests,korn}.min.js` bleiben EINE Fassung
      liegen. Sie sind der Rückfall für eine Seite aus dem Browserspeicher (≤ 10 min nach dem Update). Sie werden nicht
      mehr gebaut und danach gelöscht.
  - **Fund (für die Baukasten-Stadt SICHTBAR):** `stadt/stadt.min.js` war veraltet. Es fehlten 7 Modelle (kuh, schwein,
    huhn, schweinestall, holzhuette, jagdhuette, sternwarte), der Packer lief nach FASSUNG 811/833 nicht mehr. Die
    Baukasten-Stadt hatte gebündelt 56 Modelle, mit `?quelle=1` 65 (887-stadt S5, Gegenprobe). Jetzt baut der Haken,
    gebaut und `?quelle=1` haben beide 65. Live (Fassung 887) läuft noch das alte Bündel, M5 bringt also den heutigen
    Stand der Quellen – das sieht man:
    - Menü „Häuser“ (gemessen 08.11., `scratchpad/m5nb1/haeuser.js`, live f619cbe7 gegen M5): 19 statt 15 Karten, neu
      Schweinestall, Holzfällerhütte, Jagdhütte und Sternwarte. Kuh (auch die braune), Schwein, Huhn und Hahn sind
      versteckt, nur über die Werkbank zu sehen. Die anderen Reiter bleiben gleich (Wahrzeichen 7, Weihnachten 6, Deko
      12, Natur 3, Fahrzeuge 5).
    - Nicht nur die 7 Modelle: auch frisch gepackt ohne sie unterschied sich das alte Bündel vom heutigen Stand (Prüfer:
      133 bzw. 276 Arten von Zeichenketten, Eigenschaftsnamen und Zahlen, u. a. aus `boden.js` und `pinsel.js`). Werkbank
      „Sternwarte“: 34 Bildpunkte stabil anders, ebenso gegen M5 mit `?quelle=1` (kommt also aus den Quellen, nicht aus
      Vite). Winterhausen (Sommer) und Werkbank „Kirche“: 0 Bildpunkte.
    - Inhaltlich richtig: so steht es in den Quellen, und Xander hat es verlangt (Funk 255, Fassungen 811 und 833). Ein
      Vorschlag ist deshalb nicht nötig; Funk-Antwort und Werkstatt nennen es aber als sichtbar (Funk-Zeile unten, Prüfung
      Runde 1).
    - Die leichte Stadt war aktuell: der Packer lieferte am 01.11. Byte für Byte die Dateien in git.
  - **Größen** (Byte, in Klammern gz -9):
    - Leichte Stadt: Bündel 369 165 → 368 107 (137 052 → 136 920). Stilblatt 36 881 → 26 311 (9 534 → 6 043), Vite
      verkleinert es jetzt. Quests 192 385 → 185 808, Äcker 10 951 → 10 929, Auto-Schau 21 979 → 21 947.
    - Baukasten-Stadt (frisch gepackt → Vite): 3 626 699 → 3 579 901 (1 258 757 → 1 243 975). Rollup wirft toten Code
      weg. Stilblatt 9 707 → 8 012.
    - Ziel es2020 lässt `?.`/`??` stehen. Der Packer schrieb sie für es2019 um, die Quellen und `min/` haben sie längst.
    - Platz: jede Code-Änderung an stadt/ legt ein neues Bündel von 3,5 MB (gz 1,2 MB) in git. `bau/` hält die
      Stücke der letzten 3 Manifeste.
  - **Nachweis „dasselbe“:**
    - Vertrag mit den Packern fest in der Sonde: dieselben Dateien, Reihenfolge, Vertretungen, window-Namen und Stempel
      (887-stadt B2).
    - Inhalt der Bündel (Zeichenketten, Vorlagen-Texte, Eigenschaftsnamen, Zahlen über Rollups `parseAst`), leichte
      Stadt: 32 860 gegen 32 818 Einträge. Abweichend sind nur 23× `"use strict"`, 3× `type`/`"module"` (die
      Vertretungen), `null`-Vergleiche aus der es2019-Umschreibung und eingesetzte Konstanten. Quests, Äcker und
      Auto-Schau unterscheiden sich nur im `"use strict"`.
    - **Pixelvergleich** (`scratchpad/m887/stadt/pixel.js`), verschränkt A B B A, A = fc5e3ae3, für die
      Baukasten-Stadt der Packer frisch auf denselben Quellen (das zeigt: Vite baut dasselbe wie der Packer; gegen das
      alte Bündel, das live läuft, ist die Baukasten-Stadt sichtbar anders, siehe „Fund“). Uhr angehalten: Date, performance.now und die Zeit der
      Bildschleife fest, Zufall mit festem Startwert. Ohne das zeigt schon derselbe Stand zweimal 4–13 % andere Punkte
      (Rauch, Wasser, Züge, Mühle).
      - Ansichten: leichte Stadt Winter-Prüfbild, Herbst Tag 900 × 600, Sommer Nacht, Telefon 360 × 780 Tag,
        390 × 844 Nacht, kleiner Rahmen 360 × 225, Ladebild; Winterhausen (`stadt.html?neu=1&still=1`), Werkbank Dom.
      - Ergebnis: in keiner Ansicht ein stabiler Bildpunkt (in beiden Läufen von A und von B gleich) mit A ≠ B. Je
        Ansicht ist mindestens ein Paar A/B 0 Bildpunkte verschieden; Winterhausen, Dom, Telefon-Tag und Ladebild
        (Bündel abgewiesen: nur was vor den Skripten steht, mit dem verkleinerten Stilblatt) beide Paare.
      - Die übrigen Abweichungen sind so groß wie A/A bzw. B/B: zweiter gegen ersten Lauf, bei A und B gleich häufig.
    - **Sonde 887-stadt** (neu, B1–B8 + S1–S5). Gegenprobe gegen fc5e3ae3: B 38 rot, S 8 rot. Darunter S5: gebündelt 56
      Modelle, mit `?quelle=1` 65 (der veraltete Stand).
  - **Messung** (`scratchpad/m887/stadt/messen.js`, Werte in `scratchpad/m887/stadt/mess/`):
    - Aufbau: leichte Stadt wie im Spiel (`?eingebettet=1&mini=1&demo=1`), Telefon 393 × 800, CPU 4×. Leitung im
      Server wie ladezeit-messen.js (HTTP/2 mit TLS, gzip, ETag, max-age=600, RTT je Anfrage, 2 RTT je Verbindung,
      geteilte Bandbreite), supabase-js 2.117.3 gedrosselt. Profil auf der Platte, kalt → wieder. A = fc5e3ae3, B = M5,
      verschränkt.
    - Angaben: Median; Unterschied B − A gepaart mit 95-%-Bereich. Vorher festgelegtes Maß: „Stadt fertig“ (erstes Bild,
      `__fertig`).
    - 4G (9 Mbit/s, 60 ms), 7 Paare:
      - kalt fertig 4 129 → 3 747 ms, **−70 [−522 … +106]** (5↓ 2↑); DOMContentLoaded −170 [−346 … −10] (6↓ 1↑),
        FCP (Ladebild) +16 [−4 … +56].
      - wieder fertig 4 088 → 3 756, −633 [−1 551 … +180].
      - A/A (5 Paare): kalt fertig +207 [−695 … +424], DCL +12 [−549 … +459], wieder fertig +530 [+212 … +1 120].
      - Rauschgrenze also mindestens ±500 ms. Das 4G-A/A „wieder“ schließt die 0 aus: reines Rauschen, wie im Plan
        gewarnt.
    - 3G (1,6 Mbit/s, 150 ms), 6 Paare:
      - kalt fertig 5 051 → 5 230, +244 [−649 … +435] (2↓ 4↑); DCL −40 [−288 … +251].
      - wieder fertig 3 614 → 3 611, −75 [−286 … +577].
      - A/A (5 Paare): kalt fertig −1 [−558 … +454].
    - **Ergebnis: kein Unterschied über der Rauschgrenze, weder schneller noch langsamer.** Übertragen kalt (4G)
      575 → 571 KB, Anfragen 45 → 45.
    - Erwarteter Gewinn: das Bündel wird früher angefordert (modulepreload statt nach supabase-js). Er zeigt sich nur
      im DOMContentLoaded bei 4G, und der Bereich liegt am Rand. Beim Wiederöffnen kam das Ladebild mit M5 öfter sofort
      (FCP < 400 ms in 3 von 7 statt 1 von 7). Das Modul blockiert den Parser nicht mehr, gesichert ist es nicht.
    - Baukasten-Stadt (`stadt.html?neu=1`), 4G, bis die Stadt-Skripte gelaufen sind, gegen den frisch gepackten Stand,
      4 Paare (der fünfte lief in die 10-min-Grenze, kein A/A):
      - kalt 2 389 → 2 320 ms (−78; alle 4 Paare schneller, −49 … −272), wieder 1 215 → 1 151 (−59; 2↓ 2↑).
      - Übertragen 1 252 → 1 224 KB, Anfragen 5 → 4.
      - Das erste Bild der Baukasten-Stadt braucht unter CPU 4× rund 13 s Rechnen, bei A und B gleich.
  - **Sondenstand** (07.11., dieser Baum = „neu“; „alt“ = fc5e3ae3 als Verweis-Farm ohne Vollkopie:
    `scratchpad/m887/stadt/alt-baum.js`; je Block eine Sperre, höchstens 10 min; Protokolle in
    `scratchpad/m887/stadt/sonden-{b,c}/`):
    - **Neue Sonde `887-stadt`:**
      - neu grün: B1–B8 nach dem Löschen der Packer, S1–S5 20/0.
      - Gegenprobe auf fc5e3ae3: B 38 rot, S 8 rot, u. a. S5 „gebaut 56, ?quelle 65 Modelle“.
    - **887-bau:**
      - neu: B (alles grün) und S 9/0.
      - S auf fc5e3ae3 auch 9/0: das prüft index.html, und die ist unverändert.
    - **885-swvorladen:**
      - neu 32/0, mit Prüfung 12 (bau/).
      - alt 27/2: die 2 sind „git show 02613a71 nicht lesbar“, die Verweis-Farm hat kein git. sw.js ist unverändert.
    - **Stadt-Sonden neu grün** (ok/rot):
      - 844 35/0, leicht 26/0, stadt-bedienung 20/0, 821 43/0, 832 41/0, 855 11/0, 799 40/0, 857 10/0, 850 6/0.
      - 822 27/0, 874 47/0, 810 40/0, 812-drehschieber 13/0, 812-rathaus-windmuehle 12/0, 814 30/0, 815 44/0.
      - 818 37/0, 819 19/0, 820 31/0, 823 46/0, 825 32/0, 826 32/0, 828 43/0, 829 25/0, 831 13/0.
      - 846 9/0, 846b 16/0, 847 23/0, 849 9/0, 851 7/0, 854 30/0, 882 8/0.
      - Auf fc5e3ae3 ebenso grün: 844 (01.11.: 1 rot „Ladebild geht“, Rechner überlastet, 823 s), leicht, stadt-bedienung,
        821.
    - **Neu rot, auf fc5e3ae3 genauso rot** (nicht durch M5):
      - 807 1 (Lage der Bahn), 808 2 (schräge Bilder der Häuser aus 833 beim Start), 811 4 (Schweine/Auslauf).
      - 875 2 (Azure-Wortliste), 884-ton310 1 (A1 Ton-Knopf neue Leitung; alt 2).
      - 824 1: das git-Objekt f3fabf3 fehlt in diesem Verlauf, auf keinem Stand prüfbar.
    - **Eigene Panne, behoben:** Im ersten Durchgang erbte die Umgebung die Variable `ALT` des Läufers. 822, 874 und
      884 lesen `ALT` selbst (für ihre Gegenprobe) und brachen sofort ab. Ohne die Variable sind sie wiederholt (oben).
  - **Offen:**
    - Wiederholungen der Sonden, die nur am 01.11. unter Überlast rot waren. Auf fc5e3ae3 sind sie am 07.11. grün.
      Sie warten auf das Ende der 887-Prüfung (`/tmp/claude-0/vorrang-887`, Läufer
      `scratchpad/m887/stadt/reihe4.sh`, Ergebnis in `sonden-c/uebersicht.txt`):
      - 833 neu: 2 rot „neue Stadt im Spiel geladen“, Teil A abgebrochen; alt 30/0.
      - 817 neu: 1 rot „Saison echt“ meldete am 01.11. halloween; alt 48/0.
      - 809 neu: Bildschirmfoto außerhalb des Bildes, Abbruch; alt 42/0.
    - Dazu der alt-Gegenlauf zweier Sonden, die neu je 1 rot haben:
      - 830: Auto 2,14 m statt ≈ 2 m neben dem Weg.
      - 848: „836 Lexical“, schon in SPIELSYSTEM.md als rot vermerkt.
    - ~~Die alten `.min.js` der Stadt nach einer Fassung löschen.~~ – erledigt in 889 (vom Server, und sw.js räumt sie beim
      Helferwechsel aus dem Speicher; SPIELSYSTEM.md „Fassung 889 — Alte Stadt-Dateien …“).
    - PIL für `leicht-zwerg.py` fehlt auf dem Prüfrechner. Neue Zwergbilder entstehen hier also nicht; das war schon mit
      dem Packer so.
    - Einmischen: berichtigt in Prüfung Runde 1 (unten). Vorher stand hier, gegen `live-haenger` gebe es nur den Konflikt
      in `index.html`; das gilt nur für live-haenger selbst, nicht für `main`.
    - Hauptbaum: beim ersten Bau nach dem Einmischen holt `modul-bauen.js` Vite (einmal `npm ci`, ≈ 10 s, 34 MB, nicht in
      git). Wer das nicht im Haken haben will: vorher von Hand `npm ci` im Hauptbaum.
    - Quests und Äcker laden ihr Stück einmal, ohne zweiten Versuch (wie vorher klassisch, kein Rückschritt). Nach einem
      Aussetzer bleiben bis zum Neuladen die einfache Fläche bzw. keine Quests. Unsichtbare Verbesserung für später: ein
      zweiter Versuch mit eigener Adresse wie bei der Auto-Schau.
  - **Prüfung Runde 1 (08.11.; Commits 183b9512, fa914261, 8717eead, fbb3a64b, b373a53b, …):**
    - **supabase-js fest (wichtig):** Fassung 887 (main f619cbe7) legt in `stadt-leicht.html` supabase-js auf @2.119.0
      fest; die neue Quelle `src/stadt-leicht.html` lud noch „@2“. Gemischt hätte die Seite die Pinnung gehabt, aber
      `modul-bauen` hätte sie für „von Hand geändert“ gehalten und JEDEN Bau abgebrochen (auch rueckfrage und M3/M4:
      karte null, Rückgabe 2). Neu aus src/ gebaut wäre die Pinnung weg gewesen.
      - Jetzt steht @2.119.0 in `src/stadt-leicht.html`. Die gebaute Seite ändert sich nur in dieser Zeile, das Bündel
        gar nicht. 822 und 874 fangen die feste Adresse ab (die Zeile ist byte-gleich mit main).
      - Nachgestellt (`scratchpad/m5nb1/einmisch.sh`: `git merge-tree`, schlanker Auszug, danach `modul-bauen.bauen`):
        HEAD + main: kein Fehler, nichts zu bauen, Seite Byte für Byte, Pinnung da. Gegenprobe e53d7280 + main: „von Hand
        geändert“, karte null. HEAD + module-umbau (d5a96a2f) und HEAD + live-haenger (2dcd6f83): grün wie HEAD + main.
      - Sonde 887-stadt B9 (fest in Quelle und Seite). Gegenprobe e53d7280: 2 rot.
    - **Einmischen, berichtigt:**
      - Gegen `live-haenger` (2dcd6f83): nur `index.html` (Stempel neu bauen, Plan 0.11).
      - Gegen `main` (f619cbe7, hat nach live-haenger weitere Commits) drei Konflikte:
        - `index.html`: Stempel neu bauen, Plan 0.11.
        - `werkzeug/fassung-setzen.js`: an derselben Stelle stehen `gleichlaufPruefen` (module-umbau, M2) und
          `supabaseFassungPruefen` (887). Beide behalten.
        - `werkzeug/pruefe-885-schlank.js`: `DMA_MODUL` herausnehmen (module-umbau) gegen `ohnePin` (887). Beides
          anwenden: `ohnePin(ohneFoto(HTML.replace(…DMA_MODUL…, "")))`, dazu die info-Zeile aus 887.
        - Alle drei gibt es schon zwischen module-umbau (fc5e3ae3) und main; M5 bringt keinen dazu.
      - Gegen `module-umbau` (d5a96a2f): nur das Ende dieses Dokuments. Mit fa914261 rieb sich auch die Export-Zeile von
        `modul-bauen.js` mit M3b; seit b373a53b stehen die neuen Namen in einer eigenen Zeile, und die Datei mischt sich.
    - **Ohne Vite (wichtig):** Der Hauptbaum hat kein `node_modules`. Nach M5 hätte dort eine Änderung an stadt/ nur
      „Vite fehlt … src/ hat sich geändert“ gemeldet (falsch, es war stadt/), Rückgabe 2. Der Haken hätte den Commit mit
      alten Seiten durchgelassen; die Packer liefen auch ohne `node_modules`. Jetzt:
      - `viteHolen` in `modul-bauen.js`: Fehlt Vite in einem git-Baum, holt es EINMAL `npm ci --prefix <baum>`. Die
        Fassungen kommen aus `package-lock.json`, also entstehen dieselben Stücke wie in jedem Baum. Nachgestellt in einem
        schlanken git-Baum ohne `node_modules`: 10 s, 34 MB, `rueckfrage-CfC8vCNA.js` wie hier, nichts in git.
      - Kein npm ohne git (Vergleichsstände, Wegwerf-Ordner der Sonden), ohne `node_modules/` in `.gitignore` (Regel 6)
        und mit `DMA_KEIN_NPM=1`. Eine Sperre verhindert zwei Läufe zugleich.
      - `geaendert`: die Meldung nennt, was seit dem letzten Bau geändert ist (git diff gegen den Commit von
        `bau/quelle.json`), dazu die alten Seiten und die Abhilfe. Die Voraussetzung steht jetzt im Plan (M5).
      - Bleibt: Der Haken kann den Commit nicht aufhalten (sein Text gilt für alle Bäume). Ohne Netz bleibt es bei der
        lauten Meldung; 887-bau B5 und 887-stadt B4/B6 finden den Stand.
      - Sonde 887-stadt B10 (npm als Attrappe im PATH: scheitert, DMA_KEIN_NPM, .gitignore ohne, gelingt, zweiter Lauf,
        ohne git). Gegenprobe e53d7280: 6 rot. 887-bau B8 („ohne Vite“ im Wegwerf-Ordner ohne git) grün.
    - **Auto-Schau nach einem Netzfehler (wichtig):** Ein Modul, dessen Abruf scheiterte, merkt sich der Browser für die
      Seite. Die Vertretung versuchte es mit derselben Adresse noch einmal, und das scheiterte sofort, ohne Netz. Nach
      einem Aussetzer im Mobilnetz blieb die Auto-Schau deshalb bis zum Neuladen aus (nur die Autokarte).
      - Jetzt hat jeder weitere Versuch eine eigene Adresse (`?wieder=n`). Der erste bleibt ohne Abfrage und kommt aus
        dem Speicher des Helfers; Adressen mit Abfrage reicht `sw.js` ans Netz durch.
      - Sonde 887-stadt S6 (erster Abruf abgebrochen): 2 Abrufe, echte Schau. Gegenprobe fa914261: 1 Abruf, die
        Vertretung bleibt (wie vom Prüfer gemessen).
    - **Baukasten-Stadt sichtbar (klein):** oben berichtigt (Einleitung und „Fund“). Selbst gemessen: Häuser 15 → 19.
    - **`?quelle=1` (klein):** Das Quell-Stilblatt kam erst mit dem Lader am Ende, das gebaute hatte er vorher entfernt.
      Bis dahin konnte die Seite ohne Gestaltung stehen.
      - Jetzt schreibt ein Skript VOR den festen Kopfzeilen mit `?quelle=1` gleich das Quell-Stilblatt. 887-stadt S2/S5:
        Es steht schon, wenn der Körper der Seite beginnt. Gegenprobe 8717eead: 3 rot. Bis der Lader am Ende das gebaute
        wegnimmt, gilt bei gleichen Regeln das gebaute (es steht dahinter). Nach einem Commit stammen beide aus derselben
        Quelle; nur wer `stadt/stadt.css` oder `leicht.css` gerade ändert und noch nicht gebaut hat, sieht in den ersten
        Bildern den gebauten Stand.
      - Nicht übernommen: `?quelle=1` holt das Bündel weiter mit (modulepreload, 368 KB bzw. 3,5 MB, nur Prüf- und
        Backwege). Das ginge nur, wenn auch der Nutzerweg die beiden Zeilen per Skript schreibt. Gemessen
        (`scratchpad/m5nb1/kopf-zeit.js`, CPU 4×, 40 ms je Antwort, 8 Paare verschränkt): Bündel und Stilblatt werden dann
        später angefragt, Median 60 → 82 ms, in jedem Lauf (Skript ganz oben im Kopf: 59 → 72). Die festen Zeilen findet
        der Vorab-Leser des Browsers schon in den ersten Bytes. Mit dem Skript davor: 64 → 58,5 bzw. 60 → 58, also nicht
        später. Der Nutzerweg geht vor (Funk 255).
    - **Sondenstand Runde 1** (08.11., dieser Baum, je Sonde eine Sperre, Protokolle in `scratchpad/m5nb1/sonden/`):
      - 887-stadt B 57/0 (mit B9/B10), S 27/0 (mit S6); 887-bau B+S grün (rc 0).
      - Stadt-Sonden grün: 821 43/0, 822 27/0, leicht 26/0, stadt-bedienung 20/0, 844 35/0, 799 40/0, 874 47/0,
        832 41/0, 812-drehschieber 13/0, 812-rathaus-windmuehle 12/0 (gleiche Zahlen wie am 07.11.).
      - 855: wechselnd 10/1 und 11/0, „Stoppelfeld heller als reifes Korn“ liegt an der Grenze (Stroh immer 184, reifes
        Korn 174–180, verlangt +8). Neu 1 grün/2 rot, e53d7280 (vor dieser Runde) 2 grün/1 rot: nicht durch M5; das
        Stück der Äcker ist unverändert (`leicht-korn-D4FsCl6A.js`). Weitere Läufe scheiterten an der Sperre (M3/M4
        maßen gerade).
    - **Funk-Zeile (für den Dirigenten):** „M5 Stadt, Prüfung Runde 1: Die Baukasten-Stadt (stadt.html, im Spiel nicht
      verlinkt) sieht nach M5 anders aus als live, denn live lief noch ein altes Bündel. Im Menü ‚Häuser‘ stehen 19 statt
      15 Karten (neu Schweinestall, Holzfällerhütte, Jagdhütte, Sternwarte), Kuh, Schwein und Huhn gibt es nur über die
      Werkbank – so steht es seit den Fassungen 811 und 833 in den Quellen. Die Stadt im Spiel bleibt gleich. Dazu: Die
      Auto-Schau kommt nach einem Netzaussetzer wieder, und supabase-js bleibt fest auf 2.119.0.“
  - **Prüfung Runde 2 (08.11.; Commit bfc356b8, …): kein `document.write` für Module.**
    - **Restrisiko aus Runde 1:** Der Lader setzte das Bündel per `document.write('<script type="module" …>')` ein. Ob
      Safari unter iOS 14–17 ein so geschriebenes Modul ausführt, lässt sich hier nicht prüfen (nur Chromium).
    - **Jetzt:** Das Bündel steht fest als `<script type="module" crossorigin src="bau/…">` direkt hinter dem Lader
      (Block SKRIPTE). Ein festes Modul läuft nach der HTML-Norm in jedem Browser mit Modulen gleich: nach dem Parsen,
      vor DOMContentLoaded, nach allen klassischen Skripten – also wie bisher. Ohne `?quelle=1` schreibt die Seite nichts
      mehr per `document.write`. modulepreload, Stilblatt, Ladebild, `__fertig`, `window.LEICHT_*`, die Vertretungen
      (Nachladen nach Netzfehler) und die Einbettung in `spiel.js` sind unverändert.
    - **`?quelle=1`:** Das feste Modul läuft auch dort. Darum steht am Anfang jedes Seiten-Bündels eine Wache
      `if(!/[?&]quelle=1/.test(location.search)){ … }` (dieselbe Regel wie der Lader). `vite.config.mjs` setzt sie in
      `renderChunk` (order "post") nach dem Verkleinern und vor dem Namen aus dem Inhalt. Nachgeprüft: neues Bündel =
      Wache + altes Bündel Byte für Byte + `}` (+44 Byte). Neue Namen: `stadt-leicht-BYt3R0E-.js`, `stadt-rE1U7GHN.js`.
      Auto-Schau, Quests und Äcker sind unverändert und haben keine Wache (mit `?quelle=1` nennt der Lader sie nicht).
      Fehlt die Wache, bricht der Bau ab.
    - **Die Quellen bei `?quelle=1` kommen weiter klassisch per `document.write`** (so lief die Stadt bis M5 auf allen
      Geräten), nicht per `createElement`. Grund, gemessen (`scratchpad/m5nb2/dcl.js`): per `createElement`
      (`async=false`) eingesetzte Skripte laufen erst nach DOMContentLoaded. `stadt/baustelle.js` hängt `?baustelle`,
      `?bauan` und `?kdreh` an DOMContentLoaded. `stadt.html?quelle=1&neu=1&still=1&kdreh=1`: mit `document.write`
      Kamera gedreht (dreh 1, bei DOMContentLoaded steht `STADT.baustelle`), mit `createElement` nicht (dreh 0,
      DOMContentLoaded kam vor baustelle.js). Diese Prüfbilder fielen also still aus. Für Nutzer zählt der Weg nicht
      (nur Prüf- und Backwege).
    - **Sonde 887-stadt** (angepasst, mit Begründung im Code):
      - B5 legte das `document.write` des Moduls fest. Jetzt: genau ein Modul aus `bau/`, fest hinter dem Lader.
      - S2 („kein Modul läuft“) prüfte „kein Modul-Element“. Das feste Element ist jetzt immer da, darum zählt jetzt die
        Abdeckung (Chromium): keine Funktion des Bündels läuft. Gegenstück S1: gebaut laufen 523 Funktionen. S5 genauso
        (GEBUENDELT fehlt mit `?quelle=1`).
      - Neu B11 „kein `document.write` für Module“: Normalweg ohne `document.write`, Wache am Anfang des Bündels (Regel
        wie im Lader), Bündel mit Wache gültiger Modul-Code (Rollup `parseAst`), Stücke ohne Wache. Neu S1/S5: gebaut
        kein `document.write` im Browser (mitgeschrieben).
      - Neu: B 68/0, S 29/0. Gegenprobe 5e698b8b: B 8 rot (B5 ×2, B11 ×6), S 2 rot (S1/S5 „kein document.write“; das
        Modul kam dort per `document.write`).
    - **Pixelvergleich** (`m887/stadt/pixel.js`, verschränkt A B B A, A = 5e698b8b, Uhr und Zufall angehalten),
      leichte Stadt, 7 Ansichten: 0 stabile Abweichungen in 6 Ansichten. In „Telefon Nacht“ waren im ersten Durchgang
      15 705 Punkte stabil anders: die erleuchteten Fenster des Rathauses. Wiederholt (zwei weitere Durchgänge mit
      „Telefon Nacht“, einer auch „Sommer Nacht“): 0 stabile Abweichungen, im dritten alle vier Bilder Punkt für Punkt
      gleich (A/B, A/A, B/B je 0). Dieselben Fenster wechseln auch zwischen zwei Läufen desselben Stands (A/A und B/B
      bis 5,7 %, max 196). Das ist Rauschen; das Bündel ist ohnehin Byte für Byte derselbe Code.
    - **Messung Ladebild** (`m887/stadt/messen.js`, leichte Stadt wie im Spiel `?eingebettet=1&mini=1&demo=1`, 4G,
      CPU 4×, Telefon 393 × 800, verschränkt, A = 5e698b8b; Werte in `scratchpad/m5nb2/mess/`):
      - 8 Paare, FCP (Ladebild) kalt 596 → 598 ms, B − A **+8 [−20 … +52]** (3↓ 5↑); wieder 168 → 162, −2 [−22 … +4].
        Stadt fertig kalt +18 [−153 … +111], wieder +19 [−272 … +195]. Übertragen und Anfragen gleich.
      - A/A (5 Paare): FCP kalt −4 [−16 … +32], fertig kalt −38 [−84 … +110].
      - **Kein Nachteil über dem Rauschen.** Erwartet war auch keiner: Chromium hat das Bündel schon über modulepreload.
        Safari kennt modulepreload erst ab 17; bisher fand ein älteres Safari das Bündel erst beim `document.write` am
        Ende, jetzt kann es der Vorab-Leser im HTML sehen (nicht prüfbar, vermutlich eher früher).
    - **Sondenstand Runde 2** (dieser Baum, je Sonde eine Sperre, Protokolle in `scratchpad/m5nb2/sonden/`):
      887-stadt B 68/0, S 29/0; 887-bau 33/0; 885-swvorladen 32/0; 844 35/0.
      - Die Wiederholungen aus „Offen“ (am 01.11. unter Überlast rot) sind jetzt grün, mit denselben Zahlen wie alt:
        833 30/0, 817 48/0, 809 42/0. Damit ist dieser Punkt erledigt; offen bleiben dort nur 830/848 (alt-Gegenlauf).
