/**
 * Wraps async Express route handlers so rejected promises reach error middleware.
 */
export const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};
