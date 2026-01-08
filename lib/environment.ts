export type Stages = 'dev' | 'stg' | 'prd';

export interface Environment {
  account: string;
  region: string,
  cidr: string;
  enableNatGateway: boolean;
  oneNatGatewayPerAz: boolean;
}

export const environmentProps: {[key in Stages]: Environment} = {
  'dev': {
    account: 'xxxxxxxxxxxx',
    region: 'us-east-1',
    cidr: "10.0.0.0/16",
    enableNatGateway: false,
    oneNatGatewayPerAz: false,
  },
  'stg': {
    account: 'xxxxxxxxxxxx',
    region: 'us-east-1',
    cidr: "10.0.0.0/16",
    enableNatGateway: false,
    oneNatGatewayPerAz: false,
  },
  'prd': {
    account: 'xxxxxxxxxxxx',
    region: 'us-east-1',
    cidr: "10.0.0.0/16",
    enableNatGateway: false,
    oneNatGatewayPerAz: false,
  },
}