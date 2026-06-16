import { ACMClient } from "@aws-sdk/client-acm";
import { APIGatewayClient } from "@aws-sdk/client-api-gateway";
import { CloudFormationClient } from "@aws-sdk/client-cloudformation";
import { CloudWatchLogsClient } from "@aws-sdk/client-cloudwatch-logs";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { EC2Client } from "@aws-sdk/client-ec2";
import { EventBridgeClient } from "@aws-sdk/client-eventbridge";
import { FirehoseClient } from "@aws-sdk/client-firehose";
import { IAMClient } from "@aws-sdk/client-iam";
import { KinesisClient } from "@aws-sdk/client-kinesis";
import { KMSClient } from "@aws-sdk/client-kms";
import { LambdaClient } from "@aws-sdk/client-lambda";
import { Route53Client } from "@aws-sdk/client-route-53";
import { S3Client } from "@aws-sdk/client-s3";
import { SchedulerClient } from "@aws-sdk/client-scheduler";
import { SecretsManagerClient } from "@aws-sdk/client-secrets-manager";
import { SFNClient } from "@aws-sdk/client-sfn";
import { SNSClient } from "@aws-sdk/client-sns";
import { SQSClient } from "@aws-sdk/client-sqs";
import { SSMClient } from "@aws-sdk/client-ssm";
import { SESClient } from "@aws-sdk/client-ses";
import { CloudWatchClient } from "@aws-sdk/client-cloudwatch";
import { RedshiftClient } from "@aws-sdk/client-redshift";
import { OpenSearchClient } from "@aws-sdk/client-opensearch";
import { ElasticsearchServiceClient } from "@aws-sdk/client-elasticsearch-service";
import { TranscribeClient } from "@aws-sdk/client-transcribe";
import { Route53ResolverClient } from "@aws-sdk/client-route53resolver";
import { S3ControlClient } from "@aws-sdk/client-s3-control";
import { SWFClient } from "@aws-sdk/client-swf";
import { ConfigServiceClient } from "@aws-sdk/client-config-service";
import { ResourceGroupsClient } from "@aws-sdk/client-resource-groups";
import { ResourceGroupsTaggingAPIClient } from "@aws-sdk/client-resource-groups-tagging-api";
import { DynamoDBStreamsClient } from "@aws-sdk/client-dynamodb-streams";

import { config } from "../config.js";

export interface AwsClient {
  send(command: unknown): Promise<unknown>;
}

interface BaseConfig {
  endpoint: string;
  region: string;
  credentials: { accessKeyId: string; secretAccessKey: string };
}

const baseConfig: BaseConfig = {
  endpoint: config.endpoint,
  region: config.region,
  credentials: config.credentials,
};

const factories: Record<string, () => AwsClient> = {
  s3: () => new S3Client({ ...baseConfig, forcePathStyle: true }) as AwsClient,
  dynamodb: () => new DynamoDBClient(baseConfig) as AwsClient,
  sqs: () => new SQSClient(baseConfig) as AwsClient,
  sns: () => new SNSClient(baseConfig) as AwsClient,
  lambda: () => new LambdaClient(baseConfig) as AwsClient,
  iam: () => new IAMClient(baseConfig) as AwsClient,
  logs: () => new CloudWatchLogsClient(baseConfig) as AwsClient,
  kms: () => new KMSClient(baseConfig) as AwsClient,
  secretsmanager: () => new SecretsManagerClient(baseConfig) as AwsClient,
  ssm: () => new SSMClient(baseConfig) as AwsClient,
  kinesis: () => new KinesisClient(baseConfig) as AwsClient,
  firehose: () => new FirehoseClient(baseConfig) as AwsClient,
  events: () => new EventBridgeClient(baseConfig) as AwsClient,
  scheduler: () => new SchedulerClient(baseConfig) as AwsClient,
  stepfunctions: () => new SFNClient(baseConfig) as AwsClient,
  cloudformation: () => new CloudFormationClient(baseConfig) as AwsClient,
  ec2: () => new EC2Client(baseConfig) as AwsClient,
  route53: () => new Route53Client(baseConfig) as AwsClient,
  apigateway: () => new APIGatewayClient(baseConfig) as AwsClient,
  acm: () => new ACMClient(baseConfig) as AwsClient,
  ses: () => new SESClient(baseConfig) as AwsClient,
  cloudwatch: () => new CloudWatchClient(baseConfig) as AwsClient,
  redshift: () => new RedshiftClient(baseConfig) as AwsClient,
  opensearch: () => new OpenSearchClient(baseConfig) as AwsClient,
  es: () => new ElasticsearchServiceClient(baseConfig) as AwsClient,
  transcribe: () => new TranscribeClient(baseConfig) as AwsClient,
  route53resolver: () => new Route53ResolverClient(baseConfig) as AwsClient,
  s3control: () => {
    const client = new S3ControlClient({
      ...baseConfig,
      disableHostPrefix: true,
    });
    const { hostname, port } = new URL(config.endpoint);
    client.middlewareStack.add(
      (next) => async (args) => {
        const req = args.request as {
          hostname?: string;
          port?: number;
        };
        if (req && typeof req === "object" && "hostname" in req) {
          req.hostname = hostname;
          if (port) {
            req.port = Number(port);
          }
        }
        return next(args);
      },
      { step: "build", name: "localstackS3ControlHostRewrite" },
    );
    return client as AwsClient;
  },
  swf: () => new SWFClient(baseConfig) as AwsClient,
  config: () => new ConfigServiceClient(baseConfig) as AwsClient,
  "resource-groups": () => new ResourceGroupsClient(baseConfig) as AwsClient,
  resourcegroupstaggingapi: () =>
    new ResourceGroupsTaggingAPIClient(baseConfig) as AwsClient,
  dynamodbstreams: () => new DynamoDBStreamsClient(baseConfig) as AwsClient,
};

const cache = new Map<string, AwsClient>();

export class ServiceNotFoundError extends Error {
  status = 404;
  constructor(service: string) {
    super(`Unknown service: ${service}`);
    this.name = "ServiceNotFound";
  }
}

export function getClient(service: string): AwsClient {
  const cached = cache.get(service);
  if (cached) {
    return cached;
  }

  const factory = factories[service];
  if (!factory) {
    throw new ServiceNotFoundError(service);
  }

  const client = factory();
  cache.set(service, client);
  return client;
}
