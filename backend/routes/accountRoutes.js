const express = require('express');
const router = express.Router();
const accountController = require('../controllers/accountController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/create', accountController.createAccount);
router.post('/deposit', accountController.deposit);
router.post('/withdraw', accountController.withdraw);
router.get('/balance', accountController.getBalance);
router.get('/history', accountController.getHistory);

module.exports = router;
