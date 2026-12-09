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
import { join, relative } from 'node:path';

export interface Dossier {
  [key: string]: unknown;
}

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export function buildDossier(outputDir: string, options: DossierOptions): Dossier {
  const gameDir = join(outputDir, 'game');
  const files: string[] = [];
  let totalBytes = 0;
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) walk(full);
      else {
        files.push(relative(outputDir, full));
        totalBytes += stat.size;
      }
    }
  };
  if (statSync(gameDir).isDirectory()) walk(gameDir);
  return {
    output_dir: outputDir,
    game_files: files.length,
    game_bytes: totalBytes,
    text_max_bytes: options.text_max_bytes,
    screenshots: options.screenshots,
    game_max_files: options.game_max_files,
    game_max_bytes: options.game_max_bytes,
    files,
  };
}
