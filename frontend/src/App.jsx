import { useCallback, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { Navbar } from './components/layout/Navbar.jsx';
import { SearchBar } from './components/layout/SearchBar.jsx';
import { CreatePostCard } from './components/feed/CreatePostCard.jsx';
import { FilterChips } from './components/feed/FilterChips.jsx';
import { PostList } from './components/feed/PostList.jsx';
import { AuthModal } from './components/auth/AuthModal.jsx';
import { PostDetailModal } from './components/post/PostDetailModal.jsx';
import { LikedByModal } from './components/post/LikedByModal.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { useToast } from './context/ToastContext.jsx';
import { useDebounce } from './hooks/useDebounce.js';
import { useFeed } from './hooks/useFeed.js';

export const App = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const composeInputRef = useRef(null);

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput.trim(), 350);

  const [activeChip, setActiveChip] = useState('all');
  const [sort, setSort] = useState('latest');
  const [filter, setFilter] = useState('all');

  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });
  const [activePost, setActivePost] = useState(null);
  const [likesPost, setLikesPost] = useState(null);

  const {
    posts,
    pagination,
    setPage,
    isLoading,
    error,
    refresh,
    prependPost,
    toggleLikeOptimistic,
    syncCommentAdded,
    deletePost,
  } = useFeed({
    sort,
    filter,
    search: debouncedSearch,
    user,
    showToast,
  });

  const openAuth = useCallback((mode = 'login') => {
    setAuthModal({ open: true, mode });
  }, []);

  const handleSelectChip = useCallback((chip) => {
    setActiveChip(chip.id);
    setSort(chip.sort);
    setFilter(chip.filter);
  }, []);

  const handleLogout = useCallback(() => {
    logout();
    if (filter === 'mine') {
      setActiveChip('all');
      setSort('latest');
      setFilter('all');
    }
    showToast('Logged out successfully.', 'info');
  }, [logout, filter, showToast]);

  const handleLike = useCallback(
    async (postId) => {
      if (!isAuthenticated) {
        openAuth('login');
        showToast('Please log in to like posts.', 'info');
        return;
      }
      await toggleLikeOptimistic(postId);
    },
    [isAuthenticated, openAuth, showToast, toggleLikeOptimistic]
  );

  const handleDelete = useCallback(
    async (postId) => {
      const confirmed = window.confirm('Delete this post permanently?');
      if (!confirmed) return;
      await deletePost(postId);
    },
    [deletePost]
  );

  const handleShare = useCallback(
    async (post) => {
      const shareText = post.text
        ? `"${post.text.slice(0, 80)}${post.text.length > 80 ? '...' : ''}" — @${post.author.username} on SocialSphere`
        : `Check out @${post.author.username}'s post on SocialSphere`;
      try {
        await navigator.clipboard.writeText(shareText);
        showToast('Post details copied to clipboard!', 'success');
      } catch {
        showToast('Could not copy automatically.', 'info');
      }
    },
    [showToast]
  );

  const focusComposer = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      if (!isAuthenticated) {
        openAuth('login');
      } else {
        composeInputRef.current?.focus();
      }
    }, 280);
  }, [isAuthenticated, openAuth]);

  return (
    <div className="app-shell">
      <Navbar user={user} onOpenAuth={openAuth} onLogout={handleLogout} />

      <main className="feed-main">
        <SearchBar
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={refresh}
        />

        <CreatePostCard
          user={user}
          inputRef={composeInputRef}
          onRequireAuth={openAuth}
          onPostCreated={prependPost}
          showToast={showToast}
        />

        <FilterChips
          activeChip={activeChip}
          onSelect={handleSelectChip}
          isAuthenticated={isAuthenticated}
          onRequireAuth={openAuth}
        />

        <PostList
          posts={posts}
          pagination={pagination}
          isLoading={isLoading}
          error={error}
          currentUser={user}
          onRetry={refresh}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onLike={handleLike}
          onOpenComments={setActivePost}
          onOpenLikes={setLikesPost}
          onDelete={handleDelete}
          onShare={handleShare}
        />
      </main>

      <button
        type="button"
        className="fab-compose"
        onClick={focusComposer}
        aria-label="Create a new post"
        title="Create a new post"
      >
        <Plus size={26} />
      </button>

      <AuthModal
        isOpen={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
      />

      <PostDetailModal
        post={activePost}
        currentUser={user}
        onClose={() => setActivePost(null)}
        onRequireAuth={openAuth}
        onCommentAdded={syncCommentAdded}
        showToast={showToast}
      />

      <LikedByModal
        post={likesPost}
        onClose={() => setLikesPost(null)}
      />
    </div>
  );
};
