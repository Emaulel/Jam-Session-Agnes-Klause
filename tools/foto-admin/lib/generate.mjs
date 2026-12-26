import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_ALT,
  DEFAULT_VIDEO_ALT,
  IMG_DIR,
  INDEX_PATH,
  RESPONSIVE_DIR,
  VIDEO_DIR
} from './config.mjs';
import { formatGermanDate, normalizeEvents } from './events.mjs';
import { atomicWrite, readManifest } from './manifest.mjs';

const HERO_SIZES = '(min-width: 1280px) 1192px, 100vw';
const GALLERY_SIZES = '(min-width: 900px) 33vw, 100vw';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      default: return '&#39;';
    }
  });
}

function altFor(item) {
  const fallback = item.kind === 'video' ? DEFAULT_VIDEO_ALT : DEFAULT_ALT;
  return item.alt && String(item.alt).trim() ? String(item.alt).trim() : fallback;
}

export function listImageWidths(id) {
  if (!fs.existsSync(RESPONSIVE_DIR)) return [];
  const avif = new Set();
  const webp = new Set();
  for (const name of fs.readdirSync(RESPONSIVE_DIR)) {
    const match = name.match(/^(.*)-(\d+)\.(avif|webp)$/);
    if (!match || match[1] !== id) continue;
    const width = Number(match[2]);
    if (match[3] === 'avif') avif.add(width);
    else webp.add(width);
  }
  return [...avif].filter((width) => webp.has(width)).sort((a, b) => a - b);
}

function responsiveSrcset(id, ext, widths) {
  return widths
    .map((width) => `assets/img/responsive/${id}-${width}.${ext} ${width}w`)
    .join(', ');
}

function assertFile(filePath, label) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`${label} fehlt: ${path.relative(SITE_DIR, filePath)}`);
  }
}

function validateItem(item) {
  const id = item.id;
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
    throw new Error(`Ungültige Medien-ID: ${id}`);
  }
  if (item.kind === 'video') {
    assertFile(path.join(VIDEO_DIR, `${id}.webm`), `Video ${id}`);
    assertFile(path.join(VIDEO_DIR, `${id}.mp4`), `Video ${id}`);
    assertFile(path.join(VIDEO_DIR, `${id}-poster.webp`), `Vorschaubild ${id}`);
  } else if (item.kind === 'image') {
    assertFile(path.join(IMG_DIR, `${id}.jpg`), `Bild ${id}`);
    const widths = listImageWidths(id);
    if (!widths.length) throw new Error(`Responsive Varianten fehlen für ${id}`);
    for (const width of widths) {
      assertFile(path.join(RESPONSIVE_DIR, `${id}-${width}.avif`), `AVIF ${id}-${width}`);
      assertFile(path.join(RESPONSIVE_DIR, `${id}-${width}.webp`), `WebP ${id}-${width}`);
    }
  } else {
    throw new Error(`Unbekannter Medientyp: ${item.kind}`);
  }
}

function renderHeroPreload(hero) {
  if (hero.kind === 'video') {
    return `<link rel="preload" as="image" href="assets/video/${hero.id}-poster.webp" fetchpriority="high">`;
  }
  const widths = listImageWidths(hero.id);
  const avif = responsiveSrcset(hero.id, 'avif', widths);
  return `<link rel="preload" as="image" type="image/avif" imagesrcset="${escapeHtml(avif)}" imagesizes="${HERO_SIZES}" fetchpriority="high">`;
}

function renderHero(hero) {
  const alt = escapeHtml(altFor(hero));
  const id = hero.id;
  const width = Number(hero.width);
  const height = Number(hero.height);

  if (hero.kind === 'video') {
    return [
      `<button class="hero-open" type="button" data-full="assets/video/${id}.mp4" data-type="video" data-poster="assets/video/${id}-poster.webp" data-alt="${alt}" aria-label="Video vergrößern">`,
      `  <video class="hero-img" autoplay muted loop playsinline preload="auto" poster="assets/video/${id}-poster.webp" width="${width}" height="${height}" aria-label="${alt}">`,
      `    <source src="assets/video/${id}.webm" type="video/webm">`,
      `    <source src="assets/video/${id}.mp4" type="video/mp4">`,
      '  </video>',
      '</button>'
    ].join('\n');
  }

  const widths = listImageWidths(id);
  const avif = escapeHtml(responsiveSrcset(id, 'avif', widths));
  const webp = escapeHtml(responsiveSrcset(id, 'webp', widths));
  return [
    `<button class="hero-open" type="button" data-full="assets/img/${id}.jpg" data-type="image" data-alt="${alt}" aria-label="Bild vergrößern">`,
    '  <picture>',
    `    <source type="image/avif" srcset="${avif}" sizes="${HERO_SIZES}">`,
    `    <source type="image/webp" srcset="${webp}" sizes="${HERO_SIZES}">`,
    `    <img class="hero-img" src="assets/img/${id}.jpg" alt="${alt}" width="${width}" height="${height}" fetchpriority="high" decoding="async">`,
    '  </picture>',
    '</button>'
  ].join('\n');
}

function renderEvents(events) {
  const list = normalizeEvents(events);
  return list.map((event) => [
    '<li class="event-row">',
    `  <time class="event-date" datetime="${escapeHtml(event.date)}">${formatGermanDate(event.date)}</time>`,
    `  <span class="event-day">${escapeHtml(event.weekday)}</span>`,
    `  <span class="event-time">${escapeHtml(event.time)}</span>`,
    '</li>'
  ].join('\n')).join('\n');
}

function renderGalleryItem(item) {
  const alt = escapeHtml(altFor(item));
  const id = item.id;
  const width = Number(item.width);
  const height = Number(item.height);

  if (item.kind === 'video') {
    return [
      '<figure class="gallery-item">',
      `  <button class="gallery-open" type="button" data-full="assets/video/${id}.mp4" data-type="video" data-poster="assets/video/${id}-poster.webp" data-alt="${alt}" aria-label="Video vergrößern: ${alt}">`,
      `    <video class="gallery-video" data-lazy-video muted loop playsinline preload="none" poster="assets/video/${id}-poster.webp" width="${width}" height="${height}" aria-label="${alt}">`,
      `      <source src="assets/video/${id}.webm" type="video/webm">`,
      `      <source src="assets/video/${id}.mp4" type="video/mp4">`,
      '    </video>',
      '  </button>',
      '</figure>'
    ].join('\n');
  }

  const widths = listImageWidths(id);
  const avif = escapeHtml(responsiveSrcset(id, 'avif', widths));
  const webp = escapeHtml(responsiveSrcset(id, 'webp', widths));
  return [
    '<figure class="gallery-item">',
    `  <button class="gallery-open" type="button" data-full="assets/img/${id}.jpg" data-type="image" data-alt="${alt}" aria-label="Bild vergrößern: ${alt}">`,
    '    <picture>',
    `      <source type="image/avif" srcset="${avif}" sizes="${GALLERY_SIZES}">`,
    `      <source type="image/webp" srcset="${webp}" sizes="${GALLERY_SIZES}">`,
    `      <img src="assets/img/${id}.jpg" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async">`,
    '    </picture>',
    '  </button>',
    '</figure>'
  ].join('\n');
}

function replaceRegion(html, name, content) {
  const pattern = new RegExp(
    `(^[ \\t]*<!-- ${name}:START -->[ \\t]*\\r?\\n)[\\s\\S]*?^([ \\t]*<!-- ${name}:END -->)`,
    'm'
  );
  const match = html.match(pattern);
  if (!match) {
    throw new Error(`Marker ${name}:START / ${name}:END fehlt in site/index.html`);
  }
  const indent = (match[2].match(/^[ \t]*/) || [''])[0];
  const indented = content
    ? content.split('\n').map((line) => (line ? `${indent}${line}` : line)).join('\n')
    : '';
  const replacement = `${match[1]}${indented}${indented ? '\n' : ''}${match[2]}`;
  return html.replace(pattern, () => replacement);
}

export function renderIndexHtml(html, manifest) {
  const hero = manifest.hero;
  validateItem(hero);
  if (hero.kind !== 'image' && hero.kind !== 'video') {
    throw new Error('Hero muss ein Bild oder Video sein');
  }
  const gallery = Array.isArray(manifest.gallery) ? manifest.gallery : [];
  const seen = new Set([hero.id]);
  for (const item of gallery) {
    validateItem(item);
    if (seen.has(item.id)) throw new Error(`Doppelte Medien-ID: ${item.id}`);
    seen.add(item.id);
  }

  const preloadHtml = renderHeroPreload(hero);
  const heroHtml = renderHero(hero);
  const eventsHtml = renderEvents(manifest.events || []);
  const galleryHtml = gallery.map(renderGalleryItem).join('\n');

  let result = replaceRegion(html, 'HERO-PRELOAD', preloadHtml);
  result = replaceRegion(result, 'HERO', heroHtml);
  result = replaceRegion(result, 'EVENTS', eventsHtml);
  result = replaceRegion(result, 'GALLERY', galleryHtml);
  return result;
}

export async function generateSite() {
  const manifest = await readManifest();
  const html = await fsp.readFile(INDEX_PATH, 'utf8');
  const next = renderIndexHtml(html, manifest);
  if (next !== html) {
    await atomicWrite(INDEX_PATH, next);
  }
  return manifest;
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  generateSite()
    .then(() => console.log('site/index.html wurde aus tools/foto-admin/content.json erzeugt.'))
    .catch((error) => {
      console.error(error.message);
      process.exit(1);
    });
}
