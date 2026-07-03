'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { RetroWindow } from '@/components/ui/RetroWindow';
import { useAccount } from 'wagmi';
import { useLeaderboard } from '@/lib/hooks/useLeaderboard';
import { useUserData } from '@/lib/hooks/useUserData';
import { shortenAddress } from '@/lib/utils';

const RANK_BADGE: Record<number, { label: string; color: string; bg: string }> = {
  1: { label: '1st', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/30' },
  2: { label: '2nd', color: 'text-white/60', bg: 'bg-white/5 border-white/15' },
  3: { label: '3rd', color: 'text-orange-700/80', bg: 'bg-orange-900/20 border-orange-700/30' },
};

const LeaderboardRow = ({ rank, address, points, burns, isUser }: any) => {
  const badge = RANK_BADGE[rank];
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(rank, 20) * 0.03 }}
      className={`flex items-center gap-2 sm:gap-4 px-3 sm:px-4 py-3 rounded-xl transition-all ${isUser ? 'bg-orange-500/10 border border-orange-500/20' : 'hover:bg-white/[0.03]'}`}
    >
      <div className={`w-8 sm:w-10 h-8 sm:h-10 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 border ${badge ? `${badge.bg} ${badge.color}` : 'bg-white/[0.04] border-white/10 text-white/30'}`}>
        {badge ? badge.label : `#${rank}`}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-xs sm:text-sm font-mono truncate ${isUser ? 'text-orange-400' : 'text-white/70'}`}>{address}</p>
        {isUser && <p className="text-xs text-orange-500/60">You</p>}
      </div>
      <div className="text-right shrink-0">
        <p className="text-xs sm:text-sm font-semibold text-orange-400">{points.toLocaleString()} pts</p>
        <p className="text-xs text-white/30">{burns} burns</p>
      </div>
    </motion.div>
  );
};

export default function LeaderboardPage() {
  const { address } = useAccount();
  const [filterType, setFilterType] = useState<'points' | 'burns'>('points');
  const { leaderboard, loading, error } = useLeaderboard(100);
  const { user } = useUserData();

  const sortedData = useMemo(() => {
    const sorted = [...leaderboard].sort((a, b) =>
      filterType === 'points' ? b.totalPoints - a.totalPoints : b.burnCount - a.burnCount
    );
    return sorted.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  }, [leaderboard, filterType]);

  const myEntry = address ? sortedData.find((e) => e.walletAddress === address.toLowerCase()) : undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">Leaderboard</h1>
        <p className="text-white/40 text-xs sm:text-sm">Top 100 burners ranked by points</p>
      </div>

      {/* User stats banner */}
      {address && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Your Rank', value: myEntry ? `#${myEntry.rank}` : '—', color: 'text-white' },
            { label: 'Your Points', value: (user?.totalPoints ?? 0).toLocaleString(), color: 'text-orange-400' },
            { label: 'Your Burns', value: user?.burnCount ?? 0, color: 'text-red-400' },
          ].map((stat) => (
            <div key={stat.label} className="glass-card rounded-xl p-4 text-center">
              <p className={`text-xl font-black ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-white/30 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <RetroWindow title="Rankings">
        {/* Filter tabs */}
        <div className="flex gap-2 mb-4">
          {(['points', 'burns'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
                filterType === type
                  ? 'bg-orange-500/15 text-orange-400 border border-orange-500/20'
                  : 'text-white/40 hover:text-white border border-white/10 hover:border-white/20'
              }`}
            >
              By {type}
            </button>
          ))}
        </div>

        {/* Rows */}
        {loading ? (
          <p className="text-white/40 text-sm text-center py-8">Loading leaderboard…</p>
        ) : error ? (
          <p className="text-red-400 text-sm text-center py-8">Couldn&apos;t load the leaderboard: {error}</p>
        ) : sortedData.length === 0 ? (
          <p className="text-white/40 text-sm text-center py-8">
            No burns recorded yet — head to the Burn Lab and claim the top spot.
          </p>
        ) : (
          <div className="space-y-1">
            {sortedData.map((entry) => (
              <LeaderboardRow
                key={entry.walletAddress}
                rank={entry.rank}
                address={shortenAddress(entry.walletAddress)}
                points={entry.totalPoints}
                burns={entry.burnCount}
                isUser={!!address && entry.walletAddress === address.toLowerCase()}
              />
            ))}
          </div>
        )}
      </RetroWindow>

      {/* Badge info */}
      <RetroWindow title="Badge System">
        <div className="grid sm:grid-cols-3 gap-4 text-sm">
          {[
            { badge: '🥇 Gold', desc: 'Top 10 burners', color: 'text-yellow-400' },
            { badge: '🥈 Silver', desc: 'Top 11–50 burners', color: 'text-white/60' },
            { badge: '🥉 Bronze', desc: 'Top 51–100 burners', color: 'text-orange-700/80' },
          ].map((b) => (
            <div key={b.badge} className="glass-card rounded-xl p-3 text-center">
              <p className={`font-semibold ${b.color}`}>{b.badge}</p>
              <p className="text-white/40 text-xs mt-1">{b.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-white/25 mt-4 font-mono">
          Leaderboard syncs with Firebase in real-time.
        </p>
      </RetroWindow>
    </div>
  );
}
