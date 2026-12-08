import React from 'react';

interface ProgressBarProps {
  value: number;
  variant?: 'amber' | 'success' | 'danger';
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  variant = 'amber',
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  const fillClass = {
    amber: 'bg-gradient-to-r from-[#FFB547] to-[#E58A35]',
    success: 'bg-emerald-400',
    danger: 'bg-red-400',
  }[variant];

  return (
    <div className={`w-full h-1.5 rounded-full bg-white/10 overflow-hidden ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-300 ${fillClass}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};
