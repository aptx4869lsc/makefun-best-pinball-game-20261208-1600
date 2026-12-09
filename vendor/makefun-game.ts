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
// buildDossier walks the output directory, measures the game/ tree and the text files, and returns a
// JSON-serialisable object the entrypoint writes to dossier.json. Deterministic: the same tree
// always yields the same object, no timestamps, no randomness.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const TEXT_EXTENSIONS = new Set(['.md', '.txt', '.json', '.html', '.js', '.ts', '.css']);

export function buildDossier(outDir, limits) {
  const gameDir = join(outDir, 'game');
  const game = walk(gameDir, gameDir, limits.game_max_files, limits.game_max_bytes);
  const texts = [];
  const textBytes = collectTexts(outDir, outDir, texts, limits.text_max_bytes);
  return {
    generated: 'makefun-game',
    game,
    texts: { files: texts.length, bytes: textBytes },
    screenshots: limits.screenshots,
    limits,
  };
}

function walk(dir, root, maxFiles, maxBytes) {
  let files = 0;
  let bytes = 0;
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = walk(path, root, maxFiles, maxBytes);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

function collectTexts(dir, root, out, maxBytes) {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      total += collectTexts(path, root, out, maxBytes);
      continue;
    }
    if (!TEXT_EXTENSIONS.has(entry.name.slice(entry.name.lastIndexOf('.')))) continue;
    const size = statSync(path).size;
    if (total + size > maxBytes) break;
    total += size;
    out.push(relative(root, path));
  }
  return total;
}
