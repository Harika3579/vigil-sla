import { AppError } from "./errorHandler.js";

const SOURCES = new Set(["body", "query", "params"]);

export default function validateRequest(schema, source = "body") {
  if (!SOURCES.has(source)) {
    throw new TypeError(`Unsupported request validation source: ${source}`);
  }

  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return next(new AppError("Request validation failed", 400, { details }));
    }

    req.validated = req.validated || {};
    req.validated[source] = result.data;
    if (source === "body") req.body = result.data;
    return next();
  };
}
