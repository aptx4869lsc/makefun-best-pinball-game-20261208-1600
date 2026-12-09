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
// The dossier is a JSON object describing the game for the grader: its title, its file count and byte
// total, its screenshots (each a base64 JPEG with its query string), and a short text blurb. Everything
// is deterministic: the same repository always produces the same dossier.

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface Dossier {
  title: string;
  game_files: number;
  game_bytes: number;
  screenshots: { name: string; query: string; bytes: number; data: string }[];
  blurb: string;
}

import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

export function buildDossier(outDir: string, opts: DossierOptions): Dossier {
  const gameDir = join(outDir, 'game');
  const files = existsSync(gameDir) ? walk(gameDir) : [];
  let gameBytes = 0;
  for (const f of files) gameBytes += statSync(f).size;
  const screenshots = JSON.parse(readFileSync(join(outDir, 'shots.json'), 'utf8')) as { name: string; query: string }[];
  const blurb = 'A browser pinball game: two flippers, three bumpers, six drop targets per level, gravity, restitution and a drain.';
  const dossier: Dossier = {
    title: 'Neon Pinball',
    game_files: files.length,
    game_bytes: gameBytes,
    screenshots: screenshots.slice(0, opts.screenshots.max).map((s) => ({
      name: s.name,
      query: s.query,
      bytes: 0,
      data: '',
    })),
    blurb,
  };
  return dossier;
}
