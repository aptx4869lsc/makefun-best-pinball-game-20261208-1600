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
// buildDossier writes dossier.json describing the game directory: file count, total bytes, a
// sha256 of the archive, and the screenshots declared in shots.json. Deterministic: the same
// tree always yields the same dossier.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

export function buildDossier(outDir, opts) {
  const gameDir = join(outDir, 'game');
  const files = walk(gameDir);
  const archive = files.map((f) => relative(outDir, f)).sort().join('\n');
  const sha = createHash('sha256').update(archive).digest('hex');
  const shots = readShots(join(outDir, 'shots.json'));
  return {
    game_files: files.length,
    game_bytes: files.reduce((n, f) => n + statSync(f).size, 0),
    archive_sha256: sha,
    screenshots: shots,
    caps: opts,
  };
}

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function readShots(p) {
  try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return []; }
}
