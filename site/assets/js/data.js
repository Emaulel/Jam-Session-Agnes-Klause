/* ==========================================================================
   Inhalte der Website – hier bearbeiten.
   Termine und Galerie werden aus dieser Datei geladen.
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

  /* Galerie auf der Startseite – das Hero-Bild (01-live-jam.gif) steht fest in index.html
     und ist in der Vollbildansicht das erste Bild, danach folgen diese neun Galerie-Bilder. */
  gallery: [
    {
      src: 'assets/img/02-live-pub.jpg',
      alt: 'Die Band spielt vor vollem Publikum in der Agnes Klause'
    },
    {
      src: 'assets/img/03-live-saxophon.jpg',
      alt: 'Drei Musiker auf der Bühne: Kontrabass und zwei Saxofone vor einer roten Telefonzelle'
    },
    {
      src: 'assets/img/04-live-buehne.jpg',
      alt: 'Band mit Sängerin, Baritonsaxofon, Gitarre, Schlagzeug und Keyboard bei einem Live-Auftritt'
    },
    {
      src: 'assets/img/05-live-session.jpg',
      alt: 'Musiker bei einer Live-Jam-Session in der Agnes Klause'
    },
    {
      src: 'assets/img/06-live-saxophon-publikum.jpg',
      alt: 'Saxofonist spielt vor Publikum in der Agnes Klause'
    },
    {
      src: 'assets/img/07-live-session.gif',
      alt: 'Jam-Session-Musiker bei einem Live-Auftritt'
    },
    {
      src: 'assets/img/08-live-band.jpg',
      alt: 'Band mit Sängerin, Schlagzeuger und Keyboarder bei einem Live-Auftritt'
    },
    {
      src: 'assets/img/09-live-ensemble.jpg',
      alt: 'Sängerin mit Musikerinnen und Musikern bei der Jam Session'
    },
    {
      src: 'assets/img/10-live-saxophon-kontrabass.jpg',
      alt: 'Saxofonist und Kontrabassist spielen vor Publikum'
    }
  ]
};
