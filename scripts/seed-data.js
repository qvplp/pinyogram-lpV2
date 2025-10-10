#!/usr/bin/env node

const crypto = require('crypto');

const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const { sequelize, models } = require('../models');

const args = process.argv.slice(2);
const resetPasswords = args.includes('--reset-passwords');

function generatePassword(length) {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789!@#$%^&*';
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += characters[bytes[i] % characters.length];
  }
  return result;
}

async function seedTags(transaction) {
  const { Tag } = models;
  const tagSeeds = [
    { tagName: 'ランジェリー', tagType: 'clothing' },
    { tagName: 'コスプレ', tagType: 'clothing' },
    { tagName: '水着', tagType: 'clothing' },
    { tagName: 'プール', tagType: 'location' },
    { tagName: 'ポートレート', tagType: 'style' }
  ];

  for (const tag of tagSeeds) {
    await Tag.findOrCreate({
      where: { tagName: tag.tagName },
      defaults: tag,
      transaction
    });
  }
}

async function upsertCredential({ userId, loginId, password }, transaction) {
  const { UserCredential } = models;
  const passwordHash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS || '10', 10));

  const [credential, created] = await UserCredential.findOrCreate({
    where: { loginId },
    defaults: {
      userId,
      passwordHash
    },
    transaction
  });

  if (!created && resetPasswords) {
    credential.passwordHash = passwordHash;
    await credential.save({ transaction });
  }

  return { credential, created };
}

async function seedUsers(transaction) {
  const { User, ModelPage } = models;
  const adminLoginId = process.env.ADMIN_INITIAL_ID || 'admin';
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || 'change_this_password';
  const adminEmail = process.env.ADMIN_INITIAL_EMAIL || 'admin@example.com';

  const [adminUser] = await User.findOrCreate({
    where: { email: adminEmail },
    defaults: {
      userType: 'admin',
      displayName: '管理者',
      email: adminEmail
    },
    transaction
  });

  await upsertCredential({ userId: adminUser.id, loginId: adminLoginId, password: adminPassword }, transaction);

  const modelNumber = 'M00001';
  const modelDisplayName = 'くりえみ';
  const modelLoginIdPrefix = process.env.MODEL_INITIAL_ID_PREFIX || 'model_';
  const modelLoginId = `${modelLoginIdPrefix}001`;
  const passwordLength = parseInt(process.env.MODEL_INITIAL_PASSWORD_LENGTH || '8', 10);
  const modelPassword = process.env.MODEL_INITIAL_PASSWORD || generatePassword(passwordLength);

  const [modelUser] = await User.findOrCreate({
    where: { displayName: modelDisplayName },
    defaults: {
      userType: 'model',
      displayName: modelDisplayName
    },
    transaction
  });

  await upsertCredential({ userId: modelUser.id, loginId: modelLoginId, password: modelPassword }, transaction);

  await ModelPage.findOrCreate({
    where: { modelNumber },
    defaults: {
      userId: modelUser.id,
      modelNumber,
      displayName: modelDisplayName,
      totalLikes: 0,
      totalPhotos: 0
    },
    transaction
  });

  return { modelLoginId, modelPassword, modelPasswordProvided: Boolean(process.env.MODEL_INITIAL_PASSWORD) };
}

async function main() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const transaction = await sequelize.transaction();
    try {
      await seedTags(transaction);
      const modelSeedInfo = await seedUsers(transaction);
      await transaction.commit();

      console.log('Seed data inserted successfully.');
      console.log(`Admin login ID: ${process.env.ADMIN_INITIAL_ID || 'admin'}`);
      console.log(`Model login ID: ${modelSeedInfo.modelLoginId}`);
      if (!modelSeedInfo.modelPasswordProvided || resetPasswords) {
        console.log(`Model temporary password: ${modelSeedInfo.modelPassword}`);
      }
      if (resetPasswords) {
        console.log('Passwords were reset as part of this seeding run.');
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Failed to seed database:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

main();

