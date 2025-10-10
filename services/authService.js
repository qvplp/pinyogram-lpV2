const crypto = require('crypto');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');

const { models } = require('../models');
const { getSessionDurationMs } = require('../config/session');

const MAX_FAILED_ATTEMPTS = parseInt(process.env.AUTH_MAX_FAILED_ATTEMPTS || '5', 10);
const LOCK_MINUTES = parseInt(process.env.AUTH_LOCK_MINUTES || '15', 10);
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_in_env_file_please';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.warn('[auth] JWT_SECRET が設定されていないか、推奨の長さを満たしていません。開発環境以外では必ず32文字以上のランダム値を設定してください。');
}

class AuthError extends Error {
  constructor(message, code, status = 401, details = undefined) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

function sanitizeUser(userInstance) {
  if (!userInstance) {
    return null;
  }

  const user = userInstance.toJSON ? userInstance.toJSON() : userInstance;
  const sanitized = {
    id: user.id,
    userType: user.userType,
    displayName: user.displayName,
    email: user.email,
    avatarUrl: user.avatarUrl,
    isActive: user.isActive
  };

  if (user.modelPage) {
    sanitized.modelNumber = user.modelPage.modelNumber;
    sanitized.modelDisplayName = user.modelPage.displayName;
  }

  return sanitized;
}

async function loadUserById(id) {
  const { User, ModelPage } = models;
  const user = await User.findByPk(id, {
    include: [{ model: ModelPage, as: 'modelPage', attributes: ['id', 'modelNumber', 'displayName'] }]
  });
  return user;
}

async function recordFailedAttempt(credential) {
  credential.failedLoginAttempts += 1;
  if (credential.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
    credential.lockedUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
    credential.failedLoginAttempts = 0;
  }
  await credential.save();
}

async function verifyLocalCredentials(loginId, password, expectedType) {
  const { UserCredential, User, ModelPage } = models;

  const credential = await UserCredential.findOne({
    where: { loginId },
    include: [{
      model: User,
      as: 'user',
      include: [{ model: ModelPage, as: 'modelPage', attributes: ['id', 'modelNumber', 'displayName'] }]
    }]
  });

  if (!credential || !credential.user) {
    throw new AuthError('ログインIDまたはパスワードが正しくありません。', 'invalid_credentials');
  }

  const { user } = credential;

  if (!user.isActive) {
    throw new AuthError('このアカウントは現在利用できません。', 'account_inactive', 403);
  }

  if (expectedType && user.userType !== expectedType) {
    throw new AuthError('このアカウントではアクセスできません。', 'invalid_role', 403);
  }

  if (credential.lockedUntil && credential.lockedUntil > new Date()) {
    throw new AuthError('一定回数以上のログインに失敗したため、アカウントが一時的にロックされています。', 'account_locked', 423, {
      lockedUntil: credential.lockedUntil
    });
  }

  const passwordMatches = await bcrypt.compare(password, credential.passwordHash);
  if (!passwordMatches) {
    await recordFailedAttempt(credential);
    throw new AuthError('ログインIDまたはパスワードが正しくありません。', 'invalid_credentials');
  }

  if (credential.failedLoginAttempts !== 0 || credential.lockedUntil) {
    credential.failedLoginAttempts = 0;
    credential.lockedUntil = null;
    await credential.save();
  }

  return user;
}

function createJwtPayload(user, sessionId, expiresAt) {
  return {
    sub: user.id,
    sid: sessionId,
    type: user.userType,
    exp: Math.floor(expiresAt.getTime() / 1000)
  };
}

async function createSessionForUser(userInstance, metadata = {}) {
  const { Session } = models;
  const user = userInstance.toJSON ? userInstance : await loadUserById(userInstance.id || userInstance);

  if (!user) {
    throw new AuthError('ユーザー情報が取得できませんでした。', 'user_not_found', 404);
  }

  const sanitizedUser = sanitizeUser(user);
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + getSessionDurationMs());

  const token = jwt.sign(createJwtPayload(user, sessionId, expiresAt), JWT_SECRET, {
    jwtid: sessionId
  });

  await Session.create({
    id: sessionId,
    userId: user.id,
    token,
    ipAddress: metadata.ipAddress,
    userAgent: metadata.userAgent,
    expiresAt
  });

  return {
    token,
    expiresAt,
    user: sanitizedUser
  };
}

async function verifyToken(token) {
  if (!token) {
    throw new AuthError('認証情報が見つかりません。', 'missing_token');
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch (error) {
    throw new AuthError('トークンが無効、または有効期限切れです。', 'invalid_token');
  }

  const sessionId = payload.sid || payload.jti;
  if (!sessionId) {
    throw new AuthError('トークンにセッション情報が含まれていません。', 'invalid_token');
  }

  const { Session, User, ModelPage } = models;
  const session = await Session.findOne({
    where: {
      [Op.and]: [{ id: sessionId }, { token }]
    },
    include: [{
      model: User,
      as: 'user',
      include: [{ model: ModelPage, as: 'modelPage', attributes: ['id', 'modelNumber', 'displayName'] }]
    }]
  });

  if (!session) {
    throw new AuthError('セッション情報が存在しません。', 'session_not_found');
  }

  if (session.expiresAt < new Date()) {
    await session.destroy().catch(() => {});
    throw new AuthError('セッションの有効期限が切れています。', 'session_expired');
  }

  return {
    token,
    session,
    payload,
    user: session.user,
    sanitizedUser: sanitizeUser(session.user)
  };
}

async function revokeSession(sessionId) {
  const { Session } = models;
  await Session.destroy({ where: { id: sessionId } });
}

async function changePassword(userId, currentPassword, newPassword) {
  const { UserCredential } = models;

  const credential = await UserCredential.findOne({ where: { userId } });
  if (!credential) {
    throw new AuthError('パスワード認証が設定されていないアカウントです。', 'credential_not_configured', 400);
  }

  const matches = await bcrypt.compare(currentPassword, credential.passwordHash);
  if (!matches) {
    await recordFailedAttempt(credential);
    throw new AuthError('現在のパスワードが正しくありません。', 'invalid_current_password');
  }

  credential.passwordHash = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS || '10', 10));
  credential.lastPasswordChange = new Date();
  credential.failedLoginAttempts = 0;
  credential.lockedUntil = null;
  await credential.save();
}

async function findOrCreateOAuthUser(provider, providerUserId, profile, tokens) {
  const { UserOAuth, User, ModelPage } = models;

  let oauthProfile = await UserOAuth.findOne({
    where: { provider, providerUserId },
    include: [{
      model: User,
      as: 'user',
      include: [{ model: ModelPage, as: 'modelPage', attributes: ['id', 'modelNumber', 'displayName'] }]
    }]
  });

  if (oauthProfile) {
    oauthProfile.accessToken = tokens?.accessToken || oauthProfile.accessToken;
    oauthProfile.refreshToken = tokens?.refreshToken || oauthProfile.refreshToken;
    oauthProfile.providerEmail = profile?.emails?.[0]?.value || oauthProfile.providerEmail;
    await oauthProfile.save();
    return oauthProfile.user;
  }

  let user = null;
  const email = profile?.emails?.[0]?.value;

  if (email) {
    user = await User.findOne({
      where: { email },
      include: [{ model: ModelPage, as: 'modelPage', attributes: ['id', 'modelNumber', 'displayName'] }]
    });
  }

  if (!user) {
    user = await User.create({
      userType: 'general',
      displayName: profile?.displayName || email?.split('@')[0] || 'ゲストユーザー',
      email,
      avatarUrl: profile?.photos?.[0]?.value
    });
  }

  oauthProfile = await UserOAuth.create({
    userId: user.id,
    provider,
    providerUserId,
    providerEmail: email,
    accessToken: tokens?.accessToken,
    refreshToken: tokens?.refreshToken
  });

  if (!user.modelPage) {
    user.modelPage = null;
  }

  return user;
}

async function linkOAuthAccount(userId, provider, providerUserId, providerEmail, tokens = {}) {
  const { UserOAuth } = models;

  const existing = await UserOAuth.findOne({ where: { provider, providerUserId } });
  if (existing && existing.userId !== userId) {
    throw new AuthError('この外部アカウントは既に別のユーザーに連携されています。', 'provider_already_linked', 409);
  }

  const [oauthProfile, created] = await UserOAuth.findOrCreate({
    where: { provider, userId },
    defaults: {
      providerUserId,
      providerEmail,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    }
  });

  if (!created) {
    oauthProfile.providerUserId = providerUserId;
    oauthProfile.providerEmail = providerEmail;
    oauthProfile.accessToken = tokens.accessToken || oauthProfile.accessToken;
    oauthProfile.refreshToken = tokens.refreshToken || oauthProfile.refreshToken;
    oauthProfile.linkedAt = new Date();
    await oauthProfile.save();
  }

  return oauthProfile;
}

async function handleOAuthLogin(provider, profile, tokens) {
  if (!profile || !profile.id) {
    throw new AuthError('OAuth プロフィール情報が取得できませんでした。', 'invalid_oauth_profile');
  }

  const user = await findOrCreateOAuthUser(provider, profile.id, profile, tokens);
  return user;
}

module.exports = {
  AuthError,
  sanitizeUser,
  loadUserById,
  verifyLocalCredentials,
  createSessionForUser,
  verifyToken,
  revokeSession,
  changePassword,
  handleOAuthLogin,
  linkOAuthAccount,
  MAX_FAILED_ATTEMPTS,
  LOCK_MINUTES
};
