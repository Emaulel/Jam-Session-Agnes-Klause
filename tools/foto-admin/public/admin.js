(function () {
  'use strict';

  var state = { hero: null, gallery: [], dirty: false, ahead: 0, busy: false };
  var pendingPick = null;
  var draggedId = null;

  function el(id) {
    return document.getElementById(id);
  }

  var els = {
    publishBtn: el('publish-btn'),
    refreshBtn: el('refresh-btn'),
    pickFilesBtn: el('pick-files-btn'),
    statusBadge: el('status-badge'),
    globalStatus: el('global-status'),
    logDetails: el('log-details'),
    publishLog: el('publish-log'),
    heroCard: el('hero-card'),
    galleryList: el('gallery-list'),
    galleryEmpty: el('gallery-empty'),
    dropzone: el('dropzone'),
    filePicker: el('file-picker'),
    overlay: el('overlay'),
    overlayText: el('overlay-text')
  };

  async function api(path, options) {
    var response = await fetch(path, options || {});
    var data = null;
    try {
      data = await response.json();
    } catch (error) {
      data = null;
    }
    if (!response.ok) {
      var err = new Error((data && data.error) || 'Anfrage fehlgeschlagen (' + response.status + ').');
      if (data && data.log) err.log = data.log;
      throw err;
    }
    return data;
  }

  function setStatus(message, isError) {
    els.globalStatus.textContent = message || '';
    els.globalStatus.classList.toggle('is-error', Boolean(isError));
  }

  function setLog(log) {
    if (Array.isArray(log) && log.length) {
      els.publishLog.textContent = log.join('\n');
      els.logDetails.hidden = false;
    } else {
      els.publishLog.textContent = '';
      els.logDetails.hidden = true;
    }
  }

  function setBusy(busy, options) {
    state.busy = busy;
    var opts = options || {};
    if (busy && opts.showOverlay) {
      els.overlayText.textContent = opts.overlayText || 'Bitte warten …';
      els.overlay.hidden = false;
    } else if (!busy) {
      els.overlay.hidden = true;
    }
    renderControls();
    if (state.hero) renderHero();
    renderGalleryItems();
    renderGalleryEmpty();
  }

  function renderControls() {
    els.publishBtn.disabled = state.busy || !state.hero;
    els.refreshBtn.disabled = state.busy;
    els.pickFilesBtn.disabled = state.busy;
    if (!state.hero) return;
    if (state.dirty) {
      els.statusBadge.textContent = 'Lokal geändert – noch nicht veröffentlicht';
      els.statusBadge.classList.add('is-dirty');
    } else if (state.ahead > 0) {
      els.statusBadge.textContent = 'Lokal committet – noch nicht gepusht';
      els.statusBadge.classList.add('is-dirty');
    } else {
      els.statusBadge.textContent = 'Alles veröffentlicht';
      els.statusBadge.classList.remove('is-dirty');
    }
  }

  function kindLabel(kind) {
    return kind === 'video' ? 'Video' : 'Bild';
  }

  function makePreview(url, alt) {
    var wrap = document.createElement('div');
    wrap.className = 'hero-preview';
    var img = document.createElement('img');
    img.src = url;
    img.alt = alt || '';
    img.loading = 'lazy';
    img.draggable = false;
    wrap.appendChild(img);
    return wrap;
  }

  function renderHero() {
    els.heroCard.replaceChildren();
    if (!state.hero) {
      var empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = 'Kein Hero vorhanden.';
      els.heroCard.appendChild(empty);
      return;
    }

    var hero = state.hero;
    els.heroCard.appendChild(makePreview(hero.previewUrl, ''));

    var meta = document.createElement('div');
    meta.className = 'hero-meta';

    var kind = document.createElement('span');
    kind.className = 'badge-kind';
    kind.textContent = kindLabel(hero.kind);
    meta.appendChild(kind);

    var note = document.createElement('p');
    note.textContent = 'Wird automatisch als Vollversion und in datensparenden Varianten erzeugt.';
    meta.appendChild(note);

    var replace = document.createElement('button');
    replace.type = 'button';
    replace.className = 'btn';
    replace.textContent = 'Hero ersetzen';
    replace.disabled = state.busy;
    replace.addEventListener('click', function () {
      pickFile({ type: 'hero' });
    });
    meta.appendChild(replace);

    els.heroCard.appendChild(meta);
  }

  function renderGalleryEmpty() {
    els.galleryEmpty.hidden = state.gallery.length > 0;
  }

  function currentDomOrder() {
    return Array.prototype.map.call(els.galleryList.children, function (node) {
      return node.dataset.id;
    });
  }

  function stateOrder() {
    return state.gallery.map(function (item) { return item.id; });
  }

  function sameOrder(a, b) {
    return a.length === b.length && a.every(function (value, index) { return value === b[index]; });
  }

  function makeActionButton(label, className, ariaLabel, onClick) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    if (ariaLabel) button.setAttribute('aria-label', ariaLabel);
    button.disabled = state.busy;
    button.addEventListener('click', onClick);
    return button;
  }

  function renderGalleryItems() {
    els.galleryList.replaceChildren();

    state.gallery.forEach(function (item, index) {
      var li = document.createElement('li');
      li.className = 'gallery-card';
      li.dataset.id = item.id;
      li.draggable = !state.busy;

      var handle = document.createElement('span');
      handle.className = 'drag-handle';
      handle.textContent = '⋮⋮';
      handle.title = 'Ziehen zum Sortieren';
      handle.setAttribute('aria-hidden', 'true');
      li.appendChild(handle);

      var thumb = document.createElement('div');
      thumb.className = 'gallery-thumb';
      var img = document.createElement('img');
      img.src = item.previewUrl;
      img.alt = '';
      img.loading = 'lazy';
      img.draggable = false;
      thumb.appendChild(img);
      li.appendChild(thumb);

      var meta = document.createElement('div');
      meta.className = 'gallery-meta';
      var position = document.createElement('span');
      position.className = 'gallery-position';
      position.textContent = 'Platz ' + (index + 1);
      meta.appendChild(position);
      var kind = document.createElement('span');
      kind.className = 'badge-kind';
      kind.textContent = kindLabel(item.kind);
      meta.appendChild(kind);
      li.appendChild(meta);

      var actions = document.createElement('div');
      actions.className = 'gallery-actions';

      var up = makeActionButton('↑', 'btn icon-btn', 'Nach vorne', function () {
        moveItem(index, -1);
      });
      up.disabled = state.busy || index === 0;
      actions.appendChild(up);

      var down = makeActionButton('↓', 'btn icon-btn', 'Nach hinten', function () {
        moveItem(index, 1);
      });
      down.disabled = state.busy || index === state.gallery.length - 1;
      actions.appendChild(down);

      actions.appendChild(makeActionButton('Ersetzen', 'btn', '', function () {
        pickFile({ type: 'replace', id: item.id });
      }));

      actions.appendChild(makeActionButton('Löschen', 'btn btn-danger', '', function () {
        deleteItem(item);
      }));

      li.appendChild(actions);

      li.addEventListener('dragstart', function (event) {
        if (state.busy || event.target.closest('button')) {
          event.preventDefault();
          return;
        }
        draggedId = item.id;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', item.id);
        li.classList.add('is-dragging');
      });

      li.addEventListener('dragover', function (event) {
        if (!draggedId || draggedId === item.id) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        var dragged = Array.prototype.find.call(els.galleryList.children, function (node) {
          return node.dataset.id === draggedId;
        });
        if (!dragged || dragged === li) return;
        var rect = li.getBoundingClientRect();
        var after = event.clientY > rect.top + rect.height / 2;
        if (after) li.after(dragged);
        else li.before(dragged);
      });

      li.addEventListener('drop', function (event) {
        if (draggedId) event.preventDefault();
      });

      li.addEventListener('dragend', function () {
        li.classList.remove('is-dragging');
        var order = currentDomOrder();
        draggedId = null;
        if (!sameOrder(order, stateOrder())) {
          reorderTo(order);
        }
      });

      els.galleryList.appendChild(li);
    });
  }

  function applyState(data) {
    state.hero = data.hero;
    state.gallery = data.gallery || [];
    state.dirty = Boolean(data.dirty);
    state.ahead = Number(data.ahead) || 0;
    renderControls();
    renderHero();
    renderGalleryItems();
    renderGalleryEmpty();
  }

  async function loadState(showMessage) {
    try {
      var data = await api('/api/state');
      applyState(data);
      if (showMessage) setStatus('Stand aktualisiert.');
    } catch (error) {
      els.statusBadge.textContent = 'Keine Verbindung';
      setStatus(error.message, true);
    }
  }

  function pickFile(action) {
    if (state.busy) return;
    pendingPick = action;
    els.filePicker.value = '';
    els.filePicker.multiple = action.type === 'add';
    els.filePicker.accept = '.jpg,.jpeg,.png,.webp,.avif,.gif';
    els.filePicker.click();
  }

  async function uploadFiles(files, action) {
    if (state.busy || !files.length) return;
    setBusy(true, {
      showOverlay: true,
      overlayText: files.length > 1 ? 'Verarbeite 1 von ' + files.length + ' …' : 'Verarbeite ' + files[0].name + ' …'
    });
    setStatus('');

    try {
      for (var i = 0; i < files.length; i++) {
        var file = files[i];
        els.overlayText.textContent = files.length > 1
          ? 'Verarbeite ' + (i + 1) + ' von ' + files.length + ': ' + file.name
          : 'Verarbeite ' + file.name + ' …';

        var url = '/api/upload?target=gallery';
        if (action && action.type === 'hero') {
          url = '/api/upload?target=hero';
        } else if (action && action.type === 'replace') {
          url = '/api/upload?target=gallery&replace=' + encodeURIComponent(action.id);
        }

        var response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
            'X-Filename': encodeURIComponent(file.name)
          },
          body: file
        });
        var data = null;
        try {
          data = await response.json();
        } catch (error) {
          data = null;
        }
        if (!response.ok) {
          throw new Error(file.name + ': ' + ((data && data.error) || 'Upload fehlgeschlagen.'));
        }
        applyState(data);
      }

      if (action && action.type === 'hero') {
        setStatus('Hero ersetzt. Noch nicht veröffentlicht.');
      } else if (action && action.type === 'replace') {
        setStatus('Bild ersetzt. Noch nicht veröffentlicht.');
      } else if (files.length > 1) {
        setStatus(files.length + ' Bilder hinzugefügt. Noch nicht veröffentlicht.');
      } else {
        setStatus('Bild hinzugefügt. Noch nicht veröffentlicht.');
      }
    } catch (error) {
      setStatus(error.message || 'Upload fehlgeschlagen.', true);
      await loadState(false);
    } finally {
      setBusy(false);
    }
  }

  async function reorderTo(order) {
    if (state.busy) return;
    setBusy(true);
    try {
      var data = await api('/api/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: order })
      });
      applyState(data);
      setStatus('Reihenfolge gespeichert. Noch nicht veröffentlicht.');
    } catch (error) {
      setStatus(error.message, true);
      await loadState(false);
    } finally {
      setBusy(false);
    }
  }

  function moveItem(index, delta) {
    var target = index + delta;
    if (target < 0 || target >= state.gallery.length) return;
    var order = stateOrder();
    var moved = order.splice(index, 1)[0];
    order.splice(target, 0, moved);
    reorderTo(order);
  }

  async function deleteItem(item) {
    if (state.busy) return;
    if (!window.confirm('Dieses Bild wirklich aus der Website löschen?')) return;
    setBusy(true);
    try {
      var data = await api('/api/gallery/' + encodeURIComponent(item.id), { method: 'DELETE' });
      applyState(data);
      setStatus('Bild gelöscht. Noch nicht veröffentlicht.');
    } catch (error) {
      setStatus(error.message, true);
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    if (state.busy) return;
    if (!window.confirm('Änderungen jetzt committen und zu GitHub pushen?')) return;
    setLog(null);
    setBusy(true, { showOverlay: true, overlayText: 'Veröffentliche … (Git commit & push)' });
    setStatus('');
    try {
      var result = await api('/api/publish', { method: 'POST' });
      if (result.log) setLog(result.log);
      setStatus(result.message || 'Veröffentlicht.');
      var data = await api('/api/state');
      applyState(data);
    } catch (error) {
      setStatus(error.message || 'Veröffentlichen fehlgeschlagen.', true);
      if (error.log) setLog(error.log);
    } finally {
      setBusy(false);
    }
  }

  els.publishBtn.addEventListener('click', publish);
  els.refreshBtn.addEventListener('click', function () {
    if (!state.busy) loadState(true);
  });
  els.pickFilesBtn.addEventListener('click', function () {
    pickFile({ type: 'add' });
  });
  els.filePicker.addEventListener('change', function () {
    var files = Array.prototype.slice.call(els.filePicker.files || []);
    var action = pendingPick;
    pendingPick = null;
    els.filePicker.value = '';
    if (!files.length || !action) return;
    if (action.type === 'add') uploadFiles(files, action);
    else uploadFiles([files[0]], action);
  });

  els.dropzone.addEventListener('dragenter', function (event) {
    if (!event.dataTransfer || Array.prototype.indexOf.call(event.dataTransfer.types || [], 'Files') === -1) return;
    event.preventDefault();
    els.dropzone.classList.add('is-dragover');
  });

  els.dropzone.addEventListener('dragover', function (event) {
    if (!event.dataTransfer || Array.prototype.indexOf.call(event.dataTransfer.types || [], 'Files') === -1) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    els.dropzone.classList.add('is-dragover');
  });

  els.dropzone.addEventListener('dragleave', function (event) {
    if (!els.dropzone.contains(event.relatedTarget)) {
      els.dropzone.classList.remove('is-dragover');
    }
  });

  els.dropzone.addEventListener('drop', function (event) {
    if (!event.dataTransfer || !event.dataTransfer.files.length) return;
    event.preventDefault();
    event.stopPropagation();
    els.dropzone.classList.remove('is-dragover');
    if (state.busy) return;
    uploadFiles(Array.prototype.slice.call(event.dataTransfer.files), { type: 'add' });
  });

  window.addEventListener('dragover', function (event) {
    if (event.dataTransfer && Array.prototype.indexOf.call(event.dataTransfer.types || [], 'Files') !== -1) {
      event.preventDefault();
    }
  });

  window.addEventListener('drop', function (event) {
    if (event.dataTransfer && Array.prototype.indexOf.call(event.dataTransfer.types || [], 'Files') !== -1) {
      event.preventDefault();
      if (!els.dropzone.contains(event.target)) {
        setStatus('Bitte Dateien in das Upload-Feld "Bilder oder GIFs hierher ziehen" ziehen.', true);
      }
    }
  });

  els.publishBtn.disabled = true;
  els.refreshBtn.disabled = true;
  els.pickFilesBtn.disabled = true;
  loadState(false);
})();
