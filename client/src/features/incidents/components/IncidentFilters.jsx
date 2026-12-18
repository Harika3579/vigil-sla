const STATUSES = ["OPEN", "ACKNOWLEDGED", "INVESTIGATING", "RESOLVED"];
const SEVERITIES = ["P1", "P2", "P3", "P4"];

export default function IncidentFilters({ filters, onChange, onReset }) {
  const active = Boolean(filters.status || filters.severity || filters.service);
  return (
    <div className="filters" aria-label="Incident filters">
      <label className="filter-control">
        <span>Status</span>
        <select value={filters.status} onChange={(event) => onChange({ status: event.target.value })}>
          <option value="">All statuses</option>
          {STATUSES.map((status) => <option key={status}>{status}</option>)}
        </select>
      </label>
      <label className="filter-control">
        <span>Severity</span>
        <select value={filters.severity} onChange={(event) => onChange({ severity: event.target.value })}>
          <option value="">All severities</option>
          {SEVERITIES.map((severity) => <option key={severity}>{severity}</option>)}
        </select>
      </label>
      <label className="filter-control filter-control--service">
        <span>Service</span>
        <input
          value={filters.service}
          placeholder="Search service..."
          onChange={(event) => onChange({ service: event.target.value })}
        />
      </label>
      {active && <button className="reset-button" onClick={onReset}>Reset filters</button>}
    </div>
  );
}
