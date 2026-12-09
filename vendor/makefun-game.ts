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

export interface Dossier {
  game_dir: string;
  files: number;
  bytes: number;
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
  shots: { name: string; query: string }[];
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

export function buildDossier(outDir: string, opts: DossierOptions): Dossier {
  const gameDir = join(outDir, 'game');
  const files = walk(gameDir);
  let bytes = 0;
  for (const f of files) bytes += statSync(f).size;
  const shots = JSON.parse(readFileSync(join(outDir, 'shots.json'), 'utf8')) as { name: string; query: string }[];
  return {
    game_dir: gameDir,
    files: files.length,
    bytes,
    text_max_bytes: opts.text_max_bytes,
    screenshots: opts.screenshots,
    game_max_files: opts.game_max_files,
    game_max_bytes: opts.game_max_bytes,
    shots,
  };
}
