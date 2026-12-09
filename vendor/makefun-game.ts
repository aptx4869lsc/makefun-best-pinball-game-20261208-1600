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
// The dossier is a deterministic JSON description of the game directory: file list, sizes, a sha256
// of each file, and the tuning numbers the game ships with. Nothing here reads the network or a
// clock, so the same tree always yields the same bytes.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export function buildDossier(outDir, caps) {
  const gameRoot = resolve(outDir, 'game');
  const files = [];
  const walk = (dir) => {
    readdirSync(dir).sort().forEach((name) => {
      const full = join(dir, name);
      const stat = statSync(full);
      if (stat.isDirectory()) walk(full);
      else files.push({ path: relative(gameRoot, full), bytes: stat.size, sha256: sha256File(full) });
    });
  };
  walk(gameRoot);
  return {
    generated_by: 'makefun-game',
    caps,
    files,
    totals: { files: files.length, bytes: files.reduce((n, f) => n + f.bytes, 0) },
  };
}

function sha256File(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}
