import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ADMIN_DIR = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
export const ROOT_DIR = path.resolve(ADMIN_DIR, '../..');
export const SITE_DIR = path.join(ROOT_DIR, 'site');
export const MANIFEST_PATH = path.join(ADMIN_DIR, 'content.json');
export const IMG_DIR = path.join(SITE_DIR, 'assets', 'img');
export const RESPONSIVE_DIR = path.join(IMG_DIR, 'responsive');
export const VIDEO_DIR = path.join(SITE_DIR, 'assets', 'video');
export const INDEX_PATH = path.join(SITE_DIR, 'index.html');

export const IMAGE_WIDTHS = [480, 800, 1200, 1600];
export const MAX_FULL_WIDTH = 2000;
export const DEFAULT_ALT = 'Foto der Jam Session Agnes Klause';
export const DEFAULT_VIDEO_ALT = 'Video der Jam Session Agnes Klause';

export const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);
