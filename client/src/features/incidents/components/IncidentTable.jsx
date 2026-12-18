import { useEffect, useState } from "react";
import Badge from "../../../shared/ui/Badge.jsx";

const STATUS_TONE = { OPEN: "blue", ACKNOWLEDGED: "purple", INVESTIGATING: "amber", RESOLVED: "green" };
const SEVERITY_TONE = { P1: "red", P2: "orange", P3: "yellow", P4: "neutral" };

export function getSlaStatus(incident, now = Date.now()) {
  const due = new Date(incident.slaDueAt).getTime();
  if (incident.resolvedAt) {
    return new Date(incident.resolvedAt).getTime() <= due ? "Met" : "Resolved Late";
  }
  return now > due ? "Breached" : "On Track";
}

function useClock() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function SlaIndicator({ incident, now }) {
  const status = getSlaStatus(incident, now);
  const due = new Date(incident.slaDueAt).getTime();
  const remaining = due - now;
  const countdown = remaining >= 0
    ? remaining < 3600000
      ? `${Math.max(1, Math.ceil(remaining / 60000))}m left`
      : `${Math.floor(remaining / 3600000)}h ${Math.floor((remaining % 3600000) / 60000)}m left`
    : `${Math.floor(Math.abs(remaining) / 3600000)}h overdue`;
  const tone = status === "On Track" || status === "Met" ? "green" : "red";
  return (
    <div className="sla-cell">
      <Badge tone={tone}><span className="status-dot" />{status}</Badge>
      {!incident.resolvedAt && <small className={status === "Breached" ? "text-danger" : ""}>{countdown}</small>}
    </div>
  );
}

function SkeletonRows() {
  return Array.from({ length: 5 }, (_, index) => (
    <div className="skeleton-row" key={index}>
      <span className="skeleton skeleton--title" /><span className="skeleton" />
      <span className="skeleton" /><span className="skeleton" /><span className="skeleton" />
    </div>
  ));
}

export default function IncidentTable({ items, loading, pagination, onSelect, onPageChange, onCreate }) {
  const now = useClock();
  if (loading && !items.length) return <div className="table-card"><SkeletonRows /></div>;
  if (!items.length) return null;

  return (
    <div className="table-card">
      <div className="table-scroll">
        <table>
          <thead><tr><th>Incident</th><th>Severity</th><th>Status</th><th>SLA</th><th>Created</th><th /></tr></thead>
          <tbody>
            {items.map((incident) => (
              <tr key={incident._id} onClick={() => onSelect(incident._id)} tabIndex="0" onKeyDown={(event) => event.key === "Enter" && onSelect(incident._id)}>
                <td><div className="incident-title">{incident.title}</div><div className="incident-service">{incident.service}</div></td>
                <td><Badge tone={SEVERITY_TONE[incident.severity]}>{incident.severity}</Badge></td>
                <td><Badge tone={STATUS_TONE[incident.status] || "neutral"}>{incident.status}</Badge></td>
                <td><SlaIndicator incident={incident} now={now} /></td>
                <td className="date-cell">{new Date(incident.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</td>
                <td><span className="row-arrow">↗</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && (
        <div className="pagination">
          <span>{pagination.totalItems ?? items.length} incidents <span className="pagination__muted">· Page {pagination.page || 1} of {Math.max(1, pagination.totalPages || 1)}</span></span>
          <div className="pagination__actions">
            <button className="button button--quiet" disabled={(pagination.page || 1) <= 1 || loading} onClick={() => onPageChange(pagination.page - 1)}>← Previous</button>
            <button className="button button--quiet" disabled={(pagination.page || 1) >= (pagination.totalPages || 1) || loading} onClick={() => onPageChange(pagination.page + 1)}>Next →</button>
          </div>
        </div>
      )}
      {loading && <div className="table-refreshing">Updating incidents…</div>}
    </div>
  );
}

export { SkeletonRows };
