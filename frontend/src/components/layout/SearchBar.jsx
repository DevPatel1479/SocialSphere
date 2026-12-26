import { Search, X } from 'lucide-react';

export const SearchBar = ({ value, onChange, onSubmit }) => (
  <form
    className="search-bar"
    onSubmit={(event) => {
      event.preventDefault();
      onSubmit?.();
    }}
    role="search"
  >
    <div className="search-bar__field">
      <label htmlFor="feed-search" className="sr-only">
        Search users or posts
      </label>
      <input
        id="feed-search"
        type="text"
        className="search-bar__input"
        placeholder="Search users, posts..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={100}
      />
      {value && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={14} />
        </button>
      )}
    </div>
    <button type="submit" className="search-bar__submit" aria-label="Search posts">
      <Search size={19} />
    </button>
  </form>
);
