import { createElement } from "react";
import { defineService } from "../helpers";
import type { ServiceDefinition } from "../types";
import { formatDate, formatBytes, shortArn, lastSegment } from "@/lib/format";

const dateRender = (v: unknown) => formatDate(v);
const bytesRender = (v: unknown) => formatBytes(v);
const arnRender = (v: unknown) =>
  createElement(
    "span",
    { className: "font-mono text-[12px] text-textMuted", title: String(v ?? "") },
    shortArn(v),
  );

export const SERVICES: ServiceDefinition[] = [
  defineService({
    id: "s3",
    name: "S3",
    category: "Storage",
    description: "Scalable object storage for any amount of data.",
    resources: [
      {
        type: "buckets",
        label: "Buckets",
        labelSingular: "Bucket",
        listKey: "Buckets",
        idField: "Name",
        customPages: { list: true, detail: true, create: true },
        columns: [
          { key: "Name", header: "Name", isId: true },
          { key: "CreationDate", header: "Creation date", render: dateRender },
        ],
        createTemplate: { Bucket: "my-bucket" },
      },
    ],
  }),

  defineService({
    id: "dynamodb",
    name: "DynamoDB",
    category: "Database",
    description: "Fully managed key-value and document NoSQL database.",
    resources: [
      {
        type: "tables",
        label: "Tables",
        labelSingular: "Table",
        listKey: "TableNames",
        idField: "TableName",
        stringList: true,
        customPages: { list: true, detail: true, create: true },
        columns: [{ key: "TableName", header: "Table name", isId: true }],
        createTemplate: {
          TableName: "my-table",
          AttributeDefinitions: [{ AttributeName: "id", AttributeType: "S" }],
          KeySchema: [{ AttributeName: "id", KeyType: "HASH" }],
          BillingMode: "PAY_PER_REQUEST",
        },
      },
    ],
  }),

  defineService({
    id: "sqs",
    name: "SQS",
    category: "Messaging",
    description: "Fully managed message queuing for microservices.",
    resources: [
      {
        type: "queues",
        label: "Queues",
        labelSingular: "Queue",
        listKey: "QueueUrls",
        idField: "QueueUrl",
        stringList: true,
        customPages: { list: true, detail: true, create: true },
        columns: [
          {
            key: "QueueUrl",
            header: "Name",
            isId: true,
            render: (v) => lastSegment(v),
          },
          { key: "QueueUrl", header: "URL", mono: true },
        ],
        createTemplate: { QueueName: "my-queue" },
      },
    ],
  }),
  defineService({
    id: "sns",
    name: "SNS",
    category: "Messaging",
    description: "Pub/sub messaging and mobile notifications.",
    resources: [
      {
        type: "topics",
        label: "Topics",
        labelSingular: "Topic",
        listKey: "Topics",
        idField: "TopicArn",
        customPages: { list: true, detail: true, create: true },
        columns: [
          {
            key: "TopicArn",
            header: "Name",
            isId: true,
            render: (v) => lastSegment(v, ":"),
          },
          { key: "TopicArn", header: "ARN", render: arnRender },
        ],
        createTemplate: { Name: "my-topic" },
      },
    ],
  }),

  defineService({
    id: "lambda",
    name: "Lambda",
    category: "Compute",
    description: "Run code without provisioning servers.",
    resources: [
      {
        type: "functions",
        label: "Functions",
        labelSingular: "Function",
        listKey: "Functions",
        idField: "FunctionName",
        customPages: { list: true, detail: true, create: true },
        columns: [
          { key: "FunctionName", header: "Function name", isId: true },
          { key: "Runtime", header: "Runtime" },
          { key: "LastModified", header: "Last modified", render: dateRender },
        ],
      },
    ],
  }),
  defineService({
    id: "ec2",
    name: "EC2",
    category: "Compute",
    description: "Resizable compute capacity in the cloud.",
    resources: [
      {
        type: "instances",
        label: "Instances",
        labelSingular: "Instance",
        listKey: "Reservations",
        itemsPath: "Instances",
        idField: "InstanceId",
        createTemplate: {
          ImageId: "ami-1234567890abcdef0",
          InstanceType: "t2.micro",
          MinCount: 1,
          MaxCount: 1,
        },
        columns: [
          { key: "InstanceId", header: "Instance ID", isId: true, mono: true },
          { key: "InstanceType", header: "Type" },
          {
            key: "State",
            header: "State",
            render: (v) =>
              (v as { Name?: string } | undefined)?.Name ?? String(v ?? "—"),
          },
          { key: "ImageId", header: "AMI", mono: true },
        ],
      },
    ],
  }),

  defineService({
    id: "kinesis",
    name: "Kinesis",
    category: "Analytics",
    description: "Collect, process, and analyze streaming data.",
    resources: [
      {
        type: "streams",
        label: "Streams",
        labelSingular: "Stream",
        listKey: "StreamNames",
        idField: "StreamName",
        stringList: true,
        columns: [{ key: "StreamName", header: "Stream name", isId: true }],
        createTemplate: { StreamName: "my-stream", ShardCount: 1 },
      },
    ],
  }),
  defineService({
    id: "firehose",
    name: "Data Firehose",
    category: "Analytics",
    description: "Load streaming data into data stores and analytics tools.",
    resources: [
      {
        type: "delivery-streams",
        label: "Delivery streams",
        labelSingular: "Delivery stream",
        listKey: "DeliveryStreamNames",
        idField: "DeliveryStreamName",
        stringList: true,
        columns: [
          { key: "DeliveryStreamName", header: "Name", isId: true },
        ],
      },
    ],
  }),
  defineService({
    id: "redshift",
    name: "Redshift",
    category: "Analytics",
    description: "Fast, scalable cloud data warehouse.",
    resources: [
      {
        type: "clusters",
        label: "Clusters",
        labelSingular: "Cluster",
        listKey: "Clusters",
        idField: "ClusterIdentifier",
        columns: [
          { key: "ClusterIdentifier", header: "Cluster", isId: true },
          { key: "ClusterStatus", header: "Status" },
          { key: "NodeType", header: "Node type" },
        ],
      },
    ],
  }),
  defineService({
    id: "opensearch",
    name: "OpenSearch",
    category: "Analytics",
    description: "Search and analytics suite (managed OpenSearch).",
    resources: [
      {
        type: "domains",
        label: "Domains",
        labelSingular: "Domain",
        listKey: "DomainNames",
        idField: "DomainName",
        columns: [{ key: "DomainName", header: "Domain", isId: true }],
      },
    ],
  }),
  defineService({
    id: "es",
    name: "Elasticsearch",
    category: "Analytics",
    description: "Legacy managed Elasticsearch service.",
    resources: [
      {
        type: "domains",
        label: "Domains",
        labelSingular: "Domain",
        listKey: "DomainNames",
        idField: "DomainName",
        columns: [{ key: "DomainName", header: "Domain", isId: true }],
      },
    ],
  }),
  defineService({
    id: "transcribe",
    name: "Transcribe",
    category: "Analytics",
    description: "Automatic speech recognition.",
    resources: [
      {
        type: "transcription-jobs",
        label: "Transcription jobs",
        labelSingular: "Transcription job",
        listKey: "TranscriptionJobSummaries",
        idField: "TranscriptionJobName",
        columns: [
          { key: "TranscriptionJobName", header: "Job name", isId: true },
          { key: "TranscriptionJobStatus", header: "Status" },
        ],
      },
    ],
  }),

  defineService({
    id: "route53",
    name: "Route 53",
    category: "Networking",
    description: "Scalable Domain Name System (DNS) web service.",
    resources: [
      {
        type: "hosted-zones",
        label: "Hosted zones",
        labelSingular: "Hosted zone",
        listKey: "HostedZones",
        idField: "Id",
        columns: [
          { key: "Name", header: "Name", isId: true },
          { key: "Id", header: "Hosted zone ID", mono: true },
        ],
        createTemplate: {
          Name: "example.com.",
          CallerReference: String(Date.now()),
        },
      },
    ],
  }),
  defineService({
    id: "route53resolver",
    name: "Route 53 Resolver",
    category: "Networking",
    description: "Resolve DNS queries between your VPC and your network.",
    resources: [
      {
        type: "resolver-endpoints",
        label: "Resolver endpoints",
        labelSingular: "Resolver endpoint",
        listKey: "ResolverEndpoints",
        idField: "Id",
        columns: [
          { key: "Id", header: "Endpoint ID", isId: true, mono: true },
          { key: "Name", header: "Name" },
          { key: "Status", header: "Status" },
        ],
      },
    ],
  }),
  defineService({
    id: "apigateway",
    name: "API Gateway",
    category: "Networking",
    description: "Create, publish, and secure APIs at any scale.",
    resources: [
      {
        type: "rest-apis",
        label: "REST APIs",
        labelSingular: "REST API",
        listKey: "items",
        idField: "id",
        columns: [
          { key: "name", header: "Name", isId: true },
          { key: "id", header: "API ID", mono: true },
          { key: "createdDate", header: "Created", render: dateRender },
        ],
        createTemplate: { name: "my-api", description: "Created via CloudNest" },
      },
    ],
  }),
  defineService({
    id: "acm",
    name: "Certificate Manager",
    category: "Networking",
    description: "Provision and manage SSL/TLS certificates.",
    resources: [
      {
        type: "certificates",
        label: "Certificates",
        labelSingular: "Certificate",
        listKey: "CertificateSummaryList",
        idField: "CertificateArn",
        columns: [
          { key: "DomainName", header: "Domain name", isId: true },
          { key: "CertificateArn", header: "ARN", render: arnRender },
        ],
      },
    ],
  }),

  defineService({
    id: "iam",
    name: "IAM",
    category: "Security",
    description: "Securely manage access to AWS services and resources.",
    resources: [
      {
        type: "roles",
        label: "Roles",
        labelSingular: "Role",
        listKey: "Roles",
        idField: "RoleName",
        columns: [
          { key: "RoleName", header: "Role name", isId: true },
          { key: "Arn", header: "ARN", render: arnRender },
          { key: "CreateDate", header: "Created", render: dateRender },
        ],
        createTemplate: {
          RoleName: "my-role",
          AssumeRolePolicyDocument: JSON.stringify({
            Version: "2012-10-17",
            Statement: [
              {
                Effect: "Allow",
                Principal: { Service: "lambda.amazonaws.com" },
                Action: "sts:AssumeRole",
              },
            ],
          }),
        },
      },
    ],
  }),
  defineService({
    id: "kms",
    name: "KMS",
    category: "Security",
    description: "Create and control encryption keys.",
    resources: [
      {
        type: "keys",
        label: "Keys",
        labelSingular: "Key",
        listKey: "Keys",
        idField: "KeyId",
        columns: [
          { key: "KeyId", header: "Key ID", isId: true, mono: true },
          { key: "KeyArn", header: "ARN", render: arnRender },
        ],
        createTemplate: { Description: "CloudNest key" },
      },
    ],
  }),
  defineService({
    id: "secretsmanager",
    name: "Secrets Manager",
    category: "Security",
    description: "Rotate, manage, and retrieve secrets.",
    resources: [
      {
        type: "secrets",
        label: "Secrets",
        labelSingular: "Secret",
        listKey: "SecretList",
        idField: "Name",
        columns: [
          { key: "Name", header: "Name", isId: true },
          { key: "ARN", header: "ARN", render: arnRender },
          { key: "LastChangedDate", header: "Last changed", render: dateRender },
        ],
        createTemplate: { Name: "my-secret", SecretString: "changeme" },
      },
    ],
  }),
  defineService({
    id: "sts",
    name: "STS",
    category: "Security",
    description: "Temporary, limited-privilege security credentials.",
    infoOnly: true,
    resources: [],
  }),
  defineService({
    id: "s3control",
    name: "S3 Control",
    category: "Security",
    description: "Manage S3 access points and account-level settings.",
    resources: [
      {
        type: "access-points",
        label: "Access points",
        labelSingular: "Access point",
        listKey: "AccessPointList",
        idField: "Name",
        columns: [
          { key: "Name", header: "Name", isId: true },
          { key: "Bucket", header: "Bucket" },
        ],
      },
    ],
  }),

  defineService({
    id: "logs",
    name: "CloudWatch Logs",
    category: "Management",
    description: "Centralized logging for your applications and services.",
    resources: [
      {
        type: "log-groups",
        label: "Log groups",
        labelSingular: "Log group",
        listKey: "logGroups",
        idField: "logGroupName",
        customPages: { list: true, detail: true },
        columns: [
          { key: "logGroupName", header: "Log group", isId: true },
          { key: "storedBytes", header: "Stored", render: bytesRender },
        ],
        createTemplate: { logGroupName: "/my/log/group" },
      },
    ],
  }),
  defineService({
    id: "cloudwatch",
    name: "CloudWatch",
    category: "Management",
    description: "Observability of your AWS resources and applications.",
    resources: [
      {
        type: "alarms",
        label: "Alarms",
        labelSingular: "Alarm",
        listKey: "MetricAlarms",
        idField: "AlarmName",
        columns: [
          { key: "AlarmName", header: "Alarm", isId: true },
          { key: "StateValue", header: "State" },
        ],
      },
    ],
  }),
  defineService({
    id: "ssm",
    name: "Systems Manager",
    category: "Management",
    description: "Operational insights and parameter storage.",
    resources: [
      {
        type: "parameters",
        label: "Parameters",
        labelSingular: "Parameter",
        listKey: "Parameters",
        idField: "Name",
        columns: [
          { key: "Name", header: "Name", isId: true },
          { key: "Type", header: "Type" },
          {
            key: "LastModifiedDate",
            header: "Last modified",
            render: dateRender,
          },
        ],
        createTemplate: { Name: "/my/param", Value: "value", Type: "String" },
      },
    ],
  }),
  defineService({
    id: "cloudformation",
    name: "CloudFormation",
    category: "Management",
    description: "Model and provision resources with templates.",
    resources: [
      {
        type: "stacks",
        label: "Stacks",
        labelSingular: "Stack",
        listKey: "StackSummaries",
        idField: "StackName",
        columns: [
          { key: "StackName", header: "Stack name", isId: true },
          { key: "StackStatus", header: "Status" },
        ],
      },
    ],
  }),
  defineService({
    id: "events",
    name: "EventBridge",
    category: "Management",
    description: "Serverless event bus for connecting applications.",
    resources: [
      {
        type: "rules",
        label: "Rules",
        labelSingular: "Rule",
        listKey: "Rules",
        idField: "Name",
        columns: [
          { key: "Name", header: "Name", isId: true },
          { key: "State", header: "State" },
          { key: "ScheduleExpression", header: "Schedule" },
        ],
        createTemplate: { Name: "my-rule", ScheduleExpression: "rate(5 minutes)" },
      },
    ],
  }),
  defineService({
    id: "scheduler",
    name: "EventBridge Scheduler",
    category: "Management",
    description: "Create, run, and manage scheduled tasks at scale.",
    resources: [
      {
        type: "schedules",
        label: "Schedules",
        labelSingular: "Schedule",
        listKey: "Schedules",
        idField: "Name",
        columns: [
          { key: "Name", header: "Name", isId: true },
          { key: "State", header: "State" },
        ],
      },
    ],
  }),
  defineService({
    id: "stepfunctions",
    name: "Step Functions",
    category: "Management",
    description: "Coordinate distributed applications with visual workflows.",
    resources: [
      {
        type: "state-machines",
        label: "State machines",
        labelSingular: "State machine",
        listKey: "stateMachines",
        idField: "stateMachineArn",
        columns: [
          { key: "name", header: "Name", isId: true },
          { key: "creationDate", header: "Created", render: dateRender },
        ],
      },
    ],
  }),
  defineService({
    id: "swf",
    name: "Simple Workflow",
    category: "Management",
    description: "Coordinate work across distributed application components.",
    resources: [
      {
        type: "domains",
        label: "Domains",
        labelSingular: "Domain",
        listKey: "domainInfos",
        idField: "name",
        columns: [
          { key: "name", header: "Domain", isId: true },
          { key: "status", header: "Status" },
        ],
      },
    ],
  }),
  defineService({
    id: "config",
    name: "Config",
    category: "Management",
    description: "Assess, audit, and evaluate resource configurations.",
    resources: [
      {
        type: "config-rules",
        label: "Rules",
        labelSingular: "Rule",
        listKey: "ConfigRules",
        idField: "ConfigRuleName",
        columns: [
          { key: "ConfigRuleName", header: "Rule", isId: true },
          { key: "ConfigRuleState", header: "State" },
        ],
      },
    ],
  }),
  defineService({
    id: "resource-groups",
    name: "Resource Groups",
    category: "Management",
    description: "Organize AWS resources into logical groups.",
    resources: [
      {
        type: "groups",
        label: "Groups",
        labelSingular: "Group",
        listKey: "Groups",
        idField: "Name",
        columns: [
          { key: "Name", header: "Name", isId: true },
          { key: "GroupArn", header: "ARN", render: arnRender },
        ],
      },
    ],
  }),
  defineService({
    id: "resourcegroupstaggingapi",
    name: "Resource Groups Tagging",
    category: "Management",
    description: "Tag-based view of resources across services.",
    resources: [
      {
        type: "resources",
        label: "Tagged resources",
        labelSingular: "Resource",
        listKey: "ResourceTagMappingList",
        idField: "ResourceARN",
        columns: [
          { key: "ResourceARN", header: "Resource", isId: true, render: arnRender },
        ],
      },
    ],
  }),
  defineService({
    id: "support",
    name: "Support",
    category: "Management",
    description: "Support cases and Trusted Advisor checks.",
    infoOnly: true,
    resources: [],
  }),

  defineService({
    id: "ses",
    name: "SES",
    category: "Other",
    description: "Send and receive email at scale.",
    resources: [
      {
        type: "identities",
        label: "Identities",
        labelSingular: "Identity",
        listKey: "Identities",
        idField: "Identity",
        stringList: true,
        columns: [{ key: "Identity", header: "Identity", isId: true }],
      },
    ],
  }),
  defineService({
    id: "dynamodbstreams",
    name: "DynamoDB Streams",
    category: "Database",
    description: "Change data capture for DynamoDB tables.",
    resources: [
      {
        type: "streams",
        label: "Streams",
        labelSingular: "Stream",
        listKey: "Streams",
        idField: "StreamArn",
        columns: [
          { key: "StreamArn", header: "Stream", isId: true, render: arnRender },
          { key: "TableName", header: "Table" },
        ],
      },
    ],
  }),
];
