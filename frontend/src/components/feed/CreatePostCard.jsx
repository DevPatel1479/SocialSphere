import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Send, X } from 'lucide-react';
import { Avatar } from '../common/Avatar.jsx';
import { Button } from '../common/Button.jsx';
import { postService } from '../../services/post.service.js';
import { httpRequest } from '../../services/httpClient.js';
import {
  DEFAULT_MAX_IMAGE_BYTES,
  formatFileSize,
  mapFieldErrors,
  validateImageFile,
} from '../../utils/validators.js';

const ACCEPT_ATTR = 'image/jpeg,image/png,image/webp,image/gif';

export const CreatePostCard = ({ user, onRequireAuth, onPostCreated, showToast, inputRef }) => {
  const localRef = useRef(null);
  const fileInputRef = useRef(null);
  const textareaRef = inputRef || localRef;

  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [maxImageBytes, setMaxImageBytes] = useState(DEFAULT_MAX_IMAGE_BYTES);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync active upload limit with backend (2 MB MongoDB fallback or 5 MB Cloudinary)
  useEffect(() => {
    let active = true;
    httpRequest('/health')
      .then((res) => {
        const bytes = res?.data?.imageStorage?.maxBytes;
        if (active && Number.isFinite(bytes) && bytes > 0) {
          setMaxImageBytes(bytes);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Create & clean up object URL previews to avoid leaking browser memory
  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const clearImage = () => {
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const applyFile = (file) => {
    if (!file) return;
    if (!user) {
      onRequireAuth('login');
      return;
    }

    const validationMessage = validateImageFile(file, maxImageBytes);
    if (validationMessage) {
      clearImage();
      setError(validationMessage);
      return;
    }

    setError('');
    setImageFile(file);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    applyFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    applyFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) {
      onRequireAuth('login');
      return;
    }

    const trimmedText = text.trim();
    if (!trimmedText && !imageFile) {
      setError('Please write something, upload an image, or both.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const res = await postService.createPost({
        text: trimmedText,
        imageFile,
      });
      onPostCreated(res.data.post);
      setText('');
      clearImage();
      showToast('Post published!', 'success');
    } catch (err) {
      const fieldErrors = mapFieldErrors(err.errors);
      setError(fieldErrors.image || fieldErrors.text || err.message || 'Could not publish post.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const limitMb = Math.round(maxImageBytes / (1024 * 1024));

  return (
    <form
      className={`card composer ${isDragging ? 'composer--dragging' : ''}`}
      onSubmit={handleSubmit}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      noValidate
    >
      <div className="composer__header">
        <h2 className="composer__title">Create Post</h2>
        <span className="composer__hint">Text, photo, or both</span>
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

      {previewUrl && imageFile && (
        <div className="composer__preview">
          <img src={previewUrl} alt="Selected upload preview" />
          <div className="composer__file-badge">
            <span>{imageFile.name}</span>
            <span>· {formatFileSize(imageFile.size)}</span>
          </div>
          <button
            type="button"
            className="composer__preview-remove"
            onClick={clearImage}
            aria-label="Remove selected image"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="composer__footer">
        <div className="composer__tools">
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT_ATTR}
            className="sr-only"
            onChange={handleFileChange}
            aria-label="Upload image file"
          />
          <button
            type="button"
            className={`btn btn--sm ${imageFile ? 'btn--outline' : 'btn--ghost'}`}
            onClick={() => {
              if (!user) {
                onRequireAuth('login');
                return;
              }
              fileInputRef.current?.click();
            }}
          >
            <ImagePlus size={16} />
            {imageFile ? 'Change Photo' : 'Add Photo'}
          </button>
          <span className="composer__count">JPG, PNG, WebP, GIF · max {limitMb} MB</span>
        </div>

        <Button type="submit" variant="primary" size="sm" loading={isSubmitting}>
          <Send size={15} />
          Post
        </Button>
      </div>
    </form>
  );
};
