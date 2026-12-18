import assert from "node:assert/strict";
import { test } from "node:test";
import app from "../src/app.js";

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
  assert.ok(incidentMountIndex < notFoundIndex, "incident router precedes not-found handler");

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
