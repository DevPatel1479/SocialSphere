import { Router } from 'express';
import { createAuthRouter } from './auth.routes.js';
import { createPostRouter } from './post.routes.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const createApiRouter = ({
  authController,
  postController,
  authMiddleware,
  authRateLimiter,
  database,
}) => {
  const router = Router();

  router.get('/health', (_req, res) => {
    ApiResponse.success(res, {
      message: 'SocialSphere API is healthy',
      data: {
        status: 'ok',
        database: database.getStatus(),
        timestamp: new Date().toISOString(),
      },
    });
  });

  router.use('/auth', createAuthRouter({ authController, authMiddleware, authRateLimiter }));
  router.use('/posts', createPostRouter({ postController, authMiddleware }));

  return router;
};
