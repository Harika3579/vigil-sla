import { useEffect, useState } from "react";
import { incidentsApi } from "../api/incidentsApi.js";
import Badge from "../../../shared/ui/Badge.jsx";
import ErrorBanner from "../../../shared/ui/ErrorBanner.jsx";

const NEXT_STATUS = {
  OPEN: ["ACKNOWLEDGED"],
  ACKNOWLEDGED: ["INVESTIGATING"],
  INVESTIGATING: ["RESOLVED"],
  RESOLVED: [],
};
const STATUS_TONE = { OPEN: "blue", ACKNOWLEDGED: "purple", INVESTIGATING: "amber", RESOLVED: "green" };

export default function IncidentDrawer({ id, onClose, onTransition, onAddNote }) {
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [message, setMessage] = useState("");
  const [actor, setActor] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await incidentsApi.get(id);
      setIncident(result.data);
    } catch (requestError) {
      setError(requestError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const transition = async (status) => {
    setBusy(true);
    setActionError(null);
    try {
      await onTransition(id, { status, actor: actor.trim() || undefined });
      await load();
    } catch (requestError) {
      setActionError(requestError);
      if (requestError.status === 409 || requestError.code === "INVALID_STATE_TRANSITION") await load();
    } finally {
      setBusy(false);
    }
  };

  const submitNote = async (event) => {
    event.preventDefault();
    if (!message.trim()) return;
    setBusy(true);
    setActionError(null);
    try {
      await onAddNote(id, { message: message.trim(), actor: actor.trim() || undefined });
      setMessage("");
      await load();
    } catch (requestError) {
      setActionError(requestError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="drawer-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Incident details">
        <div className="drawer__header">
          <div><p className="eyebrow">INCIDENT DETAILS</p><button className="icon-button" aria-label="Close details" onClick={onClose}>×</button></div>
        </div>
        {loading && !incident ? <div className="drawer__loading"><span className="spinner" /> Loading incident…</div> : null}
        {error && !incident ? <div className="drawer__content"><ErrorBanner error={error} onRetry={load} /><button className="button button--quiet" onClick={onClose}>Close</button></div> : null}
        {incident && (
          <div className="drawer__content">
            <div className="drawer__titleline">
              <Badge tone={incident.severity === "P1" ? "red" : incident.severity === "P2" ? "orange" : "yellow"}>{incident.severity}</Badge>
              <Badge tone={STATUS_TONE[incident.status]}>{incident.status}</Badge>
            </div>
            <h2>{incident.title}</h2>
            <div className="drawer__service">{incident.service}</div>
            <p className="drawer__description">{incident.description}</p>
            <div className="detail-grid">
              <div><span>Created</span><strong>{new Date(incident.createdAt).toLocaleString()}</strong></div>
              <div><span>SLA due</span><strong>{new Date(incident.slaDueAt).toLocaleString()}</strong></div>
              <div><span>Assignee</span><strong>{incident.assignee || "Unassigned"}</strong></div>
              <div><span>Resolved</span><strong>{incident.resolvedAt ? new Date(incident.resolvedAt).toLocaleString() : "—"}</strong></div>
            </div>
            <ErrorBanner error={error} onRetry={load} onDismiss={() => setError(null)} />
            <ErrorBanner error={actionError} onDismiss={() => setActionError(null)} />
            {!!NEXT_STATUS[incident.status]?.length && (
              <div className="transition-actions">
                <p className="eyebrow">NEXT ACTION</p>
                {NEXT_STATUS[incident.status].map((status) => (
                  <button className="button button--primary button--full" disabled={busy} key={status} onClick={() => transition(status)}>
                    {busy ? "Updating…" : `Mark ${status.toLowerCase()}`}
                  </button>
                ))}
              </div>
            )}
            <section className="timeline-section">
              <div className="section-heading"><h3>Activity timeline</h3><span>{incident.timeline?.length || 0}</span></div>
              <div className="timeline">
                {(incident.timeline || []).length === 0 && <p className="muted-copy">No activity recorded yet.</p>}
                {[...(incident.timeline || [])].reverse().map((entry, index) => (
                  <article className="timeline-entry" key={`${entry.action}-${entry.createdAt}-${index}`}>
                    <span className={`timeline-marker timeline-marker--${entry.action.toLowerCase()}`} />
                    <div className="timeline-entry__body">
                      <strong>{entry.action.replaceAll("_", " ")}</strong>
                      <p>{entry.message}</p>
                      {entry.fromStatus && <span className="timeline-transition">{entry.fromStatus} → {entry.toStatus}</span>}
                      <small>{entry.actor || "system"} · {new Date(entry.createdAt).toLocaleString()}</small>
                    </div>
                  </article>
                ))}
              </div>
            </section>
            <form className="note-form" onSubmit={submitNote}>
              <h3>Add a note</h3>
              <textarea rows="3" maxLength="2000" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Add an update to the timeline…" />
              <div className="note-form__footer">
                <input aria-label="Your name" maxLength="120" value={actor} onChange={(event) => setActor(event.target.value)} placeholder="Your name (optional)" />
                <button className="button button--primary" disabled={busy || !message.trim()}>{busy ? "Saving…" : "Add note"}</button>
              </div>
            </form>
          </div>
        )}
      </aside>
    </div>
  );
}
