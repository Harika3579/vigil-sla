import cors from "cors";
import express from "express";
import morgan from "morgan";
import { env } from "./config/env.js";
import { AppError, errorHandler } from "./middlewares/errorHandler.js";
import healthRoutes from "./routes/healthRoutes.js";
import incidentRoutes from "./routes/incidentRoutes.js";

const app = express();

app.use(cors({ origin: env.CLIENT_URL }));
app.use(express.json());
app.use(morgan("combined"));

app.use("/api/health", healthRoutes);
app.use("/api/incidents", incidentRoutes);

app.use((req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
});

app.use(errorHandler);

export default app;
