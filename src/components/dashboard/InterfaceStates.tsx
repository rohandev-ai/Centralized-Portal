import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  FileQuestion,
  Inbox,
  RotateCcw,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export function LoadingState({
  variant = 'overview',
  label = 'Loading content',
  className,
}: {
  variant?: 'overview' | 'cards' | 'table';
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn('space-y-6', className)}
    >
      <span className="sr-only">{label}...</span>

      {variant === 'overview' && (
        <>
          <div className="space-y-2 border-b border-[#DCE3EE] pb-5">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-64 max-w-full" />
            <Skeleton className="h-4 w-96 max-w-full" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Card key={i} className="space-y-3 p-4">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-3 w-32" />
              </Card>
            ))}
          </div>
          <Card className="space-y-3 p-5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-24 w-full" />
          </Card>
        </>
      )}

      {variant === 'cards' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Card key={i} className="space-y-3 p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-12 w-full" />
            </Card>
          ))}
        </div>
      )}

      {variant === 'table' && (
        <Card className="overflow-hidden">
          <div className="border-b border-[#DCE3EE] bg-[#F5F8FC] px-5 py-3">
            <Skeleton className="h-3 w-48" />
          </div>
          <div className="divide-y divide-[#DCE3EE]">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-3.5">
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="hidden h-4 w-28 sm:block" />
                <Skeleton className="h-5 w-16 rounded-md" />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

interface StateSurfaceProps {
  icon?: LucideIcon;
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
  secondaryAction?: ReactNode;
  tone?: 'default' | 'danger' | 'warning';
  className?: string;
}

function StateSurface({
  icon: Icon = Inbox,
  eyebrow,
  title,
  description,
  action,
  secondaryAction,
  tone = 'default',
  className,
}: StateSurfaceProps) {
  const iconTone =
    tone === 'danger'
      ? 'border-[#B42318]/20 bg-[#FDF2F1] text-[#B42318]'
      : tone === 'warning'
      ? 'border-[#8A5A00]/20 bg-[#FEF6E6] text-[#8A5A00]'
      : 'border-[#DCE3EE] bg-[#EEF3F9] text-[#132542]';

  return (
    <Card
      className={cn(
        'flex flex-col items-center justify-center px-6 py-12 text-center sm:px-8',
        className
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'flex h-11 w-11 items-center justify-center rounded-[10px] border',
          iconTone
        )}
      >
        <Icon className="h-5 w-5" strokeWidth={1.6} />
      </div>
      {eyebrow && (
        <p className="mt-4 text-[11px] font-semibold tracking-[0.1em] text-[#52627A] uppercase">
          {eyebrow}
        </p>
      )}
      <h2 className="font-editorial mt-2 text-xl font-semibold tracking-[-0.015em] text-[#0F1B2D]">
        {title}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#52627A]">
        {description}
      </p>
      {(action || secondaryAction) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {action}
          {secondaryAction}
        </div>
      )}
    </Card>
  );
}

export function EmptyState({
  icon = Inbox,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <StateSurface
      icon={icon}
      title={title}
      description={description}
      action={action}
      className={className}
    />
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'We could not load this section right now. Please try again.',
  onRetry,
  action,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <StateSurface
      icon={AlertTriangle}
      eyebrow="Error"
      title={title}
      description={description}
      tone="danger"
      action={
        action ??
        (onRetry ? (
          <Button type="button" variant="outline" onClick={onRetry}>
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            <span>Try again</span>
          </Button>
        ) : undefined)
      }
      className={className}
    />
  );
}

export function NotFoundState({
  title = 'Page not found',
  description = 'The section or workspace you requested does not exist or may have been moved.',
  actionLabel = 'Return home',
  actionTo = '/',
  className,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  className?: string;
}) {
  return (
    <StateSurface
      icon={FileQuestion}
      eyebrow="404"
      title={title}
      description={description}
      action={
        <Button asChild variant="navy">
          <Link to={actionTo}>{actionLabel}</Link>
        </Button>
      }
      className={className}
    />
  );
}
