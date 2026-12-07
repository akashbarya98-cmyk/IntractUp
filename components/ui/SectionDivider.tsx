import React from 'react';

interface SectionDividerProps {
  className?: string;
}

export function SectionDivider({ className = '' }: SectionDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}
    >
      <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-900/12 to-transparent dark:via-white/10" />
    </div>
  );
}
