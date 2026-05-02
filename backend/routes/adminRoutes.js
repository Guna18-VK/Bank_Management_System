const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const adminMiddleware = require('../middleware/adminMiddleware');

router.post('/login', adminController.login);
router.get('/users', adminMiddleware, adminController.getUsers);

module.exports = router;
