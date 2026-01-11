const express = require('express');
const router = express.Router();
const analysisController = require('../controllers/analysisController');
const { authenticateToken } = require('../middleware/authMiddleware');


router.post('/analyze', analysisController.analyze);
router.post('/calculate', analysisController.calculate);
router.get('/market-trends', analysisController.getMarketTrends);

module.exports = router;
