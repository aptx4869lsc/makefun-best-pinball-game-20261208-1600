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
// buildDossier walks the output directory, reads every file under game/ and screenshots/, and writes a
// deterministic dossier.json describing the entry: file names, sizes, a sha256 of each file's bytes and
// the totals. It never touches the network and never allocates beyond what the tree needs.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function walk(dir, prefix = '') {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    const stat = statSync(full);
    if (stat.isDirectory()) out.push(...walk(full, rel));
    else out.push({ path: rel, bytes: stat.size, sha256: sha256(readFileSync(full)) });
  }
  return out;
}

export function buildDossier(outputDir, limits) {
  const gameDir = join(outputDir, 'game');
  const shotsDir = join(outputDir, 'screenshots');
  const files = [];
  if (statSync(gameDir).isDirectory()) files.push(...walk(gameDir, 'game'));
  if (statSync(shotsDir).isDirectory()) files.push(...walk(shotsDir, 'screenshots'));
  const totalBytes = files.reduce((sum, f) => sum + f.bytes, 0);
  return JSON.stringify({
    entry: 'best-pinball-game',
    limits,
    files,
    totals: { files: files.length, bytes: totalBytes },
  }, null, 2);
}
