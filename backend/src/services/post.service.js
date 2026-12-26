import {
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../errors/app.error.js';

/**
 * Business logic for posts, public feed pagination, likes, and comments.
 * Keeps DB shape separated from API DTOs returned to the client.
 */
export class PostService {
  constructor({ postRepository, imageStorageService }) {
    this.postRepository = postRepository;
    this.imageStorageService = imageStorageService;
  }

  toPostDto(post, currentUserId = null, { includeComments = false } = {}) {
    const currentIdString = currentUserId ? currentUserId.toString() : null;
    const likes = Array.isArray(post.likes) ? post.likes : [];
    const comments = Array.isArray(post.comments) ? post.comments : [];

    const dto = {
      id: post._id.toString(),
      author: {
        id: post.authorId.toString(),
        username: post.authorUsername,
        displayName: post.authorDisplayName,
        avatarColor: post.authorAvatarColor || '#2563EB',
      },
      text: post.text || '',
      imageUrl: post.imageUrl || '',
      likesCount: post.likesCount ?? likes.length,
      likedBy: likes.map((entry) => entry.username),
      isLikedByMe: currentIdString
        ? likes.some((entry) => entry.userId.toString() === currentIdString)
        : false,
      commentsCount: post.commentsCount ?? comments.length,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };

    if (includeComments) {
      dto.comments = [...comments]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map((comment) => ({
          id: comment._id.toString(),
          author: {
            id: comment.userId.toString(),
            username: comment.username,
            displayName: comment.displayName,
            avatarColor: comment.avatarColor || '#2563EB',
          },
          text: comment.text,
          createdAt: comment.createdAt,
        }));
    } else {
      // Include a lightweight preview of the most recent comment in feed cards
      dto.commentUsernames = [...new Set(comments.map((c) => c.username))].slice(0, 5);
    }

    return dto;
  }

  async createPost(user, { text = '', file = null }) {
    const cleanText = text.trim();

    if (!cleanText && !file) {
      throw new ValidationError('Please write some text, upload an image, or both.', [
        { field: 'text', message: 'Please write some text, upload an image, or both.' },
      ]);
    }

    const imageUrl = file ? await this.imageStorageService.upload(file) : '';

    const post = await this.postRepository.create({
      authorId: user._id,
      authorUsername: user.username,
      authorDisplayName: user.displayName,
      authorAvatarColor: user.avatarColor,
      text: cleanText,
      imageUrl,
    });

    return this.toPostDto(post, user._id, { includeComments: true });
  }

  async getFeed(query, currentUser = null) {
    const { page, limit, sort, filter, search, author } = query;

    if (filter === 'mine' && !currentUser) {
      throw new UnauthorizedError('Log in to view your posts');
    }

    const { items, totalItems } = await this.postRepository.findFeed({
      page,
      limit,
      sort,
      filter,
      search,
      author,
      currentUserId: currentUser?._id || null,
    });

    const totalPages = Math.max(1, Math.ceil(totalItems / limit));

    return {
      posts: items.map((post) => this.toPostDto(post, currentUser?._id || null)),
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async getPostById(postId, currentUser = null) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new NotFoundError('Post not found');
    }

    return this.toPostDto(post, currentUser?._id || null, { includeComments: true });
  }

  async toggleLike(postId, user) {
    const likeEntry = {
      userId: user._id,
      username: user.username,
      createdAt: new Date(),
    };

    // Single round-trip fast path: atomically add like if not already present.
    let updated = await this.postRepository.addLikeAtomic(postId, likeEntry);
    let isLikedByMe = true;

    if (!updated) {
      // Otherwise either the user already liked it (so unlike) or the post does not exist.
      updated = await this.postRepository.removeLikeAtomic(postId, user._id);
      isLikedByMe = false;
    }

    if (!updated) {
      throw new NotFoundError('Post not found');
    }

    return {
      postId: updated._id.toString(),
      likesCount: updated.likesCount,
      likedBy: updated.likes.map((entry) => entry.username),
      isLikedByMe,
    };
  }

  async addComment(postId, user, { text }) {
    const updated = await this.postRepository.addComment(postId, {
      userId: user._id,
      username: user.username,
      displayName: user.displayName,
      avatarColor: user.avatarColor,
      text,
      createdAt: new Date(),
    });

    if (!updated) {
      throw new NotFoundError('Post not found');
    }

    const latestComment = updated.comments[updated.comments.length - 1];
    return {
      postId: updated._id.toString(),
      commentsCount: updated.commentsCount,
      comment: {
        id: latestComment._id.toString(),
        author: {
          id: latestComment.userId.toString(),
          username: latestComment.username,
          displayName: latestComment.displayName,
          avatarColor: latestComment.avatarColor || '#2563EB',
        },
        text: latestComment.text,
        createdAt: latestComment.createdAt,
      },
    };
  }

  async deletePost(postId, user) {
    const existing = await this.postRepository.findById(postId);
    if (!existing) {
      throw new NotFoundError('Post not found');
    }

    if (existing.authorId.toString() !== user._id.toString()) {
      throw new ForbiddenError('You can only delete your own posts');
    }

    await this.postRepository.deleteByIdAndAuthor(postId, user._id);
    return { postId };
  }
}
