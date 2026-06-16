import {
  DeleteCertificateCommand,
  DescribeCertificateCommand,
  ListCertificatesCommand,
  RequestCertificateCommand,
} from "@aws-sdk/client-acm";
import {
  CreateRestApiCommand,
  DeleteRestApiCommand,
  GetRestApiCommand,
  GetRestApisCommand,
} from "@aws-sdk/client-api-gateway";
import {
  CreateStackCommand,
  DeleteStackCommand,
  DescribeStacksCommand,
  ListStacksCommand,
} from "@aws-sdk/client-cloudformation";
import {
  CreateLogGroupCommand,
  DeleteLogGroupCommand,
  DescribeLogGroupsCommand,
} from "@aws-sdk/client-cloudwatch-logs";
import {
  CreateTableCommand,
  DeleteTableCommand,
  DescribeTableCommand,
  ListTablesCommand,
} from "@aws-sdk/client-dynamodb";
import {
  DescribeInstancesCommand,
  RunInstancesCommand,
  TerminateInstancesCommand,
} from "@aws-sdk/client-ec2";
import {
  DeleteRuleCommand,
  DescribeRuleCommand,
  ListRulesCommand,
  PutRuleCommand,
} from "@aws-sdk/client-eventbridge";
import {
  CreateDeliveryStreamCommand,
  DeleteDeliveryStreamCommand,
  DescribeDeliveryStreamCommand,
  ListDeliveryStreamsCommand,
} from "@aws-sdk/client-firehose";
import {
  CreateRoleCommand,
  DeleteRoleCommand,
  GetRoleCommand,
  ListRolesCommand,
} from "@aws-sdk/client-iam";
import {
  CreateStreamCommand,
  DeleteStreamCommand,
  DescribeStreamSummaryCommand,
  ListStreamsCommand,
} from "@aws-sdk/client-kinesis";
import {
  CreateKeyCommand,
  DescribeKeyCommand,
  ListKeysCommand,
  ScheduleKeyDeletionCommand,
} from "@aws-sdk/client-kms";
import {
  CreateFunctionCommand,
  DeleteFunctionCommand,
  GetFunctionCommand,
  ListFunctionsCommand,
} from "@aws-sdk/client-lambda";
import {
  CreateHostedZoneCommand,
  DeleteHostedZoneCommand,
  GetHostedZoneCommand,
  ListHostedZonesCommand,
} from "@aws-sdk/client-route-53";
import {
  CreateBucketCommand,
  DeleteBucketCommand,
  ListBucketsCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import {
  CreateScheduleCommand,
  DeleteScheduleCommand,
  GetScheduleCommand,
  ListSchedulesCommand,
} from "@aws-sdk/client-scheduler";
import {
  CreateSecretCommand,
  DeleteSecretCommand,
  DescribeSecretCommand,
  ListSecretsCommand,
} from "@aws-sdk/client-secrets-manager";
import {
  CreateStateMachineCommand,
  DeleteStateMachineCommand,
  DescribeStateMachineCommand,
  ListStateMachinesCommand,
} from "@aws-sdk/client-sfn";
import {
  CreateTopicCommand,
  DeleteTopicCommand,
  GetTopicAttributesCommand,
  ListTopicsCommand,
} from "@aws-sdk/client-sns";
import {
  CreateQueueCommand,
  DeleteQueueCommand,
  GetQueueAttributesCommand,
  ListQueuesCommand,
} from "@aws-sdk/client-sqs";
import {
  DeleteParameterCommand,
  DescribeParametersCommand,
  GetParameterCommand,
  PutParameterCommand,
} from "@aws-sdk/client-ssm";
import {
  DeleteIdentityCommand,
  GetIdentityVerificationAttributesCommand,
  ListIdentitiesCommand,
  VerifyEmailIdentityCommand,
} from "@aws-sdk/client-ses";
import {
  DeleteAlarmsCommand,
  DescribeAlarmsCommand,
  PutMetricAlarmCommand,
} from "@aws-sdk/client-cloudwatch";
import {
  CreateClusterCommand,
  DeleteClusterCommand,
  DescribeClustersCommand,
} from "@aws-sdk/client-redshift";
import {
  CreateDomainCommand as OsCreateDomainCommand,
  DeleteDomainCommand as OsDeleteDomainCommand,
  DescribeDomainCommand as OsDescribeDomainCommand,
  ListDomainNamesCommand as OsListDomainNamesCommand,
} from "@aws-sdk/client-opensearch";
import {
  CreateElasticsearchDomainCommand,
  DeleteElasticsearchDomainCommand,
  DescribeElasticsearchDomainCommand,
  ListDomainNamesCommand as EsListDomainNamesCommand,
} from "@aws-sdk/client-elasticsearch-service";
import {
  DeleteTranscriptionJobCommand,
  GetTranscriptionJobCommand,
  ListTranscriptionJobsCommand,
  StartTranscriptionJobCommand,
} from "@aws-sdk/client-transcribe";
import {
  CreateResolverEndpointCommand,
  DeleteResolverEndpointCommand,
  GetResolverEndpointCommand,
  ListResolverEndpointsCommand,
} from "@aws-sdk/client-route53resolver";
import {
  CreateAccessPointCommand,
  DeleteAccessPointCommand,
  GetAccessPointCommand,
  ListAccessPointsCommand,
} from "@aws-sdk/client-s3-control";
import {
  DeprecateDomainCommand,
  DescribeDomainCommand as SwfDescribeDomainCommand,
  ListDomainsCommand as SwfListDomainsCommand,
  RegisterDomainCommand,
} from "@aws-sdk/client-swf";
import {
  DeleteConfigRuleCommand,
  DescribeConfigRulesCommand,
  PutConfigRuleCommand,
} from "@aws-sdk/client-config-service";
import {
  CreateGroupCommand,
  DeleteGroupCommand,
  GetGroupCommand,
  ListGroupsCommand,
} from "@aws-sdk/client-resource-groups";
import { GetResourcesCommand } from "@aws-sdk/client-resource-groups-tagging-api";
import {
  DescribeStreamCommand as DdbStreamsDescribeStreamCommand,
  ListStreamsCommand as DdbStreamsListStreamsCommand,
} from "@aws-sdk/client-dynamodb-streams";

import type { ResourceMapping, ServiceRegistry } from "./types.js";

const ACCOUNT_ID = "000000000000";

const passthrough = (body: Record<string, unknown>): Record<string, unknown> =>
  body ?? {};

export const SERVER_REGISTRY: ServiceRegistry = {
  s3: {
    buckets: {
      list: { command: ListBucketsCommand },
      get: {
        command: ListObjectsV2Command,
        input: (id) => ({ Bucket: id }),
      },
      create: {
        command: CreateBucketCommand,
        input: (body) => ({ Bucket: body.Bucket ?? body.Name }),
      },
      remove: {
        command: DeleteBucketCommand,
        input: (id) => ({ Bucket: id }),
      },
    },
  },

  dynamodb: {
    tables: {
      list: { command: ListTablesCommand },
      get: {
        command: DescribeTableCommand,
        input: (id) => ({ TableName: id }),
      },
      create: { command: CreateTableCommand, input: passthrough },
      remove: {
        command: DeleteTableCommand,
        input: (id) => ({ TableName: id }),
      },
    },
  },

  sqs: {
    queues: {
      list: { command: ListQueuesCommand },
      get: {
        command: GetQueueAttributesCommand,
        input: (id) => ({ QueueUrl: id, AttributeNames: ["All"] }),
      },
      create: {
        command: CreateQueueCommand,
        input: (body) => ({ QueueName: body.QueueName ?? body.Name }),
      },
      remove: {
        command: DeleteQueueCommand,
        input: (id) => ({ QueueUrl: id }),
      },
    },
  },

  sns: {
    topics: {
      list: { command: ListTopicsCommand },
      get: {
        command: GetTopicAttributesCommand,
        input: (id) => ({ TopicArn: id }),
      },
      create: {
        command: CreateTopicCommand,
        input: (body) => ({ Name: body.Name }),
      },
      remove: {
        command: DeleteTopicCommand,
        input: (id) => ({ TopicArn: id }),
      },
    },
  },

  lambda: {
    functions: {
      list: { command: ListFunctionsCommand },
      get: {
        command: GetFunctionCommand,
        input: (id) => ({ FunctionName: id }),
      },
      create: { command: CreateFunctionCommand, input: passthrough },
      remove: {
        command: DeleteFunctionCommand,
        input: (id) => ({ FunctionName: id }),
      },
    },
  },

  iam: {
    roles: {
      list: { command: ListRolesCommand },
      get: { command: GetRoleCommand, input: (id) => ({ RoleName: id }) },
      create: { command: CreateRoleCommand, input: passthrough },
      remove: {
        command: DeleteRoleCommand,
        input: (id) => ({ RoleName: id }),
      },
    },
  },

  logs: {
    "log-groups": {
      list: { command: DescribeLogGroupsCommand },
      create: {
        command: CreateLogGroupCommand,
        input: (body) => ({ logGroupName: body.logGroupName ?? body.Name }),
      },
      remove: {
        command: DeleteLogGroupCommand,
        input: (id) => ({ logGroupName: id }),
      },
    },
  },

  kms: {
    keys: {
      list: { command: ListKeysCommand },
      get: { command: DescribeKeyCommand, input: (id) => ({ KeyId: id }) },
      create: {
        command: CreateKeyCommand,
        input: (body) => body ?? {},
      },
      remove: {
        command: ScheduleKeyDeletionCommand,
        input: (id) => ({ KeyId: id, PendingWindowInDays: 7 }),
      },
    },
  },

  secretsmanager: {
    secrets: {
      list: { command: ListSecretsCommand },
      get: {
        command: DescribeSecretCommand,
        input: (id) => ({ SecretId: id }),
      },
      create: { command: CreateSecretCommand, input: passthrough },
      remove: {
        command: DeleteSecretCommand,
        input: (id) => ({ SecretId: id, ForceDeleteWithoutRecovery: true }),
      },
    },
  },

  ssm: {
    parameters: {
      list: { command: DescribeParametersCommand },
      get: { command: GetParameterCommand, input: (id) => ({ Name: id }) },
      create: { command: PutParameterCommand, input: passthrough },
      remove: {
        command: DeleteParameterCommand,
        input: (id) => ({ Name: id }),
      },
    },
  },

  kinesis: {
    streams: {
      list: { command: ListStreamsCommand },
      get: {
        command: DescribeStreamSummaryCommand,
        input: (id) => ({ StreamName: id }),
      },
      create: {
        command: CreateStreamCommand,
        input: (body) => ({
          StreamName: body.StreamName,
          ShardCount: body.ShardCount ?? 1,
        }),
      },
      remove: {
        command: DeleteStreamCommand,
        input: (id) => ({ StreamName: id }),
      },
    },
  },

  firehose: {
    "delivery-streams": {
      list: { command: ListDeliveryStreamsCommand },
      get: {
        command: DescribeDeliveryStreamCommand,
        input: (id) => ({ DeliveryStreamName: id }),
      },
      create: { command: CreateDeliveryStreamCommand, input: passthrough },
      remove: {
        command: DeleteDeliveryStreamCommand,
        input: (id) => ({ DeliveryStreamName: id }),
      },
    },
  },

  events: {
    rules: {
      list: { command: ListRulesCommand },
      get: { command: DescribeRuleCommand, input: (id) => ({ Name: id }) },
      create: { command: PutRuleCommand, input: passthrough },
      remove: { command: DeleteRuleCommand, input: (id) => ({ Name: id }) },
    },
  },

  scheduler: {
    schedules: {
      list: { command: ListSchedulesCommand },
      get: { command: GetScheduleCommand, input: (id) => ({ Name: id }) },
      create: { command: CreateScheduleCommand, input: passthrough },
      remove: {
        command: DeleteScheduleCommand,
        input: (id) => ({ Name: id }),
      },
    },
  },

  stepfunctions: {
    "state-machines": {
      list: { command: ListStateMachinesCommand },
      get: {
        command: DescribeStateMachineCommand,
        input: (id) => ({ stateMachineArn: id }),
      },
      create: { command: CreateStateMachineCommand, input: passthrough },
      remove: {
        command: DeleteStateMachineCommand,
        input: (id) => ({ stateMachineArn: id }),
      },
    },
  },

  cloudformation: {
    stacks: {
      list: { command: ListStacksCommand },
      get: {
        command: DescribeStacksCommand,
        input: (id) => ({ StackName: id }),
      },
      create: { command: CreateStackCommand, input: passthrough },
      remove: {
        command: DeleteStackCommand,
        input: (id) => ({ StackName: id }),
      },
    },
  },

  ec2: {
    instances: {
      list: { command: DescribeInstancesCommand },
      get: {
        command: DescribeInstancesCommand,
        input: (id) => ({ InstanceIds: [id] }),
      },
      create: { command: RunInstancesCommand, input: passthrough },
      remove: {
        command: TerminateInstancesCommand,
        input: (id) => ({ InstanceIds: [id] }),
      },
    },
  },

  route53: {
    "hosted-zones": {
      list: { command: ListHostedZonesCommand },
      get: {
        command: GetHostedZoneCommand,
        input: (id) => ({ Id: id }),
      },
      create: { command: CreateHostedZoneCommand, input: passthrough },
      remove: {
        command: DeleteHostedZoneCommand,
        input: (id) => ({ Id: id }),
      },
    },
  },

  apigateway: {
    "rest-apis": {
      list: { command: GetRestApisCommand },
      get: {
        command: GetRestApiCommand,
        input: (id) => ({ restApiId: id }),
      },
      create: { command: CreateRestApiCommand, input: passthrough },
      remove: {
        command: DeleteRestApiCommand,
        input: (id) => ({ restApiId: id }),
      },
    },
  },

  acm: {
    certificates: {
      list: { command: ListCertificatesCommand },
      get: {
        command: DescribeCertificateCommand,
        input: (id) => ({ CertificateArn: id }),
      },
      create: { command: RequestCertificateCommand, input: passthrough },
      remove: {
        command: DeleteCertificateCommand,
        input: (id) => ({ CertificateArn: id }),
      },
    },
  },

  ses: {
    identities: {
      list: { command: ListIdentitiesCommand },
      get: {
        command: GetIdentityVerificationAttributesCommand,
        input: (id) => ({ Identities: [id] }),
      },
      create: {
        command: VerifyEmailIdentityCommand,
        input: (body) => ({ EmailAddress: body.EmailAddress ?? body.Identity }),
      },
      remove: {
        command: DeleteIdentityCommand,
        input: (id) => ({ Identity: id }),
      },
    },
  },

  cloudwatch: {
    alarms: {
      list: { command: DescribeAlarmsCommand },
      create: { command: PutMetricAlarmCommand, input: passthrough },
      remove: {
        command: DeleteAlarmsCommand,
        input: (id) => ({ AlarmNames: [id] }),
      },
    },
  },

  redshift: {
    clusters: {
      list: { command: DescribeClustersCommand },
      get: {
        command: DescribeClustersCommand,
        input: (id) => ({ ClusterIdentifier: id }),
      },
      create: { command: CreateClusterCommand, input: passthrough },
      remove: {
        command: DeleteClusterCommand,
        input: (id) => ({
          ClusterIdentifier: id,
          SkipFinalClusterSnapshot: true,
        }),
      },
    },
  },

  opensearch: {
    domains: {
      list: { command: OsListDomainNamesCommand },
      get: {
        command: OsDescribeDomainCommand,
        input: (id) => ({ DomainName: id }),
      },
      create: { command: OsCreateDomainCommand, input: passthrough },
      remove: {
        command: OsDeleteDomainCommand,
        input: (id) => ({ DomainName: id }),
      },
    },
  },

  es: {
    domains: {
      list: { command: EsListDomainNamesCommand },
      get: {
        command: DescribeElasticsearchDomainCommand,
        input: (id) => ({ DomainName: id }),
      },
      create: { command: CreateElasticsearchDomainCommand, input: passthrough },
      remove: {
        command: DeleteElasticsearchDomainCommand,
        input: (id) => ({ DomainName: id }),
      },
    },
  },

  transcribe: {
    "transcription-jobs": {
      list: { command: ListTranscriptionJobsCommand },
      get: {
        command: GetTranscriptionJobCommand,
        input: (id) => ({ TranscriptionJobName: id }),
      },
      create: { command: StartTranscriptionJobCommand, input: passthrough },
      remove: {
        command: DeleteTranscriptionJobCommand,
        input: (id) => ({ TranscriptionJobName: id }),
      },
    },
  },

  route53resolver: {
    "resolver-endpoints": {
      list: { command: ListResolverEndpointsCommand },
      get: {
        command: GetResolverEndpointCommand,
        input: (id) => ({ ResolverEndpointId: id }),
      },
      create: { command: CreateResolverEndpointCommand, input: passthrough },
      remove: {
        command: DeleteResolverEndpointCommand,
        input: (id) => ({ ResolverEndpointId: id }),
      },
    },
  },

  s3control: {
    "access-points": {
      list: {
        command: ListAccessPointsCommand,
        input: () => ({ AccountId: ACCOUNT_ID }),
      },
      get: {
        command: GetAccessPointCommand,
        input: (id) => ({ AccountId: ACCOUNT_ID, Name: id }),
      },
      create: {
        command: CreateAccessPointCommand,
        input: (body) => ({ AccountId: ACCOUNT_ID, ...body }),
      },
      remove: {
        command: DeleteAccessPointCommand,
        input: (id) => ({ AccountId: ACCOUNT_ID, Name: id }),
      },
    },
  },

  swf: {
    domains: {
      list: {
        command: SwfListDomainsCommand,
        input: () => ({ registrationStatus: "REGISTERED" }),
      },
      get: {
        command: SwfDescribeDomainCommand,
        input: (id) => ({ name: id }),
      },
      create: { command: RegisterDomainCommand, input: passthrough },
      remove: {
        command: DeprecateDomainCommand,
        input: (id) => ({ name: id }),
      },
    },
  },

  config: {
    "config-rules": {
      list: { command: DescribeConfigRulesCommand },
      create: { command: PutConfigRuleCommand, input: passthrough },
      remove: {
        command: DeleteConfigRuleCommand,
        input: (id) => ({ ConfigRuleName: id }),
      },
    },
  },

  "resource-groups": {
    groups: {
      list: { command: ListGroupsCommand },
      get: { command: GetGroupCommand, input: (id) => ({ Group: id }) },
      create: { command: CreateGroupCommand, input: passthrough },
      remove: { command: DeleteGroupCommand, input: (id) => ({ Group: id }) },
    },
  },

  resourcegroupstaggingapi: {
    resources: {
      list: { command: GetResourcesCommand },
    },
  },

  dynamodbstreams: {
    streams: {
      list: { command: DdbStreamsListStreamsCommand },
      get: {
        command: DdbStreamsDescribeStreamCommand,
        input: (id) => ({ StreamArn: id }),
      },
    },
  },
};

export function getMapping(
  service: string,
  resource: string,
): ResourceMapping | undefined {
  return SERVER_REGISTRY[service]?.[resource];
}
