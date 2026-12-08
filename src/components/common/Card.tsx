import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface CardProps extends HTMLMotionProps<'div'> {
  interactive?: boolean;
  selected?: boolean;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  interactive = false,
  selected = false,
  children,
  className = '',
  ...props
}) => {
  return (
    <motion.div
      whileHover={interactive ? { y: -2 } : undefined}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className={`rounded-xl bg-[#20232A] border transition-colors ${
        selected
          ? 'border-[#FFB547]/70 shadow-amber-glow-sm'
          : 'border-white/[0.08] hover:border-white/[0.15]'
      } shadow-studio-card ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};
