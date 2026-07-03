'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RetroWindow } from '@/components/ui/RetroWindow';
import { RetroButton } from '@/components/ui/RetroButton';
import { useAccount, usePublicClient, useWriteContract } from 'wagmi';
import { BURN_POINTS, CONTRACTS } from '@/lib/config/web3';
import { useNFTs, type NFTItem } from '@/lib/hooks/useNFTs';
import { useUserData } from '@/lib/hooks/useUserData';
import { useBurnHistory } from '@/lib/hooks/useBurnHistory';
import { toDate, timeAgo } from '@/lib/utils';
import burnAbi from '@/lib/abis/burn-contract.json';

type BurnStatus = 'idle' | 'confirming' | 'mining' | 'recording' | 'done' | 'error';

const BurnCard = ({
  nft,
  onBurn,
  status,
  errorMessage,
}: {
  nft: NFTItem;
  onBurn: () => void;
  status: BurnStatus;
  errorMessage?: string;
}) => {
  const burning = status === 'confirming' || status === 'mining' || status === 'recording';
  const burned = status === 'done';
  const [imgError, setImgError] = useState(false);

  const statusLabel =
    status === 'confirming'
      ? 'Confirm in wallet…'
      : status === 'mining'
      ? 'Burning on-chain…'
      : status === 'recording'
      ? 'Recording points…'
      : 'Burn NFT';

  return (
    <AnimatePresence>
      {!burned && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8, y: -20 }}
          className={`glass-card rounded-xl overflow-hidden ${burning ? 'animate-[burn-pulse_0.8s_ease-in-out_infinite]' : 'glass-card-hover'}`}
        >
          <div className="aspect-square bg-gradient-to-br from-red-500/10 to-orange-500/5 flex items-center justify-center text-5xl border-b border-white/[0.06] relative overflow-hidden">
            {burning && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-t from-orange-500/30 to-transparent"
                animate={{ opacity: [0.3, 0.8, 0.3] }}
                transition={{ duration: 0.6, repeat: Infinity }}
              />
            )}
            {burning ? (
              <span className="relative z-10 text-5xl">🔥</span>
            ) : nft.image && !imgError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={nft.image}
                alt={nft.name}
                onError={() => setImgError(true)}
                className="relative z-10 w-full h-full object-cover"
              />
            ) : (
              <span className="relative z-10 text-white/20 font-black text-3xl">#{nft.tokenId}</span>
            )}
          </div>
          <div className="p-3 space-y-3">
            <div>
              <p className="text-white font-medium text-sm">{nft.name}</p>
              <p className="text-white/30 text-xs font-mono">#{nft.tokenId}</p>
            </div>
            <div className="flex items-center justify-between bg-orange-500/10 border border-orange-500/20 rounded-lg px-3 py-1.5">
              <span className="text-xs text-white/50">Reward</span>
              <span className="text-sm font-bold text-orange-400">+{BURN_POINTS} pts</span>
            </div>
            {status === 'error' && errorMessage && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-2 py-1.5">
                {errorMessage}
              </p>
            )}
            <RetroButton onClick={onBurn} variant="danger" disabled={burning} className="w-full">
              {statusLabel}
            </RetroButton>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default function BurnLabPage() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();

  const collectionConfig = { address: CONTRACTS.COLLECTION_2.address, abi: burnAbi as any, baseUri: CONTRACTS.COLLECTION_2.baseUri };
  const { nfts, loading, error: loadError, hasMore, loadMore } = useNFTs(collectionConfig, 'owned');
  const { user } = useUserData();
  const { history } = useBurnHistory(address, 10);

  const [burnedIds, setBurnedIds] = useState<Set<string>>(new Set());
  const [statusById, setStatusById] = useState<Record<string, BurnStatus>>({});
  const [errorById, setErrorById] = useState<Record<string, string>>({});
  const [sessionBurns, setSessionBurns] = useState(0);
  const [sessionPoints, setSessionPoints] = useState(0);

  const visibleNfts = nfts.filter((n) => !burnedIds.has(n.tokenId));

  const handleBurn = async (tokenId: string) => {
    if (!address || !publicClient) return;

    setErrorById((prev) => ({ ...prev, [tokenId]: '' }));
    setStatusById((prev) => ({ ...prev, [tokenId]: 'confirming' }));

    try {
      const hash = await writeContractAsync({
        address: CONTRACTS.COLLECTION_2.address,
        abi: burnAbi,
        functionName: 'burn',
        args: [BigInt(tokenId)],
      });

      setStatusById((prev) => ({ ...prev, [tokenId]: 'mining' }));
      const receipt = await publicClient.waitForTransactionReceipt({ hash });

      if (receipt.status !== 'success') {
        throw new Error('Transaction failed on-chain.');
      }

      setStatusById((prev) => ({ ...prev, [tokenId]: 'recording' }));

      const res = await fetch('/api/burn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress: address,
          tokenId,
          transactionHash: hash,
          collectionAddress: CONTRACTS.COLLECTION_2.address,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Burn succeeded on-chain but failed to record points.');
      }

      setStatusById((prev) => ({ ...prev, [tokenId]: 'done' }));
      setBurnedIds((prev) => new Set(prev).add(tokenId));
      setSessionBurns((prev) => prev + 1);
      setSessionPoints((prev) => prev + (data.points ?? BURN_POINTS));
    } catch (err) {
      console.error('Burn failed:', err);
      const message = err instanceof Error ? err.message : 'Burn failed. Please try again.';
      setStatusById((prev) => ({ ...prev, [tokenId]: 'error' }));
      setErrorById((prev) => ({ ...prev, [tokenId]: message }));
    }
  };

  const totalPoints = user?.totalPoints ?? sessionPoints;
  const totalBurns = user?.burnCount ?? sessionBurns;

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div className="relative">
        <div className="pointer-events-none absolute -top-8 left-0 w-32 sm:w-64 h-16 sm:h-32 bg-red-500/10 rounded-full blur-[60px] sm:blur-[80px]" />
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">Burn Lab</h1>
        <p className="text-white/40 text-xs sm:text-sm">Burn Collection 2 NFTs — earn points, reduce supply forever.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {[
          { label: 'NFTs Burned', value: totalBurns, color: 'text-red-400' },
          { label: 'Points Earned', value: totalPoints, color: 'text-orange-400' },
          { label: 'This Session', value: sessionBurns, color: 'text-white' },
        ].map((stat) => (
          <div key={stat.label} className="glass-card rounded-xl p-3 sm:p-4 text-center">
            <p className={`text-xl sm:text-2xl font-black ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-white/30 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Wallet status */}
      {!isConnected ? (
        <div className="glass-card rounded-xl p-4 border-orange-500/20 bg-orange-500/5">
          <p className="text-orange-400/80 text-sm text-center">Connect your wallet to burn NFTs</p>
        </div>
      ) : (
        <div className="glass-card rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-white/30">Connected Wallet</p>
            <p className="text-sm font-mono text-white/70">
              {address?.slice(0, 10)}...{address?.slice(-6)}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-green-500">Ready to burn</span>
          </div>
        </div>
      )}

      {loadError && (
        <div className="glass-card rounded-xl p-4 border-red-500/20 bg-red-500/5">
          <p className="text-red-400 text-sm">Couldn&apos;t load your burnable NFTs: {loadError}</p>
        </div>
      )}

      {/* Burnable NFTs */}
      {isConnected && (
        <RetroWindow title="Select NFTs to Burn">
          {loading && visibleNfts.length === 0 ? (
            <p className="text-white/40 text-sm text-center py-6">Scanning your wallet for Collection 2 NFTs…</p>
          ) : visibleNfts.length === 0 ? (
            <p className="text-white/40 text-sm text-center py-6">
              You don&apos;t own any Collection 2 NFTs to burn right now.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {visibleNfts.map((nft) => (
                  <BurnCard
                    key={nft.tokenId}
                    nft={nft}
                    status={statusById[nft.tokenId] ?? 'idle'}
                    errorMessage={errorById[nft.tokenId]}
                    onBurn={() => handleBurn(nft.tokenId)}
                  />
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
        </RetroWindow>
      )}

      {/* Burn History */}
      {isConnected && history.length > 0 && (
        <RetroWindow title="Burn History">
          <div className="space-y-2">
            {history.map((record) => (
              <div
                key={record.id}
                className="flex items-center justify-between py-2 border-b border-white/[0.05] last:border-0"
              >
                <div>
                  <p className="text-sm text-white/70">Token #{record.tokenId}</p>
                  <p className="text-xs font-mono text-white/25 truncate max-w-xs">{record.transactionHash}</p>
                </div>
                <div className="text-right">
                  <p className="text-orange-400 font-semibold">+{record.pointsEarned} pts</p>
                  <p className="text-xs text-white/30">{timeAgo(toDate(record.burnedAt))}</p>
                </div>
              </div>
            ))}
          </div>
        </RetroWindow>
      )}

      {/* Mechanics */}
      <RetroWindow title="Burn Mechanics">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-sm">
          <div className="space-y-1">
            <p className="text-white/70 font-medium">Each Burn</p>
            <p className="text-white/40">Removes NFT from Collection 2 permanently and awards {BURN_POINTS} points.</p>
          </div>
          <div className="space-y-1">
            <p className="text-white/70 font-medium">Contract</p>
            <p className="text-xs font-mono text-white/25 break-all">{CONTRACTS.COLLECTION_2.address}</p>
          </div>
          <div className="space-y-1">
            <p className="text-red-400/80 font-medium">Warning</p>
            <p className="text-white/40">Burned NFTs cannot be recovered. This action is permanent and irreversible.</p>
          </div>
        </div>
      </RetroWindow>
    </div>
  );
}
