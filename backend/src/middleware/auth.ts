import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { verifyAccessToken, extractTokenFromHeader } from '../utils/auth';
import { AuthenticationError, AuthorizationError } from '../utils/errors';
import { AuthenticatedRequest } from '../types';

/**
 * Middleware to authenticate JWT token and attach user to request
 */
export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      throw new AuthenticationError('Access token is required');
    }

    const payload = verifyAccessToken(token);
    
    // Fetch user from database
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: {
        profile: true,
        preferences: true,
      },
    });

    if (!user) {
      throw new AuthenticationError('User not found');
    }

    if (!user.isEmailVerified) {
      throw new AuthenticationError('Email not verified');
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      next(error);
    } else {
      next(new AuthenticationError('Invalid token'));
    }
  }
};

/**
 * Optional authentication middleware - doesn't throw error if no token
 */
export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return next();
    }

    const payload = verifyAccessToken(token);
    
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: {
        profile: true,
        preferences: true,
      },
    });

    if (user && user.isEmailVerified) {
      req.user = user;
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

/**
 * Middleware to check if user has completed onboarding
 */
export const requireOnboarding = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AuthenticationError('Authentication required');
    }

    const hasProfile = await prisma.userProfile.findUnique({
      where: { userId: req.user.id },
    });

    const hasPreferences = await prisma.userPreferences.findUnique({
      where: { userId: req.user.id },
    });

    if (!hasProfile || !hasPreferences) {
      throw new AuthorizationError('Please complete your profile setup first');
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to check if user has profile
 */
export const requireProfile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AuthenticationError('Authentication required');
    }

    const hasProfile = await prisma.userProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!hasProfile) {
      throw new AuthorizationError('Please complete your profile first');
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to check if user has preferences
 */
export const requirePreferences = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AuthenticationError('Authentication required');
    }

    const hasPreferences = await prisma.userPreferences.findUnique({
      where: { userId: req.user.id },
    });

    if (!hasPreferences) {
      throw new AuthorizationError('Please set your preferences first');
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to check if user owns the resource
 */
export const requireOwnership = (resourceType: 'user' | 'workout' | 'goal' | 'measurement') => {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new AuthenticationError('Authentication required');
      }

      const resourceId = req.params.id || req.params.userId || req.params.workoutId || req.params.goalId || req.params.measurementId;
      
      if (!resourceId) {
        throw new AuthorizationError('Resource ID is required');
      }

      let isOwner = false;

      switch (resourceType) {
        case 'user':
          isOwner = req.user.id === resourceId;
          break;
        case 'workout':
          const workout = await prisma.userWorkout.findUnique({
            where: { id: resourceId },
          });
          isOwner = workout?.userId === req.user.id;
          break;
        case 'goal':
          const goal = await prisma.goal.findUnique({
            where: { id: resourceId },
          });
          isOwner = goal?.userId === req.user.id;
          break;
        case 'measurement':
          const measurement = await prisma.bodyMeasurement.findUnique({
            where: { id: resourceId },
          });
          isOwner = measurement?.userId === req.user.id;
          break;
      }

      if (!isOwner) {
        throw new AuthorizationError('You do not have permission to access this resource');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Middleware to check if user is admin (for future admin features)
 */
export const requireAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AuthenticationError('Authentication required');
    }

    // For now, we'll implement a simple admin check
    // In the future, you might want to add an isAdmin field to the User model
    const isAdmin = req.user.email === 'admin@fitnessai.com'; // Replace with proper admin logic

    if (!isAdmin) {
      throw new AuthorizationError('Admin access required');
    }

    next();
  } catch (error) {
    next(error);
  }
};