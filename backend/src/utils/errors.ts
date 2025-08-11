export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication failed') {
    super(message, 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409);
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Too many requests') {
    super(message, 429);
  }
}

export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed') {
    super(message, 500, false);
  }
}

export class ExternalServiceError extends AppError {
  constructor(service: string, message: string = 'External service error') {
    super(`${service}: ${message}`, 502, false);
  }
}

export class FileUploadError extends AppError {
  constructor(message: string = 'File upload failed') {
    super(message, 400);
  }
}

export class AIError extends AppError {
  constructor(message: string = 'AI service error') {
    super(message, 500, false);
  }
}

// Error codes for consistent error handling
export const ErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  RATE_LIMIT: 'RATE_LIMIT',
  DATABASE_ERROR: 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  FILE_UPLOAD_ERROR: 'FILE_UPLOAD_ERROR',
  AI_ERROR: 'AI_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;

// Error messages for consistent messaging
export const ErrorMessages = {
  INVALID_EMAIL: 'Please provide a valid email address',
  INVALID_PASSWORD: 'Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character',
  EMAIL_ALREADY_EXISTS: 'An account with this email already exists',
  INVALID_CREDENTIALS: 'Invalid email or password',
  TOKEN_EXPIRED: 'Token has expired',
  TOKEN_INVALID: 'Invalid token',
  USER_NOT_FOUND: 'User not found',
  WORKOUT_NOT_FOUND: 'Workout not found',
  EXERCISE_NOT_FOUND: 'Exercise not found',
  FOOD_NOT_FOUND: 'Food not found',
  MEAL_PLAN_NOT_FOUND: 'Meal plan not found',
  PROGRESS_NOT_FOUND: 'Progress data not found',
  GOAL_NOT_FOUND: 'Goal not found',
  FILE_TOO_LARGE: 'File size exceeds the maximum limit',
  INVALID_FILE_TYPE: 'Invalid file type',
  UPLOAD_FAILED: 'File upload failed',
  AI_SERVICE_UNAVAILABLE: 'AI service is currently unavailable',
  DATABASE_CONNECTION_FAILED: 'Database connection failed',
  EXTERNAL_API_ERROR: 'External API error',
  RATE_LIMIT_EXCEEDED: 'Rate limit exceeded. Please try again later',
  INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action',
  RESOURCE_ALREADY_EXISTS: 'Resource already exists',
  INVALID_REQUEST_DATA: 'Invalid request data',
  MISSING_REQUIRED_FIELDS: 'Missing required fields',
} as const;

// Helper function to create standardized error responses
export const createErrorResponse = (error: AppError | Error) => {
  if (error instanceof AppError) {
    return {
      success: false,
      error: {
        message: error.message,
        statusCode: error.statusCode,
        code: getErrorCode(error),
      },
    };
  }

  return {
    success: false,
    error: {
      message: 'Internal server error',
      statusCode: 500,
      code: ErrorCodes.INTERNAL_SERVER_ERROR,
    },
  };
};

// Helper function to get error code based on error type
const getErrorCode = (error: AppError): string => {
  switch (error.constructor) {
    case ValidationError:
      return ErrorCodes.VALIDATION_ERROR;
    case AuthenticationError:
      return ErrorCodes.AUTHENTICATION_ERROR;
    case AuthorizationError:
      return ErrorCodes.AUTHORIZATION_ERROR;
    case NotFoundError:
      return ErrorCodes.NOT_FOUND;
    case ConflictError:
      return ErrorCodes.CONFLICT;
    case RateLimitError:
      return ErrorCodes.RATE_LIMIT;
    case DatabaseError:
      return ErrorCodes.DATABASE_ERROR;
    case ExternalServiceError:
      return ErrorCodes.EXTERNAL_SERVICE_ERROR;
    case FileUploadError:
      return ErrorCodes.FILE_UPLOAD_ERROR;
    case AIError:
      return ErrorCodes.AI_ERROR;
    default:
      return ErrorCodes.INTERNAL_SERVER_ERROR;
  }
};

// Helper function to handle async errors
export const asyncHandler = (fn: Function) => {
  return (req: any, res: any, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Helper function to validate required fields
export const validateRequiredFields = (data: any, requiredFields: string[]): void => {
  const missingFields = requiredFields.filter(field => !data[field]);
  
  if (missingFields.length > 0) {
    throw new ValidationError(`Missing required fields: ${missingFields.join(', ')}`);
  }
};

// Helper function to validate field types
export const validateFieldTypes = (data: any, fieldTypes: Record<string, string>): void => {
  for (const [field, expectedType] of Object.entries(fieldTypes)) {
    if (data[field] !== undefined) {
      const actualType = typeof data[field];
      if (actualType !== expectedType) {
        throw new ValidationError(`Field '${field}' must be of type ${expectedType}, got ${actualType}`);
      }
    }
  }
};

// Helper function to sanitize error messages in production
export const sanitizeErrorMessage = (error: Error, isProduction: boolean): string => {
  if (isProduction && error instanceof AppError && !error.isOperational) {
    return 'An unexpected error occurred';
  }
  return error.message;
};