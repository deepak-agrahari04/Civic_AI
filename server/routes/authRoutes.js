const express = require('express');

const router = express.Router();

const {
  register,
  login,
  getMe,
  logout,
  forgotPassword,
  resetPassword,
  updateProfile,
  changePassword
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

const { loginLimiter } = require('../middleware/rateLimitMiddleware');

const {
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation
} = require('../middleware/validationMiddleware');


router.post(
  '/register',
  registerValidation,
  register
);

router.post(
  '/login',
  loginLimiter,
  loginValidation,
  login
);

router.post('/logout', logout);

router.get('/me', protect, getMe);
router.patch('/profile', protect, updateProfile);
router.patch('/change-password', protect, changePassword);

router.post(
  '/forgot-password',
  forgotPasswordValidation,
  forgotPassword
);

router.post(
  '/reset-password/:token',
  resetPasswordValidation,
  resetPassword
);


module.exports = router;