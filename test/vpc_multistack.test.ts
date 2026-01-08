import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import * as VpcMultistack from '../lib/vpc_multistack-stack';

describe('VPC L2 Constructor stack without sg stack', () => {
  const app = new cdk.App();
  const stack = new VpcMultistack.VpcMultistackStack(app, 'MyTestStack');
  const template = Template.fromStack(stack);
  it('create snapshot', () => {
    expect(template).toMatchSnapshot();
  });  
});