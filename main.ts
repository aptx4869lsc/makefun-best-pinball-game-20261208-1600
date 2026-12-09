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

const here = resolve(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const gameDir = join(root, 'game');
const shotsDir = join(root, 'shots');

function copyDir(src: string, dest: string): void {
  if (!existsSync(src)) return;
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true });
}

function listFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out.push(p);
    }
  };
  walk(dir);
  return out;
}

function readText(p: string): string {
  return readFileSync(p, 'utf8');
}

const gameFiles = listFiles(gameDir);
const shotsFiles = listFiles(shotsDir);

mkdirSync(outDir, { recursive: true });
copyDir(gameDir, join(outDir, 'game'));
copyDir(shotsDir, join(outDir, 'shots'));

const shotsJson = JSON.stringify(
  shotsFiles.map((p) => ({ name: p.slice(shotsDir.length + 1), query: '?shot=start&seed=1' })),
  null,
  2,
);
writeFileSync(join(outDir, 'shots.json'), shotsJson);

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), JSON.stringify(dossier, null, 2));

console.log(`copied ${gameFiles.length} game files, ${shotsFiles.length} shots -> ${outDir}`);
