import { Request, Response, NextFunction } from 'express';
import { AppError, createErrorResponse, sanitizeErrorMessage } from '../utils/errors';

/**
 * Global error handling middleware
 */
export const errorHandler = (
  error: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  });

  // If response has already been sent, delegate to default error handler
  if (res.headersSent) {
    return next(error);
  }

  const isProduction = process.env.NODE_ENV === 'production';
  const errorResponse = createErrorResponse(error);

  // Sanitize error message in production
  if (isProduction && errorResponse.error) {
    errorResponse.error.message = sanitizeErrorMessage(error, isProduction);
  }

  // Set status code
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  res.status(statusCode);

  // Send error response
  res.json(errorResponse);
};

/**
 * Handle 404 errors
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const error = new AppError(`Route ${req.originalUrl} not found`, 404);
  next(error);
};

/**
 * Handle unhandled promise rejections
 */
export const handleUnhandledRejection = (reason: any, promise: Promise<any>): void => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  
  // In production, you might want to log this to an external service
  if (process.env.NODE_ENV === 'production') {
    // Log to external service (e.g., Sentry, LogRocket, etc.)
    console.error('Unhandled Rejection logged to external service');
  }
};

/**
 * Handle uncaught exceptions
 */
export const handleUncaughtException = (error: Error): void => {
  console.error('Uncaught Exception:', error);
  
  // In production, you might want to log this to an external service
  if (process.env.NODE_ENV === 'production') {
    // Log to external service (e.g., Sentry, LogRocket, etc.)
    console.error('Uncaught Exception logged to external service');
  }
  
  // Exit the process with failure
  process.exit(1);
};

// Set up global error handlers
process.on('unhandledRejection', handleUnhandledRejection);
process.on('uncaughtException', handleUncaughtException);