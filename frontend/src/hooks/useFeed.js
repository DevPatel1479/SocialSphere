import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_PAGE_LIMIT } from '../config/api.config.js';
import { postService } from '../services/post.service.js';

const EMPTY_PAGINATION = {
  page: 1,
  limit: DEFAULT_PAGE_LIMIT,
  totalItems: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

/**
 * Manages public feed state, pagination, filters, search, and optimistic mutations.
 */
export const useFeed = ({ sort, filter, search, user, showToast }) => {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setPage(1);
  }, [sort, filter, search]);

  const fetchFeed = useCallback(
    async (targetPage = page, signal) => {
      setIsLoading(true);
      setError('');

      try {
        const res = await postService.getFeed(
          {
            page: targetPage,
            limit: DEFAULT_PAGE_LIMIT,
            sort,
            filter,
            search,
          },
          signal
        );
        setPosts(res.data.posts);
        setPagination(res.meta?.pagination || EMPTY_PAGINATION);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Could not load posts.');
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [page, sort, filter, search]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchFeed(page, controller.signal);
    return () => controller.abort();
  }, [page, sort, filter, search, user?.id, fetchFeed]);

  const prependPost = useCallback((newPost) => {
    setPosts((prev) => [newPost, ...prev]);
    setPagination((prev) => ({
      ...prev,
      totalItems: prev.totalItems + 1,
    }));
  }, []);

  const toggleLikeOptimistic = useCallback(
    async (postId) => {
      if (!user) return null;

      let snapshot = null;

      setPosts((prev) =>
        prev.map((post) => {
          if (post.id !== postId) return post;
          snapshot = post;
          const nextLiked = !post.isLikedByMe;
          const nextLikedBy = nextLiked
            ? [...new Set([...post.likedBy, user.username])]
            : post.likedBy.filter((name) => name !== user.username);

          return {
            ...post,
            isLikedByMe: nextLiked,
            likesCount: Math.max(0, post.likesCount + (nextLiked ? 1 : -1)),
            likedBy: nextLikedBy,
          };
        })
      );

      try {
        const res = await postService.toggleLike(postId);
        const { likesCount, likedBy, isLikedByMe } = res.data;
        setPosts((prev) =>
          prev.map((post) =>
            post.id === postId
              ? { ...post, likesCount, likedBy, isLikedByMe }
              : post
          )
        );
        return res.data;
      } catch (err) {
        // Roll back immediately if the server rejected the like toggle
        if (snapshot) {
          setPosts((prev) =>
            prev.map((post) => (post.id === postId ? snapshot : post))
          );
        }
        showToast(err.message || 'Failed to update like.', 'error');
        return null;
      }
    },
    [user, showToast]
  );

  const syncCommentAdded = useCallback((postId, { commentsCount, comment }) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const username = comment?.author?.username;
        const nextPreview = username
          ? [...new Set([username, ...(post.commentUsernames || [])])].slice(0, 5)
          : post.commentUsernames;
        return {
          ...post,
          commentsCount,
          commentUsernames: nextPreview,
        };
      })
    );
  }, []);

  const deletePost = useCallback(
    async (postId) => {
      try {
        await postService.deletePost(postId);
        setPosts((prev) => prev.filter((post) => post.id !== postId));
        setPagination((prev) => ({
          ...prev,
          totalItems: Math.max(0, prev.totalItems - 1),
        }));
        showToast('Post deleted.', 'success');
        return true;
      } catch (err) {
        showToast(err.message || 'Could not delete post.', 'error');
        return false;
      }
    },
    [showToast]
  );

  return {
    posts,
    pagination,
    page,
    setPage,
    isLoading,
    error,
    refresh: () => fetchFeed(page),
    prependPost,
    toggleLikeOptimistic,
    syncCommentAdded,
    deletePost,
  };
};
