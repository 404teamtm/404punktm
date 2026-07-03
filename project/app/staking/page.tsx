'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { RetroWindow } from '@/components/ui/RetroWindow';
import { RetroButton } from '@/components/ui/RetroButton';
import Link from 'next/link';

const phases = [
  {
    label: 'Phase 1',
    status: 'complete',
    items: ['Launch NFT Collections', 'Deploy Burn Lab', 'Leaderboard & Points System'],
  },
  {
    label: 'Phase 2',
    status: 'active',
    items: ['NFT Staking Contract', 'Governance Framework', 'Community Treasury'],
  },
  {
    label: 'Phase 3',
    status: 'planned',
    items: ['Airdrop Campaign', 'Ecosystem Tokens', 'Advanced Features'],
  },
];

const phaseStyle = {
  complete: { dot: 'bg-green-500', text: 'text-green-400', label: 'Complete' },
  active: { dot: 'bg-orange-500 animate-pulse', text: 'text-orange-400', label: 'In Progress' },
  planned: { dot: 'bg-white/20', text: 'text-white/30', label: 'Planned' },
};

export default function StakingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-white mb-1">Staking</h1>
        <p className="text-white/40 text-sm">Collection 1 NFT staking — coming soon.</p>
      </div>

      {/* Coming soon hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-8 text-center relative overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-orange-500/5 to-transparent" />
        <div className="relative space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
            Coming Soon
          </div>

          <div>
            <h2 className="text-4xl font-black text-white mb-2">404 Mainframe</h2>
            <p className="text-lg text-white/50">is upgrading...</p>
          </div>

          <p className="text-white/40 max-w-sm mx-auto text-sm leading-relaxed">
            NFT Staking will unlock soon. Stake your Collection 1 NFTs to earn dynamic rewards and governance rights.
          </p>

          {/* Loading bar */}
          <div className="max-w-xs mx-auto space-y-2">
            <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-orange-500 rounded-full"
                animate={{ width: ['0%', '85%'] }}
                transition={{ duration: 2.5, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' }}
              />
            </div>
            <p className="text-xs font-mono text-white/25">Staking Contract Deployment: 85%</p>
          </div>

          <RetroButton disabled size="lg" variant="secondary">
            Staking Locked
          </RetroButton>
        </div>
      </motion.div>

      {/* Features preview */}
      <RetroWindow title="Coming Features">
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { title: 'Stake Collection 1', desc: 'Lock NFTs to earn passive rewards over time.' },
            { title: 'APY up to 25%+', desc: 'Long-term holders receive compounding bonuses.' },
            { title: 'Governance Rights', desc: 'Stakers vote on ecosystem decisions.' },
            { title: 'Airdrop Eligibility', desc: 'Exclusive drops for active stakers.' },
          ].map((f) => (
            <div key={f.title} className="flex items-start gap-3 p-3 rounded-lg bg-white/[0.03]">
              <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0 mt-1.5" />
              <div>
                <p className="text-white/80 font-medium text-sm">{f.title}</p>
                <p className="text-white/40 text-xs mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </RetroWindow>

      {/* Roadmap */}
      <RetroWindow title="Roadmap">
        <div className="space-y-6">
          {phases.map((phase) => {
            const s = phaseStyle[phase.status as keyof typeof phaseStyle];
            return (
              <div key={phase.label} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full shrink-0 mt-0.5 ${s.dot}`} />
                  <div className="w-px flex-1 bg-white/[0.06] mt-2" />
                </div>
                <div className="pb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <p className="text-white font-semibold text-sm">{phase.label}</p>
                    <span className={`text-xs ${s.text}`}>{s.label}</span>
                  </div>
                  <div className="space-y-1">
                    {phase.items.map((item) => (
                      <p key={item} className={`text-sm ${phase.status === 'complete' ? 'text-white/50 line-through' : 'text-white/40'}`}>
                        {item}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </RetroWindow>

      {/* Quick Links */}
      <div className="flex flex-wrap gap-3">
        <Link href="/explorer"><RetroButton variant="secondary">Explorer</RetroButton></Link>
        <Link href="/burn-lab"><RetroButton variant="danger">Burn Lab</RetroButton></Link>
        <Link href="/leaderboard"><RetroButton variant="secondary">Leaderboard</RetroButton></Link>
        <Link href="/dashboard"><RetroButton variant="secondary">Dashboard</RetroButton></Link>
      </div>
    </div>
  );
}
