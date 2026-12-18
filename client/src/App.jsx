import { useState } from "react";
import { incidentsApi } from "./features/incidents/api/incidentsApi.js";
import CreateIncidentModal from "./features/incidents/components/CreateIncidentModal.jsx";
import IncidentDrawer from "./features/incidents/components/IncidentDrawer.jsx";
import IncidentFilters from "./features/incidents/components/IncidentFilters.jsx";
import IncidentTable, { SkeletonRows } from "./features/incidents/components/IncidentTable.jsx";
import { useIncidents, INITIAL_FILTERS } from "./features/incidents/hooks/useIncidents.js";
import Badge from "./shared/ui/Badge.jsx";
import EmptyState from "./shared/ui/EmptyState.jsx";
import ErrorBanner from "./shared/ui/ErrorBanner.jsx";

export default function App() {
  const {
    filters, items, pagination, loading, error,
    updateFilters, setPage, refresh, clearError,
    createIncident, transitionStatus, addNote,
  } = useIncidents();
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const resetFilters = () => updateFilters(INITIAL_FILTERS);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Vigil home">
          <span className="brand__mark">V</span>
          <span>vigil<span className="brand__dot">.</span></span>
          <span className="brand__divider" />
          <span className="brand__product">INCIDENT RESPONSE</span>
        </a>
        <div className="topbar__right">
          <span className={`live-indicator${error ? " live-indicator--error" : loading ? " live-indicator--loading" : ""}`}>
            <i /> {error ? "API UNAVAILABLE" : loading ? "CONNECTING API" : "API CONNECTED"}
          </span>
          <span className="avatar">V</span>
        </div>
      </header>

      <section className="page">
        <div className="page-heading">
          <div>
            <p className="eyebrow">OPERATIONS / INCIDENTS</p>
            <h1>Incident response</h1>
            <p className="page-subtitle">Monitor service health and keep every response on track.</p>
          </div>
          <button className="button button--primary create-button" onClick={() => setShowCreate(true)}>
            <span>＋</span> Create incident
          </button>
        </div>

        <section className="summary-row">
          <div className="summary-card">
            <div className="summary-card__label">TOTAL INCIDENTS <span className="summary-icon">◫</span></div>
            <div className="summary-card__value">{loading && !pagination ? <span className="skeleton skeleton--number" /> : pagination?.totalItems ?? items.length}</div>
            <div className="summary-card__foot">Matching current filters</div>
          </div>
          <div className="summary-card">
            <div className="summary-card__label">OPEN THIS PAGE <span className="summary-icon summary-icon--blue">◉</span></div>
            <div className="summary-card__value">{items.filter((incident) => incident.status !== "RESOLVED").length}</div>
            <div className="summary-card__foot"><Badge tone="blue">Active response</Badge></div>
          </div>
          <div className="summary-card summary-card--sla">
            <div className="summary-card__label">SLA WATCH <span className="summary-icon summary-icon--amber">◷</span></div>
            <div className="summary-card__value">{items.filter((incident) => incident.status !== "RESOLVED" && Date.now() > new Date(incident.slaDueAt).getTime()).length}</div>
            <div className="summary-card__foot">Breached on this page</div>
          </div>
        </section>

        <section className="incidents-section">
          <div className="section-heading incidents-heading">
            <div><h2>All incidents</h2><span className="count-pill">{pagination?.totalItems ?? items.length}</span></div>
            <span className="sync-label"><span className="sync-dot" /> Live data</span>
          </div>
          <IncidentFilters filters={filters} onChange={updateFilters} onReset={resetFilters} />
          <ErrorBanner error={error} onRetry={refresh} onDismiss={clearError} />
          {loading && !items.length ? (
            <div className="table-card"><SkeletonRows /></div>
          ) : !items.length && !error ? (
            <EmptyState
              title={filters.status || filters.severity || filters.service ? "No matching incidents" : "All clear for now"}
              description={filters.status || filters.severity || filters.service ? "Adjust or reset your filters to see more incidents." : "There are no incidents yet. Create one to start tracking a response."}
              action={filters.status || filters.severity || filters.service
                ? <button className="button button--quiet" onClick={resetFilters}>Reset filters</button>
                : <button className="button button--primary" onClick={() => setShowCreate(true)}>Create an incident</button>}
            />
          ) : (
            <IncidentTable items={items} loading={loading} pagination={pagination} onSelect={setSelectedId} onPageChange={setPage} onCreate={() => setShowCreate(true)} />
          )}
        </section>
        <footer className="page-footer"><span>VIGIL SLA</span><span>Incident response, with clarity.</span></footer>
      </section>

      {showCreate && <CreateIncidentModal onClose={() => setShowCreate(false)} onCreate={createIncident} />}
      {selectedId && <IncidentDrawer id={selectedId} onClose={() => setSelectedId(null)} onTransition={transitionStatus} onAddNote={addNote} />}
    </main>
  );
}
