import cors from "cors";
import express, { type Express } from "express";
import { errorHandler } from "./middleware/errorHandler.js";
import { requestLog } from "./middleware/requestLog.js";
import { healthRouter } from "./routes/health.js";
import { resourcesRouter } from "./routes/resources.js";
import { lambdaRouter } from "./routes/custom/lambda.js";
import { s3Router } from "./routes/custom/s3.js";
import { snsRouter } from "./routes/custom/sns.js";
import { sqsRouter } from "./routes/custom/sqs.js";
import { dynamodbRouter } from "./routes/custom/dynamodb.js";
import { logsRouter } from "./routes/custom/logs.js";

export function createApp(): Express {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "10mb" }));
  app.use(requestLog);

  app.use("/api", healthRouter);

  app.use("/api/s3", s3Router);
  app.use("/api/sqs", sqsRouter);
  app.use("/api/sns", snsRouter);
  app.use("/api/lambda", lambdaRouter);
  app.use("/api/dynamodb", dynamodbRouter);
  app.use("/api/logs", logsRouter);

  app.use("/api", resourcesRouter);

  app.use(errorHandler);

  return app;
}
