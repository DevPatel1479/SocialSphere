import { useRef, useState } from 'react';
import { ImagePlus, Send, X } from 'lucide-react';
import { Avatar } from '../common/Avatar.jsx';
import { Button } from '../common/Button.jsx';
import { postService } from '../../services/post.service.js';
import { isValidHttpUrl, mapFieldErrors } from '../../utils/validators.js';

export const CreatePostCard = ({ user, onRequireAuth, onPostCreated, showToast, inputRef }) => {
  const localRef = useRef(null);
  const textareaRef = inputRef || localRef;

  const [text, setText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showImageField, setShowImageField] = useState(false);
  const [imageBroken, setImageBroken] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) {
      onRequireAuth('login');
      return;
    }

    const trimmedText = text.trim();
    const trimmedUrl = imageUrl.trim();

    if (!trimmedText && !trimmedUrl) {
      setError('Please write something, add an image URL, or both.');
      return;
    }

    if (trimmedUrl && !isValidHttpUrl(trimmedUrl)) {
      setError('Image URL must start with http:// or https://');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const res = await postService.createPost({
        text: trimmedText,
        imageUrl: trimmedUrl,
      });
      onPostCreated(res.data.post);
      setText('');
      setImageUrl('');
      setShowImageField(false);
      setImageBroken(false);
      showToast('Post published!', 'success');
    } catch (err) {
      const fieldErrors = mapFieldErrors(err.errors);
      setError(fieldErrors.imageUrl || fieldErrors.text || err.message || 'Could not publish post.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="card composer" onSubmit={handleSubmit} noValidate>
      <div className="composer__header">
        <h2 className="composer__title">Create Post</h2>
        <span className="composer__hint">Text, image URL, or both</span>
      </div>

      <div className="composer__row">
        <Avatar
          name={user?.displayName || 'Guest'}
          color={user?.avatarColor || '#2563EB'}
          size={40}
        />
        <textarea
          ref={textareaRef}
          className="composer__textarea"
          placeholder={user ? "What's on your mind?" : "Log in to share what's on your mind..."}
          value={text}
          maxLength={2000}
          onChange={(event) => {
            setText(event.target.value);
            setError('');
          }}
          onFocus={() => {
            if (!user) onRequireAuth('login');
          }}
        />
      </div>

      {showImageField && (
        <div className="composer__image-input-wrap">
          <ImagePlus size={18} color="#2563EB" />
          <input
            type="url"
            className="composer__image-input"
            placeholder="Paste an image URL (https://...)"
            value={imageUrl}
            onChange={(event) => {
              setImageUrl(event.target.value);
              setImageBroken(false);
              setError('');
            }}
          />
          {imageUrl && (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setImageUrl('');
                setImageBroken(false);
              }}
              aria-label="Clear image URL"
              style={{ padding: 4 }}
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}

      {imageUrl.trim() && isValidHttpUrl(imageUrl.trim()) && !imageBroken && (
        <div className="composer__preview">
          <img
            src={imageUrl.trim()}
            alt="Post preview"
            onError={() => setImageBroken(true)}
          />
          <button
            type="button"
            className="composer__preview-remove"
            onClick={() => {
              setImageUrl('');
              setImageBroken(false);
            }}
            aria-label="Remove image preview"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {imageBroken && imageUrl.trim() && (
        <p className="form-error">Could not preview this image URL. Check that the link is public and valid.</p>
      )}

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="composer__footer">
        <div className="composer__tools">
          <button
            type="button"
            className={`btn btn--sm ${showImageField ? 'btn--outline' : 'btn--ghost'}`}
            onClick={() => {
              if (!user) {
                onRequireAuth('login');
                return;
              }
              setShowImageField((prev) => !prev);
            }}
          >
            <ImagePlus size={16} />
            Image URL
          </button>
          {text.length > 0 && (
            <span className="composer__count">{text.length}/2000</span>
          )}
        </div>

        <Button type="submit" variant="primary" size="sm" loading={isSubmitting}>
          <Send size={15} />
          Post
        </Button>
      </div>
    </form>
  );
};
