const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authMiddleware } = require('../middleware/auth');
const { analyticsValidation } = require('../middleware/validator');

router.get('/dashboard', authMiddleware, analyticsController.getDashboardStats);
router.get('/mining', authMiddleware, analyticsController.getMiningStats);
router.get('/messages', authMiddleware, analyticsValidation.getMessageAnalytics, analyticsController.getMessageAnalytics);
router.get('/production', authMiddleware, analyticsValidation.getProductionTrends, analyticsController.getProductionTrends);

module.exports = router;
