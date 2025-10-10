#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const express = require('express');

const projectRoot = path.resolve(__dirname, '..');
const port = Number(process.env.FRONTEND_PORT) || 4173;
const host = process.env.FRONTEND_HOST || '127.0.0.1';

const app = express();

app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[frontend] ${timestamp} ${req.method} ${req.originalUrl}`);
  next();
});

app.use(
  express.static(projectRoot, {
    extensions: ['html'],
    index: ['index.html'],
    redirect: false,
    fallthrough: true,
    setHeaders(res) {
      res.set('Cache-Control', 'no-store');
    },
  })
);

app.use((req, res, next) => {
  if (path.extname(req.path)) {
    return next();
  }

  const candidateHtml = path.join(projectRoot, `${req.path}.html`);
  if (fs.existsSync(candidateHtml)) {
    return res.sendFile(candidateHtml);
  }

  const candidateIndex = path.join(projectRoot, req.path, 'index.html');
  if (fs.existsSync(candidateIndex)) {
    return res.sendFile(candidateIndex);
  }

  return next();
});

app.use((req, res) => {
  res.status(404).send(
    `<h1>404 Not Found</h1><p>The requested resource \"${req.originalUrl}\" was not found in the static frontend bundle.</p>`
  );
});

app.listen(port, host, () => {
  const url = `http://${host}:${port}`;
  console.log('\nフロントエンド開発サーバーを起動しました。');
  console.log(`ブラウザで ${url} を開くと、静的 UI を確認できます。`);
  console.log('必要に応じて FRONTEND_PORT または FRONTEND_HOST を .env に設定してください。');
});
