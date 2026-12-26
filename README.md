# Jam Session Agnes Klause – Website

Statische Website der **Jam Session Agnes Klause** – reines HTML, CSS und JavaScript, ohne Framework.
Veröffentlicht über GitHub Pages unter <https://agnes-session.de/>.

Für die Pflege von Hero und Galerie gibt es eine lokale Foto-Verwaltung mit Browser-Oberfläche
(`Fotos verwalten.cmd`). Die Website selbst bleibt statisch: Termine und Galerie stehen fertig in
`site/index.html` und werden ohne JavaScript-Rendering ausgeliefert.

## Struktur

| Ordner / Datei | Inhalt | Versioniert? |
| --- | --- | --- |
| `site/` | die Website (Start, Kontakt, Impressum, Datenschutz) | ja |
| `Fotos verwalten.cmd` | Windows-Launcher für die lokale Foto-Verwaltung | ja |
| `tools/foto-admin/` | Foto-Verwaltung: Manifest, Generator, Bildverarbeitung, Oberfläche | ja |
| `tools/foto-admin/node_modules/` | installierte Hilfspakete (wird beim ersten Start angelegt) | nein (in `.gitignore`) |

### Innerhalb von `site/`

```
site/
├── index.html                  Startseite: Hero (Bild oder Video), Termine 2027, Galerie mit Lightbox
├── kontakt/index.html          Kontakt (E-Mail, Telefon, Facebook, Adresse)
├── impressum/index.html        Impressum
├── datenschutz/index.html      Datenschutz (Hosting: GitHub Pages)
├── favicon.ico                 Favicon für Browser & Google (16–128 px)
├── apple-touch-icon.png        Icon für iOS-Homescreen (180 px)
└── assets/
    ├── css/style.css           gesamtes Stylesheet (minimal, schwarz-weiß)
    ├── js/main.js              Lightbox, mobile Navigation, Kartenlink, Jahr
    ├── video/                  Hero- und Galerie-Videos (WebM/MP4) mit Posterbild (WebP)
    └── img/
        ├── *.jpg               Vollversionen der Fotos (max. 2000 px, für Lightbox/Fallback)
        ├── responsive/         AVIF- und WebP-Varianten der Fotos
        ├── favicon.svg         Favicon (Vektor, moderner Browser-Fallback)
        └── favicon-192.png     Favicon (PNG, 192 px)
```

Die Unterseiten liegen jeweils als `index.html` in einem eigenen Ordner. Dadurch sind sie ohne `.html`-Endung erreichbar:
`/`, `/kontakt/`, `/impressum/`, `/datenschutz/` (ohne Schrägstrich am Ende leitet GitHub Pages automatisch weiter).

## Website lokal ansehen

```powershell
cd site
python -m http.server 8000
```

Danach öffnen: <http://localhost:8000/>

Alternativ öffnet die Foto-Verwaltung die lokale Vorschau direkt über „Vorschau öffnen“.

## Fotos verwalten

### Starten

**Windows:** `Fotos verwalten.cmd` im Projektordner doppelklicken. Beim ersten Start werden die
benötigten Hilfspakete automatisch installiert (einmalig, Internetverbindung nötig) und der Browser
öffnet die Verwaltung unter `http://127.0.0.1:<port>/admin/`.

**Andere Betriebssysteme / manuell:**

```bash
cd tools/foto-admin
npm install
npm start
```

Falls ffmpeg nicht automatisch geladen wurde:
`node node_modules/ffmpeg-static/install.js`

Voraussetzung ist eine aktuelle Node.js-Version. Der lokale Server ist nur auf `127.0.0.1` erreichbar.

### Bedienung

- **Hero:** Vorschau ansehen und mit „Hero ersetzen“ ein neues Bild oder GIF hochladen. Der Hero kann
  nicht gelöscht werden.
- **Termine:** Zeilen mit „+ Termin hinzufügen“ anlegen und mit „Löschen“ entfernen. Datum (Datumsauswahl),
  Wochentag und Uhrzeit lassen sich in jeder Zeile direkt bearbeiten; die Eingaben werden automatisch gespeichert.
  Bei einer Datumsänderung wird der Wochentag automatisch passend gesetzt und kann danach weiter angepasst werden.
  Neue Zeilen starten mit dem nächsten Freitag und „20–22 Uhr“.
- **Galerie:** Bilder/GIFs per Drag & Drop oder „Dateien auswählen“ hinzufügen (mehrere Dateien möglich).
  Reihenfolge per Ziehen am Griff oder mit den Pfeiltasten ändern. Einzelne Medien ersetzen oder löschen.
- **Alle Änderungen verwerfen:** setzt alle noch nicht veröffentlichten Änderungen an Hero, Terminen und
  Galerie auf den zuletzt committeten Stand zurück (inklusive neu hochgeladener Dateien). Bereits
  veröffentlichte/committete Änderungen bleiben in der Git-Historie erhalten. Der Button ist deaktiviert,
  solange keine ungespeicherten Änderungen vorliegen.
- **Vorschau öffnen:** öffnet die aktuell gespeicherte Startseite im Browser.
- **Veröffentlichen:** prüft zunächst die GitHub-Anmeldung, committet die Änderungen, gleicht den Stand per
  `git pull --rebase` mit GitHub ab und pusht anschließend. Der bestehende GitHub-Pages-Workflow deployt die
  Seite danach automatisch. Ohne Änderungen wird nichts committet.
  - Fehlt die GitHub-Anmeldung oder sind keine Zugangsdaten hinterlegt, wird **nichts committet** und eine
    Meldung mit Anleitung angezeigt (z. B. `git push origin main` für die Anmeldung ausführen, `gh auth login`
    nutzen oder SSH/Remote-URL prüfen). Die Änderungen bleiben lokal erhalten; nach dem Login einfach erneut
    auf „Veröffentlichen“ klicken.
  - Auch fehlende Git-Benutzerdaten (`user.name`/`user.email`) oder Netzwerkprobleme werden mit konkreten
    Lösungshinweisen gemeldet.
  - Bei einem Git-Konflikt zeigt die Oberfläche die Git-Ausgabe an.
- Der Status oben zeigt an, ob es lokale, noch nicht veröffentlichte Änderungen gibt.

Unterstützte Uploads: **JPG, PNG, WebP, AVIF und GIF** (max. 150 MB pro Datei).

### Automatische Verarbeitung

Beim Hochladen wird jedes Medium sofort für die Website aufbereitet:

- **Fotos:** EXIF-Drehung und Umwandlung nach sRGB, danach
  - **Vollversion:** max. 2000 px breite JPG-Datei für die Lightbox und als Fallback,
  - **Datensparversion:** AVIF- und WebP-Varianten in 480 / 800 / 1200 / 1600 px (nur bis zur
    tatsächlichen Bildbreite). Der Browser wählt automatisch die passende Variante.
- **GIFs:** werden per ffmpeg in WebM und MP4 (ohne Ton) plus WebP-Vorschaubild umgewandelt.
  Im Galerie-Raster laden und spielen Videos erst, wenn sie in Sichtweite kommen; die Lightbox nutzt die MP4-Version.
- **Alt-Texte:** Bestehende Medien behalten ihre Alt-Texte. Neu hochgeladene oder ersetzte Medien erhalten
  automatisch einen neutralen Alt-Text („Foto der Jam Session Agnes Klause“ bzw. „Video der Jam Session Agnes Klause“).
- **Dateien:** Neu hochgeladene Medien bekommen eindeutige Dateinamen (z. B. `g-…`), damit nichts
  überschrieben wird. Beim Ersetzen oder Löschen werden nicht mehr verwendete Dateien entfernt.
  Unbearbeitete Rohoriginale werden nicht im Repo abgelegt; die veröffentlichte Vollversion bleibt in der
  Git-Historie erhalten.

### Aufbau der Verwaltung

- `tools/foto-admin/content.json` – Manifest mit Hero, Terminen und Galerie in Anzeige-Reihenfolge
  (IDs, Typ, Maße, Alt-Texte, Termine mit Datum/Wochentag/Uhrzeit).
- `tools/foto-admin/lib/events.mjs` – Validierung und Formatierung der Termine.
- `tools/foto-admin/lib/generate.mjs` – erzeugt die Hero-, Termin- und Galerie-Bereiche in `site/index.html`.
  Die Bereiche sind durch Kommentare (`HERO:START`, `EVENTS:START`, `GALLERY:START`, `HERO-PRELOAD:START`)
  markiert; diese Bereiche bitte nicht von Hand bearbeiten. Manuell neu erzeugen:
  `node tools/foto-admin/lib/generate.mjs`
- `tools/foto-admin/lib/process.mjs` – Bild-/GIF-Verarbeitung mit `sharp` und `ffmpeg-static`.
- `tools/foto-admin/lib/git.mjs` – Git-Aufrufe, Fehlererkennung und verständliche Hilfetexte bei
  Anmeldungs-, Identitäts- oder Netzwerkfehlern.
- `tools/foto-admin/server.mjs` – lokaler Server mit API für Upload, Termine, Sortieren, Löschen,
  Verwerfen und Veröffentlichen.
- `tools/foto-admin/public/` – Oberfläche der Foto-Verwaltung.

### Zusammenarbeit

Die Foto-Verwaltung, das Manifest und alle fertigen Website-Dateien sind versioniert. Eine weitere Person
mit Schreibrechten auf dem Repo braucht nur:

1. das Repo klonen oder aktualisieren (`git pull`),
2. `Fotos verwalten.cmd` starten (bzw. `npm install && npm start` in `tools/foto-admin`),
3. Änderungen wie gewohnt veröffentlichen.

`node_modules` wird pro Rechner einmalig lokal installiert und nicht mitcommittet. Vor dem Bearbeiten
kurz „Aktualisieren“ in der Oberfläche bzw. `git pull` ausführen, damit beide mit demselben Stand arbeiten.

## Inhalte pflegen

- **Termine:** werden in der Foto-Verwaltung im Abschnitt „Termine“ bearbeitet (Zeilen hinzufügen/löschen,
  Datum, Wochentag und Uhrzeit ändern). Vergangene Termine werden nicht automatisch ausgeblendet und müssen
  bei Bedarf manuell gelöscht werden.
- **Hero und Galerie:** werden über die Foto-Verwaltung gepflegt (siehe oben).
- Das Ergebnis steht statisch in `site/index.html` (Termine als `<li class="event-row">`), damit die Seite
  ohne Layoutverschiebung lädt.
- **Kontaktdaten** (E-Mail, Telefon, Facebook, Adresse) stehen direkt in `site/kontakt/index.html`.

## Design & Aufbau

- **Minimalistisch in Schwarz-Weiß**: weißer Hintergrund, schwarze Systemschrift, feine graue Linien, viel Weißraum.
- **Startseite**: Hero („Die Jam Session im Agnesviertel Köln“ + großes Bild/Video), Termine 2027, Galerie mit Lightbox.
- **Termine**: Datum, Wochentag und Uhrzeit (frei über die Verwaltung editierbar), Hinweis „Eintritt frei“.
- **Galerie & Lightbox**: Hero und die weiteren Galerie-Medien in einem Raster mit drei Spalten (mobil eine Spalte).
  Alle Medien öffnen sich in der Vollbildansicht (Hero zuerst, dann die Galerie in Reihenfolge;
  Zähler „1 / n“, keine Bildunterschriften). Navigation per Pfeiltasten, Pfeil-Buttons und auf dem Handy
  durch Wischen (links = nächstes, rechts = vorheriges Medium).
- **Mobile Navigation**: bis 640 px öffnet ein 3-Balken-Menü oben rechts den Link „Kontakt“ als Dropdown.
- **Bilder & Videos**: Fotos liegen als maximal 2000 px breite JPGs vor und werden zusätzlich als responsive
  AVIF-/WebP-Varianten (480–1600 px) ausgeliefert. GIFs werden beim Hochladen in WebM-/MP4-Videos mit
  Posterbild umgewandelt. Das Galerie-Video lädt und spielt erst, wenn es in Sichtweite kommt.

## Hinweise

- **Veröffentlichung**: Jeder Push auf `main` deployt `site/` über `.github/workflows/pages.yml` zu GitHub Pages.
  Die Domain `agnes-session.de` ist dort als Custom Domain eingerichtet; `emaulel.github.io/Jam-Session-Agnes-Klause/`
  leitet darauf weiter. Die Foto-Verwaltung unter `tools/` wird nicht mitdeployt.
- **Adresse auf der Kontaktseite** ist antippbar und öffnet die Karten-App: auf iPhone/iPad Apple Maps, sonst Google Maps.
  Darüber steht der Hinweis, dass die Jam Session in der Agnes Klause stattfindet.
- **E-Mail in der Datenschutzerklärung** (Verantwortliche Stelle): mail@franziskus-wendels.de.
- **Impressum**: Verantwortlicher ist Franziskus Wendels, Melchiorstr. 31, 50670 Köln.
- **Datenschutz**: Als Hosting-Anbieter ist GitHub Pages (GitHub, Inc., ein Unternehmen der Microsoft Corporation, USA) eingetragen.
- **Rechtliches**: Impressum und Datenschutz sind Entwürfe und sollten vor Veröffentlichung rechtlich geprüft werden.
