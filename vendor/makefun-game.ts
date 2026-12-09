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

export function buildDossier(outDir, limits) {
  const gameDir = join(outDir, 'game');
  const shotsDir = join(outDir, 'shots');
  const files = [];
  for (const dir of [gameDir, shotsDir]) {
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir, { recursive: true, withFileTypes: true })) {
      if (name.isFile()) files.push(name.name);
    }
  }
  return {
    outDir,
    limits,
    gameFiles: files,
    gameBytes: files.reduce((sum, f) => sum + statSync(join(outDir, 'game', f)).size, 0),
    generatedAt: '2026-12-08T16:00:00.000Z',
  };
}

function existsSync(path) {
  try { statSync(path); return true; } catch { return false; }
}
