'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RetroWindow } from '@/components/ui/RetroWindow';
import { RetroButton } from '@/components/ui/RetroButton';
import { useAccount, useReadContract } from 'wagmi';
import Link from 'next/link';
import { CONTRACTS } from '@/lib/config/web3';
import nftAbi from '@/lib/abis/nft-collection.json';
import burnAbi from '@/lib/abis/burn-contract.json';
import { useUserData } from '@/lib/hooks/useUserData';
import { useBurnHistory } from '@/lib/hooks/useBurnHistory';
import { getUserRank } from '@/lib/firebase/firestore';
import { timeAgo, toDate } from '@/lib/utils';

export default function DashboardPage() {
  const { address, isConnected } = useAccount();
  const { user } = useUserData();
  const { history } = useBurnHistory(address, 6);
  const [rank, setRank] = useState<number | null>(null);

  const { data: col1Balance } = useReadContract({
    address: CONTRACTS.COLLECTION_1.address,
    abi: nftAbi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: col2Balance } = useReadContract({
    address: CONTRACTS.COLLECTION_2.address,
    abi: burnAbi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  useEffect(() => {
    if (!address) {
      setRank(null);
      return;
    }
    let cancelled = false;
    getUserRank(address).then((r) => {
      if (!cancelled) setRank(r || null);
    });
    return () => {
      cancelled = true;
    };
    // Recompute whenever points change (e.g. right after a burn)
  }, [address, user?.totalPoints]);

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="glass-card rounded-2xl p-10 text-center max-w-sm">
          <div className="text-5xl mb-4">🔒</div>
          <h2 className="text-xl font-black text-white mb-2">Wallet Required</h2>
          <p className="text-white/40 text-sm mb-6">
            Connect your wallet to view your dashboard, NFTs, and burn history.
          </p>
          <p className="text-xs text-white/20">Use the Connect Wallet button in the header.</p>
        </div>
      </div>
    );
  }

  const col1 = col1Balance !== undefined ? Number(col1Balance) : 0;
  const col2 = col2Balance !== undefined ? Number(col2Balance) : 0;
  const totalPoints = user?.totalPoints ?? 0;
  const burnCount = user?.burnCount ?? 0;

  const activity = [
    ...history.map((h) => ({
      key: h.id,
      time: timeAgo(toDate(h.burnedAt)),
      msg: `Burned Token #${h.tokenId}`,
      sub: `+${h.pointsEarned} pts`,
    })),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">Dashboard</h1>
        <p className="text-white/40 text-xs sm:text-sm font-mono break-all">{address}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
        {[
          { label: 'Total Points', value: totalPoints.toLocaleString(), color: 'text-orange-400' },
          { label: 'NFTs Burned', value: burnCount, color: 'text-red-400' },
          { label: 'Leaderboard Rank', value: rank ? `#${rank}` : '—', color: 'text-white' },
          { label: 'NFTs Owned', value: col1 + col2, color: 'text-white/70' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="glass-card rounded-xl p-3 sm:p-4"
          >
            <p className={`text-xl sm:text-2xl font-black ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-white/30 mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Collections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        <RetroWindow title="Collection 1">
          <div className="space-y-3">
            <div className="space-y-2 text-sm">
              {[
                { label: 'NFTs Owned', value: col1, color: 'text-white/70' },
                { label: 'Staked', value: 0, color: 'text-white/30' },
                { label: 'Available', value: col1, color: 'text-green-400' },
                { label: 'Staking Rewards', value: 'Coming Soon', color: 'text-orange-400' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-1.5 border-b border-white/[0.04] last:border-0">
                  <span className="text-white/40">{row.label}</span>
                  <span className={`font-semibold ${row.color}`}>{row.value}</span>
                </div>
              ))}
            </div>
            <Link href="/explorer" className="block">
              <RetroButton size="sm" variant="secondary" className="w-full">View NFTs</RetroButton>
            </Link>
          </div>
        </RetroWindow>

        <RetroWindow title="Collection 2 — Burn">
          <div className="space-y-3">
            <div className="space-y-2 text-sm">
              {[
                { label: 'NFTs Owned', value: col2, color: 'text-white/70' },
                { label: 'Can Burn', value: col2, color: 'text-red-400' },
                { label: 'Points per Burn', value: 310, color: 'text-orange-400' },
                { label: 'Total Burned', value: burnCount, color: 'text-white/70' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-1.5 border-b border-white/[0.04] last:border-0">
                  <span className="text-white/40">{row.label}</span>
                  <span className={`font-semibold ${row.color}`}>{row.value}</span>
                </div>
              ))}
            </div>
            <Link href="/burn-lab" className="block">
              <RetroButton size="sm" variant="danger" className="w-full">Go to Burn Lab</RetroButton>
            </Link>
          </div>
        </RetroWindow>
      </div>

      {/* Activity */}
      <RetroWindow title="Recent Activity">
        {activity.length === 0 ? (
          <p className="text-white/30 text-sm text-center py-4">No activity yet — burn an NFT to get started.</p>
        ) : (
          <div className="space-y-3">
            {activity.map((a) => (
              <div key={a.key} className="flex items-center gap-4">
                <span className="text-xs font-mono text-white/20 shrink-0 w-16">{a.time}</span>
                <span className="text-sm text-white/60 flex-1">{a.msg}</span>
                <span className="text-xs text-orange-400/70 shrink-0">{a.sub}</span>
              </div>
            ))}
          </div>
        )}
      </RetroWindow>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <Link href="/explorer" className="block"><RetroButton variant="secondary" className="w-full">Explorer</RetroButton></Link>
        <Link href="/burn-lab" className="block"><RetroButton variant="danger" className="w-full">Burn Lab</RetroButton></Link>
        <Link href="/leaderboard" className="block"><RetroButton variant="secondary" className="w-full">Leaderboard</RetroButton></Link>
        <Link href="/staking" className="block"><RetroButton variant="secondary" className="w-full">Staking</RetroButton></Link>
      </div>
    </div>
  );
}
