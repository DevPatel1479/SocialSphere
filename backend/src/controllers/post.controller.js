import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Thin HTTP adapter for post, feed, like, and comment endpoints.
 */
export class PostController {
  constructor(postService) {
    this.postService = postService;
  }

  createPost = asyncHandler(async (req, res) => {
    const post = await this.postService.createPost(req.user, {
      text: req.body.text,
      file: req.file || null,
    });
    return ApiResponse.created(res, 'Post published successfully', { post });
  });

  getFeed = asyncHandler(async (req, res) => {
    const { posts, pagination } = await this.postService.getFeed(req.query, req.user);
    return ApiResponse.success(res, {
      message: 'Feed fetched successfully',
      data: { posts },
      meta: { pagination },
    });
  });

  getPostById = asyncHandler(async (req, res) => {
    const post = await this.postService.getPostById(req.params.postId, req.user);
    return ApiResponse.success(res, {
      message: 'Post fetched successfully',
      data: { post },
    });
  });

  toggleLike = asyncHandler(async (req, res) => {
    const result = await this.postService.toggleLike(req.params.postId, req.user);
    return ApiResponse.success(res, {
      message: result.isLikedByMe ? 'Post liked' : 'Post unliked',
      data: result,
    });
  });

  addComment = asyncHandler(async (req, res) => {
    const result = await this.postService.addComment(
      req.params.postId,
      req.user,
      req.body
    );
    return ApiResponse.created(res, 'Comment added successfully', result);
  });

  deletePost = asyncHandler(async (req, res) => {
    const result = await this.postService.deletePost(req.params.postId, req.user);
    return ApiResponse.success(res, {
      message: 'Post deleted successfully',
      data: result,
    });
  });
}
