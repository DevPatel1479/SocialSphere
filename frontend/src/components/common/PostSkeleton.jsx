export const PostSkeleton = () => (
  <div className="card skeleton-card" aria-hidden="true">
    <div className="skeleton-row">
      <div className="skeleton skeleton--circle" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="skeleton skeleton--line" style={{ width: '40%' }} />
        <div className="skeleton skeleton--line" style={{ width: '24%' }} />
      </div>
    </div>
    <div className="skeleton skeleton--line" style={{ width: '92%' }} />
    <div className="skeleton skeleton--line" style={{ width: '68%' }} />
    <div className="skeleton skeleton--media" />
  </div>
);
