const SORT_MAP = {
  latest: { createdAt: -1, _id: -1 },
  most_liked: { likesCount: -1, createdAt: -1, _id: -1 },
  most_commented: { commentsCount: -1, createdAt: -1, _id: -1 },
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Data access layer for the `posts` collection.
 * Handles indexed pagination, filtering, safe search, and atomic like/comment updates.
 */
export class PostRepository {
  constructor(postModel) {
    this.postModel = postModel;
  }

  async create(postData) {
    const doc = await this.postModel.create(postData);
    return doc.toObject();
  }

  async findById(postId) {
    return this.postModel.findById(postId).lean();
  }

  async findFeed({ page, limit, sort, filter, search, author, currentUserId }) {
    const query = this.buildFeedQuery({ filter, search, author, currentUserId });
    const sortSpec = SORT_MAP[sort] || SORT_MAP.latest;
    const skip = (page - 1) * limit;

    const [items, totalItems] = await Promise.all([
      this.postModel
        .find(query)
        .sort(sortSpec)
        .skip(skip)
        .limit(limit)
        .lean(),
      this.postModel.countDocuments(query),
    ]);

    return { items, totalItems };
  }

  buildFeedQuery({ filter, search, author, currentUserId }) {
    const conditions = [];

    if (filter === 'images') {
      conditions.push({ imageUrl: { $ne: '' } });
    } else if (filter === 'mine' && currentUserId) {
      conditions.push({ authorId: currentUserId });
    }

    if (author) {
      conditions.push({ authorUsername: author.toLowerCase() });
    }

    if (search) {
      const safePattern = new RegExp(escapeRegex(search), 'i');
      conditions.push({
        $or: [
          { text: safePattern },
          { authorUsername: safePattern },
          { authorDisplayName: safePattern },
        ],
      });
    }

    return conditions.length > 0 ? { $and: conditions } : {};
  }

  async addLikeAtomic(postId, likeEntry) {
    return this.postModel
      .findOneAndUpdate(
        { _id: postId, 'likes.userId': { $ne: likeEntry.userId } },
        {
          $push: { likes: likeEntry },
          $inc: { likesCount: 1 },
        },
        { new: true }
      )
      .lean();
  }

  async removeLikeAtomic(postId, userId) {
    return this.postModel
      .findOneAndUpdate(
        { _id: postId, 'likes.userId': userId },
        {
          $pull: { likes: { userId } },
          $inc: { likesCount: -1 },
        },
        { new: true }
      )
      .lean();
  }

  async addComment(postId, commentEntry) {
    return this.postModel
      .findByIdAndUpdate(
        postId,
        {
          $push: { comments: commentEntry },
          $inc: { commentsCount: 1 },
        },
        { new: true }
      )
      .lean();
  }

  async deleteByIdAndAuthor(postId, authorId) {
    return this.postModel
      .findOneAndDelete({ _id: postId, authorId })
      .lean();
  }
}
