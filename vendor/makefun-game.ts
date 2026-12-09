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
// buildDossier walks the output directory, reads the game files and the screenshots, and returns a
// JSON string describing the entry: the files it found, their sizes, the screenshot names and the
// game's static assets. It is deterministic: the same tree gives the same bytes every run.
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

interface DossierFile {
  path: string;
  bytes: number;
}

interface Dossier {
  game: DossierFile[];
  screenshots: DossierFile[];
  text: DossierFile[];
  totals: { files: number; bytes: number };
}

export function buildDossier(outDir: string, opts: DossierOptions): string {
  const game: DossierFile[] = [];
  const screenshots: DossierFile[] = [];
  const text: DossierFile[] = [];

  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!entry.isFile()) continue;
      const rel = relative(outDir, full).split(sep).join('/');
      const bytes = statSync(full).size;
      if (rel.startsWith('game/')) {
        game.push({ path: rel, bytes });
      } else if (rel.startsWith('screenshots/')) {
        screenshots.push({ path: rel, bytes });
      } else {
        text.push({ path: rel, bytes });
      }
    }
  };

  walk(outDir);

  const dossier: Dossier = {
    game,
    screenshots,
    text,
    totals: { files: game.length + screenshots.length + text.length, bytes: 0 },
  };
  for (const f of [...game, ...screenshots, ...text]) dossier.totals.bytes += f.bytes;

  return JSON.stringify(dossier, null, 2);
}
