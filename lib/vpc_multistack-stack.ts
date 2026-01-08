import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import { cidrSubnet } from './utils';

export interface VpcStackProps extends cdk.StackProps {
  stage: string;
  cidr: string;
  enableNatGateway: boolean;
  oneNatGatewayPerAz: boolean;
  seqNo?: number;
}

export class VpcMultistackStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: VpcStackProps) {
    super(scope, id, props);

    const vpcCidrMask = Number(props.cidr.split('/')[1]);
    const subnetCidrMask = vpcCidrMask + 4;

    const subnetConfiguration: ec2.SubnetConfiguration[] = [
      {
        name: "Public",
        subnetType: ec2.SubnetType.PUBLIC,
        cidrMask: subnetCidrMask,
      },
      {
        name: "Isolated",
        subnetType: ec2.SubnetType.PRIVATE_ISOLATED,
        cidrMask: subnetCidrMask,
      },
      ...(props.enableNatGateway ? [{
        name: "Private",
        subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS,
        cidrMask: subnetCidrMask,
      }] : []),
    ];
    const natGateways = props.enableNatGateway
      ? (props.oneNatGatewayPerAz ? 2 : 1)
      : 0;
    
    const vpc = new ec2.Vpc(this, 'Vpc', {
      vpcName: props.seqNo !== undefined
        ? `${props.stage}-vpc-cdk-${props.seqNo}`
        : `${props.stage}-vpc-cdk`,
      ipAddresses: ec2.IpAddresses.cidr(props.cidr),
      maxAzs: 2,
//      natGateways: 0,
//      subnetConfiguration: [{
//        subnetType: ec2.SubnetType.PRIVATE_ISOLATED,
//        name: 'CdkPrivate',
//        cidrMask: 24,
//      }]
      subnetConfiguration: subnetConfiguration,
      natGateways: natGateways,
    });

    new cdk.CfnOutput(this, 'VpcId', {
      value: vpc.vpcId,
      exportName: `${this.stackName}-VPCID`
    });

    const cidrBlocks: {[key: string]: string[]} = {
      'PublicSubnet': [
        cidrSubnet(props.cidr, 4, 0),
        cidrSubnet(props.cidr, 4, 1),
      ],
      'IsolatedSubnet': [
        cidrSubnet(props.cidr, 4, 5),
        cidrSubnet(props.cidr, 4, 6),
      ],
      ...(props.enableNatGateway && {
        'PrivateSubnet': [
          cidrSubnet(props.cidr, 4, 8),
          cidrSubnet(props.cidr, 4, 9),
        ],
      }),
    };
    Object.entries(cidrBlocks).forEach(([subnetType, cidrBlockList]) => {
      cidrBlockList.forEach((cidrBlock, index) => {
        const cfnSubnet = this
          .node.findChild("Vpc")
          .node.findChild(`${subnetType}${index + 1}`)
          .node.findChild("Subnet") as ec2.CfnSubnet;
        cfnSubnet.cidrBlock = cidrBlock;
        cfnSubnet.addPropertyOverride(
          "Tags.3.Value",
          `${props.stage}-vpc-cdk-${subnetType}-${index + 1}`
        );
      });
    });
  }
}

interface SecurityGroupStackProps extends cdk.StackProps {
  vpcStackName: string;
}

export class SecurityGroupStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: SecurityGroupStackProps) {
    super(scope, id, props);
    new ec2.CfnSecurityGroup(this, 'SecurityGroup', {
      groupDescription: 'test security group',
      vpcId: cdk.Fn.importValue(`${props.vpcStackName}-VPCID`),
    });
  }
}