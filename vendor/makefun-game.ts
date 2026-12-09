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
// buildDossier walks the output directory, reads the game files and the screenshots, and returns the
// dossier JSON the grader reads. It is deterministic: the same tree gives the same bytes.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface Dossier {
  game: { files: { path: string; bytes: number }[]; total_bytes: number };
  screenshots: { path: string; bytes: number }[];
  text_max_bytes: number;
}

function walk(dir: string, base: string, out: { path: string; bytes: number }[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, base, out);
    } else if (entry.isFile()) {
      out.push({ path: full.slice(base.length + 1), bytes: statSync(full).size });
    }
  }
}

export function buildDossier(outDir: string, opts: DossierOptions): string {
  const gameDir = join(outDir, 'game');
  const shotsDir = join(outDir, 'screenshots');
  const game: { path: string; bytes: number }[] = [];
  const screenshots: { path: string; bytes: number }[] = [];
  if (statSync(gameDir).isDirectory()) walk(gameDir, outDir, game);
  try {
    if (statSync(shotsDir).isDirectory()) walk(shotsDir, outDir, screenshots);
  } catch { /* no screenshots yet */ }
  game.sort((a, b) => (a.path < b.path ? -1 : 1));
  screenshots.sort((a, b) => (a.path < b.path ? -1 : 1));
  const dossier: Dossier = {
    game: { files: game, total_bytes: game.reduce((n, f) => n + f.bytes, 0) },
    screenshots,
    text_max_bytes: opts.text_max_bytes,
  };
  return JSON.stringify(dossier, null, 2);
}
