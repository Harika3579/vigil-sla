import * as incidentService from "../services/incidentService.js";

const handle = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res)).catch(next);

export const listIncidents = handle(async (req, res) => {
  const result = await incidentService.listIncidents(req.validated.query);
  res.json({ success: true, data: result.items, meta: result.pagination });
});

export const getIncidentSummary = handle(async (req, res) => {
  const data = await incidentService.getIncidentSummary();
  res.json({ success: true, data, meta: null });
});

export const getIncidentById = handle(async (req, res) => {
  const data = await incidentService.getIncidentById(req.validated.params.id);
  res.json({ success: true, data, meta: null });
});

export const createIncident = handle(async (req, res) => {
  const data = await incidentService.createIncident(req.validated.body);
  res.status(201).json({ success: true, data, meta: null });
});

export const transitionIncidentStatus = handle(async (req, res) => {
  const data = await incidentService.transitionIncidentStatus(
    req.validated.params.id,
    req.validated.body,
  );
  res.json({ success: true, data, meta: null });
});

export const addIncidentNote = handle(async (req, res) => {
  const data = await incidentService.addIncidentNote(
    req.validated.params.id,
    req.validated.body,
  );
  res.status(201).json({ success: true, data, meta: null });
});
