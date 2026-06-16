import {
  PurgeQueueCommand,
  ReceiveMessageCommand,
  SendMessageCommand,
  type SQSClient,
} from "@aws-sdk/client-sqs";
import { Router } from "express";
import { getClient } from "../../aws/clientFactory.js";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { serialize } from "../../lib/serialize.js";

export const sqsRouter = Router();

const sqs = () => getClient("sqs") as unknown as SQSClient;

sqsRouter.post(
  "/queues/messages",
  asyncHandler(async (req, res) => {
    const b = (req.body ?? {}) as Record<string, string | undefined>;
    const queueUrl = b.queueUrl ?? b.QueueUrl;
    const messageBody = b.messageBody ?? b.MessageBody ?? b.Body;

    if (!queueUrl || messageBody === undefined) {
      res.status(400).json({
        error: "BadRequest",
        message: "queueUrl and messageBody are required",
      });
      return;
    }

    const output = await sqs().send(
      new SendMessageCommand({ QueueUrl: queueUrl, MessageBody: messageBody }),
    );
    res.status(201).json(serialize(output));
  }),
);

sqsRouter.get(
  "/queues/messages",
  asyncHandler(async (req, res) => {
    const queueUrl =
      typeof req.query.queueUrl === "string"
        ? req.query.queueUrl
        : typeof req.query.QueueUrl === "string"
          ? req.query.QueueUrl
          : undefined;

    if (!queueUrl) {
      res.status(400).json({
        error: "BadRequest",
        message: "queueUrl query param is required",
      });
      return;
    }

    const output = await sqs().send(
      new ReceiveMessageCommand({
        QueueUrl: queueUrl,
        MaxNumberOfMessages: 10,
        MessageAttributeNames: ["All"],
        AttributeNames: ["All"],
      }),
    );
    res.json(serialize(output));
  }),
);

sqsRouter.post(
  "/queues/purge",
  asyncHandler(async (req, res) => {
    const pb = (req.body ?? {}) as Record<string, string | undefined>;
    const queueUrl = pb.queueUrl ?? pb.QueueUrl;

    if (!queueUrl) {
      res
        .status(400)
        .json({ error: "BadRequest", message: "queueUrl is required" });
      return;
    }

    const output = await sqs().send(
      new PurgeQueueCommand({ QueueUrl: queueUrl }),
    );
    res.json(serialize(output));
  }),
);
