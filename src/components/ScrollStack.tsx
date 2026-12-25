import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export interface ScrollStackItemProps {
  children: ReactNode;
  itemClassName?: string;
}

export function ScrollStackItem({
  children,
  itemClassName = '',
}: ScrollStackItemProps) {
  return (
    <div
      className={`scroll-stack-card relative w-full origin-top will-change-transform ${itemClassName}`.trim()}
      style={{ backfaceVisibility: 'hidden', transform: 'translate3d(0,0,0)' }}
    >
      {children}
    </div>
  );
}

export interface ScrollStackProps {
  children: ReactNode;
  className?: string;
  /** Vertical gap (px) between unstacked cards in normal scroll flow. */
  itemDistance?: number;
  /** Per-card scale decrement as deeper cards sit underneath. */
  itemScale?: number;
  /** Vertical peek offset (px) between stacked cards. */
  itemStackDistance?: number;
  /** Top pin threshold as percentage (e.g. "16%") or px number. */
  stackPosition?: string | number;
  /** Minimum scale floor for the deepest stacked card. */
  baseScale?: number;
  /** Subtle rotation (deg) applied to covered cards for depth. */
  rotationAmount?: number;
  /** Subtle blur (px) applied to covered cards on desktop viewports. */
  blurAmount?: number;
  /** Fires once when all cards reach the stacked state. */
  onStackComplete?: () => void;
}

function parsePosition(value: string | number, containerHeight: number): number {
  if (typeof value === 'string' && value.includes('%')) {
    return (parseFloat(value) / 100) * containerHeight;
  }
  const n = typeof value === 'number' ? value : parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/**
 * React Bits Scroll Stack implementation using native window scrolling,
 * cached layout offsets, and GPU-accelerated `translate3d` / `scale` /
 * `rotate` / `blur` depth stacking (no Lenis dependency or scroll hijacking).
 * Automatically falls back to a clean static vertical list when
 * `prefers-reduced-motion: reduce` is active.
 */
export function ScrollStack({
  children,
  className = '',
  itemDistance = 88,
  itemScale = 0.032,
  itemStackDistance = 26,
  stackPosition = '18%',
  baseScale = 0.88,
  rotationAmount = 0.8,
  blurAmount = 1.4,
  onStackComplete,
}: ScrollStackProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLElement[]>([]);
  const baseOffsetsRef = useRef<number[]>([]);
  const endOffsetRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const stackCompletedRef = useRef(false);

  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const measureOffsets = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const cards = Array.from(
      container.querySelectorAll<HTMLElement>('.scroll-stack-card')
    );
    cardsRef.current = cards;

    // Temporarily clear transforms so offsets reflect natural layout positions
    const prevTransforms = cards.map((c) => c.style.transform);
    cards.forEach((c) => {
      c.style.transform = 'none';
    });

    const scrollY = window.scrollY;
    baseOffsetsRef.current = cards.map(
      (c) => c.getBoundingClientRect().top + scrollY
    );
    endOffsetRef.current = endRef.current
      ? endRef.current.getBoundingClientRect().top + scrollY
      : 0;

    cards.forEach((c, i) => {
      c.style.transform = prevTransforms[i];
    });
  }, []);

  const updateTransforms = useCallback(() => {
    if (reducedMotion) return;
    const cards = cardsRef.current;
    if (!cards.length) return;

    const scrollTop = window.scrollY;
    const vh = window.innerHeight;
    const isNarrow = window.innerWidth < 640;

    const effStackDistance = isNarrow
      ? Math.min(14, itemStackDistance)
      : itemStackDistance;
    const effRotation = isNarrow ? 0 : rotationAmount;
    const effBlur = isNarrow ? 0 : blurAmount;

    const stackPinPx = parsePosition(stackPosition, vh);
    const scaleEndPx = parsePosition('10%', vh);
    const endOffset = endOffsetRef.current;
    const pinReleaseBase = Math.max(0, endOffset - vh * 0.62);

    let allStacked = true;

    for (let i = 0; i < cards.length; i += 1) {
      const card = cards[i];
      const baseTop = baseOffsetsRef.current[i] ?? 0;
      const pinStart = baseTop - stackPinPx - i * effStackDistance;
      const pinEnd = Math.max(pinStart + 1, pinReleaseBase);

      // Compute depth ratio based on how many subsequent cards have reached their pin spot
      let coverDepth = 0;
      for (let j = i + 1; j < cards.length; j += 1) {
        const nextTop = baseOffsetsRef.current[j] ?? 0;
        const nextStart = nextTop - vh * 0.72;
        const nextEnd = nextTop - stackPinPx - j * effStackDistance;
        const span = Math.max(1, nextEnd - Math.min(nextStart, nextEnd - 1));
        coverDepth += clamp01((scrollTop - nextStart) / span);
      }

      const scaleProgress = clamp01(
        (scrollTop - (baseTop - stackPinPx)) /
          Math.max(1, vh * 0.5 + (stackPinPx - scaleEndPx))
      );
      const depthFactor = Math.max(scaleProgress * 0.25, coverDepth);
      const targetScale = Math.max(
        baseScale,
        1 - Math.min(depthFactor, cards.length - 1) * itemScale
      );

      let translateY = 0;
      if (scrollTop >= pinStart && scrollTop <= pinEnd) {
        translateY = scrollTop - baseTop + stackPinPx + i * effStackDistance;
      } else if (scrollTop > pinEnd) {
        translateY = pinEnd - baseTop + stackPinPx + i * effStackDistance;
      }

      if (scrollTop < pinStart) {
        allStacked = false;
      }

      const rotation =
        effRotation > 0
          ? (i % 2 === 0 ? -1 : 1) * Math.min(depthFactor, 2) * effRotation
          : 0;
      const blur = effBlur > 0 ? Math.min(coverDepth, 2.5) * effBlur : 0;

      card.style.zIndex = String(i + 1);
      card.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${targetScale.toFixed(3)})${
        rotation !== 0 ? ` rotate(${rotation.toFixed(2)}deg)` : ''
      }`;
      if (effBlur > 0) {
        card.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none';
      } else {
        card.style.filter = 'none';
      }
    }

    if (allStacked && !stackCompletedRef.current) {
      stackCompletedRef.current = true;
      onStackComplete?.();
    } else if (!allStacked && stackCompletedRef.current) {
      stackCompletedRef.current = false;
    }
  }, [
    reducedMotion,
    itemScale,
    itemStackDistance,
    stackPosition,
    baseScale,
    rotationAmount,
    blurAmount,
    onStackComplete,
  ]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (reducedMotion) {
      const cards = Array.from(
        container.querySelectorAll<HTMLElement>('.scroll-stack-card')
      );
      cards.forEach((c) => {
        c.style.transform = 'none';
        c.style.filter = 'none';
        c.style.zIndex = 'auto';
      });
      return;
    }

    measureOffsets();
    updateTransforms();

    const scheduleUpdate = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        updateTransforms();
      });
    };

    const handleResize = () => {
      measureOffsets();
      scheduleUpdate();
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', handleResize);

    const observer = new ResizeObserver(() => {
      measureOffsets();
      scheduleUpdate();
    });
    observer.observe(container);

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [reducedMotion, measureOffsets, updateTransforms, children]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${className}`.trim()}
    >
      <div
        className="flex flex-col items-stretch"
        style={{
          gap: reducedMotion ? '24px' : `${itemDistance}px`,
          paddingBottom: reducedMotion ? '24px' : '22vh',
        }}
      >
        {children}
      </div>
      <div ref={endRef} aria-hidden="true" className="h-4 w-full" />
    </div>
  );
}

export default ScrollStack;
