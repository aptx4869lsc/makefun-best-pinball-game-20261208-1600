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

function copyDir(src: string, dest: string): void {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const from = join(src, entry.name);
    const to = join(dest, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else if (entry.isFile()) cpSync(from, to);
  }
}

function copyScreenshots(): string[] {
  const src = join(here, 'screenshots');
  const dest = join(outDir, 'screenshots');
  const names: string[] = [];
  if (!existsSync(src)) return names;
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const ext = entry.name.slice(entry.name.lastIndexOf('.'));
    if (ext !== '.png' && ext !== '.jpg' && ext !== '.jpeg') continue;
    cpSync(join(src, entry.name), join(dest, entry.name));
    names.push(entry.name);
  }
  names.sort();
  return names;
}

function readme(): string {
  const p = join(here, 'game', 'README.md');
  return existsSync(p) ? readFileSync(p, 'utf8') : '';
}

mkdirSync(outDir, { recursive: true });
copyDir(join(here, 'game'), join(outDir, 'game'));
const shots = copyScreenshots();
writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
}, {
  readme,
  screenshots: shots.map((name) => ({ name, query: `?shot=${shots.indexOf(name) === 0 ? 'start' : shots.indexOf(name) === 1 ? 'play' : 'end'}&seed=1` })),
}));
console.log(`copied game/ and ${shots.length} screenshots to ${outDir}`);
