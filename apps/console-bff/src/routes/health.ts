import { Router } from "express";
import { config } from "../config.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

export const healthRouter = Router();

interface LocalStackHealth {
  services?: Record<string, string>;
  edition?: string;
}

healthRouter.get(
  "/health",
  asyncHandler(async (_req, res) => {
    const url = `${config.endpoint}/_localstack/health`;
    const response = await fetch(url);
    const data = (await response.json()) as LocalStackHealth;

    res.json({
      ok: true,
      edition: data.edition ?? "community",
      endpoint: config.endpoint,
      services: data.services ?? {},
    });
  }),
);
