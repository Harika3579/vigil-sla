import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import Incident from "../src/models/Incident.js";
import { AppError } from "../src/middlewares/errorHandler.js";
import {
  ALLOWED_TRANSITIONS,
  calculateSlaDueAt,
  transitionIncidentStatus,
} from "../src/services/incidentService.js";
import {
  createIncidentSchema,
  updateIncidentStatusSchema,
} from "../src/validators/incidentValidator.js";

process.env.PORT ??= "5000";
process.env.MONGO_URI ??= "mongodb://127.0.0.1:27017/vigil-sla-test";
process.env.CLIENT_URL ??= "http://localhost:5173";
process.env.NODE_ENV ??= "test";

const { default: app } = await import("../src/app.js");

const originalFindById = Incident.findById;

afterEach(() => {
  Incident.findById = originalFindById;
});

test("calculates SLA deadlines for each severity", () => {
  const createdAt = new Date("2026-01-15T12:00:00.000Z");
  const hour = 60 * 60 * 1000;

  assert.equal(calculateSlaDueAt("P1", createdAt).getTime(), createdAt.getTime() + hour);
  assert.equal(calculateSlaDueAt("P2", createdAt).getTime(), createdAt.getTime() + 4 * hour);
  assert.equal(calculateSlaDueAt("P3", createdAt).getTime(), createdAt.getTime() + 24 * hour);
  assert.equal(calculateSlaDueAt("P4", createdAt).getTime(), createdAt.getTime() + 72 * hour);
});

test("rejects skipped, backward, and post-resolved transitions", async () => {
  const incident = { status: "OPEN" };
  Incident.findById = async () => incident;
  await assert.rejects(
    transitionIncidentStatus("incident-id", { status: "RESOLVED" }),
    (error) =>
      error instanceof AppError &&
      error.statusCode === 409 &&
      error.code === "INVALID_STATE_TRANSITION",
  );

  incident.status = "INVESTIGATING";
  await assert.rejects(
    transitionIncidentStatus("incident-id", { status: "ACKNOWLEDGED" }),
    (error) =>
      error instanceof AppError &&
      error.statusCode === 409 &&
      error.code === "INVALID_STATE_TRANSITION",
  );

  incident.status = "RESOLVED";
  await assert.rejects(
    transitionIncidentStatus("incident-id", { status: "RESOLVED" }),
    (error) =>
      error instanceof AppError &&
      error.statusCode === 409 &&
      error.code === "INVALID_STATE_TRANSITION",
  );
});

test("allows valid transitions step by step through resolution", async () => {
  const incident = {
    status: "OPEN",
    timeline: [],
    save: async function save() {
      return this;
    },
  };
  Incident.findById = async () => incident;

  for (const status of ALLOWED_TRANSITIONS.OPEN) {
    await transitionIncidentStatus("incident-id", { status });
  }
  for (const status of ALLOWED_TRANSITIONS.ACKNOWLEDGED) {
    await transitionIncidentStatus("incident-id", { status });
  }
  for (const status of ALLOWED_TRANSITIONS.INVESTIGATING) {
    const result = await transitionIncidentStatus("incident-id", { status });
    assert.equal(result.status, "RESOLVED");
    assert.ok(result.resolvedAt instanceof Date);
  }

  assert.deepEqual(
    incident.timeline.map(({ fromStatus, toStatus }) => [fromStatus, toStatus]),
    [
      ["OPEN", "ACKNOWLEDGED"],
      ["ACKNOWLEDGED", "INVESTIGATING"],
      ["INVESTIGATING", "RESOLVED"],
    ],
  );
});

test("create schema reports required fields for an empty payload", () => {
  const result = createIncidentSchema.safeParse({});

  assert.equal(result.success, false);
  const fields = result.error.issues.map((issue) => issue.path[0]);
  for (const field of ["title", "description", "service", "severity"]) {
    assert.ok(fields.includes(field), `expected a validation issue for ${field}`);
  }
});

test("create schema accepts a valid incident payload", () => {
  const payload = {
    title: "Checkout unavailable",
    description: "Checkout requests are failing.",
    service: "checkout-api",
    severity: "P1",
  };
  const result = createIncidentSchema.safeParse(payload);

  assert.equal(result.success, true);
  assert.deepEqual(result.data, payload);
});

test("status schema rejects an unsupported status", () => {
  const result = updateIncidentStatusSchema.safeParse({ status: "CLOSED" });

  assert.equal(result.success, false);
  assert.ok(result.error.issues.some((issue) => issue.path[0] === "status"));
});

test("mounts incident endpoints before the not-found handler", () => {
  const layers = app._router.stack;
  const incidentMountIndex = layers.findIndex((layer) =>
    layer.handle?.stack?.some((child) => child.route?.path === "/:id/status"),
  );
  const notFoundIndex = layers.findIndex(
    (layer) => layer.handle?.toString().includes("Route not found:"),
  );

  assert.notEqual(incidentMountIndex, -1, "incident router should be mounted");
  assert.notEqual(notFoundIndex, -1, "not-found handler should exist");
  assert.ok(
    incidentMountIndex < notFoundIndex,
    "incident router precedes not-found handler",
  );

  const incidentRouter = layers[incidentMountIndex].handle;
  const routes = incidentRouter.stack
    .filter((layer) => layer.route)
    .flatMap((layer) =>
      Object.keys(layer.route.methods).map(
        (method) => `${method.toUpperCase()} ${layer.route.path}`,
      ),
    );

  for (const expected of [
    "GET /",
    "GET /summary",
    "GET /:id",
    "POST /",
    "PATCH /:id/status",
    "POST /:id/notes",
  ]) {
    assert.ok(routes.includes(expected), `expected registered route ${expected}`);
  }
});
