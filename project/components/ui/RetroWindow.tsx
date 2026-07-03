'use client';

import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface RetroWindowProps {
  title: string;
  children: ReactNode;
  className?: string;
  onClose?: () => void;
  icon?: string;
  glow?: boolean;
}

export function RetroWindow({
  title,
  children,
  className = '',
  onClose,
  icon,
  glow = false,
}: RetroWindowProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`glass-card rounded-xl overflow-hidden ${glow ? 'animate-[glow-pulse_3s_ease-in-out_infinite]' : ''} ${className}`}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          {icon && <span className="text-base leading-none">{icon}</span>}
          <span className="text-xs font-semibold text-white/50 tracking-widest uppercase">
            {title}
          </span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="w-5 h-5 rounded-full bg-white/10 hover:bg-red-500/70 flex items-center justify-center text-white/40 hover:text-white text-xs transition-all"
            aria-label="Close"
          >
            ×
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4">{children}</div>
    </motion.div>
  );
}
