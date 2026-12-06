const express = require('express');
const router = express.Router();
const {
  analyzeEvidence,
  checkDuplicates,
  generateComplaintDraft,
  verifyResolutionEvidence,
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { persistEvidence } = require('../services/evidenceStorage');

router.post('/analyze', protect, upload.single('image'), persistEvidence, analyzeEvidence);
router.post('/duplicate-check', protect, checkDuplicates);
router.post('/generate-complaint', generateComplaintDraft);
router.post('/verify-resolution', verifyResolutionEvidence);

module.exports = router;
