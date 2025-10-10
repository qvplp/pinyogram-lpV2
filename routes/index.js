const path = require('path');
const express = require('express');

const healthRouter = require('./system/health');
const oauthRouter = require('./auth');
const apiAuthRouter = require('./api/auth');

function registerRoutes(app, config) {
  app.use('/auth', oauthRouter);
  app.use('/api/auth', apiAuthRouter);
  app.use('/api/health', healthRouter);

  // Static asset delivery for the existing landing pages.
  app.use(express.static(config.staticRoot, { index: ['index.html'] }));

  app.get('/', (req, res) => {
    res.sendFile(path.join(config.staticRoot, 'index.html'));
  });
}

module.exports = registerRoutes;
