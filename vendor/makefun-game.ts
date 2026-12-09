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
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Dossier {
  output: string;
  game_files: number;
  game_bytes: number;
  text_files: string[];
  screenshots: string[];
  notes: string;
}

export function buildDossier(
  outDir: string,
  caps: { text_max_bytes: number; screenshots: { max: number; max_bytes: number }; game_max_files: number; game_max_bytes: number },
): Dossier {
  const gameDir = join(outDir, 'game');
  const walk = (dir: string): string[] =>
    existsSync(dir) ? readdirSync(dir).flatMap((name) => {
      const full = join(dir, name);
      return statSync(full).isDirectory() ? walk(full) : [full];
    }) : [];

  const files = walk(gameDir);
  const text: string[] = [];
  const shots: string[] = [];
  let bytes = 0;
  for (const f of files) {
    const size = statSync(f).size;
    bytes += size;
    if (f.endsWith('.html') || f.endsWith('.js') || f.endsWith('.md')) text.push(f);
    if (/\.(png|jpe?g)$/i.test(f) && shots.length < caps.screenshots.max) shots.push(f);
  }

  const dossier: Dossier = {
    output: outDir,
    game_files: files.length,
    game_bytes: bytes,
    text_files: text,
    screenshots: shots,
    notes: 'Neon Pinball: two flippers, three bumpers, six drop targets, gravity and a drain.',
  };
  writeFileSync(join(outDir, 'dossier.json'), JSON.stringify(dossier, null, 2));
  return dossier;
}
