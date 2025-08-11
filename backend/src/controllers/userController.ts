import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { asyncHandler } from '../utils/errors';
import { AuthenticatedRequest, UpdateProfileRequest, UpdatePreferencesRequest } from '../types';

/**
 * Get user profile
 */
export const getUserProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user!.id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      preferences: true,
    },
  });

  if (!user) {
    throw new Error('User not found');
  }

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        isEmailVerified: user.isEmailVerified,
        profile: user.profile,
        preferences: user.preferences,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    },
  });
});

/**
 * Update user profile
 */
export const updateUserProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user!.id;
  const profileData: UpdateProfileRequest = req.body;

  // Check if profile exists
  const existingProfile = await prisma.userProfile.findUnique({
    where: { userId },
  });

  let profile;
  if (existingProfile) {
    // Update existing profile
    profile = await prisma.userProfile.update({
      where: { userId },
      data: profileData,
    });
  } else {
    // Create new profile
    profile = await prisma.userProfile.create({
      data: {
        userId,
        ...profileData,
      },
    });
  }

  res.json({
    success: true,
    data: { profile },
    message: 'Profile updated successfully',
  });
});

/**
 * Get user preferences
 */
export const getUserPreferences = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user!.id;

  const preferences = await prisma.userPreferences.findUnique({
    where: { userId },
  });

  res.json({
    success: true,
    data: { preferences },
  });
});

/**
 * Update user preferences
 */
export const updateUserPreferences = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user!.id;
  const preferencesData: UpdatePreferencesRequest = req.body;

  // Check if preferences exist
  const existingPreferences = await prisma.userPreferences.findUnique({
    where: { userId },
  });

  let preferences;
  if (existingPreferences) {
    // Update existing preferences
    preferences = await prisma.userPreferences.update({
      where: { userId },
      data: preferencesData,
    });
  } else {
    // Create new preferences
    preferences = await prisma.userPreferences.create({
      data: {
        userId,
        ...preferencesData,
      },
    });
  }

  res.json({
    success: true,
    data: { preferences },
    message: 'Preferences updated successfully',
  });
});

/**
 * Complete onboarding
 */
export const completeOnboarding = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user!.id;
  const { profile, preferences } = req.body;

  // Create or update profile
  const userProfile = await prisma.userProfile.upsert({
    where: { userId },
    update: profile,
    create: {
      userId,
      ...profile,
    },
  });

  // Create or update preferences
  const userPreferences = await prisma.userPreferences.upsert({
    where: { userId },
    update: preferences,
    create: {
      userId,
      ...preferences,
    },
  });

  res.json({
    success: true,
    data: {
      profile: userProfile,
      preferences: userPreferences,
    },
    message: 'Onboarding completed successfully',
  });
});

/**
 * Delete user account
 */
export const deleteUserAccount = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user!.id;

  // Delete user (this will cascade delete all related data due to Prisma schema)
  await prisma.user.delete({
    where: { id: userId },
  });

  res.json({
    success: true,
    message: 'Account deleted successfully',
  });
});

/**
 * Get user dashboard data
 */
export const getDashboardData = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user!.id;

  // Get recent workouts
  const recentWorkouts = await prisma.userWorkout.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: {
      workoutTemplate: true,
    },
  });

  // Get today's nutrition data
  const today = new Date().toISOString().split('T')[0];
  const todayNutrition = await prisma.userNutritionLog.findMany({
    where: {
      userId,
      date: new Date(today),
    },
    include: {
      food: true,
    },
  });

  // Calculate nutrition totals
  const nutritionSummary = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  };

  todayNutrition.forEach(log => {
    const multiplier = log.quantity / 100; // Convert from per 100g to actual quantity
    nutritionSummary.calories += (log.food.caloriesPer100g * multiplier);
    nutritionSummary.protein += (log.food.proteinPer100g * multiplier);
    nutritionSummary.carbs += (log.food.carbsPer100g * multiplier);
    nutritionSummary.fat += (log.food.fatPer100g * multiplier);
  });

  // Get recent progress measurements
  const recentMeasurements = await prisma.bodyMeasurement.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
    take: 2,
  });

  // Get active goals
  const activeGoals = await prisma.goal.findMany({
    where: {
      userId,
      achieved: false,
    },
    orderBy: { targetDate: 'asc' },
  });

  // Get recent AI recommendations
  const recentRecommendations = await prisma.aIReply.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 3,
  });

  // Calculate workout streak
  const workoutStreak = await calculateWorkoutStreak(userId);

  const dashboardData = {
    recentWorkouts,
    nutritionSummary: {
      today: nutritionSummary,
      weekly: [], // TODO: Calculate weekly data
    },
    progressMetrics: {
      weight: {
        current: recentMeasurements[0]?.weight || 0,
        change: recentMeasurements.length > 1 
          ? (recentMeasurements[0]?.weight || 0) - (recentMeasurements[1]?.weight || 0)
          : 0,
        trend: 'stable', // TODO: Calculate trend
      },
      workouts: {
        thisWeek: await getWorkoutsThisWeek(userId),
        lastWeek: await getWorkoutsLastWeek(userId),
        streak: workoutStreak,
      },
    },
    goals: activeGoals,
    recommendations: recentRecommendations,
  };

  res.json({
    success: true,
    data: dashboardData,
  });
});

// Helper functions
async function calculateWorkoutStreak(userId: string): Promise<number> {
  const workouts = await prisma.userWorkout.findMany({
    where: {
      userId,
      completedAt: {
        not: null,
      },
    },
    orderBy: { completedAt: 'desc' },
  });

  if (workouts.length === 0) return 0;

  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  for (const workout of workouts) {
    const workoutDate = new Date(workout.completedAt!);
    workoutDate.setHours(0, 0, 0, 0);

    const diffTime = currentDate.getTime() - workoutDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === streak) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

async function getWorkoutsThisWeek(userId: string): Promise<number> {
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(endOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  const count = await prisma.userWorkout.count({
    where: {
      userId,
      completedAt: {
        gte: startOfWeek,
        lte: endOfWeek,
      },
    },
  });

  return count;
}

async function getWorkoutsLastWeek(userId: string): Promise<number> {
  const startOfLastWeek = new Date();
  startOfLastWeek.setDate(startOfLastWeek.getDate() - startOfLastWeek.getDay() - 7);
  startOfLastWeek.setHours(0, 0, 0, 0);

  const endOfLastWeek = new Date(startOfLastWeek);
  endOfLastWeek.setDate(endOfLastWeek.getDate() + 6);
  endOfLastWeek.setHours(23, 59, 59, 999);

  const count = await prisma.userWorkout.count({
    where: {
      userId,
      completedAt: {
        gte: startOfLastWeek,
        lte: endOfLastWeek,
      },
    },
  });

  return count;
}