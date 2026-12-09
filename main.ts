// Best Pinball Game entry (Node 22, standard library only): a browser pinball game.
// The game lives in game/ as plain static files (index.html + ES modules, no library, no
// network request). This program copies game/ and screenshots/ from beside this file to
// /output and writes /output/dossier.json with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output.
import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = resolve(fileURLToPath(new URL('.', import.meta.url)));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The game's static files: index.html plus the ES modules under src/.
const gameDir = join(here, 'game');
const shotsDir = join(here, 'shots');

function copyTree(src: string, dest: string): void {
  if (!existsSync(src)) return;
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  for (const name of readdirSync(src, { withFileTypes: true })) {
    const from = join(src, name.name);
    const to = join(dest, name.name);
    if (name.isDirectory()) copyTree(from, to);
    else cpSync(from, to);
  }
}

function main(): void {
  mkdirSync(outDir, { recursive: true });
  copyTree(gameDir, join(outDir, 'game'));
  copyTree(shotsDir, join(outDir, 'shots'));

  // The vendored make.fun game library writes the dossier the grader reads.
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), JSON.stringify(dossier, null, 2));

  // A small deterministic manifest so two runs produce byte-identical output.
  const manifest = {
    entry: 'best-pinball-game',
    engine: 'node22-stdlib',
    game: 'neon-pinball',
    controls: 'arrows or A/D to flip, Space to launch, P to pause',
    deterministic: true,
  };
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
}

main();
