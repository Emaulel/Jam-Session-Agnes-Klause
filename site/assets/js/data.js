/* ==========================================================================
   Inhalte der Website – hier bearbeiten.
   Alle Seiten (Start, Termine, Galerie) lesen ihre Listen aus dieser Datei.
   ========================================================================== */

window.SITE_DATA = {
  /* Kontakt & Social Media – leere Einträge werden einfach ausgeblendet */
  contact: {
    email: '[mail@bandname.de]',
    instagram: '',
    youtube: '',
    spotify: ''
  },

  /* Termine – Locations gibt es bewusst nicht, wir spielen immer am selben Ort.
     Vergangene Termine werden automatisch ausgeblendet.
     Beispiel: { date: '2027-01-14', time: '20:00', note: 'Eintritt frei' } */
  events: [
    // PLATZHALTER – durch echte Termine ersetzen
    { date: '2027-01-14', time: '20:00', note: '[Eintritt frei]' },
    { date: '2027-02-11', time: '20:00', note: '[Eintritt frei]' },
    { date: '2027-03-11', time: '20:00', note: '[Eintritt frei]' }
  ],

  /* Aktuelle Stücke – keine Audiodateien, nur Titel + optionaler YouTube-Link.
     Beispiel: { title: 'Blue Monk', meta: 'Thelonious Monk · Blues', youtube: 'https://www.youtube.com/watch?v=...' } */
  pieces: [
    { title: '[Titel des Stücks]', meta: '[Komponist:in] · [Stil]', youtube: '' },
    { title: '[Titel des Stücks]', meta: '[Komponist:in] · [Stil]', youtube: '' },
    { title: '[Titel des Stücks]', meta: '[Komponist:in] · [Stil]', youtube: '' },
    { title: '[Titel des Stücks]', meta: '[Komponist:in] · [Stil]', youtube: '' }
  ],

  /* Bandmitglieder – photo ist optional, z. B. 'assets/img/portraet-name.jpg' */
  band: [
    { name: '[Vorname Nachname]', instrument: '[Instrument]', photo: '' },
    { name: '[Vorname Nachname]', instrument: '[Instrument]', photo: '' },
    { name: '[Vorname Nachname]', instrument: '[Instrument]', photo: '' }
  ],

  /* Galerie – Bilder liegen in assets/img/ */
  gallery: [
    {
      src: 'assets/img/live-saxophon.jpg',
      alt: 'Drei Musiker auf der Bühne: Kontrabass und zwei Saxofone vor einer roten Telefonzelle',
      caption: 'Kontrabass und zwei Saxofone vor der roten Telefonzelle'
    },
    {
      src: 'assets/img/live-pub.jpg',
      alt: 'Die Band spielt vor vollem Publikum in einer Kneipe mit bunter Beleuchtung',
      caption: 'Die Band live vor Publikum'
    },
    {
      src: 'assets/img/live-buehne.jpg',
      alt: 'Sängerin am Mikrofon, Saxofonist und Keyboarder bei einem Live-Auftritt',
      caption: 'Gesang, Saxofon und Keyboard'
    },
    {
      src: 'assets/img/live-jam.gif',
      alt: 'Animierte Aufnahme einer Jam-Session: Die Band spielt vor Publikum',
      caption: 'Jam-Session in Bewegung',
      badge: 'GIF'
    }
  ]
};
