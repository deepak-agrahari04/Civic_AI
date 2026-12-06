const express = require('express');
const router = express.Router();
const { getAnalytics, getHotspots } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Analytics can be protected or public for city transparency
router.get('/', getAnalytics);
router.get('/overview', getAnalytics); // Alias — same data, for convenience
router.get('/hotspots', protect, authorize('admin'), getHotspots);

module.exports = router;
