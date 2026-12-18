export class AppError extends Error {
  constructor(message, statusCode = 500, options = {}) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.isOperational = true;
    this.code = options.code;
    this.details = options.details;
  }
}

export function errorHandler(error, req, res, next) {
  const statusCode =
    Number.isInteger(error.statusCode) &&
    error.statusCode >= 400 &&
    error.statusCode <= 599
      ? error.statusCode
      : 500;
  const message =
    statusCode === 500 && !error.isOperational
      ? "Internal server error"
      : error.message;

  if (statusCode === 500) {
    console.error(error);
  }

  const errorResponse = { message };
  if (error.code) errorResponse.code = error.code;
  if (error.details) errorResponse.details = error.details;
  res.status(statusCode).json({ error: errorResponse });
}
