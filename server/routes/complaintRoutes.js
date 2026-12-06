const express = require('express');
const router = express.Router();
const multer = require('multer');
const voiceUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, fieldSize: 25 * 1024 * 1024, files: 1, fields: 1 },
  fileFilter: (req, file, cb) => {
    if (!/^audio\/(webm|mp4|ogg)(;|$)/i.test(file.mimetype)) {
      return cb(Object.assign(new Error('Unsupported recording format'), { statusCode: 400 }));
    }
    cb(null, true);
  },
});
const {
  loadComplaint,
  getVoiceRecording,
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
const { persistEvidence } = require('../services/evidenceStorage');

// Public safe lookup by CIV complaint code (no auth required, no PII)
router.get('/track/:complaintId', trackComplaintPublic);

// All remaining complaint endpoints require authentication
router.use(protect);
router.param('id', loadComplaint);

router.route('/')
  .post(voiceUpload.single('voice'), createComplaint)
  .get(getComplaints);

router.route('/:id')
  .get(getComplaintById)
  .patch(updateComplaint);

router.get('/:id/voice', getVoiceRecording);
router.post('/:id/assign', authorize('officer', 'admin'), assignOfficer);
router.post('/:id/status', authorize('officer', 'admin'), updateStatus);
router.post('/:id/evidence', upload.array('evidence', 5), persistEvidence, uploadEvidence);
router.post('/:id/resolve', authorize('officer', 'admin'), resolveComplaint);
router.post('/:id/reopen', reopenComplaint);
router.post('/:id/verify', verifyResolution);
router.post('/:id/comment', addComment);

module.exports = router;
