import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface AccessDeniedProps {
  title?: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  secondaryActionLabel?: string;
  secondaryActionTo?: string;
  variant?: 'page' | 'inline';
  className?: string;
}

export function AccessDenied({
  title = 'Access Restricted',
  description,
  actionLabel = 'Return to Clubs Directory',
  actionTo = '/clubs',
  secondaryActionLabel = 'Switch Account',
  secondaryActionTo = '/login',
  variant = 'page',
  className,
}: AccessDeniedProps) {
  const card = (
    <Card
      className={cn(
        'w-full max-w-lg px-6 py-10 text-center sm:px-9',
        className
      )}
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#B42318]/20 bg-[#FDF2F1] text-[#B42318]">
        <ShieldAlert className="h-5 w-5" strokeWidth={1.6} />
      </div>
      <p className="mt-4 text-[11px] font-semibold tracking-[0.1em] text-[#B42318] uppercase">
        Permission Required
      </p>
      <h1 className="font-editorial mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#0F1B2D]">
        {title}
      </h1>
      <p className="mt-2.5 text-sm leading-relaxed text-[#52627A]">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <Button asChild variant="navy">
          <Link to={actionTo}>
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>{actionLabel}</span>
          </Link>
        </Button>
        {secondaryActionTo && (
          <Button asChild variant="outline">
            <Link to={secondaryActionTo}>{secondaryActionLabel}</Link>
          </Button>
        )}
      </div>
    </Card>
  );

  if (variant === 'inline') {
    return (
      <div className="flex items-center justify-center py-8">{card}</div>
    );
  }

  return (
    <div className="editorial-shell flex min-h-screen flex-col items-center justify-center bg-[#F5F8FC] px-4 py-12 text-[#0F1B2D]">
      {card}
    </div>
  );
}
