import { Router } from 'express';
import { createAuthRouter } from './auth.routes.js';
import { createPostRouter } from './post.routes.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const createApiRouter = ({
  authController,
  postController,
  authMiddleware,
  imageUploadMiddleware,
  authRateLimiter,
  imageStorageService,
  database,
}) => {
  const router = Router();

  router.get('/health', (_req, res) => {
    ApiResponse.success(res, {
      message: 'SocialSphere API is healthy',
      data: {
        status: 'ok',
        database: database.getStatus(),
        imageStorage: {
          mode: imageStorageService.mode,
          maxBytes: imageStorageService.maxBytes,
        },
        timestamp: new Date().toISOString(),
      },
    });
  });

  router.use('/auth', createAuthRouter({ authController, authMiddleware, authRateLimiter }));
  router.use('/posts', createPostRouter({ postController, authMiddleware, imageUploadMiddleware }));

  return router;
};
