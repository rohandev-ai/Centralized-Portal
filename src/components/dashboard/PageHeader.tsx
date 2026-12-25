import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  badge?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  badge,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 border-b border-[#DCE3EE] pb-5 sm:flex-row sm:items-end sm:justify-between',
        className
      )}
    >
      <div className="min-w-0 space-y-1.5">
        {(eyebrow || badge) && (
          <div className="flex flex-wrap items-center gap-2">
            {eyebrow && (
              <p className="text-[11px] font-semibold tracking-[0.1em] text-[#3B6EA5] uppercase">
                {eyebrow}
              </p>
            )}
            {badge}
          </div>
        )}
        <h1 className="font-editorial text-2xl leading-tight font-semibold tracking-[-0.02em] text-[#0F1B2D] sm:text-[30px]">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-[#52627A]">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

interface PageSectionHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageSectionHeader({
  title,
  description,
  actions,
  className,
}: PageSectionHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <div className="min-w-0">
        <h2 className="text-base leading-snug font-semibold tracking-[-0.01em] text-[#0F1B2D]">
          {title}
        </h2>
        {description && (
          <p className="mt-0.5 text-sm text-[#52627A]">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
