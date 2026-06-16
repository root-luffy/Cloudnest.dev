export const CONNECTION = {
  endpoint: "http://localhost:4566",
  region: "us-east-1",
  accessKeyId: "test",
  secretAccessKey: "test",
} as const;

export interface Recipe {
  cli: string;
  cliList: string;
  sdkPkg: string;
  sdkClient: string;
  sdkListCmd: string;
  boto: string;
  botoCall: string;
  tfKey?: string;
  tf?: string;
  forcePathStyle?: boolean;
}

const RECIPES: Record<string, Recipe> = {
  s3: {
    cli: "s3api",
    cliList: "list-buckets",
    sdkPkg: "@aws-sdk/client-s3",
    sdkClient: "S3Client",
    sdkListCmd: "ListBucketsCommand",
    boto: "s3",
    botoCall: "list_buckets()",
    forcePathStyle: true,
    tf: 'resource "aws_s3_bucket" "example" {\n  bucket = "my-bucket"\n}',
  },
  dynamodb: {
    cli: "dynamodb",
    cliList: "list-tables",
    sdkPkg: "@aws-sdk/client-dynamodb",
    sdkClient: "DynamoDBClient",
    sdkListCmd: "ListTablesCommand",
    boto: "dynamodb",
    botoCall: "list_tables()",
    tf: 'resource "aws_dynamodb_table" "example" {\n  name         = "my-table"\n  hash_key     = "id"\n  billing_mode = "PAY_PER_REQUEST"\n  attribute {\n    name = "id"\n    type = "S"\n  }\n}',
  },
  sqs: {
    cli: "sqs",
    cliList: "list-queues",
    sdkPkg: "@aws-sdk/client-sqs",
    sdkClient: "SQSClient",
    sdkListCmd: "ListQueuesCommand",
    boto: "sqs",
    botoCall: "list_queues()",
    tf: 'resource "aws_sqs_queue" "example" {\n  name = "my-queue"\n}',
  },
  sns: {
    cli: "sns",
    cliList: "list-topics",
    sdkPkg: "@aws-sdk/client-sns",
    sdkClient: "SNSClient",
    sdkListCmd: "ListTopicsCommand",
    boto: "sns",
    botoCall: "list_topics()",
    tf: 'resource "aws_sns_topic" "example" {\n  name = "my-topic"\n}',
  },
  lambda: {
    cli: "lambda",
    cliList: "list-functions",
    sdkPkg: "@aws-sdk/client-lambda",
    sdkClient: "LambdaClient",
    sdkListCmd: "ListFunctionsCommand",
    boto: "lambda",
    botoCall: "list_functions()",
  },
  iam: {
    cli: "iam",
    cliList: "list-roles",
    sdkPkg: "@aws-sdk/client-iam",
    sdkClient: "IAMClient",
    sdkListCmd: "ListRolesCommand",
    boto: "iam",
    botoCall: "list_roles()",
  },
  logs: {
    cli: "logs",
    cliList: "describe-log-groups",
    sdkPkg: "@aws-sdk/client-cloudwatch-logs",
    sdkClient: "CloudWatchLogsClient",
    sdkListCmd: "DescribeLogGroupsCommand",
    boto: "logs",
    botoCall: "describe_log_groups()",
    tfKey: "cloudwatchlogs",
  },
  kms: {
    cli: "kms",
    cliList: "list-keys",
    sdkPkg: "@aws-sdk/client-kms",
    sdkClient: "KMSClient",
    sdkListCmd: "ListKeysCommand",
    boto: "kms",
    botoCall: "list_keys()",
  },
  secretsmanager: {
    cli: "secretsmanager",
    cliList: "list-secrets",
    sdkPkg: "@aws-sdk/client-secrets-manager",
    sdkClient: "SecretsManagerClient",
    sdkListCmd: "ListSecretsCommand",
    boto: "secretsmanager",
    botoCall: "list_secrets()",
  },
  ssm: {
    cli: "ssm",
    cliList: "describe-parameters",
    sdkPkg: "@aws-sdk/client-ssm",
    sdkClient: "SSMClient",
    sdkListCmd: "DescribeParametersCommand",
    boto: "ssm",
    botoCall: "describe_parameters()",
  },
  kinesis: {
    cli: "kinesis",
    cliList: "list-streams",
    sdkPkg: "@aws-sdk/client-kinesis",
    sdkClient: "KinesisClient",
    sdkListCmd: "ListStreamsCommand",
    boto: "kinesis",
    botoCall: "list_streams()",
  },
  firehose: {
    cli: "firehose",
    cliList: "list-delivery-streams",
    sdkPkg: "@aws-sdk/client-firehose",
    sdkClient: "FirehoseClient",
    sdkListCmd: "ListDeliveryStreamsCommand",
    boto: "firehose",
    botoCall: "list_delivery_streams()",
  },
  events: {
    cli: "events",
    cliList: "list-rules",
    sdkPkg: "@aws-sdk/client-eventbridge",
    sdkClient: "EventBridgeClient",
    sdkListCmd: "ListRulesCommand",
    boto: "events",
    botoCall: "list_rules()",
  },
  stepfunctions: {
    cli: "stepfunctions",
    cliList: "list-state-machines",
    sdkPkg: "@aws-sdk/client-sfn",
    sdkClient: "SFNClient",
    sdkListCmd: "ListStateMachinesCommand",
    boto: "stepfunctions",
    botoCall: "list_state_machines()",
  },
  cloudformation: {
    cli: "cloudformation",
    cliList: "list-stacks",
    sdkPkg: "@aws-sdk/client-cloudformation",
    sdkClient: "CloudFormationClient",
    sdkListCmd: "ListStacksCommand",
    boto: "cloudformation",
    botoCall: "list_stacks()",
  },
  ec2: {
    cli: "ec2",
    cliList: "describe-instances",
    sdkPkg: "@aws-sdk/client-ec2",
    sdkClient: "EC2Client",
    sdkListCmd: "DescribeInstancesCommand",
    boto: "ec2",
    botoCall: "describe_instances()",
    tf: 'resource "aws_instance" "example" {\n  ami           = "ami-1234567890abcdef0"\n  instance_type = "t2.micro"\n}',
  },
  route53: {
    cli: "route53",
    cliList: "list-hosted-zones",
    sdkPkg: "@aws-sdk/client-route-53",
    sdkClient: "Route53Client",
    sdkListCmd: "ListHostedZonesCommand",
    boto: "route53",
    botoCall: "list_hosted_zones()",
  },
  apigateway: {
    cli: "apigateway",
    cliList: "get-rest-apis",
    sdkPkg: "@aws-sdk/client-api-gateway",
    sdkClient: "APIGatewayClient",
    sdkListCmd: "GetRestApisCommand",
    boto: "apigateway",
    botoCall: "get_rest_apis()",
  },
  ses: {
    cli: "ses",
    cliList: "list-identities",
    sdkPkg: "@aws-sdk/client-ses",
    sdkClient: "SESClient",
    sdkListCmd: "ListIdentitiesCommand",
    boto: "ses",
    botoCall: "list_identities()",
  },
};

export function getRecipe(serviceId: string): Recipe {
  return (
    RECIPES[serviceId] ?? {
      cli: serviceId,
      cliList: "help",
      sdkPkg: `@aws-sdk/client-${serviceId}`,
      sdkClient: "Client",
      sdkListCmd: "ListCommand",
      boto: serviceId,
      botoCall: "get_paginator(...)  # see boto3 docs",
    }
  );
}

export type SnippetLang = "cli" | "node" | "python" | "terraform";

export const SNIPPET_TABS: { id: SnippetLang; label: string }[] = [
  { id: "cli", label: "CLI" },
  { id: "node", label: "Node.js" },
  { id: "python", label: "Python" },
  { id: "terraform", label: "Terraform" },
];

export function buildSnippet(
  lang: SnippetLang,
  serviceId: string,
  resource?: string,
): string {
  const r = getRecipe(serviceId);
  const { endpoint, region, accessKeyId, secretAccessKey } = CONNECTION;
  const note = resource ? `   # e.g. ${resource}` : "";

  switch (lang) {
    case "cli":
      return [
        "# Recommended: the awslocal wrapper (pip install awscli-local)",
        `awslocal ${r.cli} ${r.cliList}${note}`,
        "",
        "# Or plain AWS CLI with the endpoint override:",
        `aws --endpoint-url=${endpoint} ${r.cli} ${r.cliList}`,
      ].join("\n");

    case "node":
      return [
        `import { ${r.sdkClient}, ${r.sdkListCmd} } from "${r.sdkPkg}";`,
        "",
        `const client = new ${r.sdkClient}({`,
        `  endpoint: "${endpoint}",`,
        `  region: "${region}",`,
        `  credentials: { accessKeyId: "${accessKeyId}", secretAccessKey: "${secretAccessKey}" },${
          r.forcePathStyle ? "\n  forcePathStyle: true, // required for S3" : ""
        }`,
        "});",
        "",
        `const result = await client.send(new ${r.sdkListCmd}({}));`,
        "console.log(result);",
        resource ? `// a resource in this account: ${resource}` : "",
      ]
        .filter(Boolean)
        .join("\n");

    case "python":
      return [
        "import boto3",
        "",
        `client = boto3.client(`,
        `    "${r.boto}",`,
        `    endpoint_url="${endpoint}",`,
        `    region_name="${region}",`,
        `    aws_access_key_id="${accessKeyId}",`,
        `    aws_secret_access_key="${secretAccessKey}",`,
        ")",
        "",
        `print(client.${r.botoCall})`,
        resource ? `# a resource in this account: ${resource}` : "",
      ]
        .filter(Boolean)
        .join("\n");

    case "terraform":
      return [
        'provider "aws" {',
        `  access_key                  = "${accessKeyId}"`,
        `  secret_key                  = "${secretAccessKey}"`,
        `  region                      = "${region}"`,
        "  skip_credentials_validation = true",
        "  skip_metadata_api_check     = true",
        "  skip_requester_charges      = true",
        "  s3_use_path_style           = true",
        "",
        "  endpoints {",
        `    ${r.tfKey ?? serviceId} = "${endpoint}"`,
        "  }",
        "}",
        "",
        r.tf ?? `# Define your ${serviceId} resources here.`,
      ].join("\n");
  }
}
