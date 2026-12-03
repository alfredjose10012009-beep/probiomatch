import type { HTMLAttributes, ReactNode } from 'react';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function GlassCard({
  children,
  className = '',
  interactive = false,
  ...rest
}: GlassCardProps) {
  return (
    <div
      className={`glass-panel ${
        interactive
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300/60 hover:shadow-lg'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
