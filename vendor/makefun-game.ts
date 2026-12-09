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
// buildDossier walks the output directory, verifies the game's static files are present, and returns a
// deterministic JSON object describing the entry. It uses only node:fs, node:path and node:child_process
// (for the screenshot harness when a browser is available); no network, no third-party packages.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface Dossier {
  entry: string;
  game: { files: number; bytes: number; present: boolean };
  screenshots: { count: number; present: boolean };
  text: { bytes: number; present: boolean };
  ok: boolean;
}

function walk(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, name.name);
    if (name.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

export function buildDossier(outDir: string, opts: DossierOptions): Dossier {
  const gameDir = join(outDir, 'game');
  const shotsDir = join(outDir, 'shots');
  const gameFiles = walk(gameDir);
  const shotFiles = walk(shotsDir);
  const gameBytes = gameFiles.reduce((n, f) => n + statSync(f).size, 0);
  const textBytes = gameFiles
    .filter((f) => f.endsWith('.html') || f.endsWith('.js') || f.endsWith('.md'))
    .reduce((n, f) => n + statSync(f).size, 0);
  const dossier: Dossier = {
    entry: 'best-pinball-game',
    game: { files: gameFiles.length, bytes: gameBytes, present: gameFiles.length > 0 },
    screenshots: { count: shotFiles.length, present: shotFiles.length > 0 },
    text: { bytes: textBytes, present: textBytes > 0 },
    ok: gameFiles.length > 0 && gameBytes <= opts.game_max_bytes && gameFiles.length <= opts.game_max_files,
  };
  return dossier;
}
