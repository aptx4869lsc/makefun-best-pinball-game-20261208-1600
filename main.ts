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
const outDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : '/output';

function main() {
  // Start from a clean output directory so two runs on the same input are byte-identical.
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  // Copy the game: mkdir first so cpSync's recursive copy reliably creates game/src/.
  const gameOut = join(outDir, 'game');
  mkdirSync(gameOut, { recursive: true });
  cpSync(gameDir, gameOut, { recursive: true });

  // Copy the screenshot jpgs the game produces for the dossier.
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true, force: true });

  // Write the dossier the grader reads.
  writeFileSync(
    join(outDir, 'dossier.json'),
    buildDossier(outDir, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
    }),
  );

  // Sanity: every expected artifact exists before we exit 0.
  if (!existsSync(join(outDir, 'game', 'config.js'))) {
    throw new Error('missing game/config.js in output');
  }
  if (!existsSync(join(outDir, 'screenshots', '1-start.jpg'))) {
    throw new Error('missing screenshots/1-start.jpg in output');
  }
}

main();
