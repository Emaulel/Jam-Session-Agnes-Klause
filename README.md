# Jam Session Agnesklause – Band-Website

Statische Website für die Band **Jam Session Agnesklause**, umgesetzt auf Basis des Claude-Designs.
Kein Build-Tool, kein Framework – reines HTML, CSS und JavaScript.

## Struktur

| Ordner | Inhalt | Versioniert? |
| --- | --- | --- |
| `site/` | die fertige Website (Start, Termine, Galerie, Impressum, Datenschutz) | ja |
| `design/` | Claude-Design-Export als Referenz – vormals `template/` | nein (in `.gitignore`) |
| `media/` | Rohbilder & GIF – vormals `Erste Bilder/` | nein (in `.gitignore`) |

### Innerhalb von `site/`

```
site/
├── index.html          Startseite (Hero, nächste Termine, Stücke, Band, Kontakt)
├── termine.html        alle Termine
├── galerie.html        Bildergalerie mit Lightbox
├── impressum.html      Impressum (Platzhalter)
├── datenschutz.html    Datenschutz (Platzhalter)
└── assets/
    ├── css/style.css   gesamtes Stylesheet
    ├── js/data.js      ← Inhalte: Termine, Stücke, Band, Kontakt, Galerie
    ├── js/main.js      Rendering, mobile Navigation, Lightbox
    ├── fonts/          Fraunces & DM Sans (lokal gehostet)
    └── img/            optimierte Bilder für die Website
```

## Website lokal ansehen

```powershell
cd site
python -m http.server 8000
```

Danach öffnen: <http://localhost:8000/>

## Inhalte pflegen

Alle Listen stehen zentral in **`site/assets/js/data.js`**:

- **Termine**: `events` – `{ date: '2027-01-14', time: '20:00', note: 'Eintritt frei' }`.
  Vergangene Termine werden automatisch ausgeblendet. Die drei aktuell eingetragenen Termine sind Platzhalter.
- **Stücke**: `pieces` – `{ title, meta, youtube }`. Keine Audiodateien, nur eine Liste; ist `youtube` gesetzt,
  erscheint beim Stück ein Button „Auf YouTube ansehen“ (öffnet in neuem Tab).
- **Band**: `band` – `{ name, instrument, photo }` (`photo` optional, z. B. `assets/img/portraet-name.jpg`).
- **Kontakt**: `contact` – E-Mail und optionale Social-Links (Instagram, YouTube, Spotify); leere Einträge werden ausgeblendet.
- **Galerie**: `gallery` – `{ src, alt, caption, badge }`.

## Hinweise

- **Design-Überarbeitung**: Der Hero-Titel ist jetzt „Einfach gute Live-Musik.“ statt „Live-Musik, die den Abend trägt.“;
  Schriften, Farben und Aufbau sind geblieben.
- **Keine Ortsangaben**: Termine zeigen nur Wochentag, Datum, Uhrzeit und optional einen Hinweis – keine Location, keine Stadt.
  Der frühere Booking-Block („Wir spielen auch bei euch“) und das Kontaktformular ohne Funktion sind entfernt.
- **Stücke**: Die Audio-Player aus der Vorlage sind durch eine reine Liste ersetzt.
- **Bilder**: Alle vier Motive aus `media/` sind in `site/assets/img/` optimiert übernommen (die beiden 4000×3000-Fotos
  auf 2000 px Breite verkleinert) und auf der Galerie-Seite mit Lightbox zu sehen.
- **Schriften** werden lokal aus `site/assets/fonts/` geladen (kein Google-Fonts-Aufruf).
- **Noch Platzhalter**: E-Mail-Adresse, Termine, Stücke, Bandmitglieder, Impressum und Datenschutz.
- **Veröffentlichen**: Der Ordner `site/` kann unverändert z. B. bei GitHub Pages, Netlify oder einem eigenen Webspace hochgeladen werden.
