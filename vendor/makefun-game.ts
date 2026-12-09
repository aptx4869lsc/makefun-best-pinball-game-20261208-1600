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
// It walks the game directory, counts files and bytes, and returns a JSON-serialisable dossier.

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
  ok: boolean;
}

import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir: string, out: { path: string; bytes: number }[] = []): { path: string; bytes: number }[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push({ path: full, bytes: statSync(full).size });
  }
  return out;
}

export function buildDossier(gameDir: string, opts: DossierOptions): Dossier {
  const files = walk(gameDir);
  const bytes = files.reduce((s, f) => s + f.bytes, 0);
  return {
    game_dir: gameDir,
    files: files.length,
    bytes,
    text_max_bytes: opts.text_max_bytes,
    screenshots: opts.screenshots,
    game_max_files: opts.game_max_files,
    game_max_bytes: opts.game_max_bytes,
    ok: files.length <= opts.game_max_files && bytes <= opts.game_max_bytes,
  };
}
