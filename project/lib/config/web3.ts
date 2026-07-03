'use client';

import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { mainnet } from 'viem/chains';

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'demo-project-id';

export const web3Config = getDefaultConfig({
  appName: '404 Punk',
  projectId: projectId,
  chains: [mainnet],
  ssr: true,
});

export { CONTRACTS, BURN_POINTS, BURN_ADDRESS, ETH_CHAIN_ID } from './contracts';
