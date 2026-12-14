// Minimal local web server for Sherlock Holmes (no dependencies). Run: npm start
// Browsers block ES modules on file:// pages, so the game must be served over http.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const HOST = '127.0.0.1'; // only reachable from this computer
const PORT = Number(process.env.PORT) || 5173;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

// Only the game itself is served (not tests, package.json or this file).
const PUBLIC_FILES = new Set(['/index.html', '/styles.css', '/manifest.webmanifest']);
const PUBLIC_DIRS = ['/src/', '/assets/', '/css/'];
const ALLOWED_HOSTS = new Set([`${HOST}:${PORT}`, `localhost:${PORT}`]);

const isPublic = (pathname) => PUBLIC_FILES.has(pathname) || PUBLIC_DIRS.some((dir) => pathname.startsWith(dir));

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
  res.end(body);
}

async function handle(req, res) {
  if (!ALLOWED_HOSTS.has(req.headers.host)) return send(res, 421, 'Misdirected request'); // blocks DNS rebinding
  // The AI endpoints run on Vercel (root api/). Locally they answer at once so the game uses its offline challenges.
  if ((req.url ?? '').startsWith('/api/')) {
    req.resume();
    return send(res, 404, JSON.stringify({ error: 'not_available_locally', source: 'offline' }), 'application/json; charset=utf-8');
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, `http://${HOST}`).pathname);
  } catch {
    return send(res, 400, 'Bad request');
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = path.resolve(ROOT, `.${pathname}`);
  const normalized = `/${path.relative(ROOT, file).split(path.sep).join('/')}`;
  if (!file.startsWith(ROOT + path.sep) || !isPublic(normalized)) return send(res, 404, 'Not found');
  try {
    const body = await readFile(file);
    return send(res, 200, req.method === 'HEAD' ? undefined : body, MIME[path.extname(file)] ?? 'application/octet-stream');
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') return send(res, 404, 'Not found');
    console.error('Failed to serve', pathname, error);
    return send(res, 500, 'Server error');
  }
}

const server = http.createServer(handle);
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    process.stdout.write(`The game is already running in another window. Just open http://${HOST}:${PORT} in your browser.\n`);
  } else {
    console.error('Could not start the game server:', error.message);
  }
  process.exitCode = 1;
});
server.listen(PORT, HOST, () => {
  process.stdout.write(`Sherlock Holmes is running: open http://${HOST}:${PORT} in your browser.\n`);
  process.stdout.write('Keep this window open while you play. Close it (or press Ctrl+C) to stop.\n');
});
