import {
  CreateFunctionCommand,
  GetFunctionConfigurationCommand,
  InvokeCommand,
  LogType,
  UpdateFunctionConfigurationCommand,
  type LambdaClient,
  type Runtime,
} from "@aws-sdk/client-lambda";
import AdmZip from "adm-zip";
import { Router } from "express";
import { getClient } from "../../aws/clientFactory.js";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { serialize } from "../../lib/serialize.js";

export const lambdaRouter = Router();

const lambda = () => getClient("lambda") as unknown as LambdaClient;

const DEFAULT_ROLE = "arn:aws:iam::000000000000:role/lambda-role";
const DEFAULT_RUNTIME = "nodejs20.x";
const DEFAULT_HANDLER = "index.handler";

function fileNameForHandler(handler: string | undefined): string {
  const filePart = (handler ?? DEFAULT_HANDLER).split(".")[0];
  return `${filePart && filePart.length > 0 ? filePart : "index"}.js`;
}

lambdaRouter.post(
  "/functions",
  asyncHandler(async (req, res) => {
    const b = (req.body ?? {}) as Record<string, unknown>;
    const name = b.name as string | undefined;
    const runtime = (b.runtime as string | undefined) ?? DEFAULT_RUNTIME;
    const handler = (b.handler as string | undefined) ?? DEFAULT_HANDLER;
    const role = (b.role as string | undefined) ?? DEFAULT_ROLE;
    const mode = b.mode as string | undefined;
    const envVars = b.envVars as Record<string, string> | undefined;

    if (!name) {
      res
        .status(400)
        .json({ error: "BadRequest", message: "name is required" });
      return;
    }

    let zipFile: Buffer;
    if (mode === "zip") {
      const zipBase64 = b.zipBase64 as string | undefined;
      if (!zipBase64) {
        res
          .status(400)
          .json({ error: "BadRequest", message: "zipBase64 is required" });
        return;
      }
      zipFile = Buffer.from(zipBase64, "base64");
    } else {
      const code = b.code as string | undefined;
      if (typeof code !== "string") {
        res
          .status(400)
          .json({ error: "BadRequest", message: "code is required" });
        return;
      }
      const zip = new AdmZip();
      zip.addFile(fileNameForHandler(handler), Buffer.from(code, "utf-8"));
      zipFile = zip.toBuffer();
    }

    const output = await lambda().send(
      new CreateFunctionCommand({
        FunctionName: name,
        Runtime: runtime as Runtime,
        Handler: handler,
        Role: role,
        Code: { ZipFile: zipFile },
        Environment:
          envVars && Object.keys(envVars).length > 0
            ? { Variables: envVars }
            : undefined,
      }),
    );

    res.status(201).json(serialize(output));
  }),
);

lambdaRouter.get(
  "/functions/:name/config",
  asyncHandler(async (req, res) => {
    const { name } = req.params;
    const output = await lambda().send(
      new GetFunctionConfigurationCommand({ FunctionName: name }),
    );
    res.json(serialize(output));
  }),
);

lambdaRouter.put(
  "/functions/:name/config",
  asyncHandler(async (req, res) => {
    const { name } = req.params;
    const b = (req.body ?? {}) as Record<string, unknown>;
    const envVars = b.envVars as Record<string, string> | undefined;
    const handler = b.handler as string | undefined;
    const runtime = b.runtime as string | undefined;
    const timeout = b.timeout as number | undefined;
    const memorySize = b.memorySize as number | undefined;

    const output = await lambda().send(
      new UpdateFunctionConfigurationCommand({
        FunctionName: name,
        Environment: envVars ? { Variables: envVars } : undefined,
        Handler: handler,
        Runtime: runtime as Runtime | undefined,
        Timeout: timeout,
        MemorySize: memorySize,
      }),
    );
    res.json(serialize(output));
  }),
);

lambdaRouter.post(
  "/functions/:name/invoke",
  asyncHandler(async (req, res) => {
    const { name } = req.params;
    const payload = req.body ?? {};

    const output = await lambda().send(
      new InvokeCommand({
        FunctionName: name,
        Payload: Buffer.from(JSON.stringify(payload)),
        LogType: LogType.Tail,
      }),
    );

    let decodedPayload: unknown = null;
    if (output.Payload) {
      const text = Buffer.from(output.Payload).toString("utf-8");
      try {
        decodedPayload = text.length > 0 ? JSON.parse(text) : null;
      } catch {
        decodedPayload = text;
      }
    }

    const logs = output.LogResult
      ? Buffer.from(output.LogResult, "base64").toString("utf-8")
      : null;

    res.json({
      statusCode: output.StatusCode,
      payload: decodedPayload,
      logs,
      functionError: output.FunctionError ?? null,
    });
  }),
);
