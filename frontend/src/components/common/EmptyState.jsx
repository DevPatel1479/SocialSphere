export const EmptyState = ({ icon: Icon, title, description, action = null }) => (
  <div className="card empty-state">
    {Icon && (
      <span className="empty-state__icon" aria-hidden="true">
        <Icon size={24} />
      </span>
    )}
    <h3 className="empty-state__title">{title}</h3>
    {description && <p className="empty-state__description">{description}</p>}
    {action}
  </div>
);
