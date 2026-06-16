import type { ErrorRequestHandler } from "express";
import { logger } from "../lib/logger.js";

interface AwsLikeError {
  name?: string;
  message?: string;
  status?: number;
  $metadata?: { httpStatusCode?: number };
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const e = (err ?? {}) as AwsLikeError;
  const status = e.$metadata?.httpStatusCode ?? e.status ?? 500;

  logger.error({ err }, "request failed");

  res.status(status).json({
    error: e.name ?? "Error",
    message: e.message ?? "Internal Server Error",
  });
};
