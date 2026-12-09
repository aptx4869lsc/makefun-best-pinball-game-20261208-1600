// Best Pinball Game entry (Node 22, standard library only): a browser pinball game.
// The game lives in game/ as plain static files (index.html + ES modules, no library, no
// network request). This program copies game/ from beside this file to the output directory
// and writes dossier.json with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output.
import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = resolve(fileURLToPath(new URL('.', import.meta.url)));
const gameDir = join(here, 'game');
const outDir = resolve(process.env.MAKFUN_OUTPUT_DIR || process.env.MAKEFUN_OUTPUT_DIR || '/output');

if (!existsSync(gameDir)) {
  console.error(`game directory not found at ${gameDir}`);
  process.exit(1);
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// Copy the game tree first: mkdir the destination so nested directories such as
// game/src/ are created before cpSync fills them, then copy recursively.
mkdirSync(join(outDir, 'game'), { recursive: true });
cpSync(gameDir, join(outDir, 'game'), { recursive: true });

// Copy the screenshot scenes beside the game so the dossier can reference them.
cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true, force: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`wrote ${join(outDir, 'dossier.json')}`);
