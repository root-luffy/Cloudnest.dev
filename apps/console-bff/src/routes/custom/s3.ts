import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Router } from "express";
import type { Readable } from "node:stream";
import { getClient } from "../../aws/clientFactory.js";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { serialize } from "../../lib/serialize.js";

export const s3Router = Router();

const s3 = () => getClient("s3") as unknown as S3Client;

const presignClient = new S3Client({
  endpoint: process.env.PUBLIC_AWS_ENDPOINT_URL ?? "http://localhost:4566",
  region: "us-east-1",
  credentials: { accessKeyId: "test", secretAccessKey: "test" },
  forcePathStyle: true,
});

const PRESIGN_EXPIRES_IN = 3600;

function contentTypeFor(key: string): string | undefined {
  const ext = key.split(".").pop()?.toLowerCase();
  const map: Record<string, string> = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    svg: "image/svg+xml",
    pdf: "application/pdf",
    json: "application/json",
    txt: "text/plain",
    csv: "text/csv",
    html: "text/html",
    zip: "application/zip",
  };
  return ext ? map[ext] : undefined;
}

s3Router.post(
  "/buckets/:bucket/objects",
  asyncHandler(async (req, res) => {
    const { bucket } = req.params;
    const b = (req.body ?? {}) as Record<string, unknown>;
    const key = (b.key ?? b.Key) as string | undefined;
    const rawBody = (b.body ?? b.Body ?? "") as string;
    const encoding = (b.encoding as string | undefined) ?? "utf-8";

    if (!key) {
      res.status(400).json({ error: "BadRequest", message: "key is required" });
      return;
    }

    const payload =
      encoding === "base64"
        ? Buffer.from(rawBody, "base64")
        : Buffer.from(rawBody, "utf-8");

    const output = await s3().send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: payload,
        ContentType: contentTypeFor(key),
      }),
    );
    res.status(201).json(serialize(output));
  }),
);

s3Router.get(
  "/buckets/:bucket/objects",
  asyncHandler(async (req, res) => {
    const { bucket } = req.params;
    const prefix =
      typeof req.query.prefix === "string" ? req.query.prefix : undefined;
    const delimiter =
      typeof req.query.delimiter === "string" ? req.query.delimiter : undefined;

    const output = await s3().send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: prefix,
        Delimiter: delimiter,
      }),
    );
    res.json(serialize(output));
  }),
);

s3Router.get(
  "/buckets/:bucket/presign",
  asyncHandler(async (req, res) => {
    const { bucket } = req.params;
    const key = typeof req.query.key === "string" ? req.query.key : undefined;
    const method = req.query.method === "put" ? "put" : "get";

    if (!key) {
      res
        .status(400)
        .json({ error: "BadRequest", message: "key query param is required" });
      return;
    }

    const command =
      method === "put"
        ? new PutObjectCommand({ Bucket: bucket, Key: key })
        : new GetObjectCommand({ Bucket: bucket, Key: key });

    const url = await getSignedUrl(presignClient, command, {
      expiresIn: PRESIGN_EXPIRES_IN,
    });
    res.json({ url, expiresIn: PRESIGN_EXPIRES_IN });
  }),
);

s3Router.get(
  "/buckets/:bucket/object",
  asyncHandler(async (req, res) => {
    const { bucket } = req.params;
    const key = typeof req.query.key === "string" ? req.query.key : undefined;
    if (!key) {
      res
        .status(400)
        .json({ error: "BadRequest", message: "key query param is required" });
      return;
    }

    const output = await s3().send(
      new GetObjectCommand({ Bucket: bucket, Key: key }),
    );
    res.setHeader(
      "Content-Type",
      output.ContentType ?? contentTypeFor(key) ?? "application/octet-stream",
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${key.split("/").pop() ?? key}"`,
    );
    (output.Body as Readable).pipe(res);
  }),
);

s3Router.delete(
  "/buckets/:bucket/objects",
  asyncHandler(async (req, res) => {
    const { bucket } = req.params;
    const key = typeof req.query.key === "string" ? req.query.key : undefined;

    if (!key) {
      res
        .status(400)
        .json({ error: "BadRequest", message: "key query param is required" });
      return;
    }

    await s3().send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    res.status(204).end();
  }),
);
