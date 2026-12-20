/* ==========================================================================
   Jam Session Agnesklause – Seitenlogik
   Rendert Termine, Stücke, Band, Kontakt und Galerie aus assets/js/data.js.
   ========================================================================== */

(function () {
  'use strict';

  var data = window.SITE_DATA || {};

  var MONTHS_SHORT = ['JAN', 'FEB', 'MÄR', 'APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEZ'];
  var MONTHS_LONG = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  var WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  function el(id) {
    return document.getElementById(id);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function parseDate(iso) {
    var parts = String(iso || '').split('-');
    if (parts.length !== 3) return new Date(NaN);
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function upcomingEvents() {
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    return (data.events || [])
      .filter(function (ev) {
        var date = parseDate(ev.date);
        return !isNaN(date) && date >= today;
      })
      .sort(function (a, b) {
        return parseDate(a.date) - parseDate(b.date);
      });
  }

  function emptyState(title, text) {
    return (
      '<div class="empty-state">' +
      '<p class="empty-title">' + esc(title) + '</p>' +
      '<p class="empty-text">' + esc(text) + '</p>' +
      '</div>'
    );
  }

  /* ---------- Termine ---------- */

  function eventRow(ev, index, showNoteOnRight) {
    var date = parseDate(ev.date);
    var title = WEEKDAYS[date.getDay()] + ', ' + date.getDate() + '. ' + MONTHS_LONG[date.getMonth()];

    var meta = ev.time ? ev.time + ' Uhr' : '';
    if (!showNoteOnRight && ev.note) {
      meta += (meta ? ' · ' : '') + ev.note;
    }

    var badgeClass = 'date-badge' + (showNoteOnRight && index > 0 ? ' date-badge--muted' : '');

    return (
      '<article class="date-row">' +
        '<div class="' + badgeClass + '" aria-hidden="true">' +
          '<span class="date-day">' + date.getDate() + '</span>' +
          '<span class="date-mon">' + MONTHS_SHORT[date.getMonth()] + '</span>' +
        '</div>' +
        '<div class="date-body">' +
          '<p class="date-title">' + esc(title) + '</p>' +
          (meta ? '<p class="date-meta">' + esc(meta) + '</p>' : '') +
        '</div>' +
        (showNoteOnRight && ev.note ? '<p class="date-note">' + esc(ev.note) + '</p>' : '') +
      '</article>'
    );
  }

  var homeDates = el('home-dates');
  if (homeDates) {
    var limit = Number(homeDates.getAttribute('data-limit')) || 3;
    var nextDates = upcomingEvents().slice(0, limit);
    homeDates.classList.toggle('is-empty', nextDates.length === 0);
    homeDates.innerHTML = nextDates.length
      ? nextDates.map(function (ev, i) { return eventRow(ev, i, false); }).join('')
      : emptyState(
          'Die nächsten Termine folgen in Kürze.',
          'Schau bald wieder vorbei – sobald neue Termine feststehen, findest du sie hier.'
        );
  }

  var allDates = el('all-dates');
  if (allDates) {
    var events = upcomingEvents();
    allDates.classList.toggle('is-empty', events.length === 0);
    allDates.innerHTML = events.length
      ? events.map(function (ev, i) { return eventRow(ev, i, true); }).join('')
      : emptyState(
          'Noch keine Termine eingetragen.',
          'Die nächsten Termine werden hier bekannt gegeben, sobald sie feststehen.'
        );
  }

  /* ---------- Aktuelle Stücke (Liste, keine Player) ---------- */

  var pieceList = el('piece-list');
  if (pieceList) {
    var pieces = data.pieces || [];
    pieceList.innerHTML = pieces.length
      ? pieces.map(function (piece, i) {
          var nr = String(i + 1).padStart(2, '0');
          var link = piece.youtube
            ? '<a class="btn-small piece-link" href="' + esc(piece.youtube) + '" target="_blank" rel="noopener noreferrer" ' +
              'aria-label="' + esc(piece.title) + ' auf YouTube ansehen (öffnet in neuem Tab)">' +
              'Auf YouTube ansehen <span aria-hidden="true">↗</span></a>'
            : '';

          return (
            '<article class="piece-row">' +
              '<span class="piece-nr" aria-hidden="true">' + nr + '</span>' +
              '<div class="piece-body">' +
                '<p class="piece-title">' + esc(piece.title) + '</p>' +
                (piece.meta ? '<p class="piece-meta">' + esc(piece.meta) + '</p>' : '') +
              '</div>' +
              link +
            '</article>'
          );
        }).join('')
      : emptyState('Noch keine Stücke eingetragen.', 'Unsere aktuelle Setlist folgt in Kürze.');
  }

  /* ---------- Band ---------- */

  var bandGrid = el('band-grid');
  if (bandGrid) {
    var band = data.band || [];
    var bandSection = el('band');
    if (!band.length && bandSection) {
      bandSection.hidden = true;
    } else {
      bandGrid.innerHTML = band.map(function (member) {
        var photo = member.photo
          ? '<img src="' + esc(member.photo) + '" alt="Porträt von ' + esc(member.name) + '" loading="lazy" decoding="async">'
          : '<span>Porträt folgt</span>';

        return (
          '<article class="band-card">' +
            '<div class="band-photo">' + photo + '</div>' +
            '<p class="band-name">' + esc(member.name) + '</p>' +
            (member.instrument ? '<p class="band-instrument">' + esc(member.instrument) + '</p>' : '') +
          '</article>'
        );
      }).join('');
    }
  }

  /* ---------- Kontakt ---------- */

  var contactCard = el('contact-card');
  if (contactCard && data.contact) {
    var contact = data.contact;
    var socials = [
      { key: 'instagram', label: 'Instagram' },
      { key: 'youtube', label: 'YouTube' },
      { key: 'spotify', label: 'Spotify' }
    ].filter(function (social) {
      return Boolean(contact[social.key]);
    });

    var contactHtml = '';
    if (contact.email) {
      contactHtml +=
        '<p class="contact-label">E-Mail</p>' +
        '<a class="contact-mail" href="mailto:' + esc(contact.email) + '">' + esc(contact.email) + '</a>';
    }
    if (socials.length) {
      contactHtml +=
        '<div class="contact-socials">' +
        socials.map(function (social) {
          return (
            '<a href="' + esc(contact[social.key]) + '" target="_blank" rel="noopener noreferrer">' +
            social.label + ' <span aria-hidden="true">↗</span>' +
            '</a>'
          );
        }).join('') +
        '</div>';
    }
    contactCard.innerHTML = contactHtml;
  }

  /* ---------- Galerie & Lightbox ---------- */

  var galleryGrid = el('gallery-grid');
  if (galleryGrid) {
    var galleryItems = data.gallery || [];

    galleryGrid.innerHTML = galleryItems.length
      ? galleryItems.map(function (item, i) {
          var badge = item.badge ? '<span class="gallery-badge">' + esc(item.badge) + '</span>' : '';
          return (
            '<figure class="gallery-item">' +
              '<button class="gallery-open" type="button" data-index="' + i + '" ' +
                'aria-label="Bild vergrößern: ' + esc(item.caption || item.alt || '') + '">' +
                '<img src="' + esc(item.src) + '" alt="' + esc(item.alt || '') + '"' +
                  (i > 1 ? ' loading="lazy"' : '') + ' decoding="async">' +
                badge +
              '</button>' +
              '<figcaption class="gallery-caption">' + esc(item.caption || '') + '</figcaption>' +
            '</figure>'
          );
        }).join('')
      : emptyState('Noch keine Bilder vorhanden.', 'Bald gibt es hier etwas zu sehen.');

    var dialog = el('lightbox');
    if (dialog && galleryItems.length && typeof dialog.showModal === 'function') {
      var lightboxImg = el('lightbox-img');
      var lightboxCaption = el('lightbox-caption');
      var lightboxCounter = el('lightbox-counter');
      var currentIndex = 0;

      var showImage = function (index) {
        currentIndex = (index + galleryItems.length) % galleryItems.length;
        var item = galleryItems[currentIndex];
        lightboxImg.src = item.src;
        lightboxImg.alt = item.alt || '';
        lightboxCaption.textContent = item.caption || '';
        lightboxCounter.textContent = (currentIndex + 1) + ' / ' + galleryItems.length;
      };

      var openLightbox = function (index) {
        showImage(index);
        dialog.showModal();
        document.documentElement.classList.add('no-scroll');
      };

      var closeLightbox = function () {
        if (dialog.open) dialog.close();
      };

      galleryGrid.addEventListener('click', function (event) {
        var trigger = event.target.closest('.gallery-open');
        if (trigger) {
          openLightbox(Number(trigger.getAttribute('data-index')) || 0);
        }
      });

      el('lightbox-close').addEventListener('click', closeLightbox);
      el('lightbox-prev').addEventListener('click', function () { showImage(currentIndex - 1); });
      el('lightbox-next').addEventListener('click', function () { showImage(currentIndex + 1); });

      dialog.addEventListener('click', function (event) {
        if (event.target === dialog || event.target.classList.contains('lightbox-inner')) {
          closeLightbox();
        }
      });

      dialog.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          showImage(currentIndex - 1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          showImage(currentIndex + 1);
        }
      });

      dialog.addEventListener('close', function () {
        document.documentElement.classList.remove('no-scroll');
      });
    }
  }

  /* ---------- Navigation (mobil) ---------- */

  var navToggle = document.querySelector('.nav-toggle');
  var navLinks = el('nav-links');

  if (navToggle && navLinks) {
    var setNavOpen = function (open) {
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
      navLinks.classList.toggle('is-open', open);
    };

    navToggle.addEventListener('click', function () {
      setNavOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    navLinks.addEventListener('click', function (event) {
      if (event.target.closest('a')) setNavOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navLinks.classList.contains('is-open')) {
        setNavOpen(false);
        navToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) setNavOpen(false);
    });
  }

  /* ---------- Aktuelles Jahr im Footer ---------- */

  var year = String(new Date().getFullYear());
  Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (node) {
    node.textContent = year;
  });
})();
