export const CONTRACTS = {
  COLLECTION_1: {
    address: (process.env.NEXT_PUBLIC_COLLECTION_1_ADDRESS ||
      '0xd45298BA97F15e191BfA5cb2f39fAE6e80C60736') as `0x${string}`,
    name: '404 Punk Collection 1',
    baseUri:
      process.env.NEXT_PUBLIC_COLLECTION_1_BASE_URI ||
      'ipfs://bafybeigu7x7l3pym7elfcnvm7lp2wubepixxkoy74scsbawcui6bfrgbqq/',
    features: ['explore', 'stake'] as const,
  },
  COLLECTION_2: {
    address: (process.env.NEXT_PUBLIC_COLLECTION_2_ADDRESS ||
      '0x1CA1463fe08dB0f621af247454B5bb6c34aE4609') as `0x${string}`,
    name: '404 Punk Burn Collection',
    baseUri: process.env.NEXT_PUBLIC_COLLECTION_2_BASE_URI || 'ipfs://bafybeigu7x7l3pym7elfcnvm7lp2wubepixxkoy74scsbawcui6bfrgbqq/',
    features: ['burn', 'points'] as const,
  },
};

export const BURN_POINTS = 310;
export const BURN_ADDRESS = '0x0000000000000000000000000000000000000000';
export const ETH_CHAIN_ID = 1;
