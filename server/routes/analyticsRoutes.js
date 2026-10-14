const express = require('express');
const router = express.Router();
const { getAnalytics, getHotspots } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

// Analytics can be protected or public for city transparency
router.get('/', getAnalytics);
router.get('/overview', getAnalytics); // Alias — same data, for convenience
router.get('/hotspots', getHotspots);

module.exports = router;
