'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { RetroWindow } from '@/components/ui/RetroWindow';
import { RetroButton } from '@/components/ui/RetroButton';
import Link from 'next/link';
import { CONTRACTS } from '@/lib/config/web3';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' },
  }),
};


const burnLevels = [
  { label: 'L1', text: 'Secondary sales revenue allocated to Burn Fund' },
  { label: 'L2', text: 'Fund automatically purchases Collection 1 NFTs from market' },
  { label: 'L3', text: 'Purchased NFTs permanently burned' },
  { label: 'L4', text: 'Supply decreases forever' },
  { label: 'L5', text: 'Remaining holders become increasingly valuable' },
];

export default function Page() {
  return (
    <div className="relative space-y-8 bg-grid">

      {/* Hero */}
      <motion.section
        custom={0}
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="relative text-center pt-8 sm:pt-12 pb-6 sm:pb-8"
      >
        {/* Ambient glow */}
        <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-[300px] sm:w-[600px] h-[150px] sm:h-[300px] bg-orange-500/10 rounded-full blur-[80px] sm:blur-[120px]" />

        <p className="text-xs font-mono text-orange-500/70 tracking-[0.3em] uppercase mb-3 sm:mb-4">
          Running on Ethereum Network
        </p>
        <h1 className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tight text-white mb-3 sm:mb-4 text-balance">
          404<span className="text-orange-500">.</span>PUNK
        </h1>
        <p className="text-white/50 text-sm sm:text-lg max-w-xl mx-auto leading-relaxed mb-6 sm:mb-8 text-balance px-2">
          Burn Lab. Explorer. Leaderboard.
          <br />
          Built for holders. Powered by community.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <Link href="/explorer" className="flex-1 sm:flex-none min-w-[120px]">
            <RetroButton size="lg" variant="secondary" className="w-full">View Explorer</RetroButton>
          </Link>
          <Link href="/burn-lab" className="flex-1 sm:flex-none min-w-[120px]">
            <RetroButton size="lg" variant="danger" className="w-full">Burn Lab</RetroButton>
          </Link>
          <Link href="/dashboard" className="flex-1 sm:flex-none min-w-[120px]">
            <RetroButton size="lg" variant="secondary" className="w-full">Dashboard</RetroButton>
          </Link>
        </div>
      </motion.section>

      {/* Collections */}
      <motion.div
        custom={1}
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4"
      >
        <RetroWindow title="Collection 1">
          <div className="space-y-4">
            <div>
              <p className="text-white font-semibold mb-1">404 Punk — Main Collection</p>
              <p className="text-xs font-mono text-white/30 break-all">
                {CONTRACTS.COLLECTION_1.address}
              </p>
            </div>
            <div className="space-y-2 text-sm text-white/50">
              <div className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-orange-500" />
                NFT Gallery &amp; Explorer
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-orange-500" />
                Staking — Coming Soon
              </div>
            </div>
            <Link href="/explorer" className="block">
              <RetroButton className="w-full">View Collection</RetroButton>
            </Link>
          </div>
        </RetroWindow>

        <RetroWindow title="Collection 2 — Burn">
          <div className="space-y-4">
            <div>
              <p className="text-white font-semibold mb-1">404 Punk — Burn Collection</p>
              <p className="text-xs font-mono text-white/30 break-all">
                {CONTRACTS.COLLECTION_2.address}
              </p>
            </div>
            <div className="space-y-2 text-sm text-white/50">
              <div className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-red-500" />
                Burn NFTs — earn 310 points each
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-red-500" />
                Reduces supply permanently
              </div>
            </div>
            <Link href="/burn-lab" className="block">
              <RetroButton variant="danger" className="w-full">Burn Now</RetroButton>
            </Link>
          </div>
        </RetroWindow>
      </motion.div>

      {/* Burn Level System */}
      <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible">
        <RetroWindow title="Burn Level System">
          <div className="space-y-3">
            <p className="text-white/70 text-sm mb-4">
              A self-sustaining deflationary engine.
            </p>
            <div className="space-y-3">
              {burnLevels.map((level, i) => (
                <div key={level.label} className="flex items-start gap-4">
                  <div className="shrink-0 w-9 h-9 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                    <span className="text-orange-500 text-xs font-bold">{level.label}</span>
                  </div>
                  <div className="flex-1 pt-1.5">
                    <p className="text-sm text-white/60">{level.text}</p>
                    {i < burnLevels.length - 1 && (
                      <div className="mt-3 ml-[-1.125rem] w-px h-3 bg-orange-500/20" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </RetroWindow>
      </motion.div>

      {/* Quick Links row */}
      <motion.div
        custom={3}
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4"
      >
        <Link href="/leaderboard">
          <RetroWindow title="Leaderboard" className="glass-card-hover cursor-pointer h-full">
            <div className="flex flex-col items-center gap-3 py-2">
              <div className="text-3xl">🏆</div>
              <p className="text-white/60 text-sm">Top 100 Burners</p>
              <RetroButton size="sm" variant="secondary">View Rankings</RetroButton>
            </div>
          </RetroWindow>
        </Link>

        <Link href="/staking">
          <RetroWindow title="Staking" className="glass-card-hover cursor-pointer h-full">
            <div className="flex flex-col items-center gap-3 py-2">
              <div className="text-3xl">🔒</div>
              <p className="text-white/60 text-sm">Coming Soon</p>
              <RetroButton size="sm" variant="secondary" disabled>Upgrading...</RetroButton>
            </div>
          </RetroWindow>
        </Link>

        <a href="https://x.com/404punklab" target="_blank" rel="noopener noreferrer">
          <RetroWindow title="Community" className="glass-card-hover cursor-pointer h-full">
            <div className="flex flex-col items-center gap-3 py-2">
              <div className="text-3xl">𝕏</div>
              <p className="text-white/60 text-sm">@404punklab</p>
              <RetroButton size="sm" variant="primary">Follow on X</RetroButton>
            </div>
          </RetroWindow>
        </a>
      </motion.div>

      {/* Future Airdrop */}
      <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible">
        <RetroWindow title="Future Airdrops" glow>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="text-4xl shrink-0">🪂</div>
            <div className="space-y-1">
              <p className="text-white font-semibold">Only 404 Punk holders will be eligible.</p>
              <p className="text-white/50 text-sm leading-relaxed">
                Future ecosystem rewards, exclusive drops, and community benefits.
                Stay active. Keep stacking memories. More missions loading...
              </p>
            </div>
          </div>
        </RetroWindow>
      </motion.div>

      {/* Notice */}
      <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible">
        <RetroWindow title="Notice">
          <div className="space-y-2 text-sm text-white/50">
            <p>
              <span className="text-white/80 font-medium">404 Punk is actively under development.</span>
            </p>
            <p>We are building for the long term. This project is here to stay.</p>
            <p>More systems, utilities, and rewards are coming.</p>
            <p className="text-orange-500/80 font-medium">Thank you for supporting the mission.</p>
          </div>
        </RetroWindow>
      </motion.div>

      {/* Footer */}
      <footer className="pt-4 pb-4 text-center border-t border-white/[0.06]">
        <p className="text-2xl sm:text-4xl font-black text-white/10 tracking-tight mb-2">404.PUNK</p>
        <p className="text-xs text-white/25 leading-relaxed px-2">
          Defy. Build. Repeat. &nbsp;·&nbsp; 404 isn&apos;t an error. It&apos;s the beginning.
          <br />
          Powered by the community. Built for the future. Running on Ethereum.
        </p>
      </footer>
    </div>
  );
}
