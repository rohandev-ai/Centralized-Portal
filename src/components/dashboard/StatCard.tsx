import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type StatTone = 'default' | 'primary' | 'success' | 'warning' | 'danger';

const TONE_ICON_STYLES: Record<StatTone, string> = {
  default: 'bg-[#EEF3F9] text-[#132542]',
  primary: 'bg-[#3B6EA5]/10 text-[#3B6EA5]',
  success: 'bg-[#ECF7F1] text-[#17734A]',
  warning: 'bg-[#FEF6E6] text-[#8A5A00]',
  danger: 'bg-[#FDF2F1] text-[#B42318]',
};

export interface StatCardProps {
  label: string;
  value: string | number;
  meta?: string;
  icon?: LucideIcon;
  tone?: StatTone;
  className?: string;
}

export function StatCard({
  label,
  value,
  meta,
  icon: Icon,
  tone = 'default',
  className,
}: StatCardProps) {
  return (
    <Card className={cn('p-4', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[#52627A]">{label}</p>
          <p className="mt-1.5 text-2xl leading-none font-semibold tracking-[-0.02em] text-[#0F1B2D] tabular-nums">
            {value}
          </p>
        </div>
        {Icon && (
          <span
            aria-hidden="true"
            className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
              TONE_ICON_STYLES[tone]
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} />
          </span>
        )}
      </div>
      {meta && <p className="mt-2.5 text-xs text-[#52627A]">{meta}</p>}
    </Card>
  );
}

export function StatsStrip({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4',
        className
      )}
    >
      {children}
    </div>
  );
}
