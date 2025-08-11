import { Request } from 'express';
import { User, UserProfile, UserPreferences } from '@prisma/client';

// Extended Express Request with user
export interface AuthenticatedRequest extends Request {
  user?: User & {
    profile?: UserProfile;
    preferences?: UserPreferences;
  };
}

// Authentication types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

export interface AuthResponse {
  user: Omit<User, 'passwordHash'>;
  accessToken: string;
  refreshToken: string;
}

// User types
export interface UpdateProfileRequest {
  age?: number;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY';
  height?: number;
  weight?: number;
  fitnessLevel?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
  goals?: string[];
  activityLevel?: 'SEDENTARY' | 'LIGHTLY_ACTIVE' | 'MODERATELY_ACTIVE' | 'VERY_ACTIVE' | 'EXTREMELY_ACTIVE';
  medicalConditions?: string[];
  injuries?: string[];
}

export interface UpdatePreferencesRequest {
  equipmentAvailable?: string[];
  workoutDuration?: number;
  workoutDaysPerWeek?: number;
  dietaryRestrictions?: string[];
  allergies?: string[];
  cuisinePreferences?: string[];
  budgetPerWeek?: number;
  timeZone?: string;
  notificationSettings?: Record<string, any>;
}

// Workout types
export interface GenerateWorkoutRequest {
  duration?: number;
  muscleGroups?: string[];
  equipment?: string[];
  difficulty?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
  goals?: string[];
}

export interface WorkoutExercise {
  exerciseId: string;
  sets: number;
  reps?: number;
  weight?: number;
  duration?: number;
  restTime: number;
  notes?: string;
}

export interface CreateWorkoutRequest {
  name: string;
  workoutTemplateId?: string;
  duration: number;
  exercises: WorkoutExercise[];
  notes?: string;
}

export interface LogWorkoutRequest {
  workoutId: string;
  exercises: {
    exerciseId: string;
    setsCompleted: number;
    repsCompleted?: number;
    weightUsed?: number;
    duration?: number;
    notes?: string;
  }[];
  rating?: number;
  notes?: string;
}

// Nutrition types
export interface GenerateMealPlanRequest {
  date: string;
  targetCalories?: number;
  dietaryRestrictions?: string[];
  preferences?: string[];
}

export interface LogFoodRequest {
  foodId: string;
  quantity: number;
  mealType: 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';
  date: string;
  notes?: string;
}

export interface SearchFoodRequest {
  query: string;
  limit?: number;
}

// Progress types
export interface LogMeasurementRequest {
  date: string;
  weight?: number;
  bodyFat?: number;
  muscleMass?: number;
  chest?: number;
  waist?: number;
  hips?: number;
  biceps?: number;
  thighs?: number;
  calves?: number;
  notes?: string;
}

export interface UploadProgressPhotoRequest {
  date: string;
  bodyPart: 'FRONT_FULL' | 'BACK_FULL' | 'SIDE_FULL' | 'CHEST' | 'ARMS' | 'LEGS' | 'ABS' | 'SHOULDERS';
  notes?: string;
}

export interface CreateGoalRequest {
  type: 'WEIGHT_LOSS' | 'MUSCLE_GAIN' | 'ENDURANCE' | 'STRENGTH' | 'FLEXIBILITY' | 'GENERAL_FITNESS' | 'SPORT_SPECIFIC';
  title: string;
  description?: string;
  targetValue: number;
  targetDate: string;
}

// AI types
export interface ChatRequest {
  message: string;
  context?: {
    workoutHistory?: any[];
    nutritionHistory?: any[];
    progressData?: any;
  };
}

export interface AIRecommendationRequest {
  type: 'WORKOUT' | 'NUTRITION' | 'MOTIVATION' | 'FORM_CORRECTION' | 'PROGRESS_ANALYSIS';
  context?: Record<string, any>;
}

// Social types
export interface SendConnectionRequest {
  connectedUserId: string;
}

export interface UpdateConnectionRequest {
  connectionId: string;
  status: 'ACCEPTED' | 'REJECTED' | 'BLOCKED';
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Dashboard types
export interface DashboardData {
  recentWorkouts: any[];
  nutritionSummary: {
    today: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
    };
    weekly: {
      calories: number[];
      protein: number[];
      carbs: number[];
      fat: number[];
    };
  };
  progressMetrics: {
    weight: {
      current: number;
      change: number;
      trend: 'up' | 'down' | 'stable';
    };
    workouts: {
      thisWeek: number;
      lastWeek: number;
      streak: number;
    };
  };
  goals: any[];
  recommendations: any[];
}

// Error types
export interface AppError extends Error {
  statusCode: number;
  isOperational: boolean;
}

// File upload types
export interface FileUploadRequest {
  file: Express.Multer.File;
  type: 'profile' | 'progress' | 'workout';
}

// Notification types
export interface NotificationSettings {
  email: {
    workoutReminders: boolean;
    progressUpdates: boolean;
    goalAchievements: boolean;
    weeklyReports: boolean;
  };
  push: {
    workoutReminders: boolean;
    progressUpdates: boolean;
    goalAchievements: boolean;
    motivationalMessages: boolean;
  };
  sms: {
    workoutReminders: boolean;
    goalAchievements: boolean;
  };
}

// Analytics types
export interface WorkoutAnalytics {
  totalWorkouts: number;
  totalDuration: number;
  averageRating: number;
  favoriteExercises: Array<{
    exerciseId: string;
    name: string;
    count: number;
  }>;
  weeklyProgress: Array<{
    week: string;
    workouts: number;
    duration: number;
    calories: number;
  }>;
}

export interface NutritionAnalytics {
  averageCalories: number;
  macroDistribution: {
    protein: number;
    carbs: number;
    fat: number;
  };
  mostConsumedFoods: Array<{
    foodId: string;
    name: string;
    count: number;
    totalCalories: number;
  }>;
  weeklyTrends: Array<{
    week: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }>;
}

export interface ProgressAnalytics {
  weightTrend: Array<{
    date: string;
    weight: number;
  }>;
  bodyComposition: {
    current: {
      weight: number;
      bodyFat: number;
      muscleMass: number;
    };
    changes: {
      weight: number;
      bodyFat: number;
      muscleMass: number;
    };
  };
  measurements: {
    chest: number[];
    waist: number[];
    hips: number[];
    biceps: number[];
    thighs: number[];
    calves: number[];
  };
}