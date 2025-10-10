function resolveSessionTtlHours() {
  const parsed = parseInt(process.env.SESSION_TTL_HOURS || '168', 10);
  if (Number.isNaN(parsed) || parsed <= 0) {
    return 168;
  }
  return parsed;
}

const DEFAULT_SESSION_TTL_HOURS = resolveSessionTtlHours();

function getSessionDurationMs() {
  return DEFAULT_SESSION_TTL_HOURS * 60 * 60 * 1000;
}

function loadSessionConfig() {
  const secret = process.env.SESSION_SECRET;
  const resolvedSecret = secret && secret.length >= 32
    ? secret
    : 'pinyogram-dev-session-secret-change-me-now';

  if (!secret || secret.length < 32) {
    console.warn('[auth] SESSION_SECRET が設定されていないか、推奨の長さを満たしていません。開発環境以外では必ず32文字以上のランダム値を設定してください。');
  }

  const sameSite = process.env.SESSION_COOKIE_SAMESITE || 'lax';
  const secureFlag = process.env.SESSION_COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';

  return {
    secret: resolvedSecret,
    name: process.env.SESSION_COOKIE_NAME || 'pinyogram.sid',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite,
      secure: secureFlag,
      maxAge: getSessionDurationMs()
    }
  };
}

module.exports = {
  loadSessionConfig,
  getSessionDurationMs
};
