import { useState } from 'react';
import { Heart, MessageSquare, Share2, Trash2 } from 'lucide-react';
import { Avatar } from '../common/Avatar.jsx';
import { formatRelativeTime } from '../../utils/formatTime.js';

export const PostCard = ({
  post,
  currentUser,
  onLike,
  onOpenComments,
  onOpenLikes,
  onDelete,
  onShare,
}) => {
  const [imageError, setImageError] = useState(false);
  const isOwner = currentUser && currentUser.id === post.author.id;

  const likesSummary = () => {
    if (post.likesCount === 0) return null;
    if (post.likedBy?.length === 1) return `Liked by @${post.likedBy[0]}`;
    if (post.likedBy?.length === 2) return `Liked by @${post.likedBy[0]} and @${post.likedBy[1]}`;
    return `Liked by @${post.likedBy[0]} and ${post.likesCount - 1} others`;
  };

  const likeText = likesSummary();

  return (
    <article className="card post-card">
      <header className="post-card__header">
        <div className="post-card__author">
          <Avatar
            name={post.author.displayName}
            color={post.author.avatarColor}
            size={42}
          />
          <div className="post-card__meta">
            <div className="post-card__name-row">
              <span className="post-card__display-name">{post.author.displayName}</span>
              <span className="post-card__username">@{post.author.username}</span>
            </div>
            <time className="post-card__time" dateTime={post.createdAt}>
              {formatRelativeTime(post.createdAt)}
            </time>
          </div>
        </div>

        {isOwner && (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => onDelete(post.id)}
            aria-label="Delete post"
            title="Delete post"
          >
            <Trash2 size={17} />
          </button>
        )}
      </header>

      <div className="post-card__body">
        {post.text && <p className="post-card__text">{post.text}</p>}

        {post.imageUrl && (
          imageError ? (
            <div className="post-card__image-btn post-card__image-fallback">
              Image could not be loaded.
            </div>
          ) : (
            <button
              type="button"
              className="post-card__image-btn"
              onClick={() => onOpenComments(post)}
              aria-label="Open post details"
            >
              <img
                src={post.imageUrl}
                alt={`Post by ${post.author.displayName}`}
                className="post-card__image"
                loading="lazy"
                onError={() => setImageError(true)}
              />
            </button>
          )
        )}
      </div>

      {(likeText || post.commentsCount > 0) && (
        <div className="post-card__engagement">
          {likeText ? (
            <button
              type="button"
              className="engagement-link"
              onClick={() => onOpenLikes(post)}
            >
              {likeText}
            </button>
          ) : (
            <span />
          )}

          {post.commentsCount > 0 && (
            <button
              type="button"
              className="engagement-link"
              onClick={() => onOpenComments(post)}
            >
              {post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}
            </button>
          )}
        </div>
      )}

      <footer className="post-card__actions">
        <button
          type="button"
          className={`action-btn ${post.isLikedByMe ? 'action-btn--liked' : ''}`}
          onClick={() => onLike(post.id)}
          aria-pressed={post.isLikedByMe}
          aria-label={post.isLikedByMe ? 'Unlike post' : 'Like post'}
        >
          <Heart size={19} fill={post.isLikedByMe ? 'currentColor' : 'none'} />
          <span>{post.likesCount}</span>
        </button>

        <button
          type="button"
          className="action-btn"
          onClick={() => onOpenComments(post)}
          aria-label="View and add comments"
        >
          <MessageSquare size={19} />
          <span>{post.commentsCount}</span>
        </button>

        <button
          type="button"
          className="action-btn"
          onClick={() => onShare(post)}
          aria-label="Share post link"
        >
          <Share2 size={18} />
          <span>Share</span>
        </button>
      </footer>
    </article>
  );
};
