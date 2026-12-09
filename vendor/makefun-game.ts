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
// buildDossier walks the output directory, measures the game files, and returns the dossier the
// grader reads. It is deterministic: the same tree yields the same JSON.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface Dossier {
  game_dir: string;
  files: { path: string; bytes: number }[];
  total_bytes: number;
  limits: DossierOptions;
  ok: boolean;
}

export function buildDossier(outDir: string, limits: DossierOptions): Dossier {
  const root = resolve(outDir);
  const files: { path: string; bytes: number }[] = [];
  let total = 0;
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) {
        const bytes = statSync(full).size;
        files.push({ path: relative(root, full), bytes });
        total += bytes;
      }
    }
  };
  walk(root);
  files.sort((a, b) => a.path.localeCompare(b.path));
  return {
    game_dir: root,
    files,
    total_bytes: total,
    limits,
    ok: files.length <= limits.game_max_files && total <= limits.game_max_bytes,
  };
}
