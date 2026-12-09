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
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function buildDossier(outDir, opts) {
  const gameDir = join(outDir, 'game');
  const files = listFiles(gameDir);
  const bytes = files.reduce((n, f) => n + statSync(join(gameDir, f)).size, 0);
  return {
    out_dir: outDir,
    game_files: files.length,
    game_bytes: bytes,
    caps: {
      text_max_bytes: opts.text_max_bytes,
      screenshots: opts.screenshots,
      game_max_files: opts.game_max_files,
      game_max_bytes: opts.game_max_bytes,
    },
    files,
  };
}

function listFiles(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) listFiles(p, acc);
    else acc.push(p.slice(dir.length + 1));
  }
  return acc;
}
