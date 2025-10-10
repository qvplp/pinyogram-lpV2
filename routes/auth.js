const express = require('express');
const passport = require('passport');

const authController = require('../controllers/authController');

const router = express.Router();

router.get('/google', authController.ensureProviderConfigured('google'), passport.authenticate('google', {
  scope: ['profile', 'email'],
  session: false
}));

router.get('/google/callback', passport.authenticate('google', {
  session: false,
  failureRedirect: '/auth/failure?error=google_oauth_failed'
}), authController.oauthCallbackHandler('google'));

router.get('/line', authController.ensureProviderConfigured('line'), passport.authenticate('line', {
  scope: ['profile', 'openid', 'email'],
  session: false
}));

router.get('/line/callback', passport.authenticate('line', {
  session: false,
  failureRedirect: '/auth/failure?error=line_oauth_failed'
}), authController.oauthCallbackHandler('line'));

router.get('/failure', authController.oauthFailureHandler);

module.exports = router;
