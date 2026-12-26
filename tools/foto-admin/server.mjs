import fsp from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import {
  ADMIN_DIR,
  DEFAULT_ALT,
  DEFAULT_VIDEO_ALT,
  SITE_DIR
} from './lib/config.mjs';
import { normalizeEvents } from './lib/events.mjs';
import {
  authHelpMessage,
  classifyGitError,
  getGitInfo,
  getRemoteUrl,
  identityHelpMessage,
  networkHelpMessage,
  runGit
} from './lib/git.mjs';
import { generateSite, listImageWidths } from './lib/generate.mjs';
import { readManifest, writeManifest } from './lib/manifest.mjs';
import { processUpload, removeItemAssets } from './lib/process.mjs';

const PUBLIC_DIR = path.join(ADMIN_DIR, 'public');
const MAX_UPLOAD_BYTES = 150 * 1024 * 1024;
const MANAGED_PATHS = ['site', 'tools/foto-admin/content.json'];
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8'
};

function defaultAltFor(kind) {
  return kind === 'video' ? DEFAULT_VIDEO_ALT : DEFAULT_ALT;
}

function previewUrlFor(item) {
  if (item.kind === 'video') {
    return `/assets/video/${item.id}-poster.webp`;
  }
  const widths = listImageWidths(item.id);
  if (widths.length) {
    const preferred = widths.includes(480) ? 480 : widths[0];
    return `/assets/img/responsive/${item.id}-${preferred}.webp`;
  }
  return `/assets/img/${item.id}.jpg`;
}

function decorate(item) {
  return {
    id: item.id,
    kind: item.kind,
    alt: item.alt || defaultAltFor(item.kind),
    width: item.width,
    height: item.height,
    previewUrl: previewUrlFor(item)
  };
}

async function stateResponse() {
  const manifest = await readManifest();
  const git = await getGitInfo(MANAGED_PATHS);
  return {
    hero: decorate(manifest.hero),
    events: (manifest.events || []).map((event) => ({
      date: event.date,
      weekday: event.weekday,
      time: event.time
    })),
    gallery: manifest.gallery.map(decorate),
    dirty: git.dirty,
    ahead: git.ahead
  };
}

async function applyManifest(mutator, { oldItemsToRemove = [] } = {}) {
  const previous = await readManifest();
  const next = JSON.parse(JSON.stringify(previous));
  await mutator(next);

  let wroteManifest = false;
  try {
    await writeManifest(next);
    wroteManifest = true;
    await generateSite();
  } catch (error) {
    if (wroteManifest) {
      try {
        await writeManifest(previous);
        await generateSite();
      } catch (restoreError) {
        console.error('Wiederherstellen fehlgeschlagen:', restoreError);
      }
    }
    throw error;
  }

  for (const item of oldItemsToRemove) {
    try {
      await removeItemAssets(item);
    } catch (error) {
      console.error('Alte Dateien konnten nicht entfernt werden:', error);
    }
  }
  return stateResponse();
}

async function applyNewItem(newItem, mutator, oldItemsToRemove) {
  try {
    return await applyManifest(mutator, { oldItemsToRemove });
  } catch (error) {
    await removeItemAssets(newItem).catch(() => {});
    throw error;
  }
}

async function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        tooLarge = true;
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) {
        const error = new Error(`Datei ist zu groß (max. ${Math.round(limit / 1024 / 1024)} MB).`);
        error.status = 413;
        reject(error);
      } else {
        resolve(Buffer.concat(chunks));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function sendError(res, error) {
  const status = error.status || 400;
  if (status >= 500) console.error(error);
  sendJson(res, status, { error: error.message || 'Unbekannter Fehler.' });
}

function handleUpload(req, res, url) {
  return (async () => {
    const target = url.searchParams.get('target') || 'gallery';
    const replaceId = url.searchParams.get('replace');
    const encodedName = req.headers['x-filename'];
    let filename = '';
    try {
      filename = decodeURIComponent(String(encodedName || ''));
    } catch {
      filename = String(encodedName || '');
    }

    const buffer = await readBody(req, MAX_UPLOAD_BYTES);
    const manifestBefore = await readManifest();

    if (target === 'hero') {
      const old = manifestBefore.hero;
      const media = await processUpload(buffer, filename);
      const newItem = { id: media.id, kind: media.kind, alt: defaultAltFor(media.kind), width: media.width, height: media.height };
      const state = await applyNewItem(newItem, async (manifest) => {
        manifest.hero = newItem;
      }, [old]);
      sendJson(res, 200, state);
      return;
    }

    if (target !== 'gallery') {
      const error = new Error('Unbekanntes Ziel für den Upload.');
      error.status = 400;
      throw error;
    }

    if (replaceId) {
      const index = manifestBefore.gallery.findIndex((item) => item.id === replaceId);
      if (index === -1) {
        const error = new Error('Das zu ersetzende Bild wurde nicht gefunden.');
        error.status = 404;
        throw error;
      }
      const old = manifestBefore.gallery[index];
      const media = await processUpload(buffer, filename);
      const newItem = { id: media.id, kind: media.kind, alt: defaultAltFor(media.kind), width: media.width, height: media.height };
      const state = await applyNewItem(newItem, async (manifest) => {
        manifest.gallery[index] = newItem;
      }, [old]);
      sendJson(res, 200, state);
      return;
    }

    const media = await processUpload(buffer, filename);
    const newItem = { id: media.id, kind: media.kind, alt: defaultAltFor(media.kind), width: media.width, height: media.height };
    const state = await applyNewItem(newItem, async (manifest) => {
      manifest.gallery.push(newItem);
    }, []);
    sendJson(res, 200, state);
  })();
}

async function publish(res) {
  const log = [];
  const record = (result, label) => {
    log.push(`$ git ${label}`);
    const text = `${result.stdout}${result.stderr}`.trim();
    if (text) log.push(text);
    return result;
  };
  const failForResult = (result, { committed }) => {
    const kind = classifyGitError(`${result.stdout}\n${result.stderr}`);
    if (kind === 'auth') {
      return { status: 401, error: authHelpMessage({ committed, remoteUrl }) };
    }
    if (kind === 'network') {
      return { status: 503, error: networkHelpMessage() };
    }
    if (kind === 'identity') {
      return { status: 400, error: identityHelpMessage() };
    }
    return null;
  };

  const info = await getGitInfo(MANAGED_PATHS);
  if (!info.dirty && info.ahead === 0) {
    sendJson(res, 200, { ok: true, changed: false, message: 'Keine neuen Änderungen zum Veröffentlichen.', log });
    return;
  }

  const branch = info.branch;
  if (!branch || branch === 'HEAD') {
    sendJson(res, 500, { ok: false, error: 'Aktueller Git-Branch konnte nicht ermittelt werden.', log });
    return;
  }

  const remoteUrl = await getRemoteUrl();
  const preflight = record(
    await runGit(['push', '--dry-run', 'origin', `HEAD:${branch}`]),
    `push --dry-run origin ${branch}`
  );
  if (preflight.code !== 0) {
    const kind = classifyGitError(`${preflight.stdout}\n${preflight.stderr}`);
    if (kind === 'non-fast-forward') {
      // Der Remote ist nur weiter; nach dem Commit gleicht pull --rebase ab.
    } else {
      const failure = failForResult(preflight, { committed: false });
      if (failure) {
        sendJson(res, failure.status, { ok: false, error: failure.error, log });
      } else {
        sendJson(res, 500, {
          ok: false,
          error: 'Vorabprüfung des Pushs fehlgeschlagen. Bitte die Git-Ausgabe prüfen und erneut versuchen.',
          log
        });
      }
      return;
    }
  }

  let committed = false;
  if (info.dirty) {
    const add = record(await runGit(['add', '-A', '--', ...MANAGED_PATHS]), 'add');
    if (add.code !== 0) {
      sendJson(res, 500, { ok: false, error: 'Änderungen konnten nicht zu Git hinzugefügt werden.', log });
      return;
    }
    const staged = record(await runGit(['diff', '--cached', '--quiet', '--', ...MANAGED_PATHS]), 'diff --cached --quiet');
    if (staged.code > 1) {
      sendJson(res, 500, { ok: false, error: 'Git-Status konnte nicht geprüft werden.', log });
      return;
    }
    if (staged.code === 1) {
      const commit = record(await runGit(['commit', '-m', 'Website: Medien aktualisieren']), 'commit');
      if (commit.code !== 0) {
        const failure = failForResult(commit, { committed: false });
        sendJson(res, failure ? failure.status : 500, {
          ok: false,
          error: failure ? failure.error : 'Commit fehlgeschlagen. Bitte die Git-Ausgabe prüfen.',
          log
        });
        return;
      }
      committed = true;
    }
  }

  const pull = record(await runGit(['pull', '--rebase', 'origin', branch]), `pull --rebase origin ${branch}`);
  if (pull.code !== 0) {
    const failure = failForResult(pull, { committed: true });
    if (failure) {
      sendJson(res, failure.status, { ok: false, error: failure.error, log });
      return;
    }
    record(await runGit(['rebase', '--abort']), 'rebase --abort');
    sendJson(res, 409, {
      ok: false,
      error: committed
        ? 'Abgleich mit GitHub fehlgeschlagen (z. B. Git-Konflikt). Der Commit ist lokal vorhanden; bitte Git-Ausgabe prüfen und erneut versuchen.'
        : 'Abgleich mit GitHub fehlgeschlagen (z. B. Git-Konflikt). Bitte Git-Ausgabe prüfen und erneut versuchen.',
      log
    });
    return;
  }

  const push = record(await runGit(['push', 'origin', branch]), `push origin ${branch}`);
  if (push.code !== 0) {
    const failure = failForResult(push, { committed: true });
    sendJson(res, failure ? failure.status : 500, {
      ok: false,
      error: failure ? failure.error : 'Push zu GitHub fehlgeschlagen. Bitte die Git-Ausgabe prüfen.',
      log
    });
    return;
  }

  sendJson(res, 200, {
    ok: true,
    changed: true,
    message: 'Veröffentlicht. GitHub Pages deployt die Seite automatisch.',
    log
  });
}

async function discardChanges(res) {
  const log = [];
  const record = (result, label) => {
    log.push(`$ git ${label}`);
    const text = `${result.stdout}${result.stderr}`.trim();
    if (text) log.push(text);
    return result;
  };

  const status = record(await runGit(['status', '--porcelain', '--', ...MANAGED_PATHS]), 'status');
  if (status.code !== 0) {
    sendJson(res, 500, { ok: false, error: 'Git-Status konnte nicht gelesen werden.', log });
    return;
  }
  if (!status.stdout.trim()) {
    const state = await stateResponse();
    sendJson(res, 200, { ...state, message: 'Keine ungespeicherten Änderungen vorhanden.' });
    return;
  }

  const steps = [
    { args: ['reset', '--quiet', 'HEAD', '--', ...MANAGED_PATHS], label: 'reset HEAD -- ...' },
    { args: ['checkout', '--', ...MANAGED_PATHS], label: 'checkout -- ...' },
    { args: ['clean', '-fd', '--', 'site'], label: 'clean -fd -- site' }
  ];
  for (const step of steps) {
    const result = record(await runGit(step.args), step.label);
    if (result.code !== 0) {
      sendJson(res, 500, { ok: false, error: 'Änderungen konnten nicht verworfen werden.', log });
      return;
    }
  }

  const state = await stateResponse();
  sendJson(res, 200, { ...state, message: 'Alle nicht veröffentlichten Änderungen wurden verworfen.' });
}

async function handleApi(req, res, url) {
  const pathname = url.pathname;

  if (pathname === '/api/state' && req.method === 'GET') {
    sendJson(res, 200, await stateResponse());
    return;
  }

  if (pathname === '/api/upload' && req.method === 'POST') {
    await handleUpload(req, res, url);
    return;
  }

  if (pathname === '/api/events' && req.method === 'POST') {
    const raw = await readBody(req, 1024 * 1024);
    let body;
    try {
      body = JSON.parse(raw.toString('utf8'));
    } catch {
      const error = new Error('Ungültige Anfrage.');
      error.status = 400;
      throw error;
    }
    let events;
    try {
      events = normalizeEvents(body.events);
    } catch (error) {
      error.status = 400;
      throw error;
    }
    const state = await applyManifest(async (next) => {
      next.events = events;
    });
    sendJson(res, 200, state);
    return;
  }

  if (pathname === '/api/discard' && req.method === 'POST') {
    await discardChanges(res);
    return;
  }

  if (pathname === '/api/reorder' && req.method === 'POST') {
    const raw = await readBody(req, 1024 * 1024);
    let body;
    try {
      body = JSON.parse(raw.toString('utf8'));
    } catch {
      const error = new Error('Ungültige Anfrage.');
      error.status = 400;
      throw error;
    }
    const order = Array.isArray(body.order) ? body.order.map(String) : null;
    if (!order) {
      const error = new Error('Reihenfolge fehlt.');
      error.status = 400;
      throw error;
    }
    const manifest = await readManifest();
    const currentIds = manifest.gallery.map((item) => item.id);
    const sameSet = order.length === currentIds.length &&
      new Set(order).size === order.length &&
      order.every((id) => currentIds.includes(id));
    if (!sameSet) {
      const error = new Error('Reihenfolge passt nicht zur aktuellen Galerie.');
      error.status = 409;
      throw error;
    }
    const state = await applyManifest(async (next) => {
      const byId = new Map(next.gallery.map((item) => [item.id, item]));
      next.gallery = order.map((id) => byId.get(id));
    });
    sendJson(res, 200, state);
    return;
  }

  if (pathname.startsWith('/api/gallery/') && req.method === 'DELETE') {
    const id = decodeURIComponent(pathname.slice('/api/gallery/'.length));
    const manifest = await readManifest();
    const index = manifest.gallery.findIndex((item) => item.id === id);
    if (index === -1) {
      const error = new Error('Bild wurde nicht gefunden.');
      error.status = 404;
      throw error;
    }
    const old = manifest.gallery[index];
    const state = await applyManifest(async (next) => {
      next.gallery.splice(index, 1);
    }, { oldItemsToRemove: [old] });
    sendJson(res, 200, state);
    return;
  }

  if (pathname === '/api/publish' && req.method === 'POST') {
    await publish(res);
    return;
  }

  sendJson(res, 404, { error: 'Unbekannter API-Aufruf.' });
}

function contentTypeFor(filePath) {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

async function serveFile(res, filePath, { cache = 'no-cache' } = {}) {
  try {
    const stat = await fsp.stat(filePath);
    if (!stat.isFile()) throw new Error('not a file');
    const data = await fsp.readFile(filePath);
    res.writeHead(200, {
      'Content-Type': contentTypeFor(filePath),
      'Content-Length': data.length,
      'Cache-Control': cache
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Nicht gefunden');
  }
}

function safeJoin(baseDir, relative) {
  const target = path.resolve(baseDir, relative);
  const base = path.resolve(baseDir);
  if (target !== base && !target.startsWith(`${base}${path.sep}`)) return null;
  return target;
}

async function handleStatic(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Methode nicht erlaubt');
    return;
  }

  const pathname = url.pathname;

  if (pathname === '/admin') {
    res.writeHead(302, { Location: '/admin/' });
    res.end();
    return;
  }

  if (pathname === '/admin/' || pathname.startsWith('/admin/')) {
    const relative = pathname === '/admin/' ? 'index.html' : decodeURIComponent(pathname.slice('/admin/'.length));
    const filePath = safeJoin(PUBLIC_DIR, relative);
    if (!filePath) {
      res.writeHead(403);
      res.end();
      return;
    }
    await serveFile(res, filePath, { cache: 'no-store' });
    return;
  }

  let relative;
  try {
    relative = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400);
    res.end('Ungültige URL');
    return;
  }
  if (relative === '/' || relative === '') relative = '/index.html';
  if (relative.endsWith('/')) relative += 'index.html';
  const filePath = safeJoin(SITE_DIR, relative.replace(/^\/+/, ''));
  if (!filePath) {
    res.writeHead(403);
    res.end();
    return;
  }
  await serveFile(res, filePath);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
    } else {
      await handleStatic(req, res, url);
    }
  } catch (error) {
    if (res.headersSent) {
      res.end();
    } else {
      sendError(res, error);
    }
  }
});

function openBrowser(url) {
  try {
    if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
    }
  } catch {
    // Browser kann auch manuell geöffnet werden.
  }
}

const noOpen = process.argv.includes('--no-open') || process.env.NO_OPEN === '1';

server.listen(0, '127.0.0.1', () => {
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/admin/`;
  console.log('');
  console.log('Foto-Verwaltung Jam Session Agnes Klause');
  console.log(`Verwaltung: ${url}`);
  console.log(`Vorschau:   http://127.0.0.1:${port}/`);
  console.log('Fenster offen lassen, mit Strg+C beenden.');
  console.log('');
  if (!noOpen) openBrowser(url);
});

server.on('error', (error) => {
  console.error('Serverfehler:', error.message);
  process.exit(1);
});
