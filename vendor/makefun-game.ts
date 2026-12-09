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

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export function buildDossier(outDir: string, opts: DossierOptions): string {
  const gameDir = join(outDir, 'game');
  const shotsDir = join(outDir, 'screenshots');
  const files = listFiles(gameDir);
  const bytes = files.reduce((sum, f) => sum + statSync(f).size, 0);
  const screenshots = listFiles(shotsDir).filter((f) => f.endsWith('.jpg')).slice(0, opts.screenshots.max);
  const dossier = {
    game: 'Neon Pinball',
    files: files.length,
    bytes,
    screenshots: screenshots.length,
    limits: opts,
  };
  return JSON.stringify(dossier, null, 2);
}

function listFiles(dir: string): string[] {
  try {
    return readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((d) => d.isFile())
      .map((d) => join(dir, d.name));
  } catch {
    return [];
  }
}
