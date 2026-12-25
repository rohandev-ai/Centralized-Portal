import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import {
  Award,
  Calendar,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { ClubEmblem } from '@/components/ClubEmblem';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePlatform } from '@/context/PlatformContext';
import { cn } from '@/lib/utils';
import {
  getApplicationStatusTone,
  type StudentClubView,
} from '@/services/studentPortal';
import { formatIsoDate, getEventLifecycle } from '@/utils/permissions';

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function shortClubTitle(name: string): string {
  const paren = name.indexOf('(');
  return paren > 0 ? name.slice(0, paren).trim() : name;
}

function StudentOrbitCardNode({
  item,
  cardWidth,
  cardHeight,
  isMobile,
  isHovered,
  counterRotate,
  target,
  onHover,
  onSelect,
}: {
  item: StudentClubView;
  cardWidth: number;
  cardHeight: number;
  isMobile: boolean;
  isHovered: boolean;
  counterRotate: MotionValue<number>;
  target: {
    x: number;
    y: number;
    rotation: number;
    scale: number;
    opacity: number;
    zIndex: number;
  };
  onHover: (item: StudentClubView | null) => void;
  onSelect: (item: StudentClubView) => void;
}) {
  const { club, inductionState, membership, application } = item;
  const hoverScale = isMobile
    ? Math.max(target.scale, 1.48)
    : Math.max(target.scale, 1.26);
  const isOpen = inductionState === 'Open';
  const catShort = club.category.split(' ')[0].toUpperCase();

  return (
    <motion.div
      animate={{ x: target.x, y: target.y, opacity: target.opacity }}
      transition={{ type: 'spring', stiffness: 42, damping: 16 }}
      onMouseEnter={() => onHover(item)}
      onMouseLeave={() => onHover(null)}
      style={{
        position: 'absolute',
        width: Math.max(cardWidth, cardHeight) + 8,
        height: Math.max(cardWidth, cardHeight) + 8,
        zIndex: isHovered ? 60 : target.zIndex,
      }}
      className="pointer-events-auto flex items-center justify-center"
    >
      <motion.div
        style={{ rotate: counterRotate }}
        className="flex items-center justify-center"
      >
        <motion.div
          role="button"
          tabIndex={0}
          aria-label={`Open ${club.name} profile`}
          onClick={() => onSelect(item)}
          onFocus={() => onHover(item)}
          onBlur={() => onHover(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(item);
            }
          }}
          animate={{
            scale: isHovered ? hoverScale : target.scale,
            rotate: target.rotation,
          }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          style={{ width: cardWidth, height: cardHeight }}
          className={cn(
            'relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-[#FAF9F6] text-left outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-[#922E32]',
            isHovered
              ? 'border-[#922E32] shadow-[0_22px_46px_rgba(16,17,22,0.3)]'
              : 'border-[#101116]/14 shadow-[0_10px_26px_rgba(16,17,22,0.11)]'
          )}
        >
          {/* Top Accent Bar */}
          <div className="h-[2px] w-full shrink-0 bg-gradient-to-r from-[#922E32] via-[#B83B3B] to-[#101116]" />

          {/* Rounded Emblem Area */}
          <div
            className={cn(
              'relative flex min-h-0 flex-1 items-center justify-center',
              isMobile ? 'p-1' : 'px-2.5 pt-2 pb-1'
            )}
          >
            <div
              className={cn(
                'flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#101116]',
                '[&_div]:h-full [&_div]:w-full [&_div]:rounded-xl [&_div]:border-0',
                isMobile ? '[&_svg]:h-4 [&_svg]:w-4' : '[&_svg]:h-7 [&_svg]:w-7'
              )}
            >
              <ClubEmblem
                kind={club.emblem}
                monogram={club.monogram}
                variant="light"
              />
            </div>

            {isOpen && !isHovered && (
              <span
                title="Inductions Open"
                className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 ring-1 ring-white sm:top-3 sm:right-3.5 sm:h-2.5 sm:w-2.5 sm:ring-2"
              />
            )}
          </div>

          {!isMobile && (
            <div className="shrink-0 px-2 pt-0.5 pb-2 text-center">
              <p className="truncate text-[11.5px] leading-tight font-bold tracking-[-0.01em] text-[#101116]">
                {shortClubTitle(club.name)}
              </p>
              <p
                className="mt-0.5 truncate text-[7.5px] font-semibold tracking-[0.04em] text-[#922E32] uppercase"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {catShort} · {club.foundedYear}
              </p>
            </div>
          )}

          {/* Dark Hover Details Overlay */}
          <motion.div
            initial={false}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={cn(
              'absolute inset-0 flex flex-col items-center justify-center bg-[#101116]/94 p-2.5 text-center backdrop-blur-[2px]',
              isHovered ? 'pointer-events-auto' : 'pointer-events-none'
            )}
          >
            <p className="line-clamp-2 text-[11px] leading-tight font-semibold text-white">
              {shortClubTitle(club.name)}
            </p>
            {!isMobile && (
              <p className="mt-1.5 line-clamp-3 text-[9px] leading-snug text-white/75">
                {club.shortIntro}
              </p>
            )}
            <span
              className="mt-2 inline-block border border-[#922E32] bg-[#922E32]/25 px-2 py-0.5 text-[7.5px] font-semibold tracking-[0.12em] text-[#FCA5A5] uppercase"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {membership
                ? 'Open Workspace'
                : application
                ? application.status
                : isOpen
                ? 'Apply / View'
                : 'View Profile'}
            </span>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

interface StudentOrbitalClubsProps {
  clubs: StudentClubView[];
  onApplyInduction?: (item: StudentClubView) => void;
}

/**
 * Independent Student Dashboard orbital club showcase implementing the
 * 3-phase scatter -> line -> circle counter-rotating ring choreography
 * with student-specific induction/application/workspace actions inside
 * the Club Profile dialog.
 */
export function StudentOrbitalClubs({
  clubs,
  onApplyInduction,
}: StudentOrbitalClubsProps) {
  const { state } = usePlatform();
  const [phase, setPhase] = useState<'scatter' | 'line' | 'circle'>('scatter');
  const [entered, setEntered] = useState(false);
  const [hovered, setHovered] = useState<StudentClubView | null>(null);
  const [selectedItem, setSelectedItem] = useState<StudentClubView | null>(null);
  const [size, setSize] = useState({ width: 1200, height: 800 });

  const containerRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);
  hoveredRef.current = Boolean(hovered);
  const insideRingRef = useRef(false);
  const pauseRadiusRef = useRef(560);

  const total = clubs.length;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    ro.observe(el);
    setSize({ width: el.offsetWidth || 1200, height: el.offsetHeight || 800 });
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const check = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (rect.top < vh * 0.96 && rect.bottom > 20) {
        setEntered(true);
        return true;
      }
      return false;
    };
    if (check()) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.02 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!entered) return;
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reduced) {
      setPhase('circle');
      return;
    }
    const t1 = window.setTimeout(() => setPhase('line'), 220);
    const t2 = window.setTimeout(() => setPhase('circle'), 1150);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [entered]);

  const innerRotate = useMotionValue(0);
  const outerRotate = useMotionValue(0);
  const innerCounter = useTransform(innerRotate, (v) => -v);
  const outerCounter = useTransform(outerRotate, (v) => -v);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      insideRingRef.current = Math.hypot(dx, dy) <= pauseRadiusRef.current;
    };
    const onLeave = () => {
      insideRingRef.current = false;
    };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'circle') return;
    const motionQuery = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    );
    let reduced = motionQuery?.matches ?? false;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
    };
    motionQuery?.addEventListener('change', onMotionChange);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (
        !reduced &&
        !hoveredRef.current &&
        !insideRingRef.current &&
        !document.hidden
      ) {
        innerRotate.set((innerRotate.get() + 7 * dt) % 360);
        outerRotate.set((outerRotate.get() - 4.8 * dt) % 360);
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      motionQuery?.removeEventListener('change', onMotionChange);
    };
  }, [phase, innerRotate, outerRotate]);

  const scatterPositions = useMemo(
    () =>
      clubs.map((_, i) => ({
        x: (seededNoise(i * 3.1 + 1) - 0.5) * 1400,
        y: (seededNoise(i * 5.7 + 2) - 0.5) * 900,
        rotation: (seededNoise(i * 7.3 + 3) - 0.5) * 160,
        scale: 0.6,
        opacity: 0,
        zIndex: 1,
      })),
    [clubs]
  );

  const isMobile = size.width < 768;
  const minDim = Math.min(size.width, size.height);
  const useTwoRings = total >= 8;
  const innerCount = useTwoRings ? Math.max(4, Math.round(total * 0.4)) : total;
  const outerCount = useTwoRings ? total - innerCount : 0;

  const cardWidth = useTwoRings
    ? isMobile
      ? Math.max(46, Math.round(minDim * 0.135))
      : Math.min(144, Math.max(96, Math.round(minDim * 0.145)))
    : isMobile
    ? Math.max(54, Math.round(minDim * 0.155))
    : Math.min(164, Math.max(104, Math.round(minDim * 0.155)));
  const cardHeight = Math.round(cardWidth * 1.1);
  const innerRadius = Math.round(useTwoRings ? minDim * 0.278 : minDim * 0.372);
  const outerRadius = Math.round(minDim * 0.425);
  pauseRadiusRef.current =
    (useTwoRings ? outerRadius : innerRadius) + cardHeight * 0.58 + 14;

  const hoveredIndex = hovered
    ? clubs.findIndex((c) => c.club.id === hovered.club.id)
    : -1;
  const hoveredRing =
    hoveredIndex < 0
      ? null
      : !useTwoRings || hoveredIndex < innerCount
      ? 'inner'
      : 'outer';

  const getTarget = (idx: number) => {
    if (phase === 'scatter') {
      return (
        scatterPositions[idx] ?? {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 0.6,
          opacity: 0,
          zIndex: 1,
        }
      );
    }
    if (phase === 'line') {
      const span = Math.min(size.width - 80, total * (cardWidth + 10));
      const step = total > 1 ? span / (total - 1) : 0;
      return {
        x: total > 1 ? idx * step - span / 2 : 0,
        y: 0,
        rotation: 0,
        scale: 1,
        opacity: 1,
        zIndex: 10 + idx,
      };
    }
    const isInner = !useTwoRings || idx < innerCount;
    const localIdx = isInner ? idx : idx - innerCount;
    const ringCount = isInner ? innerCount : outerCount;
    const radius = isInner ? innerRadius : outerRadius;
    const startDeg = isInner ? -90 : -90 + 180 / Math.max(1, ringCount);
    const rad =
      ((startDeg + (localIdx / Math.max(1, ringCount)) * 360) * Math.PI) / 180;
    return {
      x: Math.cos(rad) * radius,
      y: Math.sin(rad) * radius,
      rotation: 0,
      scale: 1,
      opacity: 1,
      zIndex: isInner ? 18 : 12,
    };
  };

  const innerEntries = clubs
    .map((item, idx) => ({ item, idx }))
    .filter(({ idx }) => !useTwoRings || idx < innerCount);
  const outerEntries = useTwoRings
    ? clubs
        .map((item, idx) => ({ item, idx }))
        .filter(({ idx }) => idx >= innerCount)
    : [];

  const clubEvents = useMemo(() => {
    if (!selectedItem) return [];
    return state.events
      .filter((e) => !e.archived && e.clubId === selectedItem.club.id)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [selectedItem, state.events]);

  return (
    <>
      <div className="relative h-[430px] w-full overflow-hidden border border-[#101116]/12 bg-[#F7F5F0] shadow-[0_14px_45px_rgba(16,17,22,0.08)] sm:h-[780px] lg:h-[940px] xl:h-[1020px]">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#922E32] via-[#B83B3B] to-[#101116]" />

        <div
          ref={containerRef}
          className="relative h-[calc(100%-3px)] w-full overflow-hidden bg-[#F7F5F0] text-[#101116]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(146, 46, 50, 0.06) 0%, rgba(247, 245, 240, 0) 64%)',
            }}
          />

          <div className="flex h-full w-full flex-col items-center justify-center">
            {phase === 'circle' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div
                  className="absolute rounded-full border border-dashed border-[#101116]/12"
                  style={{ width: innerRadius * 2, height: innerRadius * 2 }}
                />
                {useTwoRings && (
                  <div
                    className="absolute rounded-full border border-[#922E32]/16"
                    style={{ width: outerRadius * 2, height: outerRadius * 2 }}
                  />
                )}
              </div>
            )}

            <div className="pointer-events-none absolute top-1/2 z-10 flex max-w-[146px] -translate-y-1/2 flex-col items-center justify-center px-2 text-center sm:max-w-[340px] sm:px-4">
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={
                  phase === 'circle'
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: -8 }
                }
                transition={{ duration: 0.7 }}
                className="mb-1.5 text-[8px] font-semibold tracking-[0.16em] text-[#922E32] uppercase sm:mb-3 sm:text-xs sm:tracking-[0.22em]"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                <span className="sm:hidden">NITR · SAC</span>
                <span className="hidden sm:inline">
                  STUDENT ACTIVITY CENTRE · NIT ROURKELA
                </span>
              </motion.span>
              <motion.h3
                initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
                animate={
                  phase === 'circle'
                    ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                    : { opacity: 0, filter: 'blur(8px)' }
                }
                transition={{ duration: 0.8 }}
                className="text-lg leading-tight font-bold tracking-[-0.03em] text-[#101116] sm:text-5xl lg:text-6xl"
              >
                NITR CLUBS
              </motion.h3>
              <motion.p
                initial={{ opacity: 0 }}
                animate={phase === 'circle' ? { opacity: 0.75 } : { opacity: 0 }}
                transition={{ duration: 0.8, delay: 0.15 }}
                className="mt-1.5 text-[7.5px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase sm:mt-3.5 sm:text-[11px] sm:tracking-[0.16em]"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                <span className="sm:hidden">TAP ANY CLUB</span>
                <span className="hidden sm:inline">
                  HOVER TO EXPLORE · CLICK TO INSPECT &amp; APPLY
                </span>
              </motion.p>
            </div>

            <div className="relative flex h-full w-full items-center justify-center">
              {outerEntries.length > 0 && (
                <motion.div
                  style={{
                    rotate: outerRotate,
                    zIndex: hoveredRing === 'outer' ? 30 : 12,
                  }}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  {outerEntries.map(({ item, idx }) => (
                    <StudentOrbitCardNode
                      key={item.club.id}
                      item={item}
                      cardWidth={cardWidth}
                      cardHeight={cardHeight}
                      isMobile={isMobile}
                      isHovered={hovered?.club.id === item.club.id}
                      counterRotate={outerCounter}
                      target={getTarget(idx)}
                      onHover={setHovered}
                      onSelect={setSelectedItem}
                    />
                  ))}
                </motion.div>
              )}

              <motion.div
                style={{
                  rotate: innerRotate,
                  zIndex: hoveredRing === 'inner' ? 30 : 18,
                }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                {innerEntries.map(({ item, idx }) => (
                  <StudentOrbitCardNode
                    key={item.club.id}
                    item={item}
                    cardWidth={cardWidth}
                    cardHeight={cardHeight}
                    isMobile={isMobile}
                    isHovered={hovered?.club.id === item.club.id}
                    counterRotate={innerCounter}
                    target={getTarget(idx)}
                    onHover={setHovered}
                    onSelect={setSelectedItem}
                  />
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Student-Aware Club Profile Dialog */}
      <Dialog
        open={Boolean(selectedItem)}
        onOpenChange={(open) => {
          if (!open) setSelectedItem(null);
        }}
      >
        <DialogContent className="top-1/2 max-h-[88vh] max-w-2xl -translate-y-1/2 overflow-y-auto rounded-none border border-[#101116]/20 bg-white p-0">
          {selectedItem && (
            <>
              <div className="relative h-56 w-full overflow-hidden bg-[#101116]">
                <img
                  src={selectedItem.club.banner}
                  alt={selectedItem.club.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101116]/88 via-[#101116]/25 to-transparent" />
                <div className="absolute right-5 bottom-4 left-5 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p
                      className="text-[10px] font-semibold tracking-[0.18em] text-white/75 uppercase"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      Est. {selectedItem.club.foundedYear} ·{' '}
                      {selectedItem.club.category}
                    </p>
                    <DialogTitle className="mt-1 text-2xl font-semibold text-white">
                      {selectedItem.club.name}
                    </DialogTitle>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {selectedItem.membership && (
                      <Badge variant="ice">Approved Member</Badge>
                    )}
                    <span className="border border-white/25 bg-[#101116]/75 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-white uppercase backdrop-blur-xs">
                      Induction: {selectedItem.inductionState}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-6 p-6 text-[#101116]">
                <DialogDescription className="text-sm leading-relaxed text-[#374151]">
                  {selectedItem.club.fullDescription}
                </DialogDescription>

                <dl className="grid grid-cols-1 gap-3 border border-[#101116]/12 bg-[#F7F5F0] p-4 text-xs sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#922E32]" />
                    <div>
                      <dt className="text-[#6B7280]">Meeting Venue</dt>
                      <dd className="font-semibold text-[#101116]">
                        {selectedItem.club.meetingVenue}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#922E32]" />
                    <div className="min-w-0">
                      <dt className="text-[#6B7280]">Public Contact</dt>
                      <dd className="truncate font-semibold text-[#101116]">
                        {selectedItem.club.contactEmail}
                      </dd>
                    </div>
                  </div>
                </dl>

                {selectedItem.club.activities.length > 0 && (
                  <div>
                    <h4 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#922E32] uppercase">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Activities &amp; Areas of Work</span>
                    </h4>
                    <ul className="mt-2.5 grid grid-cols-1 gap-1.5 text-xs text-[#374151] sm:grid-cols-2">
                      {selectedItem.club.activities.map((act) => (
                        <li key={act} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#922E32]" />
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedItem.club.achievements.length > 0 && (
                  <div>
                    <h4 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#101116] uppercase">
                      <Award className="h-3.5 w-3.5 text-[#922E32]" />
                      <span>Highlights &amp; Achievements</span>
                    </h4>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-[#374151]">
                      {selectedItem.club.achievements.map((ach) => (
                        <li key={ach} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#101116]" />
                          <span>{ach}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedItem.club.notableEvents.length > 0 && (
                  <div>
                    <h4 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#101116] uppercase">
                      <Calendar className="h-3.5 w-3.5 text-[#922E32]" />
                      <span>Notable Events</span>
                    </h4>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {selectedItem.club.notableEvents.map((ev) => (
                        <span
                          key={ev}
                          className="border border-[#101116]/12 bg-[#F7F5F0] px-2.5 py-1 text-[11px] font-medium text-[#101116]"
                        >
                          {ev}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {clubEvents.length > 0 && (
                  <div>
                    <h4 className="text-[11px] font-semibold tracking-[0.16em] text-[#101116] uppercase">
                      Events by {shortClubTitle(selectedItem.club.name)}
                    </h4>
                    <div className="mt-2.5 space-y-2">
                      {clubEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className="flex items-center justify-between gap-3 border border-[#101116]/10 bg-[#FAF9F6] px-3.5 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#101116]">
                              {ev.title}
                            </p>
                            <p className="text-[#6B7280]">
                              {formatIsoDate(ev.date)} · {ev.venue}
                            </p>
                          </div>
                          <span className="shrink-0 text-[10px] font-semibold tracking-[0.08em] text-[#922E32] uppercase">
                            {getEventLifecycle(ev)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#101116]/10 pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={selectedItem.club.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[#101116]/18 bg-white px-3 py-1.5 text-[11px] font-medium text-[#101116] transition-colors hover:border-[#922E32] hover:text-[#922E32]"
                    >
                      <Instagram className="h-3.5 w-3.5" />
                      <span>Instagram</span>
                    </a>
                    <a
                      href={selectedItem.club.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[#101116]/18 bg-white px-3 py-1.5 text-[11px] font-medium text-[#101116] transition-colors hover:border-[#922E32] hover:text-[#922E32]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Official Website</span>
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {selectedItem.membership ? (
                      <Button asChild variant="navy" size="sm">
                        <Link
                          to={`/member/clubs/${selectedItem.club.id}`}
                          onClick={() => setSelectedItem(null)}
                        >
                          Open Club Workspace
                        </Link>
                      </Button>
                    ) : selectedItem.application ? (
                      <>
                        <Badge
                          variant={getApplicationStatusTone(
                            selectedItem.application.status
                          )}
                        >
                          {selectedItem.application.status}
                        </Badge>
                        <Button asChild variant="outline" size="sm">
                          <Link
                            to="/student/inductions"
                            onClick={() => setSelectedItem(null)}
                          >
                            View in Inductions
                          </Link>
                        </Button>
                      </>
                    ) : selectedItem.induction &&
                      selectedItem.inductionState === 'Open' &&
                      onApplyInduction ? (
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedItem;
                          setSelectedItem(null);
                          onApplyInduction(target);
                        }}
                        className="cursor-pointer bg-[#922E32] px-4 py-1.5 text-[11px] font-semibold tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#7A2428]"
                      >
                        Apply for Induction
                      </button>
                    ) : (
                      <Button asChild variant="outline" size="sm">
                        <Link
                          to="/student/inductions"
                          onClick={() => setSelectedItem(null)}
                        >
                          View Induction Status
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
