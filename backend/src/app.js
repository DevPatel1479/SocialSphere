import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { envConfig } from './config/env.config.js';
import { UserModel } from './models/user.model.js';
import { PostModel } from './models/post.model.js';
import { UserRepository } from './repositories/user.repository.js';
import { PostRepository } from './repositories/post.repository.js';
import { PasswordService } from './services/password.service.js';
import { TokenService } from './services/token.service.js';
import { AuthService } from './services/auth.service.js';
import { PostService } from './services/post.service.js';
import { createImageStorageService } from './services/imageStorage.service.js';
import { AuthController } from './controllers/auth.controller.js';
import { PostController } from './controllers/post.controller.js';
import { AuthMiddleware } from './middlewares/auth.middleware.js';
import { createImageUploadMiddleware } from './middlewares/upload.middleware.js';
import { requestLogger } from './middlewares/requestLogger.middleware.js';
import { sanitizeRequest } from './middlewares/sanitize.middleware.js';
import {
  createApiRateLimiter,
  createAuthRateLimiter,
} from './middlewares/rateLimit.middleware.js';
import {
  globalErrorHandler,
  notFoundHandler,
} from './middlewares/error.middleware.js';
import { createApiRouter } from './routes/index.js';
import { ForbiddenError } from './errors/app.error.js';

/**
 * Composition root: wires repositories, services, controllers, and middlewares
 * using explicit constructor injection (Dependency Inversion Principle).
 */
export const createApp = ({ database }) => {
  const app = express();

  // Trust Render / reverse-proxy headers so rate limiting reads real client IPs
  app.set('trust proxy', 1);

  // Core security & request parsing middlewares
  app.use(requestLogger);
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || envConfig.allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new ForbiddenError('Origin not allowed by CORS policy'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    })
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));
  app.use(sanitizeRequest);

  const apiRateLimiter = createApiRateLimiter({
    windowMs: envConfig.rateLimitWindowMs,
    max: envConfig.rateLimitMaxRequests,
  });
  const authRateLimiter = createAuthRateLimiter({
    windowMs: envConfig.rateLimitWindowMs,
    max: envConfig.authRateLimitMaxRequests,
  });

  app.use('/api', apiRateLimiter);

  // Dependency injection graph
  const userRepository = new UserRepository(UserModel);
  const postRepository = new PostRepository(PostModel);

  const passwordService = new PasswordService(12);
  const tokenService = new TokenService({
    secret: envConfig.jwtSecret,
    expiresIn: envConfig.jwtExpiresIn,
  });

  const imageStorageService = createImageStorageService(envConfig);
  const imageUploadMiddleware = createImageUploadMiddleware({
    maxBytes: envConfig.maxImageSizeBytes,
  });

  const authService = new AuthService({
    userRepository,
    passwordService,
    tokenService,
  });
  const postService = new PostService({ postRepository, imageStorageService });

  const authMiddleware = new AuthMiddleware({ tokenService, userRepository });
  const authController = new AuthController(authService);
  const postController = new PostController(postService);

  // Mount API routes
  app.get('/', (_req, res) => {
    res.json({
      success: true,
      message: 'SocialSphere API is running. Visit /api/v1/health for status.',
    });
  });

  app.use(
    '/api/v1',
    createApiRouter({
      authController,
      postController,
      authMiddleware,
      imageUploadMiddleware,
      authRateLimiter,
      imageStorageService,
      database,
    })
  );

  // Terminal 404 & standardized global error handlers
  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
};
