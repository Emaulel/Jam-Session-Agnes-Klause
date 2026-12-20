/* ==========================================================================
   Jam Session Agnes Klause – Seitenlogik
   Rendert Termine, Stücke, Band und Galerie aus assets/js/data.js.
   ========================================================================== */

(function () {
  'use strict';

  var data = window.SITE_DATA || {};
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

  function pad2(number) {
    return String(number).padStart(2, '0');
  }

  function shortHour(time) {
    return time ? String(time).replace(':00', '') : '';
  }

  /* ---------- Termine ---------- */

  var eventList = el('event-list');
  if (eventList) {
    var today = new Date();
    today.setHours(0, 0, 0, 0);

    var events = (data.events || [])
      .filter(function (ev) {
        var date = parseDate(ev.date);
        return !isNaN(date) && date >= today;
      })
      .sort(function (a, b) {
        return parseDate(a.date) - parseDate(b.date);
      });

    eventList.innerHTML = events.length
      ? events.map(function (ev) {
          var date = parseDate(ev.date);
          var clock = ev.start ? shortHour(ev.start) + (ev.end ? '–' + shortHour(ev.end) : '') + ' Uhr' : '';

          return (
            '<li class="event-row">' +
              '<time class="event-date" datetime="' + esc(ev.date) + '">' +
                pad2(date.getDate()) + '.' + pad2(date.getMonth() + 1) + '.' + date.getFullYear() +
              '</time>' +
              '<span class="event-day">' + WEEKDAYS[date.getDay()] + '</span>' +
              '<span class="event-time">' + esc(clock) + '</span>' +
            '</li>'
          );
        }).join('')
      : '<li class="event-empty">Aktuell sind keine Termine eingetragen.</li>';
  }

  /* ---------- Stücke ---------- */

  var pieceList = el('piece-list');
  if (pieceList) {
    var pieces = data.pieces || [];
    pieceList.innerHTML = pieces.length
      ? pieces.map(function (piece) {
          var link = piece.youtube
            ? '<a class="piece-link" href="' + esc(piece.youtube) + '" target="_blank" rel="noopener noreferrer" ' +
              'aria-label="' + esc(piece.title) + ' auf YouTube ansehen (öffnet in neuem Tab)">YouTube ↗</a>'
            : '';

          return (
            '<li class="piece-row">' +
              '<div class="piece-main">' +
                '<span class="piece-title">' + esc(piece.title) + '</span>' +
                (piece.meta ? '<span class="piece-meta">' + esc(piece.meta) + '</span>' : '') +
              '</div>' +
              link +
            '</li>'
          );
        }).join('')
      : '<li class="piece-empty muted">Noch keine Stücke eingetragen.</li>';
  }

  /* ---------- Band ---------- */

  var bandList = el('band-list');
  if (bandList) {
    var band = data.band || [];
    bandList.innerHTML = band.length
      ? band.map(function (member) {
          return (
            '<li class="band-row">' +
              '<span class="band-name">' + esc(member.name) + '</span>' +
              (member.instrument ? '<span class="band-instrument">' + esc(member.instrument) + '</span>' : '') +
            '</li>'
          );
        }).join('')
      : '<li class="band-row muted">Noch keine Bandmitglieder eingetragen.</li>';
  }

  /* ---------- Galerie & Lightbox ---------- */

  var galleryGrid = el('gallery-grid');
  if (galleryGrid) {
    var galleryItems = data.gallery || [];

    galleryGrid.innerHTML = galleryItems.length
      ? galleryItems.map(function (item, i) {
          return (
            '<figure class="gallery-item">' +
              '<button class="gallery-open" type="button" data-index="' + i + '" ' +
                'aria-label="Bild vergrößern: ' + esc(item.alt || '') + '">' +
                '<img src="' + esc(item.src) + '" alt="' + esc(item.alt || '') + '"' +
                  (i > 0 ? ' loading="lazy"' : '') + ' decoding="async">' +
              '</button>' +
            '</figure>'
          );
        }).join('')
      : '<p class="muted">Noch keine Bilder vorhanden.</p>';

    /* Das Hero-Bild (GIF) ist das erste Bild in der Vollbildansicht, danach folgen die Galerie-Bilder */
    var heroTrigger = document.querySelector('.hero-open');
    var heroImg = heroTrigger ? heroTrigger.querySelector('img') : null;
    var lightboxItems = galleryItems.slice();

    if (heroImg) {
      lightboxItems.unshift({ src: heroImg.getAttribute('src'), alt: heroImg.getAttribute('alt') || '' });
    }

    var dialog = el('lightbox');
    if (dialog && lightboxItems.length && typeof dialog.showModal === 'function') {
      var lightboxImg = el('lightbox-img');
      var lightboxCounter = el('lightbox-counter');
      var currentIndex = 0;

      var showImage = function (index) {
        currentIndex = (index + lightboxItems.length) % lightboxItems.length;
        var item = lightboxItems[currentIndex];
        lightboxImg.src = item.src;
        lightboxImg.alt = item.alt || '';
        lightboxCounter.textContent = (currentIndex + 1) + ' / ' + lightboxItems.length;
      };

      var openLightbox = function (index) {
        showImage(index);
        dialog.showModal();
        document.documentElement.classList.add('no-scroll');
      };

      var closeLightbox = function () {
        if (dialog.open) dialog.close();
      };

      if (heroTrigger) {
        heroTrigger.addEventListener('click', function () { openLightbox(0); });
      }

      galleryGrid.addEventListener('click', function (event) {
        var trigger = event.target.closest('.gallery-open');
        if (trigger) {
          openLightbox((Number(trigger.getAttribute('data-index')) || 0) + (heroImg ? 1 : 0));
        }
      });

      el('lightbox-close').addEventListener('click', closeLightbox);
      el('lightbox-prev').addEventListener('click', function () { showImage(currentIndex - 1); });
      el('lightbox-next').addEventListener('click', function () { showImage(currentIndex + 1); });

      /* Wischen auf dem Handy: nach links = nächstes Bild, nach rechts = vorheriges */
      var touchStartX = 0;
      var touchStartY = 0;
      var touchTracking = false;
      var lastSwipeAt = 0;

      dialog.addEventListener('click', function (event) {
        if (Date.now() - lastSwipeAt < 400) return;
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

      dialog.addEventListener('touchstart', function (event) {
        if (event.touches.length !== 1) {
          touchTracking = false;
          return;
        }
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        touchTracking = true;
      }, { passive: true });

      dialog.addEventListener('touchend', function (event) {
        if (!touchTracking) return;
        touchTracking = false;
        var touch = event.changedTouches[0];
        if (!touch) return;
        var deltaX = touch.clientX - touchStartX;
        var deltaY = touch.clientY - touchStartY;
        if (Math.abs(deltaX) < 40 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
        lastSwipeAt = Date.now();
        showImage(currentIndex + (deltaX < 0 ? 1 : -1));
      }, { passive: true });

      dialog.addEventListener('touchcancel', function () {
        touchTracking = false;
      });

      dialog.addEventListener('close', function () {
        document.documentElement.classList.remove('no-scroll');
      });
    }
  }

  /* ---------- Mobile Navigation (3-Balken-Menü) ---------- */

  var navToggle = document.querySelector('.nav-toggle');
  var siteNav = el('site-nav');

  if (navToggle && siteNav) {
    var setNavOpen = function (open) {
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
      siteNav.classList.toggle('is-open', open);
    };

    navToggle.addEventListener('click', function (event) {
      event.stopPropagation();
      setNavOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    siteNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setNavOpen(false);
    });

    document.addEventListener('click', function (event) {
      if (siteNav.classList.contains('is-open') && !siteNav.contains(event.target) && !navToggle.contains(event.target)) {
        setNavOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        setNavOpen(false);
        navToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 640) setNavOpen(false);
    });
  }

  /* ---------- Karten-Link: Apple Maps auf iOS, Google Maps sonst ---------- */

  var mapLinks = document.querySelectorAll('[data-map-link]');
  if (mapLinks.length) {
    var userAgent = navigator.userAgent || '';
    var platform = navigator.platform || '';
    var isAppleMobile = /iPhone|iPad|iPod/.test(userAgent) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    if (isAppleMobile) {
      Array.prototype.forEach.call(mapLinks, function (link) {
        var appleUrl = link.getAttribute('data-apple-url');
        if (appleUrl) link.href = appleUrl;
      });
    }
  }

  /* ---------- Aktuelles Jahr im Footer ---------- */

  var year = String(new Date().getFullYear());
  Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (node) {
    node.textContent = year;
  });
})();
