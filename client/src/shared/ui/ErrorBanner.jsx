export default function ErrorBanner({ error, onRetry, onDismiss }) {
  if (!error) return null;
  const conflict = error.status === 409 || error.code === "INVALID_STATE_TRANSITION";
  return (
    <div className={`error-banner${conflict ? " error-banner--conflict" : ""}`} role="alert">
      <div className="error-banner__icon">{conflict ? "↻" : "!"}</div>
      <div className="error-banner__body">
        <strong>
          {conflict
            ? "Incident changed before your update"
            : error.status === 400
              ? "Please check your input"
              : "Something went wrong"}
        </strong>
        <p>{error.message}</p>
        {Array.isArray(error.details) && error.details.length > 0 && (
          <ul>
            {error.details.map((detail, index) => (
              <li key={`${detail.field}-${index}`}>
                {detail.field ? `${detail.field}: ` : ""}
                {detail.message}
              </li>
            ))}
          </ul>
        )}
        {onRetry && <button className="text-button" onClick={onRetry}>Try again</button>}
      </div>
      {onDismiss && (
        <button className="icon-button error-banner__close" aria-label="Dismiss error" onClick={onDismiss}>
          ×
        </button>
      )}
    </div>
  );
}
