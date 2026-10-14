const express = require('express');
const router = express.Router();
const {
  getUsers,
  getOfficers,
  getAuthorities,
  createAuthority,
  updateAuthority,
  getDepartments,
  createDepartment,
  getCategories,
  createCategory,
  getAIMonitorStats,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public lookup for categories, authorities, departments to populate UI selectors
router.get('/categories', getCategories);
router.get('/authorities', getAuthorities);
router.get('/departments', getDepartments);

// Protected routes
router.use(protect);
router.get('/officers', authorize('officer', 'admin'), getOfficers);

// Admin-only routes
router.use(authorize('admin'));
router.get('/users', getUsers);
router.post('/authorities', createAuthority);
router.patch('/authorities/:id', updateAuthority);
router.post('/departments', createDepartment);
router.post('/categories', createCategory);
router.get('/ai-monitor', getAIMonitorStats);

module.exports = router;
