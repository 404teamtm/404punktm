'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { RetroWindow } from '@/components/ui/RetroWindow';
import { RetroButton } from '@/components/ui/RetroButton';
import { useAccount } from 'wagmi';
import { CONTRACTS } from '@/lib/config/web3';
import { useNFTs, type NFTItem } from '@/lib/hooks/useNFTs';
import nftAbi from '@/lib/abis/nft-collection.json';
import burnAbi from '@/lib/abis/burn-contract.json';

const rarityColor: Record<string, string> = {
  Legendary: 'text-orange-400 border-orange-500/30 bg-orange-500/10',
  Epic: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
  Rare: 'text-blue-400 border-blue-500/30 bg-blue-500/10',
  Common: 'text-white/40 border-white/10 bg-white/5',
};

const gradients = [
  'from-orange-500/20 to-red-900/20',
  'from-blue-500/20 to-indigo-900/20',
  'from-purple-500/20 to-pink-900/20',
  'from-yellow-500/20 to-orange-900/20',
  'from-green-500/20 to-teal-900/20',
  'from-cyan-500/20 to-blue-900/20',
];

const NFTCard = ({ nft, index }: { nft: NFTItem; index: number }) => {
  const [imgError, setImgError] = useState(false);
  const showImage = !!nft.image && !imgError;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: (index % 24) * 0.03, duration: 0.3 }}
      className="glass-card glass-card-hover rounded-xl overflow-hidden cursor-pointer group"
    >
      <div
        className={`aspect-square bg-gradient-to-br ${gradients[index % gradients.length]} flex items-center justify-center border-b border-white/[0.06] relative overflow-hidden`}
      >
        {showImage ? (
          // Images come from arbitrary IPFS gateways, so next/image's
          // optimizer (which requires a known remote host) is skipped here
          // in favor of a plain <img> — next.config.mjs already sets
          // images.unoptimized so this is consistent with the rest of the app.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={nft.image}
            alt={nft.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-white/20 font-black text-4xl select-none">
            #{nft.tokenId.padStart(3, '0')}
          </span>
        )}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-orange-500/5 flex items-center justify-center">
          <span className="text-xs text-orange-400 font-medium border border-orange-500/30 rounded-lg px-2 py-1 bg-black/40 backdrop-blur-sm">
            View
          </span>
        </div>
      </div>
      <div className="p-2 sm:p-3 space-y-1.5 sm:space-y-2">
        <div className="flex items-center justify-between gap-1">
          <h3 className="font-semibold text-xs sm:text-sm text-white truncate">{nft.name}</h3>
        </div>
        <div className="flex flex-wrap gap-1">
          {Object.entries(nft.attributes || {}).map(([key, value]) => {
            const colorClass =
              key === 'Rarity' ? rarityColor[String(value)] ?? rarityColor.Common : 'text-white/30 border-white/10 bg-white/5';
            return (
              <span key={key} className={`text-[10px] sm:text-xs px-1 sm:px-1.5 py-0.5 rounded-md border ${colorClass}`}>
                {String(value)}
              </span>
            );
          })}
          {Object.keys(nft.attributes || {}).length === 0 && (
            <span className="text-[10px] sm:text-xs px-1 sm:px-1.5 py-0.5 rounded-md border text-white/20 border-white/10 bg-white/5">
              No traits
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const NFTCardSkeleton = () => (
  <div className="glass-card rounded-xl overflow-hidden animate-pulse">
    <div className="aspect-square bg-white/[0.04] border-b border-white/[0.06]" />
    <div className="p-3 space-y-2">
      <div className="h-3 w-2/3 bg-white/[0.06] rounded" />
      <div className="h-4 w-1/3 bg-white/[0.05] rounded" />
    </div>
  </div>
);

export default function ExplorerPage() {
  const { isConnected } = useAccount();
  const [selectedCollection, setSelectedCollection] = useState<'1' | '2'>('1');
  const [ownedOnly, setOwnedOnly] = useState(false);

  const collectionConfig = useMemo(
    () =>
      selectedCollection === '1'
        ? { address: CONTRACTS.COLLECTION_1.address, abi: nftAbi as any, baseUri: CONTRACTS.COLLECTION_1.baseUri }
        : { address: CONTRACTS.COLLECTION_2.address, abi: burnAbi as any, baseUri: CONTRACTS.COLLECTION_2.baseUri },
    [selectedCollection]
  );

  const mode = ownedOnly && isConnected ? 'owned' : 'all';
  const { nfts, loading, error, hasMore, loadMore, totalSupply } = useNFTs(collectionConfig, mode);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">NFT Explorer</h1>
        <p className="text-white/40 text-xs sm:text-sm">
          Browse 404 Punk NFTs — live from the contract and IPFS
          {totalSupply !== null && <span className="text-white/25"> · {totalSupply.toString()} minted</span>}
        </p>
      </div>

      {/* Controls */}
      <RetroWindow title="Filters">
        <div className="flex flex-col gap-4">
          {!isConnected && (
            <p className="text-xs text-orange-400/80 bg-orange-500/10 border border-orange-500/20 rounded-lg px-3 py-2 w-full">
              Connect wallet to view your owned NFTs
            </p>
          )}
          {isConnected && (
            <button
              onClick={() => setOwnedOnly((v) => !v)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all w-full sm:w-auto ${
                ownedOnly
                  ? 'bg-orange-500/15 text-orange-400 border-orange-500/30'
                  : 'text-white/40 hover:text-white border-white/10 hover:border-white/20'
              }`}
            >
              {ownedOnly ? '✓ My NFTs Only' : 'Show My NFTs Only'}
            </button>
          )}
          <div className="grid grid-cols-2 sm:flex gap-2">
            <button
              onClick={() => setSelectedCollection('1')}
              className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                selectedCollection === '1'
                  ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                  : 'text-white/40 hover:text-white border border-white/10 hover:border-white/20'
              }`}
            >
              Collection 1
            </button>
            <button
              onClick={() => setSelectedCollection('2')}
              className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                selectedCollection === '2'
                  ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                  : 'text-white/40 hover:text-white border border-white/10 hover:border-white/20'
              }`}
            >
              Collection 2 — Burn
            </button>
          </div>
        </div>
        <p className="text-xs font-mono text-white/20 mt-3 break-all overflow-x-auto">{collectionConfig.address}</p>
      </RetroWindow>

      {/* Error state */}
      {error && (
        <div className="glass-card rounded-xl p-4 border-red-500/20 bg-red-500/5">
          <p className="text-red-400 text-sm">Couldn&apos;t load NFTs: {error}</p>
        </div>
      )}

      {/* NFT Grid */}
      {nfts.length === 0 && loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <NFTCardSkeleton key={i} />
          ))}
        </div>
      ) : nfts.length === 0 ? (
        <div className="glass-card rounded-xl p-6 sm:p-10 text-center">
          <p className="text-white/40 text-sm">
            {mode === 'owned' ? "You don't own any NFTs from this collection yet." : 'No NFTs found for this collection.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3">
            {nfts.map((nft, index) => (
              <NFTCard key={nft.tokenId} nft={nft} index={index} />
            ))}
          </div>
          {hasMore && (
            <div className="flex justify-center pt-4">
              <RetroButton variant="secondary" onClick={loadMore} disabled={loading}>
                {loading ? 'Loading…' : 'Load More'}
              </RetroButton>
            </div>
          )}
        </>
      )}

      {/* Info */}
      <RetroWindow title="About Collections">
        <div className="grid sm:grid-cols-2 gap-4 text-sm text-white/50">
          <div>
            <p className="text-white/80 font-medium mb-1">Collection 1</p>
            <p>Main NFT collection. Explore, hold, and stake (coming soon) for rewards.</p>
          </div>
          <div>
            <p className="text-white/80 font-medium mb-1">Collection 2 — Burn</p>
            <p>Burn-eligible NFTs. Each burn earns 310 points and reduces supply permanently.</p>
          </div>
        </div>
      </RetroWindow>
    </div>
  );
}
