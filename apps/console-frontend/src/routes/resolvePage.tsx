import type { ComponentType } from "react";
import { getResource } from "@/registry";

import { BucketListPage } from "@/features/s3/BucketListPage";
import { ObjectBrowserPage } from "@/features/s3/ObjectBrowserPage";
import { TableListPage } from "@/features/dynamodb/TableListPage";
import { TableDetailPage } from "@/features/dynamodb/TableDetailPage";
import { QueueListPage } from "@/features/sqs/QueueListPage";
import { QueueDetailPage } from "@/features/sqs/QueueDetailPage";
import { TopicListPage } from "@/features/sns/TopicListPage";
import { TopicDetailPage } from "@/features/sns/TopicDetailPage";
import { FunctionListPage } from "@/features/lambda/FunctionListPage";
import { FunctionDetailPage } from "@/features/lambda/FunctionDetailPage";
import { LogGroupListPage } from "@/features/logs/LogGroupListPage";
import { LogGroupTailPage } from "@/features/logs/LogGroupTailPage";

import { GenericResourceListPage } from "@/pages/generic/GenericResourceListPage";
import { GenericResourceDetailPage } from "@/pages/generic/GenericResourceDetailPage";

type Slot = "list" | "detail";

interface CustomEntry {
  list?: ComponentType;
  detail?: ComponentType;
}

const CUSTOM: Record<string, Record<string, CustomEntry>> = {
  s3: {
    buckets: { list: BucketListPage, detail: ObjectBrowserPage },
  },
  dynamodb: {
    tables: { list: TableListPage, detail: TableDetailPage },
  },
  sqs: {
    queues: { list: QueueListPage, detail: QueueDetailPage },
  },
  sns: {
    topics: { list: TopicListPage, detail: TopicDetailPage },
  },
  lambda: {
    functions: { list: FunctionListPage, detail: FunctionDetailPage },
  },
  logs: {
    "log-groups": { list: LogGroupListPage, detail: LogGroupTailPage },
  },
};

const GENERIC: Record<Slot, ComponentType> = {
  list: GenericResourceListPage,
  detail: GenericResourceDetailPage,
};

export function resolvePage(
  serviceId: string,
  resourceType: string,
  slot: Slot,
): ComponentType {
  const res = getResource(serviceId, resourceType);
  if (res?.customPages?.[slot]) {
    const custom = CUSTOM[serviceId]?.[resourceType]?.[slot];
    if (custom) return custom;
  }
  return GENERIC[slot];
}
