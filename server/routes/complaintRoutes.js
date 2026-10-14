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
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// All complaint endpoints require authentication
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

module.exports = router;
