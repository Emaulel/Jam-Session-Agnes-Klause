/* ==========================================================================
   Inhalte der Website – hier bearbeiten.
   Termine, Stücke, Band und Galerie werden aus dieser Datei geladen.
   ========================================================================== */

window.SITE_DATA = {
  /* Termine 2027 – vergangene Termine werden automatisch ausgeblendet.
     Ein Eintrag sieht so aus: { date: '2027-01-15', start: '20:00', end: '22:00' } */
  events: [
    { date: '2027-01-15', start: '20:00', end: '22:00' },
    { date: '2027-02-19', start: '20:00', end: '22:00' },
    { date: '2027-03-19', start: '20:00', end: '22:00' },
    { date: '2027-04-23', start: '20:00', end: '22:00' },
    { date: '2027-05-26', start: '20:00', end: '22:00' },
    { date: '2027-06-18', start: '20:00', end: '22:00' },
    { date: '2027-07-09', start: '20:00', end: '22:00' },
    { date: '2027-09-10', start: '20:00', end: '22:00' },
    { date: '2027-10-15', start: '20:00', end: '22:00' },
    { date: '2027-11-19', start: '20:00', end: '22:00' },
    { date: '2027-12-17', start: '20:00', end: '22:00' }
  ],

  /* Aktuelle Stücke – keine Audiodateien, nur Titel + optionaler YouTube-Link.
     Beispiel: { title: 'Blue Monk', meta: 'Thelonious Monk · Blues', youtube: 'https://www.youtube.com/watch?v=...' } */
  pieces: [
    { title: '[Titel des Stücks]', meta: '[Komponist:in] · [Stil]', youtube: '' },
    { title: '[Titel des Stücks]', meta: '[Komponist:in] · [Stil]', youtube: '' },
    { title: '[Titel des Stücks]', meta: '[Komponist:in] · [Stil]', youtube: '' },
    { title: '[Titel des Stücks]', meta: '[Komponist:in] · [Stil]', youtube: '' }
  ],

  /* Bandmitglieder (Kontaktseite) */
  band: [
    { name: 'Peter Dilling', instrument: 'Kontrabass' },
    { name: 'Franziskus Wendels', instrument: 'Altsaxophon, Gesang' }
  ],

  /* Galerie auf der Startseite – das Hero-Bild (live-jam.gif) steht fest in index.html */
  gallery: [
    {
      src: 'assets/img/live-pub.jpg',
      alt: 'Die Band spielt vor vollem Publikum in der Agnes Klause',
      caption: 'Die Band live vor Publikum'
    },
    {
      src: 'assets/img/live-saxophon.jpg',
      alt: 'Drei Musiker auf der Bühne: Kontrabass und zwei Saxofone vor einer roten Telefonzelle',
      caption: 'Kontrabass und zwei Saxofone'
    },
    {
      src: 'assets/img/live-buehne.jpg',
      alt: 'Sängerin am Mikrofon, Saxofonist und Keyboarder bei einem Live-Auftritt',
      caption: 'Gesang, Saxofon und Keyboard'
    }
  ]
};
