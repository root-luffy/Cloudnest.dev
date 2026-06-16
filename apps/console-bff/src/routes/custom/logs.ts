import {
  DescribeLogGroupsCommand,
  DescribeLogStreamsCommand,
  FilterLogEventsCommand,
  type CloudWatchLogsClient,
} from "@aws-sdk/client-cloudwatch-logs";
import { Router } from "express";
import { getClient } from "../../aws/clientFactory.js";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { serialize } from "../../lib/serialize.js";

export const logsRouter = Router();

const logs = () => getClient("logs") as unknown as CloudWatchLogsClient;

const isNotFound = (e: unknown): boolean =>
  (e as { name?: string })?.name === "ResourceNotFoundException";

logsRouter.get(
  "/groups",
  asyncHandler(async (_req, res) => {
    const output = await logs().send(new DescribeLogGroupsCommand({}));
    res.json(serialize(output));
  }),
);

logsRouter.get(
  "/groups/:group/streams",
  asyncHandler(async (req, res) => {
    const { group } = req.params;
    try {
      const output = await logs().send(
        new DescribeLogStreamsCommand({
          logGroupName: decodeURIComponent(group),
          orderBy: "LastEventTime",
          descending: true,
          limit: 50,
        }),
      );
      res.json(serialize(output));
    } catch (e) {
      if (isNotFound(e)) {
        res.json({ logStreams: [] });
        return;
      }
      throw e;
    }
  }),
);

logsRouter.get(
  "/events",
  asyncHandler(async (req, res) => {
    const group =
      typeof req.query.group === "string" ? req.query.group : undefined;
    if (!group) {
      res
        .status(400)
        .json({ error: "BadRequest", message: "group query param is required" });
      return;
    }

    const start =
      typeof req.query.start === "string" && req.query.start !== ""
        ? Number(req.query.start)
        : undefined;
    const filter =
      typeof req.query.filter === "string" && req.query.filter !== ""
        ? req.query.filter
        : undefined;

    try {
      const out = await logs().send(
        new FilterLogEventsCommand({
          logGroupName: group,
          startTime: start,
          filterPattern: filter,
          limit: 1000,
          interleaved: true,
        }),
      );

      res.json({
        events: (out.events ?? []).map((e) => ({
          timestamp: e.timestamp,
          message: e.message,
          logStreamName: e.logStreamName,
        })),
        nextToken: out.nextToken,
      });
    } catch (e) {
      if (isNotFound(e)) {
        res.json({ events: [], nextToken: undefined });
        return;
      }
      throw e;
    }
  }),
);
