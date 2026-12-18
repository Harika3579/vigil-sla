import { Router } from "express";
import {
  addIncidentNote,
  createIncident,
  getIncidentById,
  getIncidentSummary,
  listIncidents,
  transitionIncidentStatus,
} from "../controllers/incidentController.js";
import validateRequest from "../middlewares/validateRequest.js";
import {
  addIncidentNoteSchema,
  createIncidentSchema,
  incidentIdParamsSchema,
  listIncidentsSchema,
  updateIncidentStatusSchema,
} from "../validators/incidentValidator.js";

const incidentRoutes = Router();

incidentRoutes.get("/", validateRequest(listIncidentsSchema, "query"), listIncidents);
incidentRoutes.get("/summary", getIncidentSummary);
incidentRoutes.get("/:id", validateRequest(incidentIdParamsSchema, "params"), getIncidentById);
incidentRoutes.post("/", validateRequest(createIncidentSchema), createIncident);
incidentRoutes.patch(
  "/:id/status",
  validateRequest(incidentIdParamsSchema, "params"),
  validateRequest(updateIncidentStatusSchema),
  transitionIncidentStatus,
);
incidentRoutes.post(
  "/:id/notes",
  validateRequest(incidentIdParamsSchema, "params"),
  validateRequest(addIncidentNoteSchema),
  addIncidentNote,
);

export default incidentRoutes;
