#!/usr/bin/env node

const dotenv = require('dotenv');

dotenv.config();

const { sequelize } = require('../models');
const { getDatabaseConfig } = require('../config/database');

const args = process.argv.slice(2);
const force = args.includes('--force');
const alter = args.includes('--alter');

async function ensureSqliteDirectory() {
  const config = getDatabaseConfig();
  if (config.dialect === 'sqlite' && config.storage && config.storage !== ':memory:') {
    const fs = require('fs');
    const path = require('path');
    const dir = path.dirname(config.storage);
    if (dir && dir !== '.' && !fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

async function main() {
  try {
    await ensureSqliteDirectory();
    await sequelize.authenticate();
    console.log('Database connection established.');

    if (force) {
      await sequelize.sync({ force: true });
      console.log('Database synchronized with force (all tables recreated).');
    } else if (alter) {
      await sequelize.sync({ alter: true });
      console.log('Database synchronized with alter (tables adjusted to match models).');
    } else {
      await sequelize.sync();
      console.log('Database synchronized without destructive changes.');
    }

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('Failed to initialize the database:', error);
    process.exit(1);
  }
}

main();

