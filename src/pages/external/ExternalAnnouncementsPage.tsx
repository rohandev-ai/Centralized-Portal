import { useMemo, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Building2,
  Calendar,
  CheckCheck,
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePlatform } from '@/context/PlatformContext';
import {
  getExternalNotifications,
  getPublicEventAnnouncements,
} from '@/services/externalPortal';
import type {
  Announcement,
  NotificationItem,
  PlatformEvent,
} from '@/types/platform';
import { formatIsoDate, formatTimeAgo } from '@/utils/permissions';

type AnnouncementFilter = 'all' | 'campus' | 'events' | 'notices';

const EVENT_KEYWORDS =
  /\b(event|events|hackathon|workshop|fest|recital|debate|registration open|under events)\b/i;

function classifyPublicAnnouncement(
  ann: Announcement
): Exclude<AnnouncementFilter, 'all'> {
  if (ann.category === 'Notice') return 'notices';
  if (EVENT_KEYWORDS.test(`${ann.title} ${ann.content}`)) return 'events';
  return 'campus';
}

const GOOEY_NAV_ITEMS: GooeyNavItem[] = [
  { label: 'All Announcements' },
  { label: 'Campus Updates' },
  { label: 'Events' },
  { label: 'Important Notices' },
];

const FILTER_KEYS: AnnouncementFilter[] = [
  'all',
  'campus',
  'events',
  'notices',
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
  const Icon =
    ann.category === 'Notice'
      ? ShieldAlert
      : classifyPublicAnnouncement(ann) === 'events'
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
    badge: <Badge variant="outline">{ann.category}</Badge>,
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

function adaptUpdateToCard(
  item: NotificationItem,
  linkedEvent: PlatformEvent | null,
  onMarkRead: (id: string) => void,
  onOpenTarget: (item: NotificationItem) => void
): ExpandableCardItem {
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    imageSrc: linkedEvent?.poster,
    imageAlt: linkedEvent?.title ?? item.title,
    imageAspectClass: 'aspect-[16/7]',
    ctaLabel: 'Read More',
    cardClassName: !item.read ? 'bg-[#F5F8FC]' : 'bg-white',
    leadingIndicator: !item.read ? (
      <span
        aria-label="Unread"
        className="h-2 w-2 shrink-0 rounded-full bg-[#3B6EA5]"
      />
    ) : undefined,
    thumbnailFallback: (
      <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#DCE3EE] bg-[#EEF3F9] text-[#3B6EA5] sm:h-14 sm:w-14">
        <Bell className="h-5 w-5" strokeWidth={1.75} />
      </span>
    ),
    badge: !item.read ? <Badge variant="primary">New</Badge> : undefined,
    meta: (
      <span className="inline-flex items-center gap-1">
        <Clock className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
        {formatIsoDate(item.timestamp)} · {formatTimeAgo(item.timestamp)}
      </span>
    ),
    renderContent: () => (
      <div className="space-y-4">
        <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
          <div className="flex items-start gap-2">
            <Clock
              className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
              strokeWidth={1.75}
            />
            <div>
              <dt className="text-[#52627A]">Published</dt>
              <dd className="font-semibold text-[#0F1B2D]">
                {formatIsoDate(item.timestamp)} ({formatTimeAgo(item.timestamp)})
              </dd>
            </div>
          </div>
          {linkedEvent && (
            <div className="flex items-start gap-2">
              <Calendar
                className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
                strokeWidth={1.75}
              />
              <div>
                <dt className="text-[#52627A]">Related Event</dt>
                <dd className="font-semibold text-[#0F1B2D]">
                  {linkedEvent.title}
                </dd>
              </div>
            </div>
          )}
        </dl>

        <p className="text-sm leading-relaxed text-[#0F1B2D]">
          {item.description}
        </p>
      </div>
    ),
    renderFooter: ({ close }) => (
      <>
        <div className="flex flex-wrap items-center gap-2">
          {!item.read && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onMarkRead(item.id)}
            >
              Mark read
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            onClick={() => {
              onOpenTarget(item);
              close();
            }}
          >
            <span>Open</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Button>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={close}>
          Close
        </Button>
      </>
    ),
  };
}

export function ExternalAnnouncementsPage() {
  const {
    state,
    currentUser,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePlatform();
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);

  const activeFilter = FILTER_KEYS[activeIndex] ?? 'all';

  const announcements = useMemo(
    () => getPublicEventAnnouncements(state),
    [state]
  );

  const updates = useMemo(
    () => (currentUser ? getExternalNotifications(state, currentUser) : []),
    [state, currentUser]
  );

  const filteredAnnouncements = useMemo(() => {
    if (activeFilter === 'all') return announcements;
    return announcements.filter(
      (ann) => classifyPublicAnnouncement(ann) === activeFilter
    );
  }, [announcements, activeFilter]);

  const filteredUpdates = useMemo(() => {
    if (activeFilter === 'all' || activeFilter === 'events') return updates;
    return [];
  }, [updates, activeFilter]);

  const unreadCount = filteredUpdates.filter((n) => !n.read).length;

  const showMarkAll =
    (activeFilter === 'all' || activeFilter === 'events') && unreadCount > 0;

  const emptyConfig = {
    all: {
      icon: Megaphone,
      title: 'No announcements yet',
      description:
        'Official public notices and event updates will appear here when published.',
    },
    campus: {
      icon: Megaphone,
      title: 'No campus updates',
      description:
        'Institute and public society updates open to external visitors will appear here.',
    },
    events: {
      icon: Calendar,
      title: 'No event announcements',
      description:
        'Public event notices and updates about your registrations will appear here.',
    },
    notices: {
      icon: ShieldAlert,
      title: 'No important notices',
      description:
        'High-priority public notices for external participants will appear here when published.',
    },
  }[activeFilter];

  const announcementCards = useMemo(
    () => filteredAnnouncements.map(adaptAnnouncementToCard),
    [filteredAnnouncements]
  );

  const updateCards = useMemo(
    () =>
      filteredUpdates.map((item) => {
        const linkedEvent = item.eventId
          ? state.events.find((e) => e.id === item.eventId) ?? null
          : null;
        return adaptUpdateToCard(
          item,
          linkedEvent,
          markNotificationRead,
          (n) => {
            if (!n.read) markNotificationRead(n.id);
            navigate(n.targetRoute);
          }
        );
      }),
    [filteredUpdates, state.events, markNotificationRead, navigate]
  );

  const hasResults = announcementCards.length > 0 || updateCards.length > 0;

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="External User Portal"
        title="Announcements"
        description="Read public campus announcements and event updates relevant to external participants."
        actions={
          showMarkAll ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={markAllNotificationsRead}
            >
              <CheckCheck className="h-4 w-4" strokeWidth={1.75} />
              <span>Mark all read ({unreadCount})</span>
            </Button>
          ) : undefined
        }
      />

      {/* Animated Category Navigation (React Bits Gooey Nav) */}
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
          ariaLabel="Filter announcements by category"
          style={GOOEY_NAV_THEME_VARS}
        />
      </div>

      {!hasResults ? (
        <EmptyState
          icon={emptyConfig.icon}
          title={emptyConfig.title}
          description={emptyConfig.description}
        />
      ) : (
        <div className="space-y-6">
          {announcementCards.length > 0 && (
            <section aria-label="Public announcements" className="space-y-3">
              {activeFilter === 'all' && updateCards.length > 0 && (
                <h2 className="text-xs font-semibold tracking-[0.12em] text-[#52627A] uppercase">
                  Public Announcements ({announcementCards.length})
                </h2>
              )}
              <ExpandableCardList
                items={announcementCards}
                ariaLabel="Public announcements"
              />
            </section>
          )}

          {updateCards.length > 0 && (
            <section aria-label="Event updates" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-[#52627A] uppercase">
                  <Bell
                    className="h-3.5 w-3.5 text-[#3B6EA5]"
                    strokeWidth={1.75}
                  />
                  <span>
                    Your Event Updates ({updateCards.length})
                    {unreadCount > 0 ? ` · ${unreadCount} unread` : ''}
                  </span>
                </h2>
              </div>

              <ExpandableCardList
                items={updateCards}
                ariaLabel="Event updates"
              />
            </section>
          )}
        </div>
      )}
    </ContentContainer>
  );
}
