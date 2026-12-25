import { useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import {
  Archive,
  Building2,
  Clock,
  Edit3,
  Globe,
  Info,
  Lock,
  Megaphone,
  Plus,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePlatform } from '@/context/PlatformContext';
import {
  getSamplePlatformDrafts,
  getSamplePlatformNotices,
  type SampleDraftPlatformNotice,
} from '@/data/superAdminDemoData';
import type { Announcement } from '@/types/platform';
import { formatIsoDate, formatTimeAgo } from '@/utils/permissions';

type ScopeTab = 'platform' | 'drafts' | 'clubs' | 'archived';

const GOOEY_ITEMS: GooeyNavItem[] = [
  { label: 'Platform-Wide' },
  { label: 'Drafts' },
  { label: 'Club Announcements' },
  { label: 'Archived' },
];
const SCOPE_KEYS: ScopeTab[] = ['platform', 'drafts', 'clubs', 'archived'];
const GOOEY_VARS = {
  '--gn-frame': '#FFFFFF',
  '--gn-frame-edge': '#DCE3EE',
  '--gn-frame-highlight': 'rgba(255,255,255,0.9)',
  '--gn-frame-shadow': '0 1px 3px rgba(15,27,45,0.06)',
  '--gn-ink': '#0F1B2D',
  '--gn-muted': '#52627A',
} as CSSProperties;

interface DisplayNotice extends Announcement {
  isDemo?: boolean;
}

/**
 * Super Admin Announcements console.
 * Strictly separates editable Portal-Wide (`clubId === 'sac'`) announcements
 * from read-only Club-Specific announcements so individual club notices are
 * never accidentally overwritten.
 */
export function SuperAdminAnnouncementsPage() {
  const { state, createAnnouncement, updateAnnouncement } = usePlatform();

  const [tabIndex, setTabIndex] = useState(0);
  const scope = SCOPE_KEYS[tabIndex] ?? 'platform';

  const [drafts, setDrafts] = useState<SampleDraftPlatformNotice[]>(() =>
    getSamplePlatformDrafts()
  );
  const [demoEdits, setDemoEdits] = useState<Record<string, Partial<DisplayNotice>>>({});
  const [hiddenDemoIds, setHiddenDemoIds] = useState<string[]>([]);
  const [archivedDemo, setArchivedDemo] = useState<DisplayNotice[]>([]);

  const [editing, setEditing] = useState<DisplayNotice | 'new' | null>(null);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [confirmArchive, setConfirmArchive] = useState<DisplayNotice | null>(null);
  const [feedback, setFeedback] = useState('');

  const { platformNotices, hasDemoPlatform } = useMemo(() => {
    const real: DisplayNotice[] = state.announcements
      .filter((a) => !a.archived && a.clubId === 'sac')
      .map((a) => ({ ...a, isDemo: false }));
    const sup: DisplayNotice[] =
      real.length >= 4
        ? []
        : getSamplePlatformNotices()
            .filter((s) => !hiddenDemoIds.includes(s.id))
            .slice(0, 4 - real.length)
            .map((s) => ({ ...s, ...demoEdits[s.id] }));
    return {
      platformNotices: [...real, ...sup].sort((a, b) =>
        b.publishedAt.localeCompare(a.publishedAt)
      ),
      hasDemoPlatform: sup.length > 0,
    };
  }, [state.announcements, hiddenDemoIds, demoEdits]);

  const clubNotices = useMemo<DisplayNotice[]>(
    () =>
      state.announcements
        .filter((a) => !a.archived && a.clubId !== 'sac')
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
        .map((a) => ({ ...a, isDemo: false })),
    [state.announcements]
  );

  const archivedNotices = useMemo<DisplayNotice[]>(() => {
    const realArchived: DisplayNotice[] = state.announcements
      .filter((a) => a.archived && a.clubId === 'sac')
      .map((a) => ({ ...a, isDemo: false }));
    return [...realArchived, ...archivedDemo].sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt)
    );
  }, [state.announcements, archivedDemo]);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3200);
  };

  const openEditor = (target: DisplayNotice | 'new', draft?: SampleDraftPlatformNotice) => {
    setEditing(target);
    setEditingDraftId(draft?.id ?? null);
    if (draft) {
      setTitle(draft.title);
      setContent(draft.content);
    } else if (target === 'new') {
      setTitle('');
      setContent('');
    } else {
      setTitle(target.title);
      setContent(target.content);
    }
  };

  const handlePublish = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    if (editing && editing !== 'new' && editing.isDemo) {
      setDemoEdits((p) => ({
        ...p,
        [editing.id]: { title: title.trim(), content: content.trim() },
      }));
      notify('Updated sample platform-wide notice locally.');
      setEditing(null);
      return;
    }

    if (editing && editing !== 'new') {
      const res = updateAnnouncement(editing.id, {
        title: title.trim(),
        content: content.trim(),
        audience: 'Public',
      });
      notify(res.message);
      if (res.ok) setEditing(null);
      return;
    }

    const res = createAnnouncement({
      clubId: 'sac',
      title: title.trim(),
      content: content.trim(),
      category: 'College',
      audience: 'Public',
    });
    if (res.ok && editingDraftId) {
      setDrafts((p) => p.filter((d) => d.id !== editingDraftId));
    }
    notify(res.message);
    if (res.ok) {
      setEditing(null);
      setEditingDraftId(null);
      setTabIndex(0);
    }
  };

  const handleSaveDraft = () => {
    if (!title.trim() || !content.trim()) return;
    if (editingDraftId) {
      setDrafts((p) =>
        p.map((d) =>
          d.id === editingDraftId
            ? { ...d, title: title.trim(), content: content.trim(), savedAt: new Date().toISOString() }
            : d
        )
      );
      notify('Updated platform-wide draft.');
    } else {
      setDrafts((p) => [
        {
          id: `draft-${Date.now()}`,
          title: title.trim(),
          content: content.trim(),
          audience: 'Public',
          savedAt: new Date().toISOString(),
          isDemo: true,
        },
        ...p,
      ]);
      notify('Saved announcement as a platform-wide draft.');
    }
    setEditing(null);
    setEditingDraftId(null);
    setTabIndex(1);
  };

  const handleArchiveConfirmed = (ann: DisplayNotice) => {
    if (ann.isDemo) {
      setHiddenDemoIds((p) => [...p, ann.id]);
      setArchivedDemo((p) => [{ ...ann, archived: true }, ...p]);
      notify(`Archived "${ann.title}" (sample notice).`);
    } else {
      notify(updateAnnouncement(ann.id, { archived: true }).message);
    }
    setConfirmArchive(null);
  };

  const cards = useMemo<ExpandableCardItem[]>(() => {
    if (scope === 'drafts') {
      return drafts.map((d) => ({
        id: d.id,
        title: d.title,
        description: d.content,
        ctaLabel: 'Open Draft',
        thumbnailFallback: (
          <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#DCE3EE] bg-[#FDF6E7] text-[#8A5A00] sm:h-14 sm:w-14">
            <Megaphone className="h-5 w-5" strokeWidth={1.75} />
          </span>
        ),
        badge: (
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="warning">Draft</Badge>
            <Badge variant="navy">Portal-Wide</Badge>
          </div>
        ),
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
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  const res = createAnnouncement({
                    clubId: 'sac',
                    title: d.title,
                    content: d.content,
                    category: 'College',
                    audience: 'Public',
                  });
                  if (res.ok) setDrafts((p) => p.filter((x) => x.id !== d.id));
                  notify(res.message);
                  setTabIndex(0);
                  close();
                }}
              >
                Publish Now
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  close();
                  openEditor('new', d);
                }}
              >
                <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Edit Draft</span>
              </Button>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={close}>
              Close
            </Button>
          </>
        ),
      }));
    }

    const list =
      scope === 'platform'
        ? platformNotices
        : scope === 'clubs'
        ? clubNotices
        : archivedNotices;

    return list.map((ann) => {
      const isPlatform = ann.clubId === 'sac';
      const clubName = isPlatform
        ? 'Portal-Wide'
        : state.clubs.find((c) => c.id === ann.clubId)?.name ?? ann.clubId;
      return {
        id: ann.id,
        title: ann.title,
        description: ann.content,
        ctaLabel: 'Read More',
        thumbnailFallback: (
          <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#DCE3EE] bg-[#EEF3F9] text-[#132542] sm:h-14 sm:w-14">
            {isPlatform ? (
              <Globe className="h-5 w-5" strokeWidth={1.75} />
            ) : (
              <Building2 className="h-5 w-5" strokeWidth={1.75} />
            )}
          </span>
        ),
        badge: (
          <div className="flex flex-wrap gap-1.5">
            <Badge variant={isPlatform ? 'navy' : 'outline'}>
              {isPlatform ? 'Portal-Wide' : clubName}
            </Badge>
            {!isPlatform && (
              <Badge variant="default">
                <Lock className="mr-1 h-2.5 w-2.5" />
                Read Only
              </Badge>
            )}
            {scope === 'archived' && <Badge variant="default">Archived</Badge>}
            {ann.isDemo && <Badge variant="warning">Sample</Badge>}
          </div>
        ),
        meta: (
          <>
            <span className="font-medium text-[#0F1B2D]/80">{ann.authorName}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 text-[#3B6EA5]" />
              {formatIsoDate(ann.publishedAt)} · {formatTimeAgo(ann.publishedAt)}
            </span>
          </>
        ),
        renderContent: () => (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#0F1B2D]">{ann.content}</p>
            {!isPlatform && (
              <p className="rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] px-3.5 py-2.5 text-xs text-[#52627A]">
                This announcement belongs to <strong>{clubName}</strong>. Super Admin
                cannot overwrite club-specific announcements directly.
              </p>
            )}
          </div>
        ),
        renderFooter: ({ close }) => (
          <>
            {isPlatform && scope === 'platform' ? (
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
                  variant="destructiveOutline"
                  size="sm"
                  onClick={() => {
                    close();
                    setConfirmArchive(ann);
                  }}
                >
                  <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Archive</span>
                </Button>
              </div>
            ) : isPlatform && scope === 'archived' ? (
              <Button
                type="button"
                variant="navy"
                size="sm"
                onClick={() => {
                  if (ann.isDemo) {
                    setArchivedDemo((p) => p.filter((x) => x.id !== ann.id));
                    setHiddenDemoIds((p) => p.filter((id) => id !== ann.id));
                    notify(`Restored sample notice "${ann.title}".`);
                  } else {
                    notify(updateAnnouncement(ann.id, { archived: false }).message);
                  }
                  close();
                }}
              >
                Restore Notice
              </Button>
            ) : (
              <span className="text-xs text-[#52627A]">Club-scoped notice (read only)</span>
            )}
            <Button type="button" variant="outline" size="sm" onClick={close}>
              Close
            </Button>
          </>
        ),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, drafts, platformNotices, clubNotices, archivedNotices, state.clubs]);

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Central Administration"
        title="Announcements"
        description="Manage portal-wide announcements independently. Club-specific announcements are displayed read-only to prevent accidental overwrites."
        actions={
          <Button type="button" size="sm" onClick={() => openEditor('new')}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>New Portal Notice</span>
          </Button>
        }
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      <div className="-my-2 w-full overflow-x-clip py-2">
        <GooeyNav
          items={GOOEY_ITEMS}
          activeIndex={tabIndex}
          onChange={setTabIndex}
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
          ariaLabel="Announcement scope filter"
          style={GOOEY_VARS}
        />
      </div>

      {scope === 'platform' && hasDemoPlatform && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Cards labelled <em>Sample</em>{' '}
            supplement sparse portal-wide announcements.
          </p>
        </div>
      )}

      {cards.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No announcements in this view"
          description="Publish a portal-wide notice or save one as a draft."
        />
      ) : (
        <ExpandableCardList items={cards} ariaLabel="Super Admin announcements" />
      )}

      {/* Create / Edit Portal-Wide Notice Dialog */}
      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="top-1/2 max-w-lg -translate-y-1/2 p-6">
          <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
            {editing === 'new' && !editingDraftId
              ? 'New Portal-Wide Announcement'
              : editingDraftId
              ? 'Edit Draft Notice'
              : 'Edit Portal-Wide Announcement'}
          </DialogTitle>
          <DialogDescription className="mt-1 text-xs text-[#52627A]">
            Scoped strictly to the central institute feed — never modifies any individual club announcement.
          </DialogDescription>
          <form onSubmit={handlePublish} className="mt-4 space-y-4">
            <div>
              <label htmlFor="sa-ann-title" className="block text-xs font-semibold text-[#0F1B2D]">Title *</label>
              <input id="sa-ann-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none" />
            </div>
            <div>
              <label htmlFor="sa-ann-content" className="block text-xs font-semibold text-[#0F1B2D]">Message *</label>
              <textarea id="sa-ann-content" required rows={4} value={content} onChange={(e) => setContent(e.target.value)} className="mt-1 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm focus:border-[#3B6EA5] focus:outline-none" />
            </div>
            <div className="flex flex-wrap justify-between gap-2 border-t border-[#DCE3EE] pt-4">
              {editing === 'new' ? (
                <Button type="button" variant="outline" size="sm" onClick={handleSaveDraft}>
                  Save as Draft
                </Button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  {editing === 'new' ? 'Publish Notice' : 'Save Changes'}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Archive Confirmation Dialog */}
      <Dialog open={Boolean(confirmArchive)} onOpenChange={(o) => !o && setConfirmArchive(null)}>
        <DialogContent className="top-1/2 max-w-md -translate-y-1/2 p-6">
          {confirmArchive && (
            <div className="space-y-4">
              <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
                Archive this portal announcement?
              </DialogTitle>
              <DialogDescription className="text-sm text-[#52627A]">
                <strong>{confirmArchive.title}</strong> will move to Archived and stop showing on active feeds.
              </DialogDescription>
              <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setConfirmArchive(null)}>
                  Cancel
                </Button>
                <Button type="button" variant="destructive" size="sm" onClick={() => handleArchiveConfirmed(confirmArchive)}>
                  Confirm Archive
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
