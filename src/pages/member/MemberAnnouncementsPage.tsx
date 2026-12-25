import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useParams } from 'react-router-dom';
import { Building2, Clock, Info, Megaphone, ShieldAlert } from 'lucide-react';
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
  getDemoClubAnnouncements,
  type DemoAnnouncement,
} from '@/data/memberDemoData';
import {
  getMemberActiveClub,
  getMemberAnnouncementsForClub,
} from '@/services/memberPortal';
import { formatIsoDate, formatTimeAgo } from '@/utils/permissions';

type AudienceFilter = 'All' | 'Members' | 'Public';

const GOOEY_NAV_ITEMS: GooeyNavItem[] = [
  { label: 'All Announcements' },
  { label: 'Members Only' },
  { label: 'Public Club' },
];

const FILTER_KEYS: AudienceFilter[] = ['All', 'Members', 'Public'];

const GOOEY_NAV_THEME_VARS = {
  '--gn-frame': '#FFFFFF',
  '--gn-frame-edge': '#DCE3EE',
  '--gn-frame-highlight': 'rgba(255, 255, 255, 0.9)',
  '--gn-frame-shadow':
    '0 1px 3px rgba(15, 27, 45, 0.06), 0 1px 2px rgba(15, 27, 45, 0.04)',
  '--gn-ink': '#0F1B2D',
  '--gn-muted': '#52627A',
} as CSSProperties;

function adaptMemberAnnouncementToCard(
  ann: DemoAnnouncement,
  clubName: string
): ExpandableCardItem {
  const Icon = ann.category === 'Notice' ? ShieldAlert : Megaphone;

  return {
    id: ann.id,
    title: ann.title,
    description: ann.content,
    imageSrc: ann.image,
    imageAlt: ann.title,
    imageAspectClass: 'aspect-[16/7]',
    ctaLabel: 'Read More',
    thumbnailFallback: (
      <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#DCE3EE] bg-[#EEF3F9] text-[#132542] sm:h-14 sm:w-14">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </span>
    ),
    badge: (
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant={ann.audience === 'Members' ? 'navy' : 'outline'}>
          {ann.audience === 'Members' ? 'Members Only' : 'Public'}
        </Badge>
        {ann.isDemo && <Badge variant="warning">Sample Data</Badge>}
      </div>
    ),
    imageBadges: ann.isDemo ? <Badge variant="ice">Sample Data</Badge> : undefined,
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
              <dd className="font-semibold text-[#0F1B2D]">
                {clubName} · {ann.authorName}
              </dd>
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
          {ann.isDemo
            ? 'Sample preview announcement'
            : `Audience: ${ann.audience === 'Members' ? `${clubName} Members` : 'Public'}`}
        </span>
        <Button type="button" variant="outline" size="sm" onClick={close}>
          Close
        </Button>
      </>
    ),
  };
}

/**
 * Club Member Announcements matching External User Dashboard:
 * - React Bits GooeyNav category filter
 * - Shared Aceternity UI ExpandableCardList
 * Strictly scoped to the selected club with clearly-labelled sample entries.
 */
export function MemberAnnouncementsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state } = usePlatform();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [clubId]);

  const filter = FILTER_KEYS[activeIndex] ?? 'All';

  const club = useMemo(
    () => getMemberActiveClub(state, clubId),
    [state, clubId]
  );

  const { announcements, hasDemoAnnouncements } = useMemo(() => {
    const real: DemoAnnouncement[] = getMemberAnnouncementsForClub(
      state,
      clubId
    ).map((a) => ({ ...a, isDemo: false }));
    if (real.length >= 4) {
      return { announcements: real, hasDemoAnnouncements: false };
    }
    const sup = getDemoClubAnnouncements(clubId).slice(0, 4 - real.length);
    return {
      announcements: [...real, ...sup],
      hasDemoAnnouncements: sup.length > 0,
    };
  }, [state, clubId]);

  const filtered = useMemo(
    () =>
      filter === 'All'
        ? announcements
        : announcements.filter((a) => a.audience === filter),
    [announcements, filter]
  );

  const cardItems = useMemo(
    () =>
      club
        ? filtered.map((ann) => adaptMemberAnnouncementToCard(ann, club.name))
        : [],
    [filtered, club]
  );

  if (!club) return null;

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Announcements"
        description={`Internal member notices and public updates published strictly for ${club.name}.`}
      />

      {hasDemoAnnouncements && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Notices marked{' '}
            <em>Sample Data</em> supplement real club announcements to
            demonstrate expandable reading cards.
          </p>
        </div>
      )}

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
          ariaLabel="Filter club announcements"
          style={GOOEY_NAV_THEME_VARS}
        />
      </div>

      {cardItems.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No announcements in this view"
          description={`When ${club.name} posts notices in this category, they will appear here.`}
        />
      ) : (
        <ExpandableCardList
          items={cardItems}
          ariaLabel={`${club.name} announcements`}
        />
      )}
    </ContentContainer>
  );
}
