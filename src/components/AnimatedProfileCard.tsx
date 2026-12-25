import { useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { MapPin } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

gsap.registerPlugin(useGSAP);

export interface ProfileSocialLink {
  id: string;
  label: string;
  href: string;
  icon: ReactNode;
}

export interface ProfileCardContentProps {
  name: string;
  location?: string;
  bio?: string;
  avatarSrc?: string;
  avatarFallback: string;
  roleLabel?: string;
  socials?: ProfileSocialLink[];
  variant?: 'default' | 'on-accent';
  accentColor?: string;
  onAccentForegroundColor?: string;
  className?: string;
}

/**
 * Reusable inner profile card content supporting `default` and `on-accent`
 * visual variants for the GSAP circular clip-path reveal animation.
 */
export function ProfileCardContent({
  name,
  location,
  bio,
  avatarSrc,
  avatarFallback,
  roleLabel,
  socials = [],
  variant = 'default',
  accentColor = '#0E4D72',
  onAccentForegroundColor = '#FFFFFF',
  className,
}: ProfileCardContentProps) {
  const isAccent = variant === 'on-accent';

  return (
    <Card
      className={cn(
        'flex h-full flex-col justify-between overflow-hidden rounded-[16px] border transition-colors',
        isAccent
          ? 'border-[#9FD0FF]/45 shadow-none'
          : 'border-[#DCE3EE] bg-white/[0.98] text-[#0F1B2D] shadow-[0_18px_44px_-20px_rgba(4,12,28,0.65)]',
        className
      )}
      style={
        isAccent
          ? {
              background: `linear-gradient(155deg, #132542 0%, ${accentColor} 60%, #0B5C7E 100%)`,
              color: onAccentForegroundColor,
            }
          : undefined
      }
    >
      <CardHeader className="space-y-4 p-6 pb-4">
        <div className="flex items-start justify-between gap-3">
          <Avatar
            className={cn(
              'h-16 w-16 rounded-[14px] ring-2',
              isAccent ? 'ring-[#9FD0FF]/60' : 'ring-[#DCE3EE]'
            )}
          >
            {avatarSrc && <AvatarImage src={avatarSrc} alt={name} />}
            <AvatarFallback
              className={cn(
                'rounded-[14px] text-lg font-semibold',
                isAccent
                  ? 'bg-white/15 text-white'
                  : 'bg-[#132542] text-[#9FD0FF]'
              )}
            >
              {avatarFallback}
            </AvatarFallback>
          </Avatar>

          {roleLabel && (
            <span
              className={cn(
                'inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.02em]',
                isAccent
                  ? 'border-[#9FD0FF]/45 bg-white/15 text-[#E0F2FE]'
                  : 'border-[#3B6EA5]/25 bg-[#EEF3F9] text-[#132542]'
              )}
            >
              {roleLabel}
            </span>
          )}
        </div>

        <div className="space-y-1">
          <h2
            className={cn(
              'font-editorial text-2xl leading-snug font-semibold tracking-[-0.015em]',
              isAccent ? 'text-white' : 'text-[#0F1B2D]'
            )}
          >
            {name}
          </h2>
          {location && (
            <p
              className={cn(
                'flex items-center gap-1.5 text-xs font-medium',
                isAccent ? 'text-[#BAE6FD]' : 'text-[#52627A]'
              )}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{location}</span>
            </p>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 px-6 pt-0 pb-5">
        <p
          className={cn(
            'text-sm leading-relaxed',
            isAccent ? 'text-white/90' : 'text-[#52627A]'
          )}
        >
          {bio?.trim()
            ? bio
            : 'Add a short biography in Personal Details to introduce yourself for external events.'}
        </p>
      </CardContent>

      <CardFooter
        className={cn(
          'mt-auto flex flex-wrap items-center gap-2 border-t px-6 py-4',
          isAccent
            ? 'border-white/15 bg-white/[0.06]'
            : 'border-[#DCE3EE] bg-[#F5F8FC]'
        )}
      >
        {socials.length > 0 ? (
          socials.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-label={item.label}
              onClick={(event) => event.stopPropagation()}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
                isAccent
                  ? 'border-white/25 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-[#9FD0FF]'
                  : 'border-[#DCE3EE] bg-white text-[#0F1B2D] hover:border-[#3B6EA5] hover:text-[#3B6EA5] focus-visible:outline-[#3B6EA5]'
              )}
            >
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center">
                {item.icon}
              </span>
              <span className="max-w-[180px] truncate">{item.label}</span>
            </a>
          ))
        ) : (
          <span
            className={cn(
              'text-xs',
              isAccent ? 'text-[#BAE6FD]' : 'text-[#52627A]'
            )}
          >
            Hover or tap card to preview theme reveal
          </span>
        )}
      </CardFooter>
    </Card>
  );
}

export interface AnimatedProfileCardProps {
  baseCard: ReactNode;
  overlayCard: ReactNode;
  className?: string;
}

/**
 * GSAP circular clip-path reveal profile card.
 * Tracks pointer position on hover/move, supports keyboard focus and mobile tap,
 * and respects `prefers-reduced-motion`.
 */
export function AnimatedProfileCard({
  baseCard,
  overlayCard,
  className,
}: AnimatedProfileCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  const { contextSafe } = useGSAP({ scope: containerRef });

  const isReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const animateClip = contextSafe(
    (xPct: number, yPct: number, open: boolean) => {
      const overlay = overlayRef.current;
      if (!overlay) return;
      const radius = open ? '155%' : '0%';
      const target = `circle(${radius} at ${xPct.toFixed(1)}% ${yPct.toFixed(1)}%)`;

      gsap.killTweensOf(overlay);
      if (isReducedMotion()) {
        gsap.set(overlay, { clipPath: target });
        return;
      }

      gsap.to(overlay, {
        clipPath: target,
        duration: open ? 0.58 : 0.44,
        ease: open ? 'power3.out' : 'power2.inOut',
      });
    }
  );

  const getPointerCoords = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return { xPct: 50, yPct: 50 };
    const rect = el.getBoundingClientRect();
    const xPct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const yPct = ((clientY - rect.top) / Math.max(1, rect.height)) * 100;
    return {
      xPct: Math.min(100, Math.max(0, xPct)),
      yPct: Math.min(100, Math.max(0, yPct)),
    };
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label="Interactive profile summary card"
      onPointerEnter={(event) => {
        if (event.pointerType === 'touch') return;
        const { xPct, yPct } = getPointerCoords(event.clientX, event.clientY);
        const overlay = overlayRef.current;
        if (overlay && !revealed) {
          gsap.set(overlay, {
            clipPath: `circle(0% at ${xPct.toFixed(1)}% ${yPct.toFixed(1)}%)`,
          });
        }
        setRevealed(true);
        animateClip(xPct, yPct, true);
      }}
      onPointerMove={(event) => {
        if (event.pointerType === 'touch' || !revealed) return;
        const { xPct, yPct } = getPointerCoords(event.clientX, event.clientY);
        const overlay = overlayRef.current;
        if (overlay) {
          gsap.to(overlay, {
            clipPath: `circle(155% at ${xPct.toFixed(1)}% ${yPct.toFixed(1)}%)`,
            duration: 0.25,
            overwrite: 'auto',
            ease: 'power2.out',
          });
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'touch') return;
        const { xPct, yPct } = getPointerCoords(event.clientX, event.clientY);
        setRevealed(false);
        animateClip(xPct, yPct, false);
      }}
      onClick={(event) => {
        // Ignore clicks on actual links inside the card footer
        if ((event.target as Element).closest('a, button')) return;
        const { xPct, yPct } = getPointerCoords(event.clientX, event.clientY);
        const next = !revealed;
        setRevealed(next);
        animateClip(xPct, yPct, next);
      }}
      onFocus={(event) => {
        if (event.target !== containerRef.current) return;
        setRevealed(true);
        animateClip(50, 50, true);
      }}
      onBlur={(event) => {
        if (containerRef.current?.contains(event.relatedTarget as Node)) return;
        setRevealed(false);
        animateClip(50, 50, false);
      }}
      className={cn(
        'relative w-full cursor-pointer rounded-[16px] select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9FD0FF]',
        className
      )}
    >
      {/* Base Card */}
      <div className="relative h-full w-full">{baseCard}</div>

      {/* Circular Clip-Path Accent Overlay Card */}
      <div
        ref={overlayRef}
        aria-hidden={!revealed}
        className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden rounded-[16px]"
        style={{ clipPath: 'circle(0% at 50% 50%)' }}
      >
        <div className={cn('h-full w-full', revealed && 'pointer-events-auto')}>
          {overlayCard}
        </div>
      </div>
    </div>
  );
}
