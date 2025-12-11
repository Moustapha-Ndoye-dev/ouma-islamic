import { cn } from '@/lib/utils';
import { ReactNode, CSSProperties } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  style?: CSSProperties;
}

export function GlassCard({ children, className, hover = true, style }: GlassCardProps) {
  return (
    <div
      className={cn(
        'backdrop-blur-md bg-card/80 border border-border/50 rounded-xl',
        'shadow-lg shadow-primary/5',
        hover && 'transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1',
        className
      )}
      style={style}
    >
      {children}
    </div>
  );
}
