const passport = require('passport');
const { Strategy: LocalStrategy } = require('passport-local');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const { Strategy: LineStrategy } = require('passport-line');

const authService = require('../services/authService');
const { loadUserById, verifyLocalCredentials, handleOAuthLogin, AuthError } = authService;

function configureLocalStrategy(name, expectedType) {
  passport.use(name, new LocalStrategy({
    usernameField: 'login_id',
    passwordField: 'password',
    session: false
  }, async (loginId, password, done) => {
    try {
      const user = await verifyLocalCredentials(loginId, password, expectedType);
      const hydratedUser = await loadUserById(user.id);
      return done(null, hydratedUser);
    } catch (error) {
      if (error instanceof AuthError) {
        return done(null, false, { message: error.message, code: error.code, status: error.status, details: error.details });
      }
      return done(error);
    }
  }));
}

function configureGoogleStrategy() {
  const clientID = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackURL = process.env.GOOGLE_CALLBACK_URL;

  if (!clientID || !clientSecret || !callbackURL) {
    return;
  }

  passport.use(new GoogleStrategy({
    clientID,
    clientSecret,
    callbackURL
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const user = await handleOAuthLogin('google', profile, { accessToken, refreshToken });
      const hydratedUser = await loadUserById(user.id);
      done(null, hydratedUser);
    } catch (error) {
      done(error);
    }
  }));
}

function configureLineStrategy() {
  const channelID = process.env.LINE_CHANNEL_ID;
  const channelSecret = process.env.LINE_CHANNEL_SECRET;
  const callbackURL = process.env.LINE_CALLBACK_URL;

  if (!channelID || !channelSecret || !callbackURL) {
    return;
  }

  passport.use(new LineStrategy({
    channelID,
    channelSecret,
    callbackURL,
    scope: ['profile', 'openid', 'email']
  }, async (accessToken, refreshToken, params, profile, done) => {
    try {
      const user = await handleOAuthLogin('line', profile, { accessToken, refreshToken, idToken: params?.id_token });
      const hydratedUser = await loadUserById(user.id);
      done(null, hydratedUser);
    } catch (error) {
      done(error);
    }
  }));
}

function configurePassport() {
  configureLocalStrategy('local-model', 'model');
  configureLocalStrategy('local-admin', 'admin');
  configureGoogleStrategy();
  configureLineStrategy();

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await loadUserById(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
}

module.exports = {
  configurePassport
};
