const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  assignOfficer,
  updateStatus,
  uploadEvidence,
  resolveComplaint,
  reopenComplaint,
  verifyResolution,
  addComment,
  trackComplaintPublic,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public safe lookup by CIV complaint code (no auth required, no PII)
router.get('/track/:complaintId', trackComplaintPublic);

// All remaining complaint endpoints require authentication
router.use(protect);

router.route('/')
  .post(createComplaint)
  .get(getComplaints);

router.route('/:id')
  .get(getComplaintById)
  .patch(updateComplaint);

router.post('/:id/assign', authorize('officer', 'admin'), assignOfficer);
router.post('/:id/status', authorize('officer', 'admin'), updateStatus);
router.post('/:id/evidence', upload.array('evidence', 5), uploadEvidence);
router.post('/:id/resolve', authorize('officer', 'admin'), resolveComplaint);
router.post('/:id/reopen', reopenComplaint);
router.post('/:id/verify', verifyResolution);
router.post('/:id/comment', addComment);

module.exports = router;
