import { spawn } from 'node:child_process';
import { ROOT_DIR } from './config.mjs';

const GIT_TIMEOUT_MS = 120000;

export function runGit(args) {
  return new Promise((resolve) => {
    const child = spawn('git', args, {
      cwd: ROOT_DIR,
      windowsHide: true,
      env: {
        ...process.env,
        GIT_TERMINAL_PROMPT: '0',
        GCM_INTERACTIVE: 'never'
      }
    });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, GIT_TIMEOUT_MS);

    child.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
    child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    child.on('error', (error) => {
      clearTimeout(timer);
      resolve({ code: 1, stdout, stderr: `${stderr}${error.message}` });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (timedOut) {
        resolve({ code: 1, stdout, stderr: `${stderr}\nZeitüberschreitung bei git ${args.join(' ')}`.trim() });
      } else {
        resolve({ code: code == null ? 1 : code, stdout, stderr });
      }
    });
  });
}

export async function getGitInfo(managedPaths) {
  const status = await runGit(['status', '--porcelain', '--', ...managedPaths]);
  const dirty = status.code === 0 && status.stdout.trim().length > 0;

  const branchResult = await runGit(['rev-parse', '--abbrev-ref', 'HEAD']);
  const branch = branchResult.code === 0 ? branchResult.stdout.trim() : '';

  let ahead = 0;
  const refs = ['@{u}'];
  if (branch && branch !== 'HEAD') refs.push(`origin/${branch}`);
  for (const ref of refs) {
    const aheadResult = await runGit(['rev-list', '--count', `${ref}..HEAD`]);
    if (aheadResult.code === 0) {
      const parsed = Number.parseInt(aheadResult.stdout.trim(), 10);
      if (Number.isFinite(parsed)) ahead = parsed;
      break;
    }
  }
  return { dirty, ahead, branch };
}

export async function getRemoteUrl(remote = 'origin') {
  const result = await runGit(['remote', 'get-url', remote]);
  return result.code === 0 ? result.stdout.trim() : '';
}

const AUTH_PATTERNS = [
  /Authentication failed/i,
  /could not read Username/i,
  /could not read Password/i,
  /terminal prompts disabled/i,
  /Permission to .+ denied/i,
  /Invalid username or password/i,
  /Support for password authentication was removed/i,
  /HTTP Basic: Access denied/i,
  /The requested URL returned error: 40[134]/i,
  /Permission denied \(publickey\)/i,
  /Host key verification failed/i,
  /Repository not found/i,
  /repository .* not found/i,
  /Please make sure you have the correct access rights/i,
  /access denied/i
];

const IDENTITY_PATTERNS = [
  /Please tell me who you are/i,
  /Author identity unknown/i,
  /Committer identity unknown/i,
  /unable to auto-detect email address/i,
  /empty ident name/i
];

const NON_FAST_FORWARD_PATTERNS = [
  /\[rejected\]/i,
  /non-fast-forward/i,
  /fetch first/i,
  /failed to push some refs/i,
  /Updates were rejected because/i,
  /tip of your current branch is behind/i
];

const NETWORK_PATTERNS = [
  /Could not resolve host/i,
  /Failed to connect/i,
  /Connection timed out/i,
  /Operation timed out/i,
  /Network is unreachable/i,
  /Connection refused/i,
  /SSL certificate problem/i,
  /TLS connection was non-properly terminated/i,
  /early EOF/i,
  /The requested URL returned error: 5\d\d/i
];

export function classifyGitError(text) {
  const output = String(text || '');
  if (IDENTITY_PATTERNS.some((pattern) => pattern.test(output))) return 'identity';
  if (AUTH_PATTERNS.some((pattern) => pattern.test(output))) return 'auth';
  if (NON_FAST_FORWARD_PATTERNS.some((pattern) => pattern.test(output))) return 'non-fast-forward';
  if (NETWORK_PATTERNS.some((pattern) => pattern.test(output))) return 'network';
  return 'unknown';
}

export function authHelpMessage({ committed, remoteUrl }) {
  const isSsh = /^(git@|ssh:\/\/)/i.test(remoteUrl || '');
  const steps = [];
  if (isSsh) {
    steps.push('SSH-Zugang zu GitHub prüfen: `ssh -T git@github.com` im Terminal ausführen und den SSH-Schlüssel im GitHub-Konto hinterlegen.');
    steps.push('Falls du kein SSH nutzt, den Remote auf HTTPS umstellen (z. B. `git remote set-url origin https://github.com/Emaulel/Jam-Session-Agnes-Klause.git`).');
  } else {
    steps.push('In PowerShell bzw. der Eingabeaufforderung im Projektordner `git push origin main` ausführen und die GitHub-Anmeldung im Browser bzw. Git Credential Manager abschließen.');
    steps.push('Falls keine Anmeldung erscheint: GitHub CLI installieren und `gh auth login` ausführen oder einen GitHub Personal Access Token als Passwort bei `git push` verwenden.');
  }
  steps.push('Mit `git remote -v` die Remote-URL prüfen und sicherstellen, dass der angemeldete GitHub-Account Schreibrechte auf dieses Repository hat.');
  steps.push(committed
    ? 'Danach in der Foto-Verwaltung erneut auf „Veröffentlichen“ klicken – der Commit ist lokal vorhanden und wird dann nur noch gepusht.'
    : 'Danach in der Foto-Verwaltung erneut auf „Veröffentlichen“ klicken – deine Änderungen sind noch lokal vorhanden.');

  const status = committed
    ? 'Deine Änderungen sind lokal bereits committet, aber noch nicht auf GitHub.'
    : 'Es wurde noch nichts committet oder gepusht; deine Änderungen bleiben lokal erhalten.';
  const remote = remoteUrl ? ` Remote: ${remoteUrl}.` : '';
  return `GitHub-Anmeldung fehlgeschlagen: ${status}${remote} So behebst du das: ${steps.map((step, index) => `${index + 1}. ${step}`).join(' ')}`;
}

export function identityHelpMessage() {
  return [
    'Git-Commit fehlgeschlagen: In Git sind kein Name und keine E-Mail-Adresse hinterlegt.',
    'Führe im Projektordner aus:',
    '`git config --global user.name "Dein Name"`',
    'und',
    '`git config --global user.email "deine@email.de"`.',
    'Danach erneut auf „Veröffentlichen“ klicken – deine Änderungen bleiben lokal erhalten.'
  ].join(' ');
}

export function networkHelpMessage() {
  return [
    'GitHub ist nicht erreichbar bzw. die Netzwerkverbindung ist fehlgeschlagen.',
    'Prüfe die Internetverbindung, Proxy-Einstellungen und mit `git remote -v` die Remote-URL',
    'und versuche es danach erneut. Deine Änderungen bleiben lokal erhalten.'
  ].join(' ');
}
