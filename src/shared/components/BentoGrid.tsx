import { cn } from '@/lib/utils';
import { ReactNode, CSSProperties } from 'react';

interface BentoGridProps {
  children: ReactNode;
  className?: string;
}

export function BentoGrid({ children, className }: BentoGridProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4 lg:gap-6',
        className
      )}
    >
      {children}
    </div>
  );
}

interface BentoCardProps {
  children: ReactNode;
  className?: string;
  colSpan?: 1 | 2 | 3;
  rowSpan?: 1 | 2;
  gradient?: 'primary' | 'gold' | 'accent' | 'none';
  style?: CSSProperties;
}

export function BentoCard({
  children,
  className,
  colSpan = 1,
  rowSpan = 1,
  gradient = 'none',
  style,
}: BentoCardProps) {
  const colSpanClasses = {
    1: 'col-span-1',
    2: 'sm:col-span-2 md:col-span-2 lg:col-span-2',
    3: 'sm:col-span-2 lg:col-span-3',
  };

  const rowSpanClasses = {
    1: 'row-span-1',
    2: 'sm:row-span-2 md:row-span-2',
  };

  const gradientClasses = {
    primary: 'bg-gradient-to-br from-primary/5 via-primary/10 to-accent/20',
    gold: 'bg-gradient-to-br from-gold/5 via-gold/10 to-accent/20',
    accent: 'bg-gradient-to-br from-accent via-accent/50 to-background',
    none: '',
  };

  return (
    <div
      className={cn(
        'neu-card p-6 lg:p-8 overflow-hidden relative group',
        colSpanClasses[colSpan],
        rowSpanClasses[rowSpan],
        gradientClasses[gradient],
        className
      )}
      style={style}
    >
      {children}
    </div>
  );
}
