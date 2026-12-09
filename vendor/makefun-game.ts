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
// buildDossier walks the game directory, records every file's size and sha256, and returns the
// JSON the grader reads. Deterministic: no clock, no randomness, no network.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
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
  game: { files: DossierFile[]; total_bytes: number; file_count: number };
  limits: DossierOptions;
  ok: boolean;
}

function walk(dir: string, base: string, out: DossierFile[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) walk(abs, base, out);
    else if (entry.isFile()) {
      const buf = readFileSync(abs);
      out.push({
        path: relative(base, abs).split('\\').join('/'),
        bytes: buf.length,
        sha256: createHash('sha256').update(buf).digest('hex'),
      });
    }
  }
}

export function buildDossier(outputDir: string, limits: DossierOptions): Dossier {
  const gameDir = resolve(outputDir, 'game');
  const files: DossierFile[] = [];
  walk(gameDir, gameDir, files);
  files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const total_bytes = files.reduce((sum, f) => sum + f.bytes, 0);
  return {
    game: { files, total_bytes, file_count: files.length },
    limits,
    ok: files.length <= limits.game_max_files && total_bytes <= limits.game_max_bytes,
  };
}
