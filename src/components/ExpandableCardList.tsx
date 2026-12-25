import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useOutsideClick } from '@/hooks/use-outside-click';
import { cn } from '@/lib/utils';

export interface ExpandableCardItem {
  id: string;
  title: string;
  description: string;
  /** Optional subtitle/meta line displayed below description in collapsed row. */
  meta?: ReactNode;
  /** Optional status or category badge displayed alongside the CTA in collapsed & expanded views. */
  badge?: ReactNode;
  /** Optional overlay badges rendered over the expanded hero image. */
  imageBadges?: ReactNode;
  /** Real image URL when supported by existing data. Omit to avoid invented imagery. */
  imageSrc?: string;
  imageAlt?: string;
  /** Optional compact thumbnail fallback rendered when imageSrc is absent. */
  thumbnailFallback?: ReactNode;
  /** Visual style hint for the expanded image container height. */
  imageAspectClass?: string;
  /** Pill action label adapted from the Aceternity demo's "Play" button. */
  ctaLabel: string;
  /** Optional visual indicator before the title in collapsed view (e.g., unread dot). */
  leadingIndicator?: ReactNode;
  /** Additional subtle class applied to the collapsed card surface. */
  cardClassName?: string;
  /** Optional expanded header action rendered on the right side (defaults to badge when omitted). */
  expandedHeaderRight?: ReactNode;
  /** Expanded body content. */
  renderContent: (helpers: { close: () => void }) => ReactNode;
  /** Optional sticky footer bar inside the expanded modal. */
  renderFooter?: (helpers: { close: () => void }) => ReactNode;
}

export interface ExpandableCardListProps {
  items: ExpandableCardItem[];
  /** Accessible label for the list container. */
  ariaLabel?: string;
  /** Optional callback fired when a card expands. */
  onExpand?: (item: ExpandableCardItem) => void;
  /** Optional callback fired when a card closes. */
  onClose?: (item: ExpandableCardItem) => void;
  className?: string;
}

const TRANSITION = {
  duration: 0.24,
  ease: [0.22, 1, 0.36, 1] as const,
};

/**
 * Reusable Aceternity UI Expandable Card Standard component adapted to
 * the University Editorial palette using framer-motion and useOutsideClick.
 */
export function ExpandableCardList({
  items,
  ariaLabel,
  onExpand,
  onClose,
  className,
}: ExpandableCardListProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const ns = useId();

  const active = activeId
    ? items.find((item) => item.id === activeId) ?? null
    : null;

  const closeActive = () => {
    if (active) {
      onClose?.(active);
    }
    setActiveId(null);
  };

  useEffect(() => {
    if (!active) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose?.(active);
        setActiveId(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active, onClose]);

  useOutsideClick(modalRef, () => {
    if (active) {
      closeActive();
    }
  });

  // Clear active state if the currently expanded card disappears due to filter change
  useEffect(() => {
    if (activeId && !items.some((item) => item.id === activeId)) {
      setActiveId(null);
    }
  }, [activeId, items]);

  const handleOpen = (item: ExpandableCardItem) => {
    setActiveId(item.id);
    onExpand?.(item);
  };

  const handleCardKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>,
    item: ExpandableCardItem
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOpen(item);
    }
  };

  return (
    <>
      {/* Background Overlay */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-[#060D1A]/55 backdrop-blur-[1px]"
          />
        )}
      </AnimatePresence>

      {/* Expanded Card Modal */}
      <AnimatePresence>
        {active && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
            className="fixed inset-0 z-50 grid place-items-center p-4 sm:p-6"
          >
            <motion.div
              ref={modalRef}
              layoutId={`exp-card-${active.id}-${ns}`}
              transition={TRANSITION}
              className="relative flex max-h-[88vh] w-full max-w-[580px] flex-col overflow-hidden rounded-[16px] border border-[#DCE3EE] bg-white text-[#0F1B2D] shadow-[0_20px_52px_-12px_rgba(6,13,26,0.38)]"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={closeActive}
                aria-label="Close expanded card"
                className={cn(
                  'absolute top-3 right-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-2',
                  active.imageSrc
                    ? 'border-white/25 bg-[#060D1A]/70 text-white hover:bg-[#060D1A] focus-visible:outline-[#9FD0FF]'
                    : 'border-[#DCE3EE] bg-white text-[#0F1B2D] hover:bg-[#EEF3F9] focus-visible:outline-[#3B6EA5]'
                )}
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>

              {/* Hero Image (only when real image data exists) */}
              {active.imageSrc && (
                <motion.div
                  layoutId={`exp-image-${active.id}-${ns}`}
                  transition={TRANSITION}
                  className={cn(
                    'relative w-full shrink-0 overflow-hidden bg-[#132542]',
                    active.imageAspectClass ?? 'aspect-[16/8]'
                  )}
                >
                  <img
                    src={active.imageSrc}
                    alt={active.imageAlt ?? active.title}
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/75 via-[#060D1A]/15 to-transparent" />
                  {active.imageBadges && (
                    <div className="absolute right-4 bottom-3 left-4 flex flex-wrap items-center gap-1.5">
                      {active.imageBadges}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Expanded Header Row */}
              <div
                className={cn(
                  'flex shrink-0 flex-wrap items-start justify-between gap-3 border-b border-[#DCE3EE] px-5 py-4 sm:px-6',
                  !active.imageSrc && 'bg-[#F5F8FC] pr-14'
                )}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  {!active.imageSrc && active.thumbnailFallback && (
                    <motion.div
                      layoutId={`exp-image-${active.id}-${ns}`}
                      transition={TRANSITION}
                      className="shrink-0"
                    >
                      {active.thumbnailFallback}
                    </motion.div>
                  )}
                  <div className="min-w-0 flex-1">
                    <motion.h2
                      layoutId={`exp-title-${active.id}-${ns}`}
                      transition={TRANSITION}
                      className="font-editorial text-xl leading-snug font-semibold text-[#0F1B2D] sm:text-[22px]"
                    >
                      {active.title}
                    </motion.h2>
                    <motion.p
                      layoutId={`exp-desc-${active.id}-${ns}`}
                      transition={TRANSITION}
                      className="mt-1 text-xs font-medium text-[#52627A]"
                    >
                      {active.description}
                    </motion.p>
                  </div>
                </div>

                <motion.div
                  layoutId={`exp-action-${active.id}-${ns}`}
                  transition={TRANSITION}
                  className="shrink-0"
                >
                  {active.expandedHeaderRight ?? active.badge}
                </motion.div>
              </div>

              {/* Scrollable Content */}
              <motion.div
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 text-sm leading-relaxed text-[#52627A] sm:px-6"
              >
                {active.renderContent({ close: closeActive })}
              </motion.div>

              {/* Optional Footer Actions */}
              {active.renderFooter && (
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#DCE3EE] bg-[#F5F8FC] px-5 py-3.5 sm:px-6">
                  {active.renderFooter({ close: closeActive })}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Collapsed Card List (Aceternity Standard Layout) */}
      <ul
        aria-label={ariaLabel}
        className={cn('space-y-3', className)}
      >
        {items.map((item) => (
          <li key={item.id}>
            <motion.div
              role="button"
              tabIndex={0}
              aria-haspopup="dialog"
              aria-expanded={activeId === item.id}
              layoutId={`exp-card-${item.id}-${ns}`}
              transition={TRANSITION}
              onClick={() => handleOpen(item)}
              onKeyDown={(event) => handleCardKeyDown(event, item)}
              className={cn(
                'group flex w-full cursor-pointer flex-col gap-3 rounded-[12px] border border-[#DCE3EE] bg-white p-3.5 text-left shadow-[0_1px_2px_rgba(15,27,45,0.04)] transition-colors hover:border-[#3B6EA5]/50 hover:bg-[#F5F8FC]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6EA5] sm:flex-row sm:items-center sm:justify-between sm:p-4',
                item.cardClassName
              )}
            >
              {/* Left Thumbnail + Title & Description */}
              <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
                {item.imageSrc ? (
                  <motion.div
                    layoutId={`exp-image-${item.id}-${ns}`}
                    transition={TRANSITION}
                    className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-[#132542] sm:h-16 sm:w-20"
                  >
                    <img
                      src={item.imageSrc}
                      alt={item.imageAlt ?? item.title}
                      className="h-full w-full object-cover object-center"
                    />
                  </motion.div>
                ) : item.thumbnailFallback ? (
                  <motion.div
                    layoutId={`exp-image-${item.id}-${ns}`}
                    transition={TRANSITION}
                    className="shrink-0"
                  >
                    {item.thumbnailFallback}
                  </motion.div>
                ) : null}

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex min-w-0 items-center gap-2">
                    {item.leadingIndicator}
                    <motion.h3
                      layoutId={`exp-title-${item.id}-${ns}`}
                      transition={TRANSITION}
                      className="truncate text-sm font-semibold text-[#0F1B2D] transition-colors group-hover:text-[#3B6EA5] sm:text-[15px]"
                    >
                      {item.title}
                    </motion.h3>
                  </div>
                  <motion.p
                    layoutId={`exp-desc-${item.id}-${ns}`}
                    transition={TRANSITION}
                    className="line-clamp-1 text-xs text-[#52627A]"
                  >
                    {item.description}
                  </motion.p>
                  {item.meta && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#52627A]">
                      {item.meta}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Badge + Play-style Pill CTA */}
              <div className="flex shrink-0 items-center justify-between gap-2.5 border-t border-[#DCE3EE] pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
                {item.badge}
                <motion.span
                  layoutId={`exp-action-${item.id}-${ns}`}
                  transition={TRANSITION}
                  className="inline-flex shrink-0 items-center justify-center rounded-full border border-[#DCE3EE] bg-[#EEF3F9] px-4 py-1.5 text-xs font-semibold text-[#132542] transition-colors group-hover:border-[#132542] group-hover:bg-[#132542] group-hover:text-white"
                >
                  {item.ctaLabel}
                </motion.span>
              </div>
            </motion.div>
          </li>
        ))}
      </ul>
    </>
  );
}
