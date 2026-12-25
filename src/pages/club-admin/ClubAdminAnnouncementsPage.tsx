import { useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { Archive, Building2, Clock, Edit3, Info, Megaphone, Plus, ShieldAlert } from 'lucide-react';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePlatform } from '@/context/PlatformContext';
import { getSampleClubAnnouncements } from '@/data/clubAdminDemoData';
import { getClubById } from '@/services/clubAdminPortal';
import type { Announcement } from '@/types/platform';
import { formatIsoDate, formatTimeAgo } from '@/utils/permissions';

type AnnFilter = 'All' | 'Members' | 'Public' | 'Drafts';

const GOOEY_ITEMS: GooeyNavItem[] = [
  { label: 'All Published' },
  { label: 'Members Only' },
  { label: 'Public Club' },
  { label: 'Drafts' },
];
const FILTER_KEYS: AnnFilter[] = ['All', 'Members', 'Public', 'Drafts'];
const GOOEY_VARS = {
  '--gn-frame': '#FFFFFF',
  '--gn-frame-edge': '#DCE3EE',
  '--gn-frame-highlight': 'rgba(255,255,255,0.9)',
  '--gn-frame-shadow': '0 1px 3px rgba(15,27,45,0.06)',
  '--gn-ink': '#0F1B2D',
  '--gn-muted': '#52627A',
} as CSSProperties;

interface DraftAnn {
  id: string;
  title: string;
  content: string;
  audience: 'Public' | 'Members';
  savedAt: string;
}

interface DisplayAnnouncement extends Announcement {
  image?: string;
  isDemo?: boolean;
}

export function ClubAdminAnnouncementsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, createAnnouncement, updateAnnouncement } = usePlatform();

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const [demoEdits, setDemoEdits] = useState<Record<string, Partial<DisplayAnnouncement>>>({});
  const [hiddenDemoIds, setHiddenDemoIds] = useState<string[]>([]);

  const { published, hasDemoAnnouncements } = useMemo<{
    published: DisplayAnnouncement[];
    hasDemoAnnouncements: boolean;
  }>(() => {
    const real: DisplayAnnouncement[] = state.announcements
      .filter((a) => a.clubId === clubId && !a.archived)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .map((a) => ({ ...a, isDemo: false }));
    if (real.length >= 4) return { published: real, hasDemoAnnouncements: false };
    const sup: DisplayAnnouncement[] = getSampleClubAnnouncements(clubId)
      .filter((s) => !hiddenDemoIds.includes(s.id))
      .slice(0, 4 - real.length)
      .map((s) => ({ ...s, ...demoEdits[s.id] }));
    return {
      published: [...real, ...sup].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
      hasDemoAnnouncements: sup.length > 0,
    };
  }, [state.announcements, clubId, hiddenDemoIds, demoEdits]);

  const [drafts, setDrafts] = useState<DraftAnn[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [editing, setEditing] = useState<DisplayAnnouncement | 'new' | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState<'Public' | 'Members'>('Members');
  const [feedback, setFeedback] = useState('');

  const filter = FILTER_KEYS[activeIndex] ?? 'All';

  const openEditor = (target: DisplayAnnouncement | 'new') => {
    setEditing(target);
    if (target === 'new') {
      setTitle('');
      setContent('');
      setAudience('Members');
    } else {
      setTitle(target.title);
      setContent(target.content);
      setAudience(target.audience);
    }
  };

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const cards = useMemo<ExpandableCardItem[]>(() => {
    if (!club) return [];
    if (filter === 'Drafts') {
      return drafts.map((d) => ({
        id: d.id,
        title: d.title,
        description: d.content,
        ctaLabel: 'Read More',
        thumbnailFallback: (
          <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] text-[#52627A] sm:h-14 sm:w-14">
            <Megaphone className="h-5 w-5" strokeWidth={1.75} />
          </span>
        ),
        badge: <Badge variant="warning">Draft</Badge>,
        meta: (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 text-[#3B6EA5]" />
            Saved {formatTimeAgo(d.savedAt)}
          </span>
        ),
        renderContent: () => (
          <p className="text-sm leading-relaxed text-[#0F1B2D]">{d.content}</p>
        ),
        renderFooter: ({ close }) => (
          <>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                const res = createAnnouncement({
                  clubId,
                  title: d.title,
                  content: d.content,
                  category: 'Club',
                  audience: d.audience,
                });
                if (res.ok) setDrafts((p) => p.filter((x) => x.id !== d.id));
                notify(res.message);
                close();
              }}
            >
              Publish Now
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={close}>
              Close
            </Button>
          </>
        ),
      }));
    }

    const list =
      filter === 'All'
        ? published
        : published.filter((a) => a.audience === filter);

    return list.map((ann) => {
      const Icon = ann.category === 'Notice' ? ShieldAlert : Megaphone;
      return {
        id: ann.id,
        title: ann.title,
        description: ann.content,
        imageSrc: ann.image,
        imageAlt: ann.image ? ann.title : undefined,
        ctaLabel: 'Read More',
        thumbnailFallback: ann.image ? undefined : (
          <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#DCE3EE] bg-[#EEF3F9] text-[#132542] sm:h-14 sm:w-14">
            <Icon className="h-5 w-5" strokeWidth={1.75} />
          </span>
        ),
        badge: (
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={ann.audience === 'Members' ? 'navy' : 'primary'}>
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
              <div>
                <dt className="text-[#52627A]">Published By</dt>
                <dd className="mt-0.5 font-semibold text-[#0F1B2D]">{ann.authorName}</dd>
              </div>
              <div>
                <dt className="text-[#52627A]">Date</dt>
                <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
                  {formatIsoDate(ann.publishedAt)} ({formatTimeAgo(ann.publishedAt)})
                </dd>
              </div>
            </dl>
            <p className="text-sm leading-relaxed text-[#0F1B2D]">{ann.content}</p>
          </div>
        ),
        renderFooter: ({ close }) => (
          <>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  close();
                  openEditor(ann);
                }}
              >
                <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Edit</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (ann.isDemo) {
                    setHiddenDemoIds((prev) => [...prev, ann.id]);
                    notify('Archived sample announcement from local demo view.');
                  } else {
                    notify(updateAnnouncement(ann.id, { archived: true }).message);
                  }
                  close();
                }}
              >
                <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Archive</span>
              </Button>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={close}>
              Close
            </Button>
          </>
        ),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [club, filter, published, drafts]);

  if (!club) return null;

  const handlePublish = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    if (editing && editing !== 'new' && editing.isDemo) {
      setDemoEdits((prev) => ({
        ...prev,
        [editing.id]: { title: title.trim(), content: content.trim(), audience },
      }));
      notify('Updated sample announcement in local demo view.');
      setEditing(null);
      return;
    }
    const res =
      editing && editing !== 'new'
        ? updateAnnouncement(editing.id, { title, content, audience })
        : createAnnouncement({
            clubId,
            title,
            content,
            category: 'Club',
            audience,
          });
    notify(res.message);
    if (res.ok) setEditing(null);
  };

  const handleSaveDraft = () => {
    if (!title.trim() || !content.trim()) return;
    setDrafts((prev) => [
      {
        id: `draft-${Date.now()}`,
        title: title.trim(),
        content: content.trim(),
        audience,
        savedAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setEditing(null);
    setActiveIndex(3);
    notify('Saved announcement as a draft.');
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Announcements"
        description={`Create, draft, publish, and archive announcements for ${club.name}. Uses the same expandable reading cards as External User Announcements.`}
        actions={
          <Button type="button" size="sm" onClick={() => openEditor('new')}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>New Announcement</span>
          </Button>
        }
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      {hasDemoAnnouncements && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Cards labelled <em>Sample Data</em>{' '}
            supplement sparse announcements for testing without modifying saved club records.
          </p>
        </div>
      )}

      <div className="-my-2 w-full overflow-x-clip py-2">
        <GooeyNav
          items={GOOEY_ITEMS}
          activeIndex={activeIndex}
          onChange={setActiveIndex}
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
          style={GOOEY_VARS}
        />
      </div>

      {cards.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title={filter === 'Drafts' ? 'No saved drafts' : 'No announcements in this view'}
          description="Publish an announcement or save a draft for later review."
        />
      ) : (
        <ExpandableCardList items={cards} ariaLabel={`${club.name} announcements`} />
      )}

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="top-1/2 max-w-lg -translate-y-1/2 p-6">
          <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
            {editing === 'new' ? 'New Announcement' : 'Edit Announcement'}
          </DialogTitle>
          <DialogDescription className="mt-1 text-xs text-[#52627A]">
            Scoped strictly to {club.name}.
          </DialogDescription>
          <form onSubmit={handlePublish} className="mt-4 space-y-4">
            <div>
              <label htmlFor="eb-ann-title" className="block text-xs font-semibold text-[#0F1B2D]">Title *</label>
              <input id="eb-ann-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="eb-ann-aud" className="block text-xs font-semibold text-[#0F1B2D]">Audience</label>
              <select id="eb-ann-aud" value={audience} onChange={(e) => setAudience(e.target.value as 'Public' | 'Members')} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm">
                <option value="Members">Members Only (Internal Workspace)</option>
                <option value="Public">Public (Campus &amp; Student Feed)</option>
              </select>
            </div>
            <div>
              <label htmlFor="eb-ann-content" className="block text-xs font-semibold text-[#0F1B2D]">Content *</label>
              <textarea id="eb-ann-content" required rows={4} value={content} onChange={(e) => setContent(e.target.value)} className="mt-1 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm" />
            </div>
            <div className="flex flex-wrap justify-between gap-2 border-t border-[#DCE3EE] pt-4">
              {editing === 'new' ? (
                <Button type="button" variant="outline" size="sm" onClick={handleSaveDraft}>
                  Save Draft
                </Button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" size="sm">{editing === 'new' ? 'Publish' : 'Save Changes'}</Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
