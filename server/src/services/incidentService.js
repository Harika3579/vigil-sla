import Incident from "../models/Incident.js";
import { AppError } from "../middlewares/errorHandler.js";

const SLA_DURATIONS_MS = {
  P1: 60 * 60 * 1000,
  P2: 4 * 60 * 60 * 1000,
  P3: 24 * 60 * 60 * 1000,
  P4: 72 * 60 * 60 * 1000,
};

export const ALLOWED_TRANSITIONS = Object.freeze({
  OPEN: Object.freeze(["ACKNOWLEDGED"]),
  ACKNOWLEDGED: Object.freeze(["INVESTIGATING"]),
  INVESTIGATING: Object.freeze(["RESOLVED"]),
  RESOLVED: Object.freeze([]),
});

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

export function calculateSlaDueAt(severity, createdAt = new Date()) {
  const duration = SLA_DURATIONS_MS[severity];
  if (!duration) {
    throw new AppError(`Unsupported severity: ${severity}`, 400, {
      code: "INVALID_SEVERITY",
    });
  }
  return new Date(new Date(createdAt).getTime() + duration);
}

export async function createIncident(payload) {
  const incident = new Incident({
    ...payload,
    service: payload.service.trim().toLowerCase(),
    status: "OPEN",
    slaDueAt: calculateSlaDueAt(payload.severity),
    timeline: [{ action: "CREATED", message: "Incident created", actor: "system" }],
  });
  return incident.save();
}

export async function listIncidents(filters = {}) {
  const page = filters.page ?? DEFAULT_PAGE;
  const limit = filters.limit ?? DEFAULT_LIMIT;
  const query = {};
  if (filters.status) query.status = filters.status;
  if (filters.severity) query.severity = filters.severity;
  if (filters.service) query.service = filters.service.trim().toLowerCase();

  const [items, totalItems] = await Promise.all([
    Incident.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Incident.countDocuments(query),
  ]);
  return {
    items,
    pagination: { page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) },
  };
}

export async function getIncidentSummary() {
  const [statusCounts, severityCounts] = await Promise.all([
    Incident.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Incident.aggregate([{ $group: { _id: "$severity", count: { $sum: 1 } } }]),
  ]);
  const byStatus = Object.fromEntries(
    Object.keys(ALLOWED_TRANSITIONS).map((status) => [status, 0]),
  );
  const bySeverity = Object.fromEntries(
    Object.keys(SLA_DURATIONS_MS).map((severity) => [severity, 0]),
  );
  for (const { _id, count } of statusCounts) byStatus[_id] = count;
  for (const { _id, count } of severityCounts) bySeverity[_id] = count;
  return { byStatus, bySeverity };
}

export async function getIncidentById(id) {
  const incident = await Incident.findById(id);
  if (!incident) throw new AppError("Incident not found", 404);
  return incident;
}

export async function transitionIncidentStatus(id, { status, actor, note }) {
  const incident = await getIncidentById(id);
  const transitions = ALLOWED_TRANSITIONS[incident.status] || [];
  if (!transitions.includes(status)) {
    throw new AppError(
      `Cannot transition incident from ${incident.status} to ${status}`,
      409,
      { code: "INVALID_STATE_TRANSITION" },
    );
  }

  const fromStatus = incident.status;
  incident.status = status;
  if (status === "RESOLVED") incident.resolvedAt = new Date();
  incident.timeline.push({
    action: "STATUS_CHANGED",
    fromStatus,
    toStatus: status,
    message: note || `Status changed from ${fromStatus} to ${status}`,
    actor: actor || "system",
  });
  return incident.save();
}

export async function addIncidentNote(id, { message, actor }) {
  const incident = await getIncidentById(id);
  incident.timeline.push({ action: "COMMENT_ADDED", message, actor: actor || "system" });
  return incident.save();
}
