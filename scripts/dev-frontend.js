#!/usr/bin/env node
'use strict';

const http = require('http');
const path = require('path');
const fs = require('fs').promises;

const DEFAULT_PORT = 4173;
const rootDir = path.resolve(__dirname, '..');
const port = (() => {
  const value = Number.parseInt(process.env.FRONTEND_PORT || DEFAULT_PORT, 10);
  return Number.isNaN(value) ? DEFAULT_PORT : value;
})();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function getFilePath(urlPath) {
  const decodedPath = decodeURIComponent(urlPath.split('?')[0]);
  const safePath = path.normalize(decodedPath).replace(/^\.\/+/, '');
  const targetPath = path.resolve(rootDir, `.${path.sep}${safePath}`);

  if (!targetPath.startsWith(rootDir)) {
    return null;
  }

  return targetPath;
}

async function serveStaticFile(res, filePath, method) {
  try {
    let stat = await fs.stat(filePath);

    if (stat.isDirectory()) {
      const indexPath = path.join(filePath, 'index.html');
      stat = await fs.stat(indexPath);
      filePath = indexPath;
    }

    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-store'
    });
    if (method === 'HEAD') {
      res.end();
    } else {
      res.end(data);
    }
  } catch (error) {
    if (error.code === 'ENOENT') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      if (method === 'HEAD') {
        res.end();
      } else {
        res.end('Not found. Ensure the requested file exists or start the backend with `npm run dev`.');
      }
    } else {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      if (method === 'HEAD') {
        res.end();
      } else {
        res.end(`Server error: ${error.message}`);
      }
    }
  }
}

const server = http.createServer(async (req, res) => {
  if (!req.url) {
    sendJson(res, 400, { error: 'Bad request' });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const pathname = req.url.split('?')[0];

  if (pathname.startsWith('/api/')) {
    sendJson(res, 404, {
      error: 'API routes are not available in the frontend dev server. Run `npm run dev` for the full stack.'
    });
    return;
  }

  const targetPath = getFilePath(pathname === '/' ? '/index.html' : pathname);

  if (!targetPath) {
    sendJson(res, 403, { error: 'Access denied' });
    return;
  }

  await serveStaticFile(res, targetPath, req.method);
});

server.listen(port, () => {
  console.log(`\n🖥️  Frontend dev server running at http://localhost:${port}`);
  console.log(`   Serving static assets from ${rootDir}`);
  console.log('   API requests are not proxied in this mode.');
  console.log('   Use Ctrl+C to stop the server.\n');
});
