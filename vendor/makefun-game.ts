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
// buildDossier walks the output directory, measures the game files and the screenshots, and returns a
// JSON-serialisable object the entry writes to /output/dossier.json. It is deterministic: the same
// tree always yields the same object.

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface Dossier {
  ok: boolean;
  game_files: number;
  game_bytes: number;
  screenshot_files: number;
  screenshot_bytes: number;
  text_bytes: number;
  over_cap: string[];
}

import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir: string, out: string[]): void {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
}

export function buildDossier(outDir: string, opts: DossierOptions): Dossier {
  const files: string[] = [];
  walk(outDir, files);
  let gameFiles = 0;
  let gameBytes = 0;
  let shotFiles = 0;
  let shotBytes = 0;
  let textBytes = 0;
  const overCap: string[] = [];
  for (const f of files) {
    const stat = statSync(f);
    const rel = f.slice(outDir.length + 1);
    if (rel.startsWith('game/')) {
      gameFiles += 1;
      gameBytes += stat.size;
      if (stat.size > opts.game_max_bytes) overCap.push(rel);
    } else if (rel.startsWith('shots/')) {
      shotFiles += 1;
      shotBytes += stat.size;
      if (stat.size > opts.screenshots.max_bytes) overCap.push(rel);
    } else if (rel.endsWith('.json') || rel.endsWith('.md')) {
      textBytes += stat.size;
      if (stat.size > opts.text_max_bytes) overCap.push(rel);
    }
  }
  if (gameFiles > opts.game_max_files) overCap.push('game:too_many_files');
  if (gameBytes > opts.game_max_bytes) overCap.push('game:too_many_bytes');
  if (shotFiles > opts.screenshots.max) overCap.push('shots:too_many');
  return {
    ok: overCap.length === 0,
    game_files: gameFiles,
    game_bytes: gameBytes,
    screenshot_files: shotFiles,
    screenshot_bytes: shotBytes,
    text_bytes: textBytes,
    over_cap: overCap,
  };
}
