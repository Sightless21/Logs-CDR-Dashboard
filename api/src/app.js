import express from "express";
import cors from "cors";
import logRoutes from "./routes/log.route.js";
import healthRoutes from "./routes/health.route.js";

import requestLogger from "./middleware/logger.js";

const prefix = "/api";

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use(`${prefix}/logs`, logRoutes);
app.use(`${prefix}/health`, healthRoutes);

export default app;
