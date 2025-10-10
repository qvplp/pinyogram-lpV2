const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');

const { getDatabaseConfig } = require('../config/database');

const config = getDatabaseConfig();

const sequelizeOptions = {
  dialect: config.dialect,
  logging: config.logging,
  pool: config.pool,
  define: {
    underscored: true
  }
};

if (config.storage) {
  const storageDir = path.dirname(config.storage);
  if (storageDir && storageDir !== '.' && !fs.existsSync(storageDir)) {
    fs.mkdirSync(storageDir, { recursive: true });
  }
  sequelizeOptions.storage = config.storage;
}

const sequelize = config.url
  ? new Sequelize(config.url, sequelizeOptions)
  : new Sequelize(sequelizeOptions);

const models = {
  User: require('./user')(sequelize),
  UserOAuth: require('./userOAuth')(sequelize),
  UserCredential: require('./userCredential')(sequelize),
  ModelPage: require('./modelPage')(sequelize),
  Photo: require('./photo')(sequelize),
  Tag: require('./tag')(sequelize),
  PhotoTag: require('./photoTag')(sequelize),
  Like: require('./like')(sequelize),
  Comment: require('./comment')(sequelize),
  CommentHistory: require('./commentHistory')(sequelize),
  Session: require('./session')(sequelize),
  ViewHistory: require('./viewHistory')(sequelize),
  ActivityLog: require('./activityLog')(sequelize),
  AdminLog: require('./adminLog')(sequelize),
  ModelStat: require('./modelStat')(sequelize),
  TrashPhoto: require('./trashPhoto')(sequelize)
};

Object.values(models).forEach((model) => {
  if (typeof model.associate === 'function') {
    model.associate(models);
  }
});

module.exports = {
  sequelize,
  Sequelize,
  models
};
