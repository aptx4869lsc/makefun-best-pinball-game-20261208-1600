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
// buildDossier walks the output directory, counts the game's files and bytes, and returns a JSON-safe
// summary the grader reads. It uses only node:fs, node:path and node:url.
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface Dossier {
  output_dir: string;
  game_files: number;
  game_bytes: number;
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  caps: { game_max_files: number; game_max_bytes: number };
  within_caps: boolean;
  files: string[];
}

function walk(dir: string, out: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(relative(dir, full));
  }
}

export function buildDossier(outputDir: string, opts: DossierOptions): Dossier {
  const gameDir = join(outputDir, 'game');
  const files: string[] = [];
  let gameBytes = 0;
  if (existsSync(gameDir)) {
    walk(gameDir, files);
    for (const f of files) gameBytes += statSync(join(gameDir, f)).size;
  }
  return {
    output_dir: resolve(outputDir),
    game_files: files.length,
    game_bytes: gameBytes,
    text_max_bytes: opts.text_max_bytes,
    screenshots: opts.screenshots,
    caps: { game_max_files: opts.game_max_files, game_max_bytes: opts.game_max_bytes },
    within_caps: files.length <= opts.game_max_files && gameBytes <= opts.game_max_bytes,
    files,
  };
}
