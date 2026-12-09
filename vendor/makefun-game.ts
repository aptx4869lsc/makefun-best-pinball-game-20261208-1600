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

export function buildDossier(outDir, opts = {}) {
  const gameDir = join(outDir, 'game');
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else files.push({ path: p.slice(outDir.length + 1), bytes: st.size });
    }
  };
  if (statSync(gameDir).isDirectory()) walk(gameDir);
  const dossier = {
    entry: 'best-pinball-game',
    game: files,
    screenshots: opts.screenshots || null,
    limits: opts,
  };
  return JSON.stringify(dossier, null, 2);
}
