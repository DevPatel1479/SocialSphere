import { Router } from 'express';
import { validate } from '../middlewares/validate.middleware.js';
import { loginSchema, signupSchema } from '../validators/auth.validator.js';

export const createAuthRouter = ({ authController, authMiddleware, authRateLimiter }) => {
  const router = Router();

  router.post('/signup', authRateLimiter, validate(signupSchema), authController.signup);
  router.post('/login', authRateLimiter, validate(loginSchema), authController.login);
  router.get('/me', authMiddleware.requireAuth, authController.me);

  return router;
};
