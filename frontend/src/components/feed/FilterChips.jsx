const CHIPS = [
  { id: 'all', label: 'All Posts', sort: 'latest', filter: 'all' },
  { id: 'liked', label: 'Most Liked', sort: 'most_liked', filter: 'all' },
  { id: 'commented', label: 'Most Commented', sort: 'most_commented', filter: 'all' },
  { id: 'images', label: 'With Images', sort: 'latest', filter: 'images' },
  { id: 'mine', label: 'My Posts', sort: 'latest', filter: 'mine', requiresAuth: true },
];

export const FilterChips = ({ activeChip, onSelect, isAuthenticated, onRequireAuth }) => (
  <nav className="filter-chips" aria-label="Feed filters">
    {CHIPS.map((chip) => {
      const isActive = activeChip === chip.id;
      return (
        <button
          key={chip.id}
          type="button"
          className={`chip ${isActive ? 'chip--active' : ''}`}
          aria-pressed={isActive}
          onClick={() => {
            if (chip.requiresAuth && !isAuthenticated) {
              onRequireAuth('login');
              return;
            }
            onSelect(chip);
          }}
        >
          {chip.label}
        </button>
      );
    })}
  </nav>
);
