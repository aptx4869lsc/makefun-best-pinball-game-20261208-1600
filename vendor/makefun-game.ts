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
// buildDossier walks the game directory, checks the caps, and returns the dossier JSON text.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export function buildDossier(gameDir: string, opts: DossierOptions): string {
  const files: string[] = [];
  let total = 0;
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else {
        const size = statSync(p).size;
        total += size;
        files.push(`${p.slice(gameDir.length + 1)}:${size}`);
      }
    }
  };
  walk(gameDir);
  if (files.length > opts.game_max_files) throw new Error(`too many game files: ${files.length}`);
  if (total > opts.game_max_bytes) throw new Error(`game too large: ${total}`);
  const dossier = {
    game_dir: gameDir,
    files,
    bytes: total,
    caps: opts,
    generated: 'dossier',
  };
  return JSON.stringify(dossier, null, 2);
}
