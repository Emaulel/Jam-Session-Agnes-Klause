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
├── index.html                  Startseite: Hero-Video, Termine 2027, Galerie mit Lightbox
├── kontakt/index.html          Kontakt (E-Mail, Telefon, Facebook, Adresse)
├── impressum/index.html        Impressum
├── datenschutz/index.html      Datenschutz (Hosting: GitHub Pages)
├── favicon.ico                 Favicon für Browser & Google (16–128 px)
├── apple-touch-icon.png        Icon für iOS-Homescreen (180 px)
└── assets/
    ├── css/style.css           gesamtes Stylesheet (minimal, schwarz-weiß)
    ├── js/main.js              Lightbox, mobile Navigation, Kartenlink, Jahr
    ├── video/
    │   ├── 01-live-jam.webm        Hero-Video, in der Lightbox Medium 1
    │   ├── 01-live-jam.mp4         Hero-Video (Fallback)
    │   ├── 01-live-jam-poster.webp
    │   ├── 07-live-session.webm    Galerie, Medium 7
    │   ├── 07-live-session.mp4     Galerie, Medium 7 (Fallback)
    │   └── 07-live-session-poster.webp
    └── img/
        ├── 02-live-pub.jpg             Galerie, Bild 2
        ├── 03-live-saxophon.jpg        Galerie, Bild 3
        ├── 04-live-buehne.jpg          Galerie, Bild 4
        ├── 05-live-session.jpg         Galerie, Bild 5
        ├── 06-live-saxophon-publikum.jpg Galerie, Bild 6
        ├── 08-live-band.jpg            Galerie, Bild 8
        ├── 09-live-ensemble.jpg        Galerie, Bild 9
        ├── 10-live-saxophon-kontrabass.jpg Galerie, Bild 10
        ├── responsive/                 AVIF- und WebP-Varianten der Galeriebilder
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

Termine und Galerie stehen direkt in **`site/index.html`** und werden statisch ausgeliefert,
damit die Seite ohne Layoutverschiebung lädt:

- **Termine**: `<ol id="event-list">` enthält die 11 Termine für 2027 als `<li class="event-row">`.
  Vergangene Termine werden nicht automatisch ausgeblendet und müssen bei Bedarf entfernt werden.
- **Galerie**: `<div id="gallery-grid">` enthält die neun Galerie-Medien in Reihenfolge.
  Bilder stehen als `<picture>` mit AVIF-/WebP-Varianten aus `assets/img/responsive/` und dem
  Original-JPG als Fallback und für die Lightbox. Das siebte Medium ist ein `<video>`.
- **Hero & Lightbox**: Das Hero-Video `assets/video/01-live-jam` steht oben in `index.html` und ist in
  der Lightbox immer Medium 1. Die Lightbox liest die Pfade aus den `data-*`-Attributen der Buttons.

Kontaktdaten (E-Mail, Telefon, Facebook, Adresse) stehen direkt in `site/kontakt/index.html`.

## Design & Aufbau

- **Minimalistisch in Schwarz-Weiß**: weißer Hintergrund, schwarze Systemschrift, feine graue Linien, viel Weißraum.
- **Startseite**: Hero („Die Jam Session im Agnesviertel Köln“ + großes Video), Termine 2027, Galerie mit Lightbox.
- **Termine**: nur Datum, Wochentag und Uhrzeit (20–22 Uhr), Hinweis „Eintritt frei“.
- **Galerie & Lightbox**: das Hero-Video und neun weitere Medien in einem Raster mit drei Spalten (mobil eine Spalte).
  Alle zehn Medien öffnen sich in der Vollbildansicht (Hero-Video zuerst, dann die Galerie in Nummernreihenfolge;
  Zähler „1 / 10“, keine Bildunterschriften). Navigation per Pfeiltasten, ←/→-Buttons und auf dem Handy durch Wischen
  (links = nächstes, rechts = vorheriges Medium).
- **Mobile Navigation**: bis 640 px öffnet ein 3-Balken-Menü oben rechts den Link „Kontakt“ als Dropdown.
- **Bilder & Videos**: Fotos liegen als maximal 2000 px breite JPGs vor und werden zusätzlich als responsive
  AVIF-/WebP-Varianten (480–1600 px) ausgeliefert. Die ursprünglichen GIF-Animationen wurden durch
  WebM-/MP4-Videos mit Posterbild ersetzt; die Original-GIFs liegen in `media/`. Das Galerie-Video lädt
  und spielt erst, wenn es in Sichtweite kommt.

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
