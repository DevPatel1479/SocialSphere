import rateLimit from 'express-rate-limit';

const buildLimitHandler = (message) => (req, res) => {
  res.status(429).json({
    success: false,
    code: 'TOO_MANY_REQUESTS',
    message,
    requestId: req.id,
  });
};

export const createApiRateLimiter = ({ windowMs, max }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: buildLimitHandler('Too many requests. Please slow down and try again shortly.'),
  });

export const createAuthRateLimiter = ({ windowMs, max }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: buildLimitHandler('Too many authentication attempts. Please try again later.'),
  });
