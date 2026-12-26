import fs from 'node:fs/promises';
import path from 'node:path';
import { MANIFEST_PATH } from './config.mjs';

export async function readManifest() {
  const raw = await fs.readFile(MANIFEST_PATH, 'utf8');
  return JSON.parse(raw);
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function atomicWrite(filePath, data) {
  const tempPath = `${filePath}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await fs.writeFile(tempPath, data);

  const retryCodes = new Set(['EPERM', 'EACCES', 'EBUSY']);
  let lastError = null;
  for (let attempt = 0; attempt < 12; attempt++) {
    try {
      await fs.rename(tempPath, filePath);
      return;
    } catch (error) {
      lastError = error;
      if (!retryCodes.has(error.code)) break;
      await delay(40 * (attempt + 1));
    }
  }

  // Windows kann das Ersetzen per rename kurzfristig blockieren (z. B. Virenscanner/Indexer).
  try {
    await fs.writeFile(filePath, data);
    await fs.rm(tempPath, { force: true });
  } catch (fallbackError) {
    await fs.rm(tempPath, { force: true }).catch(() => {});
    throw lastError || fallbackError;
  }
}

export async function writeManifest(manifest) {
  await atomicWrite(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
}
