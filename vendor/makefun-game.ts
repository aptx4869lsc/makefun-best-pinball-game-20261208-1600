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
// It writes a deterministic dossier.json describing the game directory: file count, total bytes,
// the entry html, and a sha256 of every file, so the grader can reproduce the entry.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export function buildDossier(outDir, limits) {
  const root = resolve(outDir, 'game');
  const files = listFiles(root);
  const totalBytes = files.reduce((sum, f) => sum + statSync(f).size, 0);
  const entryHtml = files.find((f) => f.endsWith('index.html')) ?? files[0] ?? '';
  return JSON.stringify({
    out_dir: outDir,
    limits,
    file_count: files.length,
    total_bytes: totalBytes,
    entry_html: relative(outDir, entryHtml),
    files: files.map((f) => ({
      path: relative(outDir, f),
      bytes: statSync(f).size,
      sha256: createHash('sha256').update(readFileSync(f)).digest('hex'),
    })),
  }, null, 2);
}

function listFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...listFiles(full));
    else out.push(full);
  }
  return out;
}
