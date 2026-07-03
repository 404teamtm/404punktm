'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAccount } from 'wagmi';

export function Taskbar() {
  const { address, isConnected } = useAccount();
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/[0.06] bg-[#080808]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 h-12 flex items-center justify-between">

        {/* Left — Network badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08]">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
            <span className="text-xs text-white/50 font-mono">Ethereum</span>
          </div>

          <Link
            href="/burn-lab"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-medium hover:bg-orange-500/20 transition-all"
          >
            Burn Lab
          </Link>
        </div>

        {/* Right — wallet & clock */}
        <div className="flex items-center gap-3">
          {isConnected && address && (
            <span className="text-xs font-mono text-white/40">
              {address.slice(0, 6)}…{address.slice(-4)}
            </span>
          )}
          <span className="text-xs font-mono text-white/30">{time}</span>
        </div>
      </div>
    </div>
  );
}
