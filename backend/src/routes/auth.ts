import { Router } from 'express';
import {
  register,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendEmailVerification,
  getCurrentUser,
} from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';
import {
  validateRequest,
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../middleware/validation';

const router = Router();

// Public routes
router.post('/signup', validateRequest(registerSchema), register);
router.post('/login', validateRequest(loginSchema), login);
router.post('/refresh', refreshToken);
router.post('/logout', logout);
router.post('/forgot-password', validateRequest(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', validateRequest(resetPasswordSchema), resetPassword);
router.get('/verify-email/:token', verifyEmail);
router.post('/resend-verification', validateRequest(forgotPasswordSchema), resendEmailVerification);

// Protected routes
router.get('/me', authenticateToken, getCurrentUser);

export { router as authRoutes };