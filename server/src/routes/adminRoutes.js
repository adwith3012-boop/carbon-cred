const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.post('/retrain', authenticateToken, adminController.retrain);

module.exports = router;
