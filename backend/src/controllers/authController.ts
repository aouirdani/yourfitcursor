import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import {
  hashPassword,
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  generateEmailVerificationToken,
  generatePasswordResetToken,
  validateEmail,
  validatePasswordStrength,
} from '../utils/auth';
import {
  ValidationError,
  AuthenticationError,
  ConflictError,
  NotFoundError,
} from '../utils/errors';
import { asyncHandler } from '../utils/errors';
import { LoginRequest, RegisterRequest, AuthResponse } from '../types';

/**
 * Register a new user
 */
export const register = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { email, password, fullName }: RegisterRequest = req.body;

  // Validate email format
  if (!validateEmail(email)) {
    throw new ValidationError('Please provide a valid email address');
  }

  // Validate password strength
  const passwordValidation = validatePasswordStrength(password);
  if (!passwordValidation.isValid) {
    throw new ValidationError(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
  }

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (existingUser) {
    throw new ConflictError('An account with this email already exists');
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Generate email verification token
  const emailVerificationToken = generateEmailVerificationToken();

  // Create user
  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      passwordHash,
      fullName,
      emailVerificationToken,
    },
  });

  // Generate tokens
  const accessToken = generateAccessToken({
    userId: user.id,
    email: user.email,
  });

  const refreshToken = generateRefreshToken(user.id);

  // TODO: Send email verification email
  // await sendEmailVerification(user.email, emailVerificationToken);

  const response: AuthResponse = {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      isEmailVerified: user.isEmailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    accessToken,
    refreshToken,
  };

  res.status(201).json({
    success: true,
    data: response,
    message: 'User registered successfully. Please check your email to verify your account.',
  });
});

/**
 * Login user
 */
export const login = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { email, password }: LoginRequest = req.body;

  // Validate email format
  if (!validateEmail(email)) {
    throw new ValidationError('Please provide a valid email address');
  }

  // Find user
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Verify password
  const isPasswordValid = await comparePassword(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Check if email is verified
  if (!user.isEmailVerified) {
    throw new AuthenticationError('Please verify your email address before logging in');
  }

  // Generate tokens
  const accessToken = generateAccessToken({
    userId: user.id,
    email: user.email,
  });

  const refreshToken = generateRefreshToken(user.id);

  const response: AuthResponse = {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      isEmailVerified: user.isEmailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    accessToken,
    refreshToken,
  };

  res.json({
    success: true,
    data: response,
    message: 'Login successful',
  });
});

/**
 * Refresh access token
 */
export const refreshToken = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new ValidationError('Refresh token is required');
  }

  try {
    // Verify refresh token
    const { verifyRefreshToken } = await import('../utils/auth');
    const payload = verifyRefreshToken(refreshToken);

    // Find user
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new AuthenticationError('User not found');
    }

    if (!user.isEmailVerified) {
      throw new AuthenticationError('Email not verified');
    }

    // Generate new access token
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
    });

    res.json({
      success: true,
      data: {
        accessToken,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          isEmailVerified: user.isEmailVerified,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
      message: 'Token refreshed successfully',
    });
  } catch (error) {
    throw new AuthenticationError('Invalid refresh token');
  }
});

/**
 * Logout user
 */
export const logout = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  // In a more sophisticated implementation, you might want to blacklist the refresh token
  // For now, we'll just return a success response
  res.json({
    success: true,
    message: 'Logout successful',
  });
});

/**
 * Forgot password
 */
export const forgotPassword = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { email } = req.body;

  if (!validateEmail(email)) {
    throw new ValidationError('Please provide a valid email address');
  }

  // Find user
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    // Don't reveal if user exists or not for security
    res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
    return;
  }

  // Generate password reset token
  const passwordResetToken = generatePasswordResetToken();
  const passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  // Update user with reset token
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetToken,
      passwordResetExpires,
    },
  });

  // TODO: Send password reset email
  // await sendPasswordResetEmail(user.email, passwordResetToken);

  res.json({
    success: true,
    message: 'If an account with that email exists, a password reset link has been sent.',
  });
});

/**
 * Reset password
 */
export const resetPassword = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { token, password } = req.body;

  if (!token) {
    throw new ValidationError('Reset token is required');
  }

  // Validate password strength
  const passwordValidation = validatePasswordStrength(password);
  if (!passwordValidation.isValid) {
    throw new ValidationError(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
  }

  // Find user with valid reset token
  const user = await prisma.user.findFirst({
    where: {
      passwordResetToken: token,
      passwordResetExpires: {
        gt: new Date(),
      },
    },
  });

  if (!user) {
    throw new ValidationError('Invalid or expired reset token');
  }

  // Hash new password
  const passwordHash = await hashPassword(password);

  // Update user password and clear reset token
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      passwordResetToken: null,
      passwordResetExpires: null,
    },
  });

  res.json({
    success: true,
    message: 'Password reset successful. You can now login with your new password.',
  });
});

/**
 * Verify email
 */
export const verifyEmail = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { token } = req.params;

  if (!token) {
    throw new ValidationError('Verification token is required');
  }

  // Find user with verification token
  const user = await prisma.user.findFirst({
    where: {
      emailVerificationToken: token,
      isEmailVerified: false,
    },
  });

  if (!user) {
    throw new ValidationError('Invalid or expired verification token');
  }

  // Verify email
  await prisma.user.update({
    where: { id: user.id },
    data: {
      isEmailVerified: true,
      emailVerificationToken: null,
    },
  });

  res.json({
    success: true,
    message: 'Email verified successfully. You can now login to your account.',
  });
});

/**
 * Resend email verification
 */
export const resendEmailVerification = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { email } = req.body;

  if (!validateEmail(email)) {
    throw new ValidationError('Please provide a valid email address');
  }

  // Find user
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    throw new NotFoundError('User not found');
  }

  if (user.isEmailVerified) {
    throw new ValidationError('Email is already verified');
  }

  // Generate new verification token
  const emailVerificationToken = generateEmailVerificationToken();

  // Update user with new token
  await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerificationToken,
    },
  });

  // TODO: Send email verification email
  // await sendEmailVerification(user.email, emailVerificationToken);

  res.json({
    success: true,
    message: 'Email verification link has been sent to your email address.',
  });
});

/**
 * Get current user
 */
export const getCurrentUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  // This middleware assumes the user is already authenticated via middleware
  const user = (req as any).user;

  if (!user) {
    throw new AuthenticationError('User not found');
  }

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        isEmailVerified: user.isEmailVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    },
  });
});