#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib/core';
import { ShopNestStack } from '../lib/shopnest-stack';

const app = new cdk.App();
new ShopNestStack(app, 'ShopNestStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
