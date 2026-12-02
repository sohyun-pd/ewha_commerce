const { createServer } = require('node:http');
const { readFile, readdir } = require('node:fs/promises');
const { join, normalize, extname, sep } = require('node:path');

const host = '127.0.0.1';
const port = Number(process.env.OTGALPI_PORT || 4173);
const root = join(__dirname, 'app');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, {'Allow': 'GET, HEAD'}).end();
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(request.url.split('?')[0]);
  } catch {
    response.writeHead(400).end();
    return;
  }
  if (pathname === '/assets/gen/manifest.json') {
    try {
      const names = (await readdir(join(root, 'assets', 'gen'))).filter(name => /\.(jpe?g|png|webp)$/i.test(name));
      response.writeHead(200, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache'}).end(JSON.stringify(names));
    } catch {
      response.writeHead(200, {'Content-Type': 'application/json; charset=utf-8'}).end('[]');
    }
    return;
  }
  const relative = pathname === '/' ? 'index.html' : normalize(pathname).replace(/^[/\\]+/, '');
  const file = join(root, relative);
  const type = types[extname(file)];
  if (!type || !(file === root || file.startsWith(root + sep))) {
    response.writeHead(404).end();
    return;
  }
  try {
    const body = await readFile(file);
    response.writeHead(200, {'Content-Type': type, 'Cache-Control': 'no-cache'});
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    if (error.code === 'ENOENT') {
      response.writeHead(404).end();
      return;
    }
    console.error(error);
    response.writeHead(500).end();
  }
}).listen(port, host, () => {
  console.log(`옷갈피 http://${host}:${port}`);
});
