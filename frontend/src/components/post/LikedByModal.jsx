import { Heart } from 'lucide-react';
import { Modal } from '../common/Modal.jsx';
import { Avatar } from '../common/Avatar.jsx';
import { EmptyState } from '../common/EmptyState.jsx';

export const LikedByModal = ({ post, onClose }) => {
  const likedBy = post?.likedBy || [];

  return (
    <Modal
      isOpen={Boolean(post)}
      onClose={onClose}
      title={`Likes (${post?.likesCount || 0})`}
    >
      {likedBy.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No likes yet"
          description="Tap the heart icon on this post to be the first to like it."
        />
      ) : (
        <div className="liked-list">
          {likedBy.map((username) => (
            <div key={username} className="liked-list__item">
              <Avatar name={username} size={34} />
              <span>@{username}</span>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
};
