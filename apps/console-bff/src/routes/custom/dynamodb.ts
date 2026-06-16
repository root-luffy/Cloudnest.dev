import type { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  PutCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import { Router } from "express";
import { getClient } from "../../aws/clientFactory.js";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { serialize } from "../../lib/serialize.js";

export const dynamodbRouter = Router();

const doc = () =>
  DynamoDBDocumentClient.from(
    getClient("dynamodb") as unknown as DynamoDBClient,
  );

dynamodbRouter.get(
  "/tables/:table/items",
  asyncHandler(async (req, res) => {
    const { table } = req.params;
    const limit =
      typeof req.query.limit === "string" && req.query.limit !== ""
        ? Number(req.query.limit)
        : undefined;

    const out = await doc().send(
      new ScanCommand({ TableName: table, Limit: limit }),
    );

    res.json(
      serialize({
        items: out.Items ?? [],
        count: out.Count,
        scannedCount: out.ScannedCount,
        lastEvaluatedKey: out.LastEvaluatedKey,
      }),
    );
  }),
);

dynamodbRouter.post(
  "/tables/:table/items",
  asyncHandler(async (req, res) => {
    const { table } = req.params;
    const item = (req.body ?? {}) as Record<string, unknown>;

    await doc().send(new PutCommand({ TableName: table, Item: item }));
    res.status(201).json(serialize(item));
  }),
);

dynamodbRouter.delete(
  "/tables/:table/items",
  asyncHandler(async (req, res) => {
    const { table } = req.params;
    const key = (req.body?.key ?? {}) as Record<string, unknown>;

    await doc().send(new DeleteCommand({ TableName: table, Key: key }));
    res.status(204).end();
  }),
);
