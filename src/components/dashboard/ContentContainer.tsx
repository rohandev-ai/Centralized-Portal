import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ContentContainerProps {
  children: ReactNode;
  className?: string;
  size?: 'default' | 'narrow' | 'full';
}

const SIZE_CLASSES = {
  narrow: 'max-w-[960px]',
  default: 'max-w-[1320px]',
  full: 'max-w-none',
};

export function ContentContainer({
  children,
  className,
  size = 'default',
}: ContentContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8',
        SIZE_CLASSES[size],
        className
      )}
    >
      {children}
    </div>
  );
}
