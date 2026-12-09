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

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export function buildDossier(outDir: string, opts: DossierOptions): string {
  const gameDir = join(outDir, 'game');
  const files = listFiles(gameDir);
  const totalBytes = files.reduce((sum, f) => sum + f.size, 0);
  const dossier = {
    game: 'Neon Pinball',
    engine: 'canvas2d',
    files: files.length,
    bytes: totalBytes,
    text_max_bytes: opts.text_max_bytes,
    screenshots: opts.screenshots,
    caps: { game_max_files: opts.game_max_files, game_max_bytes: opts.game_max_bytes },
    files_list: files.map((f) => f.path),
  };
  return JSON.stringify(dossier, null, 2);
}

function listFiles(dir: string): { path: string; size: number }[] {
  const out: { path: string; size: number }[] = [];
  const walk = (d: string) => {
    for (const entry of readdirSync(d)) {
      const full = join(d, entry);
      const st = statSync(full);
      if (st.isDirectory()) walk(full);
      else out.push({ path: full.slice(dir.length + 1), size: st.size });
    }
  };
  walk(dir);
  return out;
}
