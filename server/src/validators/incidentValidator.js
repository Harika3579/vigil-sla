import { z } from "zod";

const statuses = ["OPEN", "ACKNOWLEDGED", "INVESTIGATING", "RESOLVED"];
const severities = ["P1", "P2", "P3", "P4"];
const actor = z.string().trim().min(1).max(120).optional();

export const createIncidentSchema = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(1).max(2000),
  service: z.string().trim().min(1).max(120),
  severity: z.enum(severities),
});

export const updateIncidentStatusSchema = z.object({
  status: z.enum(statuses),
  actor,
  note: z.string().trim().max(2000).optional(),
});

export const addIncidentNoteSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  actor,
});

export const listIncidentsSchema = z.object({
  status: z.enum(statuses).optional(),
  severity: z.enum(severities).optional(),
  service: z.string().trim().min(1).max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const incidentIdParamsSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Must be a valid MongoDB ObjectId"),
});
