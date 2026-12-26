import { MessageSquarePlus, RefreshCw, AlertTriangle } from 'lucide-react';
import { PostCard } from './PostCard.jsx';
import { PaginationBar } from './PaginationBar.jsx';
import { PostSkeleton } from '../common/PostSkeleton.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { Button } from '../common/Button.jsx';

export const PostList = ({
  posts,
  pagination,
  isLoading,
  error,
  currentUser,
  onRetry,
  onPageChange,
  onLike,
  onOpenComments,
  onOpenLikes,
  onDelete,
  onShare,
}) => {
  if (isLoading) {
    return (
      <div className="post-list">
        <PostSkeleton />
        <PostSkeleton />
        <PostSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Unable to load feed"
        description={error}
        action={
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw size={15} />
            Try Again
          </Button>
        }
      />
    );
  }

  if (posts.length === 0) {
    return (
      <EmptyState
        icon={MessageSquarePlus}
        title="No posts yet"
        description="Be the first to share an update, idea, or photo with the SocialSphere community!"
      />
    );
  }

  return (
    <div className="post-list">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUser={currentUser}
          onLike={onLike}
          onOpenComments={onOpenComments}
          onOpenLikes={onOpenLikes}
          onDelete={onDelete}
          onShare={onShare}
        />
      ))}

      <PaginationBar pagination={pagination} onPageChange={onPageChange} />
    </div>
  );
};
