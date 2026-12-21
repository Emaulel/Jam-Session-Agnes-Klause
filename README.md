# Jam Session Agnes Klause – Website

Statische Website der **Jam Session Agnes Klause** – reines HTML, CSS und JavaScript, ohne Framework oder Build-Schritt.
Veröffentlicht über GitHub Pages unter <https://agnes-session.de/>.

## Struktur

| Ordner | Inhalt | Versioniert? |
| --- | --- | --- |
| `site/` | die Website (Start, Kontakt, Impressum, Datenschutz) | ja |
| `design/` | alter Design-Export als lokale Referenz | nein (in `.gitignore`) |
| `media/` | Rohbilder & Original-GIF | nein (in `.gitignore`) |

### Innerhalb von `site/`

```
site/
├── index.html                  Startseite: Hero mit GIF, Termine 2027, Galerie mit Lightbox
├── kontakt/index.html          Kontakt (E-Mail, Telefon, Facebook, Adresse)
├── impressum/index.html        Impressum
├── datenschutz/index.html      Datenschutz (Hosting: GitHub Pages)
├── favicon.ico                 Favicon für Browser & Google (16–128 px)
├── apple-touch-icon.png        Icon für iOS-Homescreen (180 px)
└── assets/
    ├── css/style.css           gesamtes Stylesheet (minimal, schwarz-weiß)
    ├── js/data.js              Inhalte: Termine und Galerie (nur auf der Startseite geladen)
    ├── js/main.js              Rendering, Lightbox, mobile Navigation, Kartenlink, Jahr
    └── img/
        ├── 01-live-jam.gif             Hero-Bild, in der Lightbox Bild 1
        ├── 02-live-pub.jpg             Galerie, Bild 2
        ├── 03-live-saxophon.jpg        Galerie, Bild 3
        ├── 04-live-buehne.jpg          Galerie, Bild 4
        ├── 05-live-session.jpg         Galerie, Bild 5
        ├── 06-live-saxophon-publikum.jpg Galerie, Bild 6
        ├── 07-live-session.gif         Galerie, Bild 7
        ├── 08-live-band.jpg            Galerie, Bild 8
        ├── 09-live-ensemble.jpg        Galerie, Bild 9
        ├── 10-live-saxophon-kontrabass.jpg Galerie, Bild 10
        ├── favicon.svg                 Favicon (Vektor, moderner Browser-Fallback)
        └── favicon-192.png             Favicon (PNG, 192 px)
```

Die Unterseiten liegen jeweils als `index.html` in einem eigenen Ordner. Dadurch sind sie ohne `.html`-Endung erreichbar:
`/`, `/kontakt/`, `/impressum/`, `/datenschutz/` (ohne Schrägstrich am Ende leitet GitHub Pages automatisch weiter).

## Website lokal ansehen

```powershell
cd site
python -m http.server 8000
```

Danach öffnen: <http://localhost:8000/>

## Inhalte pflegen

Alle Listen stehen zentral in **`site/assets/js/data.js`**:

- **Termine**: `events` – `{ date: '2027-01-15', start: '20:00', end: '22:00' }`.
  Die 11 Termine für 2027 sind eingetragen; vergangene Termine werden automatisch ausgeblendet.
- **Galerie**: `gallery` – `{ src, alt }` (Alt-Text nur für Screenreader, keine sichtbaren Bildunterschriften).
  Enthält die neun Bilder `02-live-pub.jpg` bis `10-live-saxophon-kontrabass.jpg` in nummerierter Reihenfolge.
  Das Hero-GIF `01-live-jam.gif` steht fest in `index.html` und ist in der Lightbox immer das erste Bild.

Kontaktdaten (E-Mail, Telefon, Facebook, Adresse) stehen direkt in `site/kontakt/index.html`.

## Design & Aufbau

- **Minimalistisch in Schwarz-Weiß**: weißer Hintergrund, schwarze Systemschrift, feine graue Linien, viel Weißraum.
- **Startseite**: Hero („Die Jam Session im Agnesviertel Köln“ + großes GIF), Termine 2027, Galerie mit Lightbox.
- **Termine**: nur Datum, Wochentag und Uhrzeit (20–22 Uhr), Hinweis „Eintritt frei“.
- **Galerie & Lightbox**: das Hero-GIF und neun weitere Bilder in einem Raster mit drei Spalten (mobil eine Spalte).
  Alle zehn Bilder öffnen sich in der Vollbildansicht (GIF zuerst, dann die Galerie-Bilder in Nummernreihenfolge;
  Zähler „1 / 10“, keine Bildunterschriften). Navigation per Pfeiltasten, ←/→-Buttons und auf dem Handy durch Wischen
  (links = nächstes, rechts = vorheriges Bild).
- **Mobile Navigation**: bis 640 px öffnet ein 3-Balken-Menü oben rechts den Link „Kontakt“ als Dropdown.
- **Bilder**: Alle Fotos wurden fürs Web auf maximal 2000 px Breite verkleinert und komprimiert; Originale bleiben in `media/`.

## Hinweise

- **Veröffentlichung**: Jeder Push auf `main` deployt `site/` über `.github/workflows/pages.yml` zu GitHub Pages.
  Die Domain `agnes-session.de` ist dort als Custom Domain eingerichtet; `emaulel.github.io/Jam-Session-Agnes-Klause/`
  leitet darauf weiter.
- **Adresse auf der Kontaktseite** ist antippbar und öffnet die Karten-App: auf iPhone/iPad Apple Maps, sonst Google Maps.
  Darüber steht der Hinweis, dass die Jam Session in der Agnes Klause stattfindet.
- **E-Mail in der Datenschutzerklärung** (Verantwortliche Stelle): mail@franziskus-wendels.de.
- **Impressum**: Verantwortlicher ist Franziskus Wendels, Melchiorstr. 31, 50670 Köln.
- **Datenschutz**: Als Hosting-Anbieter ist GitHub Pages (GitHub, Inc., ein Unternehmen der Microsoft Corporation, USA) eingetragen.
- **Rechtliches**: Impressum und Datenschutz sind Entwürfe und sollten vor Veröffentlichung rechtlich geprüft werden.
- `design/` und `media/` sind nur lokal vorhanden und nicht Teil des Repositories.
