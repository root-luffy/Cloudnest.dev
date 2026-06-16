import "dotenv/config";
import { createApp } from "./app.js";
import { config } from "./config.js";
import { logger } from "./lib/logger.js";

const app = createApp();

app.listen(config.port, "0.0.0.0", () => {
  logger.info(
    { port: config.port, endpoint: config.endpoint, region: config.region },
    `console-bff listening on http://0.0.0.0:${config.port}`,
  );
});
