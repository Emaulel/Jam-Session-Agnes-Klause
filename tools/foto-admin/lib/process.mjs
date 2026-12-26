import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import sharp from 'sharp';
import ffmpegPath from 'ffmpeg-static';
import {
  ALLOWED_EXTENSIONS,
  IMAGE_WIDTHS,
  IMG_DIR,
  MAX_FULL_WIDTH,
  RESPONSIVE_DIR,
  VIDEO_DIR
} from './config.mjs';

function newId(prefix) {
  const stamp = Date.now().toString(36);
  const random = crypto.randomBytes(2).toString('hex');
  return `${prefix}-${stamp}-${random}`;
}

async function safeRemove(filePath) {
  for (let attempt = 0; attempt < 10; attempt++) {
    try {
      await fsp.rm(filePath, { force: true });
      return;
    } catch (error) {
      if (attempt === 9) {
        console.warn('Temporäre Datei konnte nicht entfernt werden:', filePath, error.message);
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
}

function extOf(filename) {
  return path.extname(String(filename || '')).toLowerCase();
}

function assertFfmpeg() {
  if (!ffmpegPath || !fs.existsSync(ffmpegPath)) {
    throw new Error(
      'ffmpeg fehlt. Bitte in tools/foto-admin einmalig "npm install" ausführen ' +
      '(und falls nötig "node node_modules/ffmpeg-static/install.js").'
    );
  }
}

export async function processImage(inputPath) {
  const id = newId('g');
  const createdFiles = [];
  const fullPath = path.join(IMG_DIR, `${id}.jpg`);

  try {
    await fsp.mkdir(IMG_DIR, { recursive: true });
    await fsp.mkdir(RESPONSIVE_DIR, { recursive: true });

    const full = await sharp(inputPath, { animated: false, failOn: 'none' })
      .rotate()
      .flatten({ background: '#ffffff' })
      .toColourspace('srgb')
      .resize({ width: MAX_FULL_WIDTH, withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true, progressive: true })
      .toBuffer({ resolveWithObject: true });

    const fullWidth = full.info.width;
    const fullHeight = full.info.height;
    createdFiles.push(fullPath);
    await fsp.writeFile(fullPath, full.data);

    const widths = IMAGE_WIDTHS.filter((width) => width < fullWidth);
    if (fullWidth <= 1600) widths.push(fullWidth);
    const uniqueWidths = [...new Set(widths)].sort((a, b) => a - b);

    const tasks = [];
    for (const width of uniqueWidths) {
      const avifPath = path.join(RESPONSIVE_DIR, `${id}-${width}.avif`);
      const webpPath = path.join(RESPONSIVE_DIR, `${id}-${width}.webp`);
      createdFiles.push(avifPath, webpPath);
      tasks.push(
        sharp(full.data).resize({ width, withoutEnlargement: true }).avif({ quality: 45, effort: 4 }).toFile(avifPath),
        sharp(full.data).resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 4 }).toFile(webpPath)
      );
    }
    const results = await Promise.allSettled(tasks);
    const failed = results.find((result) => result.status === 'rejected');
    if (failed) throw failed.reason;

    return { id, kind: 'image', width: fullWidth, height: fullHeight };
  } catch (error) {
    await Promise.all(createdFiles.map((file) => safeRemove(file)));
    throw error;
  }
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(ffmpegPath, args, { windowsHide: true });
    let stderr = '';
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      if (stderr.length > 30000) stderr = stderr.slice(-30000);
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`ffmpeg fehlgeschlagen (Code ${code}): ${stderr.slice(-1200)}`));
      }
    });
  });
}

export async function processGif(inputPath) {
  assertFfmpeg();
  const id = newId('g');
  const createdFiles = [];
  const mp4Path = path.join(VIDEO_DIR, `${id}.mp4`);
  const webmPath = path.join(VIDEO_DIR, `${id}.webm`);
  const posterPath = path.join(VIDEO_DIR, `${id}-poster.webp`);

  try {
    await fsp.mkdir(VIDEO_DIR, { recursive: true });
    const meta = await sharp(inputPath, { animated: false, failOn: 'none' }).metadata();
    if (!meta.width || !meta.height) throw new Error('GIF konnte nicht gelesen werden.');

    const width = meta.width - (meta.width % 2);
    const height = meta.height - (meta.height % 2);
    if (width < 2 || height < 2) throw new Error('GIF ist zu klein.');

    await sharp(inputPath, { animated: false, failOn: 'none' })
      .resize(width, height, { fit: 'fill' })
      .flatten({ background: '#000000' })
      .toColourspace('srgb')
      .webp({ quality: 78, effort: 4 })
      .toFile(posterPath);
    createdFiles.push(posterPath);

    const filter = `scale=${width}:${height},format=yuv420p`;

    await runFfmpeg([
      '-y',
      '-i', inputPath,
      '-an',
      '-vf', filter,
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '25',
      '-preset', 'slow',
      '-movflags', '+faststart',
      mp4Path
    ]);
    createdFiles.push(mp4Path);

    await runFfmpeg([
      '-y',
      '-i', inputPath,
      '-an',
      '-vf', filter,
      '-c:v', 'libvpx-vp9',
      '-crf', '32',
      '-b:v', '0',
      '-row-mt', '1',
      webmPath
    ]);
    createdFiles.push(webmPath);

    return { id, kind: 'video', width, height };
  } catch (error) {
    await Promise.all(createdFiles.map((file) => safeRemove(file)));
    throw error;
  }
}

export async function processUpload(buffer, filename) {
  const ext = extOf(filename);
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    const error = new Error('Nicht unterstützter Dateityp. Erlaubt: JPG, PNG, WebP, AVIF, GIF.');
    error.status = 400;
    throw error;
  }
  if (!buffer || !buffer.length) {
    const error = new Error('Die Datei ist leer.');
    error.status = 400;
    throw error;
  }

  const tempDir = path.join(os.tmpdir(), 'agnes-foto-admin');
  await fsp.mkdir(tempDir, { recursive: true });
  const tempPath = path.join(tempDir, `${crypto.randomUUID()}${ext}`);
  await fsp.writeFile(tempPath, buffer);
  try {
    if (ext === '.gif') {
      return await processGif(tempPath);
    }
    return await processImage(tempPath);
  } finally {
    await safeRemove(tempPath);
  }
}

export async function removeItemAssets(item) {
  if (!item || !item.id) return;
  if (item.kind === 'video') {
    await Promise.all([
      fsp.rm(path.join(VIDEO_DIR, `${item.id}.webm`), { force: true }),
      fsp.rm(path.join(VIDEO_DIR, `${item.id}.mp4`), { force: true }),
      fsp.rm(path.join(VIDEO_DIR, `${item.id}-poster.webp`), { force: true })
    ]);
    return;
  }

  await fsp.rm(path.join(IMG_DIR, `${item.id}.jpg`), { force: true });
  if (!fs.existsSync(RESPONSIVE_DIR)) return;
  const prefix = `${item.id}-`;
  const names = await fsp.readdir(RESPONSIVE_DIR);
  const matching = names.filter((name) => {
    if (!name.startsWith(prefix)) return false;
    return /\.(avif|webp)$/.test(name) && /^\d+\.(avif|webp)$/.test(name.slice(prefix.length));
  });
  await Promise.all(
    matching.map((name) => fsp.rm(path.join(RESPONSIVE_DIR, name), { force: true }))
  );
}
