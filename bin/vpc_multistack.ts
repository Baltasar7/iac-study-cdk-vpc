#!/usr/bin/env node
import 'source-map-support/register'
import * as cdk from 'aws-cdk-lib';
import { VpcMultistackStack, SecurityGroupStack } from '../lib/vpc_multistack-stack';
import { Stages, environmentProps } from '../lib/environment';

const stage = process.env.STAGE as Stages;
if (!stage) {
  throw new Error('STAGE is not defined');
}

const environment = environmentProps[stage];
if (!environment) {
  throw new Error(`Invalid stage: ${stage}`);
}

const app = new cdk.App();
const st = new cdk.Stage(app, stage, {
  env: {
    account: environment.account,
    region: environment.region,
  },
});

const vpcStack1 = new VpcMultistackStack(st, 'VpcMultistackStack1', {
  stage: stage,
  cidr: environment.cidr,
  enableNatGateway: environment.enableNatGateway,
  oneNatGatewayPerAz: environment.oneNatGatewayPerAz,
  seqNo: 1,
});
new SecurityGroupStack(app, 'SecurityGroupStack1', {
  vpcStackName: vpcStack1.stackName
});

const vpcStack2 = new VpcMultistackStack(st, 'VpcMultistackStack2', {
  stage: stage,
  cidr: environment.cidr,
  enableNatGateway: environment.enableNatGateway,
  oneNatGatewayPerAz: environment.oneNatGatewayPerAz,
  seqNo: 2,
});
new SecurityGroupStack(app, 'SecurityGroupStack2', {
  vpcStackName: vpcStack2.stackName
});

cdk.Tags.of(app).add('project', 'iac-study');
cdk.Tags.of(app).add('iac-type', 'cdk');
cdk.Tags.of(st).add('project', 'iac-study');
cdk.Tags.of(st).add('iac-type', 'cdk');