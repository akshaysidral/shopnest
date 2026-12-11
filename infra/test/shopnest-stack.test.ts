import * as cdk from 'aws-cdk-lib/core';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { ShopNestStack } from '../lib/shopnest-stack';

function createTemplate() {
  const app = new cdk.App();
  const stack = new ShopNestStack(app, 'ShopNestStack');
  return Template.fromStack(stack);
}

test('creates the DynamoDB table and GSI for the documented access patterns', () => {
  const template = createTemplate();

  template.hasResourceProperties('AWS::DynamoDB::Table', {
    AttributeDefinitions: Match.arrayWith([
      { AttributeName: 'pk', AttributeType: 'S' },
      { AttributeName: 'sk', AttributeType: 'S' },
      { AttributeName: 'gsi1pk', AttributeType: 'S' },
      { AttributeName: 'gsi1sk', AttributeType: 'S' },
    ]),
    KeySchema: [
      { AttributeName: 'pk', KeyType: 'HASH' },
      { AttributeName: 'sk', KeyType: 'RANGE' },
    ],
    BillingMode: 'PAY_PER_REQUEST',
    StreamSpecification: { StreamViewType: 'NEW_AND_OLD_IMAGES' },
    GlobalSecondaryIndexes: [
      {
        IndexName: 'gsi1',
        KeySchema: [
          { AttributeName: 'gsi1pk', KeyType: 'HASH' },
          { AttributeName: 'gsi1sk', KeyType: 'RANGE' },
        ],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
  });
  template.hasResource('AWS::DynamoDB::Table', {
    DeletionPolicy: 'Delete',
    UpdateReplacePolicy: 'Delete',
    Properties: {
      Tags: Match.arrayWith([{ Key: 'project', Value: 'shopnest' }]),
    },
  });
});

test('creates a private media bucket with local upload CORS', () => {
  const template = createTemplate();

  template.hasResourceProperties('AWS::S3::Bucket', {
    PublicAccessBlockConfiguration: {
      BlockPublicAcls: true,
      BlockPublicPolicy: true,
      IgnorePublicAcls: true,
      RestrictPublicBuckets: true,
    },
    CorsConfiguration: {
      CorsRules: [
        {
          AllowedMethods: ['PUT'],
          AllowedOrigins: ['http://localhost:3000'],
          AllowedHeaders: ['*'],
        },
      ],
    },
  });
  template.hasResourceProperties('Custom::S3AutoDeleteObjects', {
    BucketName: Match.anyValue(),
  });
  template.hasResource('AWS::S3::Bucket', {
    DeletionPolicy: 'Delete',
    UpdateReplacePolicy: 'Delete',
    Properties: {
      Tags: Match.arrayWith([{ Key: 'project', Value: 'shopnest' }]),
    },
  });
});

test('creates Cognito email sign-in, a public OAuth client, and admin group', () => {
  const template = createTemplate();

  template.hasResourceProperties('AWS::Cognito::UserPool', {
    AdminCreateUserConfig: { AllowAdminCreateUserOnly: false },
    AutoVerifiedAttributes: ['email'],
    UsernameAttributes: ['email'],
  });
  template.hasResource('AWS::Cognito::UserPool', {
    DeletionPolicy: 'Delete',
    UpdateReplacePolicy: 'Delete',
    Properties: {
      UserPoolTags: { project: 'shopnest' },
    },
  });
  template.hasResourceProperties('AWS::Cognito::UserPoolClient', {
    GenerateSecret: false,
    AllowedOAuthFlows: ['code'],
    AllowedOAuthFlowsUserPoolClient: true,
    CallbackURLs: ['http://localhost:3000/auth/callback'],
    LogoutURLs: ['http://localhost:3000'],
  });
  template.hasResourceProperties('AWS::Cognito::UserPoolGroup', {
    GroupName: 'admin',
  });
  template.hasResourceProperties('AWS::Cognito::UserPoolDomain', {
    Domain: Match.anyValue(),
  });
});

test('creates an HTTP API with local CORS and exports stack outputs', () => {
  const template = createTemplate();

  template.hasResourceProperties('AWS::ApiGatewayV2::Api', {
    ProtocolType: 'HTTP',
    CorsConfiguration: {
      AllowOrigins: ['http://localhost:3000'],
      AllowMethods: Match.arrayWith(['*']),
      AllowHeaders: ['authorization', 'content-type', 'idempotency-key'],
    },
    Tags: { project: 'shopnest' },
  });
  template.hasOutput('ApiUrl', {});
  template.hasOutput('UserPoolId', {});
  template.hasOutput('UserPoolClientId', {});
  template.hasOutput('CognitoDomain', {});
  template.hasOutput('MediaBucket', {});
  template.hasOutput('TableName', {});
});
