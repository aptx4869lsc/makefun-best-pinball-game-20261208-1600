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
// buildDossier walks the game directory, records every file's size and sha256, and returns the JSON
// the grader reads. It uses node:crypto and node:fs only, and it is deterministic: the same tree
// always yields the same bytes.
import { createHash } from 'node:crypto';
import { readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface DossierFile {
  path: string;
  bytes: number;
  sha256: string;
}

export interface Dossier {
  game_dir: string;
  files: DossierFile[];
  total_bytes: number;
  file_count: number;
  limits: DossierOptions;
  ok: boolean;
}

function walk(dir: string, out: string[]): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

export function buildDossier(gameDir: string, limits: DossierOptions): Dossier {
  const root = resolve(gameDir);
  const paths = walk(root, []).sort();
  const files: DossierFile[] = paths.map((p) => {
    const stat = statSync(p);
    const buf = readFileSync(p);
    return {
      path: relative(root, p).split('\\').join('/'),
      bytes: stat.size,
      sha256: createHash('sha256').update(buf).digest('hex'),
    };
  });
  const total_bytes = files.reduce((n, f) => n + f.bytes, 0);
  return {
    game_dir: root,
    files,
    total_bytes,
    file_count: files.length,
    limits,
    ok:
      files.length <= limits.game_max_files &&
      total_bytes <= limits.game_max_bytes,
  };
}

import { readFileSync } from 'node:fs';
