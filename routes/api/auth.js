const express = require('express');
const authController = require('../../controllers/authController');
const { authenticate, requireRoles } = require('../../middleware/auth');

const router = express.Router();

router.post('/model/login', authController.handleLocalLogin('local-model'));
router.post('/admin/login', authController.handleLocalLogin('local-admin'));

router.post('/logout', authenticate(), authController.logout);
router.get('/session', authenticate(), authController.getSession);
router.post('/password/change', authenticate(), requireRoles(['model', 'admin']), authController.changePassword);
router.post('/link-account', authenticate(), authController.linkAccount);

module.exports = router;
