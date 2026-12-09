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
const gameDir = resolve(here, 'game');
const shotsDir = resolve(here, 'screenshots');
const outDir = resolve(process.env.MAKFUN_OUTPUT_DIR || process.env.MAKEFUN_OUTPUT_DIR || '/output');

function main() {
  if (!existsSync(gameDir)) throw new Error(`game/ not found at ${gameDir}`);

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  // Copy the game tree first: create the destination directory explicitly so cpSync
  // recurses into game/src/ and every subdirectory, not just the top-level files.
  const gameOut = join(outDir, 'game');
  mkdirSync(gameOut, { recursive: true });
  cpSync(gameDir, gameOut, { recursive: true });

  // Copy the screenshot scenes beside the game so the dossier can reference them.
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true, force: true });
  }

  const configPath = join(gameOut, 'config.js');
  if (!existsSync(configPath)) throw new Error(`game/config.js missing after copy: ${configPath}`);

  const srcDir = join(gameOut, 'src');
  if (!existsSync(srcDir)) throw new Error(`game/src/ missing after copy: ${srcDir}`);

  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);

  console.log(`wrote ${join(outDir, 'dossier.json')}`);
}

main();
