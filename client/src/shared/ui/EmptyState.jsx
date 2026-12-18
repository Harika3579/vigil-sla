export default function EmptyState({ title = "No incidents found", description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state__symbol">◌</div>
      <h3>{title}</h3>
      <p>{description || "Try changing your filters or create a new incident."}</p>
      {action}
    </div>
  );
}
