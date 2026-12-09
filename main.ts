// Best Pinball Game entry (Node 22, standard library only): a browser pinball game.
// The game lives in game/ as plain static files (index.html + ES modules, no library, no
// network request). This program copies game/ and screenshots/ from beside this file to the
// output directory and writes dossier.json with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output.
import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = resolve(fileURLToPath(new URL('.', import.meta.url)));
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

if (!existsSync(gameDir)) throw new Error(`game directory not found: ${gameDir}`);
if (!existsSync(shotsDir)) throw new Error(`screenshots directory not found: ${shotsDir}`);

mkdirSync(outDir, { recursive: true });
rmSync(join(outDir, 'game'), { recursive: true, force: true });
rmSync(join(outDir, 'screenshots'), { recursive: true, force: true });
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true, force: true });

writeFileSync(
  join(outDir, 'dossier.json'),
  JSON.stringify(
    buildDossier(outDir, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
    }),
    null,
    2,
  ),
);
