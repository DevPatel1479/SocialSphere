import { AppError, NotFoundError } from '../errors/app.error.js';
import { envConfig } from '../config/env.config.js';

export const notFoundHandler = (req, _res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
};

/**
 * Translates operational, Mongoose, JWT, JSON syntax, and unexpected errors
 * into a single consistent JSON format without leaking stack traces in production.
 */
const normalizeError = (err) => {
  if (err instanceof AppError) {
    return err;
  }

  if (err?.type === 'entity.parse.failed') {
    return new AppError('Malformed JSON payload', 400, 'INVALID_JSON');
  }

  if (err?.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return new AppError('Image file is too large for upload.', 413, 'FILE_TOO_LARGE');
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE' || err.code === 'LIMIT_FILE_COUNT') {
      return new AppError('Only one image file can be uploaded per post.', 400, 'INVALID_UPLOAD');
    }
    return new AppError(err.message || 'Invalid file upload', 400, 'INVALID_UPLOAD');
  }

  if (err?.name === 'CastError') {
    return new AppError(`Invalid ${err.path || 'identifier'} format`, 400, 'INVALID_ID');
  }

  if (err?.name === 'ValidationError' && err?.errors) {
    const details = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    return new AppError(details[0]?.message || 'Validation failed', 422, 'VALIDATION_ERROR', details);
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    return new AppError(`An account with that ${field} already exists`, 409, 'DUPLICATE_KEY');
  }

  if (err?.name === 'JsonWebTokenError') {
    return new AppError('Invalid authentication token', 401, 'INVALID_TOKEN');
  }

  if (err?.name === 'TokenExpiredError') {
    return new AppError('Session expired. Please log in again', 401, 'TOKEN_EXPIRED');
  }

  return new AppError('Something went wrong. Please try again later.', 500, 'INTERNAL_ERROR');
};

export const globalErrorHandler = (err, req, res, _next) => {
  const normalized = normalizeError(err);

  if (normalized.statusCode >= 500) {
    console.error(`[ERROR] id=${req.id}:`, err);
  }

  const response = {
    success: false,
    code: normalized.code,
    message: normalized.message,
    requestId: req.id,
  };

  if (normalized.errors) {
    response.errors = normalized.errors;
  }

  if (!envConfig.isProduction && normalized.statusCode >= 500) {
    response.debug = err.message;
  }

  res.status(normalized.statusCode).json(response);
};
