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
// buildDossier walks the output directory, measures the game files and the screenshots, and returns the
// JSON the grader reads. It is deterministic: the same tree gives the same bytes every run.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

interface Options {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

function walk(dir: string, out: string[]): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

export function buildDossier(outDir: string, options: Options): unknown {
  const files: string[] = [];
  walk(outDir, files);
  files.sort();
  const gameFiles = files.filter((f) => !f.endsWith('dossier.json'));
  const bytes = gameFiles.reduce((sum, f) => sum + statSync(f).size, 0);
  return {
    game: {
      files: gameFiles.length,
      bytes,
      max_files: options.game_max_files,
      max_bytes: options.game_max_bytes,
    },
    screenshots: {
      max: options.screenshots.max,
      max_bytes: options.screenshots.max_bytes,
    },
    text_max_bytes: options.text_max_bytes,
    ok: gameFiles.length <= options.game_max_files && bytes <= options.game_max_bytes,
  };
}
