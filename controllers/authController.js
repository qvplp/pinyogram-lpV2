const passport = require('passport');

const {
  createSessionForUser,
  verifyToken,
  revokeSession,
  changePassword,
  linkOAuthAccount,
  sanitizeUser,
  AuthError
} = require('../services/authService');

function buildMetadata(req) {
  return {
    ipAddress: req.ip,
    userAgent: req.get('user-agent')
  };
}

function handleLocalLogin(strategyName) {
  return (req, res, next) => {
    passport.authenticate(strategyName, { session: false }, async (err, user, info) => {
      if (err) {
        return next(err);
      }

      if (!user) {
        const message = info?.message || 'ログインに失敗しました。';
        const code = info?.code || 'invalid_credentials';
        const status = info?.status || 401;
        return res.status(status).json({ success: false, error: code, message, details: info?.details });
      }

      try {
        const authPayload = await createSessionForUser(user, buildMetadata(req));
        return res.json({ success: true, ...authPayload });
      } catch (error) {
        return next(error);
      }
    })(req, res, next);
  };
}

async function logout(req, res, next) {
  try {
    await revokeSession(req.auth.sessionId);
    return res.json({ success: true });
  } catch (error) {
    return next(error);
  }
}

async function getSession(req, res) {
  return res.json({
    success: true,
    session: {
      token: req.auth.token,
      expiresAt: req.auth.expiresAt
    },
    user: req.user
  });
}

async function changePasswordHandler(req, res, next) {
  const { currentPassword, newPassword } = req.body || {};

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, error: 'invalid_payload', message: '現在のパスワードと新しいパスワードを指定してください。' });
  }

  try {
    await changePassword(req.user.id, currentPassword, newPassword);
    return res.json({ success: true });
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(error.status).json({ success: false, error: error.code, message: error.message, details: error.details });
    }
    return next(error);
  }
}

async function linkAccountHandler(req, res, next) {
  const { provider, providerUserId, providerEmail, accessToken, refreshToken } = req.body || {};

  if (!provider || !providerUserId) {
    return res.status(400).json({ success: false, error: 'invalid_payload', message: 'provider と providerUserId を指定してください。' });
  }

  try {
    const normalizedProvider = String(provider).toLowerCase();
    if (!['google', 'line'].includes(normalizedProvider)) {
      return res.status(400).json({ success: false, error: 'unsupported_provider', message: '対応していない認証プロバイダです。' });
    }

    await linkOAuthAccount(req.user.id, normalizedProvider, providerUserId, providerEmail, { accessToken, refreshToken });
    return res.json({ success: true });
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(error.status).json({ success: false, error: error.code, message: error.message });
    }
    return next(error);
  }
}

function ensureProviderConfigured(provider) {
  return (req, res, next) => {
    const googleReady = provider === 'google'
      ? Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_CALLBACK_URL)
      : true;
    const lineReady = provider === 'line'
      ? Boolean(process.env.LINE_CHANNEL_ID && process.env.LINE_CHANNEL_SECRET && process.env.LINE_CALLBACK_URL)
      : true;

    if (!googleReady || !lineReady) {
      return res.status(404).json({ success: false, error: 'provider_not_configured', message: '指定された認証プロバイダは現在無効です。' });
    }

    return next();
  };
}

function oauthCallbackHandler(provider) {
  return async (req, res, next) => {
    try {
      const authPayload = await createSessionForUser(req.user, buildMetadata(req));
      return res.json({ success: true, provider, ...authPayload });
    } catch (error) {
      return next(error);
    }
  };
}

function oauthFailureHandler(req, res) {
  const { message = '外部認証に失敗しました。', error = 'oauth_failure' } = req.query || {};
  return res.status(400).json({ success: false, error, message });
}

async function refreshSessionFromToken(token) {
  const verification = await verifyToken(token);
  return {
    token: verification.token,
    sessionId: verification.session.id,
    user: sanitizeUser(verification.user),
    expiresAt: verification.session.expiresAt
  };
}

module.exports = {
  handleLocalLogin,
  logout,
  getSession,
  changePassword: changePasswordHandler,
  linkAccount: linkAccountHandler,
  ensureProviderConfigured,
  oauthCallbackHandler,
  oauthFailureHandler,
  refreshSessionFromToken
};
