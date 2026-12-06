const express = require('express');
const rateLimit = require('express-rate-limit');

const router = express.Router();

const {
  chatWithAI,
  reportPlatform,
  getPlatformInfo,
  getStations,
  getDirectRoute,
} = require('../controllers/travelController');

// =============================================================================
// Rate Limiter
// =============================================================================

/**
 * Public-facing rate limiter: 30 requests per minute per IP.
 * Applied to all routes in this router to prevent abuse without
 * requiring authentication.
 */
const travelLimiter = rateLimit({
  windowMs: 60 * 1000,   // 1 minute rolling window
  max: 30,               // maximum requests per window per IP
  standardHeaders: true, // Return rate-limit info in the 'RateLimit-*' headers
  legacyHeaders: false,  // Disable the deprecated 'X-RateLimit-*' headers
  message: {
    success: false,
    message: 'Too many requests. Please slow down and try again in a minute.',
  },
});

// Apply limiter globally to all travel routes
router.use(travelLimiter);

// =============================================================================
// Routes (all public — no auth middleware)
// =============================================================================

// @route   GET /api/travel/stations
// @desc    Station roster & line colors for autocomplete search
// @access  Public
router.get('/stations', getStations);

// @route   POST /api/travel/route
// @desc    Deterministic metro route, train, and walkway resolver
// @access  Public
router.post('/route', getDirectRoute);

// @route   POST /api/travel/chat
// @desc    AI Travel chat (metro routes, train search, general travel Q&A)
// @access  Public
router.post('/chat', chatWithAI);

// @route   POST /api/travel/platform-report
// @desc    Submit a community platform report for a train at a station
// @access  Public
router.post('/platform-report', reportPlatform);

// @route   GET /api/travel/platform-info
// @desc    Get aggregated platform info for a train+station+date
// @access  Public
router.get('/platform-info', getPlatformInfo);

module.exports = router;
