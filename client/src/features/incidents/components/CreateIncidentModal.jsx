import { useState } from "react";
import ErrorBanner from "../../../shared/ui/ErrorBanner.jsx";

const EMPTY_FORM = { title: "", description: "", service: "", severity: "P3" };

export default function CreateIncidentModal({ onClose, onCreate }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    const problems = [];
    if (form.title.trim().length < 5) problems.push({ field: "title", message: "Must be at least 5 characters." });
    if (form.title.trim().length > 120) problems.push({ field: "title", message: "Must be 120 characters or fewer." });
    if (!form.description.trim()) problems.push({ field: "description", message: "Description is required." });
    if (form.description.trim().length > 2000) problems.push({ field: "description", message: "Must be 2000 characters or fewer." });
    if (!form.service.trim()) problems.push({ field: "service", message: "Service is required." });
    if (problems.length) {
      setError({ status: 400, message: "Fix the highlighted fields and try again.", details: problems });
      return;
    }
    setSaving(true);
    try {
      await onCreate({ ...form, title: form.title.trim(), description: form.description.trim(), service: form.service.trim() });
      onClose();
    } catch (requestError) {
      setError(requestError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="create-title">
        <div className="modal__header">
          <div><p className="eyebrow">INCIDENT INTAKE</p><h2 id="create-title">Create incident</h2></div>
          <button className="icon-button" aria-label="Close dialog" onClick={onClose}>×</button>
        </div>
        <ErrorBanner error={error} onDismiss={() => setError(null)} />
        <form className="form" onSubmit={submit}>
          <label>Title <span className="required">*</span>
            <input autoFocus maxLength="120" value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="Briefly describe the issue" />
          </label>
          <label>Description <span className="required">*</span>
            <textarea rows="4" maxLength="2000" value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="What is happening? Include impact and context." />
          </label>
          <label>Service <span className="required">*</span>
            <input maxLength="120" value={form.service} onChange={(event) => update("service", event.target.value)} placeholder="e.g. payments-api" />
          </label>
          <label>Severity <span className="required">*</span>
            <select value={form.severity} onChange={(event) => update("severity", event.target.value)}>
              <option value="P1">P1 — Critical</option>
              <option value="P2">P2 — High</option>
              <option value="P3">P3 — Medium</option>
              <option value="P4">P4 — Low</option>
            </select>
          </label>
          <div className="modal__actions">
            <button type="button" className="button button--quiet" onClick={onClose}>Cancel</button>
            <button className="button button--primary" disabled={saving}>{saving ? "Creating..." : "Create incident"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
