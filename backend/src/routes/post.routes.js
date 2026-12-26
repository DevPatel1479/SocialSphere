import { Router } from 'express';
import { validate } from '../middlewares/validate.middleware.js';
import {
  addCommentSchema,
  createPostSchema,
  feedQuerySchema,
  postIdParamsSchema,
} from '../validators/post.validator.js';

export const createPostRouter = ({ postController, authMiddleware, imageUploadMiddleware }) => {
  const router = Router();

  // Public feed & detail views still parse optional JWTs so `isLikedByMe` is accurate
  router.get('/', authMiddleware.optionalAuth, validate(feedQuerySchema), postController.getFeed);
  router.get(
    '/:postId',
    authMiddleware.optionalAuth,
    validate(postIdParamsSchema),
    postController.getPostById
  );

  // Authenticated mutations
  router.post(
    '/',
    authMiddleware.requireAuth,
    imageUploadMiddleware,
    validate(createPostSchema),
    postController.createPost
  );
  router.post(
    '/:postId/like',
    authMiddleware.requireAuth,
    validate(postIdParamsSchema),
    postController.toggleLike
  );
  router.post(
    '/:postId/comments',
    authMiddleware.requireAuth,
    validate(addCommentSchema),
    postController.addComment
  );
  router.delete(
    '/:postId',
    authMiddleware.requireAuth,
    validate(postIdParamsSchema),
    postController.deletePost
  );

  return router;
};
