# Jam Session Agnes Klause – Band-Website

Statische Website für die Band **Jam Session Agnes Klause**.
Kein Build-Tool, kein Framework – reines HTML, CSS und JavaScript.

## Struktur

| Ordner | Inhalt | Versioniert? |
| --- | --- | --- |
| `site/` | die Website (Start, Kontakt, Impressum, Datenschutz) | ja |
| `design/` | Claude-Design-Export als Referenz – vormals `template/` | nein (in `.gitignore`) |
| `media/` | Rohbilder & GIF – vormals `Erste Bilder/` | nein (in `.gitignore`) |

### Innerhalb von `site/`

```
site/
├── index.html          Startseite: Hero mit GIF, Termine 2027, Galerie mit Lightbox
├── kontakt/index.html      Kontakt (E-Mail, Telefon, Facebook, Adresse)
├── impressum/index.html    Impressum
├── datenschutz/index.html  Datenschutz (Hosting: GitHub Pages)
└── assets/
    ├── css/style.css   gesamtes Stylesheet (minimal, schwarz-weiß)
    ├── js/data.js      ← Inhalte: Termine, Galerie
    ├── js/main.js      Rendering und Lightbox
    └── img/            optimierte Bilder + Favicon
```

Die Unterseiten liegen jeweils als `index.html` in einem eigenen Ordner. Dadurch sind die Adressen auf GitHub Pages
ohne `.html`-Endung erreichbar: `/`, `/kontakt/`, `/impressum/`, `/datenschutz/` (ein Aufruf ohne Schrägstrich am Ende,
z. B. `/kontakt`, wird automatisch auf `/kontakt/` weitergeleitet).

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
  Aktuell: `live-pub.jpg`, `live-saxophon.jpg`, `live-buehne.jpg`. Das GIF (`live-jam.gif`) ist das große Hero-Bild oben
  und steht fest in `index.html`; es ist in der Vollbildansicht das erste Bild.

Kontaktdaten (E-Mail, Telefon, Facebook, Adresse) stehen direkt in `site/kontakt/index.html`.

## Design & Aufbau

- **Minimalistisch in Schwarz-Weiß**: weißer Hintergrund, schwarze Systemschrift (Helvetica/Arial), feine graue Linien,
  viel Weißraum, keine dekorativen Farben oder Fremdschriften.
- **Startseite**: Hero („Die Jam Session im Agnesviertel Köln“ + großes GIF), Termine 2027, Galerie mit Lightbox.
  Die früheren Untertexte („Jazz, Blues & mehr · Live“ und der Einleitungssatz) sowie der frühere Kontakt- und Stücke-Block sind entfernt.
- **Unterseiten**: `kontakt/`, `impressum/` und `datenschutz/` (ohne Stücke- und Bandmitglieder-Übersicht);
  die früheren Seiten `termine.html`, `galerie.html` und `stuecke.html` gibt es nicht mehr.
- **Mobile Navigation**: Auf schmalen Bildschirmen (bis 640 px) öffnet ein 3-Balken-Menü oben rechts den Link „Kontakt“ als Dropdown; am Desktop steht er normal in der Kopfzeile.
- **Termine**: nur Datum, Wochentag und Uhrzeit (20–22 Uhr), „Eintritt frei“ als Hinweis – keine Location-Angaben pro Termin.
- **Galerie & Lightbox**: die drei Fotos in einer Reihe, das GIF als Hero-Bild oben – alle vier Bilder lassen sich anklicken
  und in der Vollbildansicht ansehen (GIF zuerst, dann die drei Fotos; Zähler „1 / 4“, keine Bildunterschriften).
  Navigation per Pfeiltasten, ←/→-Buttons und auf dem Handy durch Wischen (links = nächstes, rechts = vorheriges Bild).
- **Bilder**: Die beiden 4000×3000-Fotos wurden fürs Web auf 2000 px Breite verkleinert; Originale bleiben in `media/`.

## Hinweise

- **Kontaktdaten** (E-Mail, Telefon, Facebook-Name, Adresse) wurden vom Termin-Flyer übernommen. Der Facebook-Name ist auf der Kontaktseite mit der Facebook-Gruppe verlinkt.
- **Adresse auf der Kontaktseite** ist antippbar und öffnet die Karten-App: auf iPhone/iPad Apple Maps, sonst Google Maps (Standardkarte).
  Darüber steht der Hinweis, dass die Jam Session in der Agnes Klause stattfindet.
- **E-Mail in der Datenschutzerklärung** (Verantwortliche Stelle): mail@franziskus-wendels.de.
- **Impressum**: Verantwortlicher ist Franziskus Wendels, Melchiorstr. 31, 50670 Köln (von franziskus-wendels.de übernommen, Rechtsangaben auf § 5 DDG / § 18 Abs. 2 MStV aktualisiert); Haftungs- und Urheberrechtshinweis ergänzt. Die Datenschutzerklärung von franziskus-wendels.de wurde bewusst nicht übernommen (veraltet, u. a. Privacy Shield, und nicht auf diese Seite zugeschnitten).
- **Datenschutz**: Als Hosting-Anbieter ist GitHub Pages (GitHub, Inc., ein Unternehmen der Microsoft Corporation, USA) eingetragen.
- **Keine Platzhalter mehr** bei Terminen/Galerie; Impressum/Datenschutz sind Entwürfe und sollten vor Veröffentlichung rechtlich geprüft werden.
- **Veröffentlichen**: Der Ordner `site/` kann unverändert z. B. bei GitHub Pages, Netlify oder einem eigenen Webspace hochgeladen werden.
