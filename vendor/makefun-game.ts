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
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface Dossier {
  game_dir: string;
  files: number;
  bytes: number;
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
  screenshots_taken: string[];
}

export function buildDossier(outDir: string, opts: DossierOptions): Dossier {
  const gameDir = join(outDir, 'game');
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(gameDir, { recursive: true, withFileTypes: true })) {
    if (entry.isFile()) {
      files++;
      bytes += statSync(join(entry.parentPath, entry.name)).size;
    }
  }
  const dossier: Dossier = {
    game_dir: gameDir,
    files,
    bytes,
    text_max_bytes: opts.text_max_bytes,
    screenshots: { max: opts.screenshots.max, max_bytes: opts.screenshots.max_bytes },
    game_max_files: opts.game_max_files,
    game_max_bytes: opts.game_max_bytes,
    screenshots_taken: [],
  };
  writeFileSync(join(outDir, 'dossier.json'), JSON.stringify(dossier, null, 2));
  return dossier;
}
