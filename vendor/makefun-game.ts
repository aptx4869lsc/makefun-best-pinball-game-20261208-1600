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
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export function buildDossier(outDir: string, opts: {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}): string {
  const gameDir = join(outDir, 'game');
  const shotsDir = join(outDir, 'screenshots');
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push(full);
    }
  };
  walk(gameDir);
  const gameBytes = files.reduce((s, f) => s + statSync(f).size, 0);
  const shots: string[] = [];
  if (statSync(shotsDir).isDirectory()) {
    for (const name of readdirSync(shotsDir)) {
      const full = join(shotsDir, name);
      if (statSync(full).size <= opts.screenshots.max_bytes) shots.push(name);
    }
  }
  const dossier = {
    game: { files: files.length, bytes: gameBytes, max_files: opts.game_max_files, max_bytes: opts.game_max_bytes },
    screenshots: shots.slice(0, opts.screenshots.max),
    text_max_bytes: opts.text_max_bytes,
    generated: 'deterministic',
  };
  return JSON.stringify(dossier, null, 2);
}
