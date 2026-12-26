import { Avatar } from '../common/Avatar.jsx';
import { formatRelativeTime } from '../../utils/formatTime.js';

export const CommentItem = ({ comment }) => (
  <div className="comment-item">
    <Avatar
      name={comment.author.displayName}
      color={comment.author.avatarColor}
      size={34}
    />
    <div className="comment-item__body">
      <div className="comment-item__meta">
        <span className="comment-item__name">{comment.author.displayName}</span>
        <span className="comment-item__username">@{comment.author.username}</span>
        <span className="comment-item__time">· {formatRelativeTime(comment.createdAt)}</span>
      </div>
      <p className="comment-item__text">{comment.text}</p>
    </div>
  </div>
);
