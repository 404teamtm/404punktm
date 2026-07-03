// Firestore Collections Schema

export interface User {
  id: string; // wallet address
  totalPoints: number;
  burnCount: number;
  rank: number;
  createdAt: Date;
  updatedAt: Date;
  username?: string;
}

export interface BurnLog {
  id: string;
  walletAddress: string;
  collectionAddress: string;
  tokenId: string;
  pointsEarned: number;
  transactionHash: string;
  burnedAt: Date;
  status: 'pending' | 'confirmed' | 'failed';
}

export interface Leaderboard {
  id: string; // wallet address
  walletAddress: string;
  totalPoints: number;
  burnCount: number;
  rank: number;
  lastUpdated: Date;
}

export interface NFTMetadata {
  id: string; // tokenId
  contractAddress: string;
  tokenId: string;
  name: string;
  description: string;
  image: string;
  attributes: Record<string, string | number>;
  ipfsHash: string;
  cachedAt: Date;
}

export interface StakingRecord {
  id: string;
  walletAddress: string;
  tokenId: string;
  collectionAddress: string;
  stakedAt: Date;
  unstakedAt?: Date;
  isActive: boolean;
}

// Collection names
export const COLLECTIONS = {
  USERS: 'users',
  BURN_LOGS: 'burn-logs',
  LEADERBOARD: 'leaderboard',
  NFT_METADATA: 'nft-metadata',
  STAKING: 'staking',
} as const;
