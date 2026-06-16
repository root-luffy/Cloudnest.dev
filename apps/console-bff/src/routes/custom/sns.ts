import { PublishCommand, type SNSClient } from "@aws-sdk/client-sns";
import { Router } from "express";
import { getClient } from "../../aws/clientFactory.js";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { serialize } from "../../lib/serialize.js";

export const snsRouter = Router();

const sns = () => getClient("sns") as unknown as SNSClient;

snsRouter.post(
  "/topics/publish",
  asyncHandler(async (req, res) => {
    const b = (req.body ?? {}) as Record<string, string | undefined>;
    const topicArn = b.topicArn ?? b.TopicArn;
    const message = b.message ?? b.Message;
    const subject = b.subject ?? b.Subject;

    if (!topicArn || message === undefined) {
      res.status(400).json({
        error: "BadRequest",
        message: "topicArn and message are required",
      });
      return;
    }

    const output = await sns().send(
      new PublishCommand({
        TopicArn: topicArn,
        Message: message,
        Subject: subject,
      }),
    );
    res.status(201).json(serialize(output));
  }),
);
