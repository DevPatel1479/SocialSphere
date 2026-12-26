import { useEffect, useState } from 'react';
import { Loader2, Send, Sparkles } from 'lucide-react';
import { Modal } from '../common/Modal.jsx';
import { Avatar } from '../common/Avatar.jsx';
import { CommentItem } from './CommentItem.jsx';
import { postService } from '../../services/post.service.js';
import { formatRelativeTime } from '../../utils/formatTime.js';

const SUGGESTIONS = [
  'Great post!',
  'Thanks for sharing this.',
  'Totally agree with you!',
  'Really helpful insight.',
];

export const PostDetailModal = ({
  post,
  currentUser,
  onClose,
  onRequireAuth,
  onCommentAdded,
  showToast,
}) => {
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!post) {
      setComments([]);
      setText('');
      setError('');
      return;
    }

    let active = true;
    const loadPost = async () => {
      setIsLoading(true);
      setError('');
      try {
        const res = await postService.getPostById(post.id);
        if (active) setComments(res.data.post.comments || []);
      } catch (err) {
        if (active) setError(err.message || 'Could not load comments.');
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadPost();
    return () => {
      active = false;
    };
  }, [post]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!currentUser) {
      onRequireAuth('login');
      return;
    }

    const trimmed = text.trim();
    if (!trimmed) {
      setError('Comment cannot be empty.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const res = await postService.addComment(post.id, trimmed);
      const { comment, commentsCount } = res.data;
      setComments((prev) => [comment, ...prev]);
      setText('');
      onCommentAdded(post.id, { comment, commentsCount });
      showToast('Comment posted!', 'success');
    } catch (err) {
      setError(err.message || 'Could not post comment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const footer = post ? (
    <form className="comment-composer" onSubmit={handleSubmit}>
      <input
        type="text"
        className="comment-composer__input"
        placeholder={currentUser ? 'Write a comment...' : 'Log in to write a comment...'}
        value={text}
        maxLength={500}
        onChange={(event) => {
          setText(event.target.value);
          setError('');
        }}
        onFocus={() => {
          if (!currentUser) onRequireAuth('login');
        }}
      />
      <button
        type="submit"
        className="comment-composer__send"
        disabled={isSubmitting}
        aria-label="Send comment"
      >
        {isSubmitting ? <Loader2 size={18} className="spin" /> : <Send size={18} />}
      </button>
    </form>
  ) : null;

  return (
    <Modal
      isOpen={Boolean(post)}
      onClose={onClose}
      title="Post & Comments"
      footer={footer}
      wide
    >
      {post && (
        <>
          <div className="detail-post">
            <div className="post-card__author">
              <Avatar
                name={post.author.displayName}
                color={post.author.avatarColor}
                size={40}
              />
              <div className="post-card__meta">
                <div className="post-card__name-row">
                  <span className="post-card__display-name">{post.author.displayName}</span>
                  <span className="post-card__username">@{post.author.username}</span>
                </div>
                <span className="post-card__time">{formatRelativeTime(post.createdAt)}</span>
              </div>
            </div>

            {post.text && <p className="post-card__text">{post.text}</p>}
            {post.imageUrl && (
              <img
                src={post.imageUrl}
                alt={`Post by ${post.author.displayName}`}
                className="detail-post__image"
              />
            )}
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          {isLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 20 }}>
              <Loader2 size={22} className="spin" color="#2563EB" />
            </div>
          ) : comments.length === 0 ? (
            <div className="comment-suggestions">
              <p className="comment-suggestions__title">
                <Sparkles size={15} style={{ verticalAlign: 'middle', marginRight: 6, color: '#F59E0B' }} />
                Start a conversation
              </p>
              <div className="comment-suggestions__grid">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    className="chip"
                    onClick={() => {
                      if (!currentUser) {
                        onRequireAuth('login');
                        return;
                      }
                      setText(suggestion);
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="comments-list">
              {comments.map((comment) => (
                <CommentItem key={comment.id} comment={comment} />
              ))}
            </div>
          )}
        </>
      )}
    </Modal>
  );
};
