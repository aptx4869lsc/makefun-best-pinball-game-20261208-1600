// A tiny static server for game/ (Node 22, standard library only), so an entry can be played
// locally without a build step: `node serve.ts` serves game/ on http://localhost:8080.
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = portIndex >= 0 ? Number(args[portIndex + 1]) : 8080;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const filePath = normalize(join(root, urlPath));
  if (!filePath.startsWith(root + sep) && filePath !== root) {
    res.writeHead(403).end('forbidden');
    return;
  }
  statSync(filePath).isFile
    ? (() => {
        res.writeHead(200, { 'content-type': types[extname(filePath)] || 'application/octet-stream' });
        createReadStream(filePath).pipe(res);
      })()
    : res.writeHead(404).end('not found');
}).listen(port, () => console.log(`serving ${root} on http://localhost:${port}`));
