/* ==========================================================================
   Jam Session Agnes Klause – Seitenlogik
   Termine und Galerie stehen statisch in index.html.
   Hier: Lightbox, mobile Navigation, Kartenlink und Jahr.
   ========================================================================== */

(function () {
  'use strict';

  function el(id) {
    return document.getElementById(id);
  }

  /* ---------- Galerie & Lightbox ---------- */

  var galleryGrid = el('gallery-grid');
  var dialog = el('lightbox');

  if (galleryGrid && dialog && typeof dialog.showModal === 'function') {
    var heroTrigger = document.querySelector('.hero-open');
    var galleryTriggers = Array.prototype.slice.call(galleryGrid.querySelectorAll('.gallery-open'));
    var lightboxImg = el('lightbox-img');
    var lightboxVideo = el('lightbox-video');
    var lightboxCounter = el('lightbox-counter');
    var currentIndex = 0;
    var lightboxItems = [];

    var addItem = function (trigger) {
      var media = trigger.querySelector('img, video');
      lightboxItems.push({
        src: trigger.getAttribute('data-full') || (media && media.getAttribute('src')) || '',
        alt: trigger.getAttribute('data-alt') || (media && media.getAttribute('alt')) || '',
        type: trigger.getAttribute('data-type') || 'image',
        poster: trigger.getAttribute('data-poster') || ''
      });
    };

    if (heroTrigger) addItem(heroTrigger);
    galleryTriggers.forEach(addItem);

    if (lightboxItems.length) {
      var showMedia = function (index) {
        currentIndex = (index + lightboxItems.length) % lightboxItems.length;
        var item = lightboxItems[currentIndex];
        var isVideo = item.type === 'video';

        if (isVideo) {
          lightboxImg.hidden = true;
          lightboxImg.removeAttribute('src');
          lightboxImg.alt = '';

          lightboxVideo.hidden = false;
          lightboxVideo.src = item.src;
          lightboxVideo.poster = item.poster;
          lightboxVideo.setAttribute('aria-label', item.alt || '');
          lightboxVideo.load();

          var playPromise = lightboxVideo.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(function () {});
          }
        } else {
          lightboxVideo.pause();
          lightboxVideo.hidden = true;
          lightboxVideo.removeAttribute('src');
          lightboxVideo.load();

          lightboxImg.hidden = false;
          lightboxImg.src = item.src;
          lightboxImg.alt = item.alt || '';
        }

        lightboxCounter.textContent = (currentIndex + 1) + ' / ' + lightboxItems.length;
      };

      var openLightbox = function (index) {
        dialog.showModal();
        document.documentElement.classList.add('no-scroll');
        showMedia(index);
      };

      var closeLightbox = function () {
        if (dialog.open) dialog.close();
      };

      if (heroTrigger) {
        heroTrigger.addEventListener('click', function () { openLightbox(0); });
      }

      galleryGrid.addEventListener('click', function (event) {
        var trigger = event.target.closest('.gallery-open');
        if (!trigger) return;
        var index = galleryTriggers.indexOf(trigger);
        if (index !== -1) openLightbox(index + (heroTrigger ? 1 : 0));
      });

      el('lightbox-close').addEventListener('click', closeLightbox);
      el('lightbox-prev').addEventListener('click', function () { showMedia(currentIndex - 1); });
      el('lightbox-next').addEventListener('click', function () { showMedia(currentIndex + 1); });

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
          showMedia(currentIndex - 1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          showMedia(currentIndex + 1);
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
        showMedia(currentIndex + (deltaX < 0 ? 1 : -1));
      }, { passive: true });

      dialog.addEventListener('touchcancel', function () {
        touchTracking = false;
      });

      dialog.addEventListener('close', function () {
        document.documentElement.classList.remove('no-scroll');
        if (lightboxVideo) lightboxVideo.pause();
      });
    }
  }

  /* ---------- Galerie-Video erst bei Annäherung laden und abspielen ---------- */

  var lazyVideos = Array.prototype.slice.call(document.querySelectorAll('video[data-lazy-video]'));

  if (lazyVideos.length) {
    var startVideo = function (video) {
      if (video.dataset.started === 'true') return;
      video.dataset.started = 'true';
      video.preload = 'auto';
      video.load();
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {});
      }
    };

    if ('IntersectionObserver' in window) {
      var videoObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            videoObserver.unobserve(entry.target);
            startVideo(entry.target);
          }
        });
      }, { rootMargin: '200px 0px' });

      lazyVideos.forEach(function (video) { videoObserver.observe(video); });
    } else {
      lazyVideos.forEach(startVideo);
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
