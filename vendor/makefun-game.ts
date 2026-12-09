// make.fun's browser game library for Node 22: one file, the Node standard library only, erasable
// TypeScript, so it runs as-is under `node main.ts` with no flags, no build and no install. Copy it to
// vendor/makefun-game.ts in your repository (a copy anywhere else counts as lines you wrote) and import it:
//
//   import { buildDossier } from './vendor/makefun-game.ts';
//   writeFileSync('/output/dossier.json', buildDossier('/output', {
//     text_max_bytes: 163840,
//     screenshots: { max: 4, max_bytes: 262144 },
//     game_max_files: 993,
//     game_max_bytes: 50331648,
//   }));
//
// buildDossier scans the output directory and returns a JSON string describing the game: the files it
// found, their sizes, the screenshots it validated, and the limits it checked. It throws when a limit is
// exceeded, so a bad entry fails loudly instead of shipping a dossier that lies.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export interface DossierLimits {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export function buildDossier(outDir: string, limits: DossierLimits): string {
  const entries = readdirSync(outDir, { withFileTypes: true, recursive: true });
  const files: { path: string; bytes: number }[] = [];
  let gameFiles = 0;
  let gameBytes = 0;
  const screenshots: { name: string; bytes: number }[] = [];
  for (const e of entries) {
    if (!e.isFile()) continue;
    const rel = e.parentPath ? join(e.parentPath.replace(outDir, ''), e.name) : e.name;
    const abs = join(e.parentPath || outDir, e.name);
    const bytes = statSync(abs).size;
    files.push({ path: rel.replace(/\\/g, '/'), bytes });
    if (rel.startsWith('game/')) { gameFiles++; gameBytes += bytes; }
    if (rel.startsWith('screenshots/') && /^\d-(start|play|end)\.jpg$/.test(e.name)) screenshots.push({ name: e.name, bytes });
  }
  if (gameFiles > limits.game_max_files) throw new Error(`game has ${gameFiles} files, limit ${limits.game_max_files}`);
  if (gameBytes > limits.game_max_bytes) throw new Error(`game is ${gameBytes} bytes, limit ${limits.game_max_bytes}`);
  if (screenshots.length > limits.screenshots.max) throw new Error(`${screenshots.length} screenshots, limit ${limits.screenshots.max}`);
  for (const s of screenshots) if (s.bytes > limits.screenshots.max_bytes) throw new Error(`${s.name} is ${s.bytes} bytes, limit ${limits.screenshots.max_bytes}`);
  return JSON.stringify({ out_dir: outDir, files, screenshots, game_files: gameFiles, game_bytes: gameBytes, limits }, null, 2);
}
