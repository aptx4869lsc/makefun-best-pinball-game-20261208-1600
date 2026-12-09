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

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

createServer((req, res) => {
  const url = normalize(decodeURIComponent(req.url ?? '/')).replace(/^([.]{2}[/\\])+/, '');
  const filePath = join(root, url === '/' ? 'index.html' : url);
  if (!filePath.startsWith(root + sep) && filePath !== root) {
    res.writeHead(403).end();
    return;
  }
  try {
    const stat = statSync(filePath);
    if (!stat.isFile()) throw new Error();
    res.writeHead(200, { 'Content-Type': types[extname(filePath)] ?? 'application/octet-stream' });
    createReadStream(filePath).pipe(res);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, () => {
  console.log(`serving ${root} at http://localhost:${port}`);
});
