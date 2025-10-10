const { verifyToken, AuthError } = require('../services/authService');

function getTokenFromRequest(req) {
  const authorization = req.get('authorization');
  if (authorization && authorization.startsWith('Bearer ')) {
    return authorization.slice(7);
  }
  if (req.body?.token) {
    return req.body.token;
  }
  if (req.query?.token) {
    return req.query.token;
  }
  return null;
}

function authenticate(required = true) {
  return async (req, res, next) => {
    try {
      const token = getTokenFromRequest(req);
      if (!token) {
        if (!required) {
          return next();
        }
        throw new AuthError('認証トークンが見つかりません。', 'missing_token');
      }

      const { session, sanitizedUser } = await verifyToken(token);
      req.auth = {
        token,
        sessionId: session.id,
        expiresAt: session.expiresAt
      };
      req.user = sanitizedUser;
      return next();
    } catch (error) {
      if (error instanceof AuthError) {
        return res.status(error.status).json({ success: false, error: error.code, message: error.message, details: error.details });
      }
      return next(error);
    }
  };
}

function requireRoles(roles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'unauthorized', message: '認証が必要です。' });
    }

    if (roles.length > 0 && !roles.includes(req.user.userType)) {
      return res.status(403).json({ success: false, error: 'forbidden', message: 'この操作を行う権限がありません。' });
    }

    return next();
  };
}

module.exports = {
  authenticate,
  requireRoles
};
