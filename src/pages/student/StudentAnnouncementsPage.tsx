import { useMemo, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Calendar,
  ClipboardList,
  Clock,
  Megaphone,
  ShieldAlert,
} from 'lucide-react';
import {
  ExpandableCardList,
  type ExpandableCardItem,
} from '@/components/ExpandableCardList';
import { GooeyNav, type GooeyNavItem } from '@/components/GooeyNav';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
import { REVEAL_TRANSITION } from '@/components/motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePlatform } from '@/context/PlatformContext';
import { getStudentVisibleAnnouncements } from '@/services/studentPortal';
import type { Announcement } from '@/types/platform';
import { formatIsoDate, formatTimeAgo } from '@/utils/permissions';

type AnnouncementFilter = 'all' | 'institute' | 'events' | 'inductions' | 'clubs';

const INDUCTION_KEYWORDS = /\b(induction|inductions|recruit|recruitment|audition|apply|application)\b/i;
const EVENT_KEYWORDS = /\b(event|events|hackathon|workshop|fest|recital|debate|registration open)\b/i;

function classifyStudentAnnouncement(
  ann: Announcement
): Exclude<AnnouncementFilter, 'all'> {
  const text = `${ann.title} ${ann.content}`;
  if (ann.category === 'College' || ann.category === 'Notice') return 'institute';
  if (INDUCTION_KEYWORDS.test(text)) return 'inductions';
  if (EVENT_KEYWORDS.test(text)) return 'events';
  return 'clubs';
}

const GOOEY_NAV_ITEMS: GooeyNavItem[] = [
  { label: 'All Announcements' },
  { label: 'Institute' },
  { label: 'Events' },
  { label: 'Inductions' },
  { label: 'Club Notices' },
];

const FILTER_KEYS: AnnouncementFilter[] = [
  'all',
  'institute',
  'events',
  'inductions',
  'clubs',
];

const GOOEY_NAV_THEME_VARS = {
  '--gn-frame': '#FFFFFF',
  '--gn-frame-edge': '#DCE3EE',
  '--gn-frame-highlight': 'rgba(255, 255, 255, 0.9)',
  '--gn-frame-shadow':
    '0 1px 3px rgba(15, 27, 45, 0.06), 0 1px 2px rgba(15, 27, 45, 0.04)',
  '--gn-ink': '#0F1B2D',
  '--gn-muted': '#52627A',
} as CSSProperties;

function adaptAnnouncementToCard(ann: Announcement): ExpandableCardItem {
  const bucket = classifyStudentAnnouncement(ann);
  const Icon =
    ann.category === 'Notice'
      ? ShieldAlert
      : bucket === 'inductions'
      ? ClipboardList
      : bucket === 'events'
      ? Calendar
      : Megaphone;

  return {
    id: ann.id,
    title: ann.title,
    description: ann.content,
    ctaLabel: 'Read More',
    thumbnailFallback: (
      <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#DCE3EE] bg-[#EEF3F9] text-[#132542] sm:h-14 sm:w-14">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </span>
    ),
    badge: (
      <Badge variant={ann.category === 'College' ? 'navy' : 'outline'}>
        {ann.category}
      </Badge>
    ),
    meta: (
      <>
        <span className="inline-flex items-center gap-1 font-medium text-[#0F1B2D]/80">
          <Building2 className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
          {ann.authorName}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
          {formatIsoDate(ann.publishedAt)} · {formatTimeAgo(ann.publishedAt)}
        </span>
      </>
    ),
    renderContent: () => (
      <div className="space-y-4">
        <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
          <div className="flex items-start gap-2">
            <Building2
              className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
              strokeWidth={1.75}
            />
            <div>
              <dt className="text-[#52627A]">Published By</dt>
              <dd className="font-semibold text-[#0F1B2D]">{ann.authorName}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Clock
              className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
              strokeWidth={1.75}
            />
            <div>
              <dt className="text-[#52627A]">Published Date</dt>
              <dd className="font-semibold text-[#0F1B2D]">
                {formatIsoDate(ann.publishedAt)} ({formatTimeAgo(ann.publishedAt)})
              </dd>
            </div>
          </div>
        </dl>

        <div className="text-sm leading-relaxed text-[#0F1B2D]">
          <p>{ann.content}</p>
        </div>
      </div>
    ),
    renderFooter: ({ close }) => (
      <>
        <span className="text-xs text-[#52627A]">
          Audience: {ann.audience}
        </span>
        <Button type="button" variant="outline" size="sm" onClick={close}>
          Close
        </Button>
      </>
    ),
  };
}

/**
 * Student Announcements page reusing the exact Aceternity UI ExpandableCardList
 * and React Bits GooeyNav filter from External User Announcements.
 * Strictly excludes private Members-only club announcements.
 */
export function StudentAnnouncementsPage() {
  const { state } = usePlatform();
  const [activeIndex, setActiveIndex] = useState(0);

  const activeFilter = FILTER_KEYS[activeIndex] ?? 'all';

  const announcements = useMemo(
    () => getStudentVisibleAnnouncements(state),
    [state]
  );

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return announcements;
    return announcements.filter(
      (ann) => classifyStudentAnnouncement(ann) === activeFilter
    );
  }, [announcements, activeFilter]);

  const cardItems = useMemo(
    () => filtered.map(adaptAnnouncementToCard),
    [filtered]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={REVEAL_TRANSITION}
    >
      <ContentContainer className="space-y-6">
        <PageHeader
          eyebrow="Student Portal"
          title="Announcements"
          description="Official institute notices, public club updates, induction announcements, and campus event notices. Private members-only club updates remain hidden."
        />

        {/* Animated Category Filter (React Bits Gooey Nav) */}
        <div className="-my-2 w-full overflow-x-clip py-2">
          <GooeyNav
            items={GOOEY_NAV_ITEMS}
            activeIndex={activeIndex}
            onChange={(index) => setActiveIndex(index)}
            theme="light"
            color="#132542"
            activeTextColor="#FFFFFF"
            colors={['#3B6EA5', '#132542', '#9FD0FF']}
            size="sm"
            frame
            animationTime={520}
            particleCount={12}
            timeVariance={220}
            spread={42}
            gooeyness={0.5}
            wobble={0.35}
            ariaLabel="Filter student announcements by category"
            style={GOOEY_NAV_THEME_VARS}
          />
        </div>

        {cardItems.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title="No announcements in this category"
            description="Select another category above to view all public campus and club notices."
          />
        ) : (
          <ExpandableCardList
            items={cardItems}
            ariaLabel="Student announcements"
          />
        )}
      </ContentContainer>
    </motion.div>
  );
}
