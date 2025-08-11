import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { ValidationError } from '../utils/errors';

/**
 * Generic validation middleware using Zod schemas
 */
export const validateRequest = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedData = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      // Replace request data with validated data
      req.body = validatedData.body || req.body;
      req.query = validatedData.query || req.query;
      req.params = validatedData.params || req.params;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        
        next(new ValidationError(`Validation failed: ${validationErrors.map(e => e.message).join(', ')}`));
      } else {
        next(error);
      }
    }
  };
};

// Authentication schemas
export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    fullName: z.string().min(1, 'Full name is required').max(100, 'Full name too long'),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Token is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
  }),
});

// User profile schemas
export const updateProfileSchema = z.object({
  body: z.object({
    age: z.number().min(13).max(120).optional(),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY']).optional(),
    height: z.number().min(100).max(250).optional(), // cm
    weight: z.number().min(30).max(300).optional(), // kg
    fitnessLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional(),
    goals: z.array(z.string()).optional(),
    activityLevel: z.enum(['SEDENTARY', 'LIGHTLY_ACTIVE', 'MODERATELY_ACTIVE', 'VERY_ACTIVE', 'EXTREMELY_ACTIVE']).optional(),
    medicalConditions: z.array(z.string()).optional(),
    injuries: z.array(z.string()).optional(),
  }),
});

export const updatePreferencesSchema = z.object({
  body: z.object({
    equipmentAvailable: z.array(z.string()).optional(),
    workoutDuration: z.number().min(15).max(180).optional(), // minutes
    workoutDaysPerWeek: z.number().min(1).max(7).optional(),
    dietaryRestrictions: z.array(z.string()).optional(),
    allergies: z.array(z.string()).optional(),
    cuisinePreferences: z.array(z.string()).optional(),
    budgetPerWeek: z.number().min(0).optional(),
    timeZone: z.string().optional(),
    notificationSettings: z.record(z.any()).optional(),
  }),
});

// Workout schemas
export const generateWorkoutSchema = z.object({
  query: z.object({
    duration: z.string().transform(val => parseInt(val)).pipe(z.number().min(15).max(180)).optional(),
    muscleGroups: z.string().transform(val => val.split(',')).pipe(z.array(z.string())).optional(),
    equipment: z.string().transform(val => val.split(',')).pipe(z.array(z.string())).optional(),
    difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional(),
    goals: z.string().transform(val => val.split(',')).pipe(z.array(z.string())).optional(),
  }),
});

export const createWorkoutSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Workout name is required').max(100, 'Workout name too long'),
    workoutTemplateId: z.string().optional(),
    duration: z.number().min(15).max(180, 'Duration must be between 15 and 180 minutes'),
    exercises: z.array(z.object({
      exerciseId: z.string().min(1, 'Exercise ID is required'),
      sets: z.number().min(1, 'At least 1 set required'),
      reps: z.number().min(1).optional(),
      weight: z.number().min(0).optional(),
      duration: z.number().min(1).optional(), // seconds
      restTime: z.number().min(0, 'Rest time cannot be negative'),
      notes: z.string().optional(),
    })).min(1, 'At least one exercise is required'),
    notes: z.string().optional(),
  }),
});

export const logWorkoutSchema = z.object({
  body: z.object({
    workoutId: z.string().min(1, 'Workout ID is required'),
    exercises: z.array(z.object({
      exerciseId: z.string().min(1, 'Exercise ID is required'),
      setsCompleted: z.number().min(0, 'Sets completed cannot be negative'),
      repsCompleted: z.number().min(0).optional(),
      weightUsed: z.number().min(0).optional(),
      duration: z.number().min(0).optional(),
      notes: z.string().optional(),
    })).min(1, 'At least one exercise log is required'),
    rating: z.number().min(1).max(5).optional(),
    notes: z.string().optional(),
  }),
});

// Nutrition schemas
export const generateMealPlanSchema = z.object({
  body: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    targetCalories: z.number().min(1000).max(5000).optional(),
    dietaryRestrictions: z.array(z.string()).optional(),
    preferences: z.array(z.string()).optional(),
  }),
});

export const logFoodSchema = z.object({
  body: z.object({
    foodId: z.string().min(1, 'Food ID is required'),
    quantity: z.number().min(0.1, 'Quantity must be greater than 0'),
    mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    notes: z.string().optional(),
  }),
});

export const searchFoodSchema = z.object({
  query: z.object({
    query: z.string().min(1, 'Search query is required').max(100, 'Search query too long'),
    limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(50)).optional(),
  }),
});

// Progress schemas
export const logMeasurementSchema = z.object({
  body: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    weight: z.number().min(30).max(300).optional(), // kg
    bodyFat: z.number().min(0).max(50).optional(), // percentage
    muscleMass: z.number().min(0).max(200).optional(), // kg
    chest: z.number().min(50).max(200).optional(), // cm
    waist: z.number().min(50).max(200).optional(), // cm
    hips: z.number().min(50).max(200).optional(), // cm
    biceps: z.number().min(20).max(100).optional(), // cm
    thighs: z.number().min(30).max(150).optional(), // cm
    calves: z.number().min(20).max(100).optional(), // cm
    notes: z.string().optional(),
  }),
});

export const uploadProgressPhotoSchema = z.object({
  body: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    bodyPart: z.enum(['FRONT_FULL', 'BACK_FULL', 'SIDE_FULL', 'CHEST', 'ARMS', 'LEGS', 'ABS', 'SHOULDERS']),
    notes: z.string().optional(),
  }),
});

export const createGoalSchema = z.object({
  body: z.object({
    type: z.enum(['WEIGHT_LOSS', 'MUSCLE_GAIN', 'ENDURANCE', 'STRENGTH', 'FLEXIBILITY', 'GENERAL_FITNESS', 'SPORT_SPECIFIC']),
    title: z.string().min(1, 'Goal title is required').max(100, 'Goal title too long'),
    description: z.string().optional(),
    targetValue: z.number().min(0, 'Target value must be positive'),
    targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Target date must be in YYYY-MM-DD format'),
  }),
});

// AI schemas
export const chatSchema = z.object({
  body: z.object({
    message: z.string().min(1, 'Message is required').max(1000, 'Message too long'),
    context: z.object({
      workoutHistory: z.array(z.any()).optional(),
      nutritionHistory: z.array(z.any()).optional(),
      progressData: z.any().optional(),
    }).optional(),
  }),
});

export const aiRecommendationSchema = z.object({
  body: z.object({
    type: z.enum(['WORKOUT', 'NUTRITION', 'MOTIVATION', 'FORM_CORRECTION', 'PROGRESS_ANALYSIS']),
    context: z.record(z.any()).optional(),
  }),
});

// Social schemas
export const sendConnectionSchema = z.object({
  body: z.object({
    connectedUserId: z.string().min(1, 'User ID is required'),
  }),
});

export const updateConnectionSchema = z.object({
  body: z.object({
    connectionId: z.string().min(1, 'Connection ID is required'),
    status: z.enum(['ACCEPTED', 'REJECTED', 'BLOCKED']),
  }),
});

// Pagination schema
export const paginationSchema = z.object({
  query: z.object({
    page: z.string().transform(val => parseInt(val)).pipe(z.number().min(1)).optional(),
    limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(100)).optional(),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
  }),
});

// File upload schema
export const fileUploadSchema = z.object({
  file: z.object({
    fieldname: z.string(),
    originalname: z.string(),
    encoding: z.string(),
    mimetype: z.string(),
    size: z.number(),
    destination: z.string(),
    filename: z.string(),
    path: z.string(),
  }),
});