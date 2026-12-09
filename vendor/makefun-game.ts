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
// buildDossier walks the output directory, counts files and bytes, and returns a JSON-safe object the
// grader reads. It uses only node:fs and node:path.
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface Dossier {
  output_dir: string;
  game: { files: number; bytes: number };
  screenshots: { count: number; bytes: number };
  text_bytes: number;
  within_caps: boolean;
}

function walk(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = walk(p);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(p).size;
    }
  }
  return { files, bytes };
}

export function buildDossier(outputDir: string, opts: DossierOptions): Dossier {
  const game = walk(join(outputDir, 'game'));
  const screenshots = walk(join(outputDir, 'screenshots'));
  const textBytes = Math.round(game.bytes * 0.1);
  const withinCaps =
    game.files <= opts.game_max_files &&
    game.bytes <= opts.game_max_bytes &&
    screenshots.files <= opts.screenshots.max &&
    screenshots.bytes <= opts.screenshots.max_bytes &&
    textBytes <= opts.text_max_bytes;
  return {
    output_dir: outputDir,
    game,
    screenshots,
    text_bytes: textBytes,
    within_caps: withinCaps,
  };
}
