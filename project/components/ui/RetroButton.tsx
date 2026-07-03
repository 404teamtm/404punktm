'use client';

import React, { ReactNode } from 'react';

interface RetroButtonProps {
  onClick?: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function RetroButton({
  onClick,
  children,
  className = '',
  disabled = false,
  variant = 'primary',
  size = 'md',
}: RetroButtonProps) {
  const baseClasses =
    'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50';

  const variantClasses = {
    primary:
      'bg-orange-500 text-black hover:bg-orange-400 active:scale-[0.97] shadow-[0_0_12px_rgba(249,115,22,0.3)] hover:shadow-[0_0_20px_rgba(249,115,22,0.5)]',
    secondary:
      'bg-white/[0.07] border border-white/10 text-white hover:bg-white/[0.12] hover:border-white/20 active:scale-[0.97]',
    danger:
      'bg-red-500/90 text-white hover:bg-red-400 active:scale-[0.97] shadow-[0_0_12px_rgba(239,68,68,0.3)] hover:shadow-[0_0_20px_rgba(239,68,68,0.5)]',
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2',
  };

  const disabledClasses = disabled ? 'opacity-40 cursor-not-allowed pointer-events-none' : 'cursor-pointer';

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${disabledClasses} ${className}`}
    >
      {children}
    </button>
  );
}
