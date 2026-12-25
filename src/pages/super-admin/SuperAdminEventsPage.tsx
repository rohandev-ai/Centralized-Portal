import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Archive,
  Calendar,
  ClipboardList,
  Flag,
  MapPin,
  Search,
} from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePlatform } from '@/context/PlatformContext';
import { resolveInductionWindowState } from '@/services/studentPortal';
import type { InductionCampaign, PlatformEvent } from '@/types/platform';
import { formatIsoDate, getEventLifecycle } from '@/utils/permissions';

type TabKey = 'events' | 'inductions';

interface ModerationConfirm {
  kind: 'event' | 'induction';
  id: string;
  title: string;
  actionLabel: string;
  execute: () => void;
}

/**
 * Platform-wide Oversight for Events & Inductions.
 * Strictly read-only monitoring + exceptional moderation controls (archive/restore/flag).
 * Daily event registration desks and induction form builders remain inside Club Admin workspaces.
 */
export function SuperAdminEventsPage() {
  const { state, updateEvent, archiveInductionCampaign } = usePlatform();

  const [tab, setTab] = useState<TabKey>('events');
  const [query, setQuery] = useState('');
  const [clubFilter, setClubFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState<'ALL' | 'upcoming' | 'past'>('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);

  const [inspectEvent, setInspectEvent] = useState<PlatformEvent | null>(null);
  const [inspectInduction, setInspectInduction] = useState<InductionCampaign | null>(null);
  const [confirmMod, setConfirmMod] = useState<ModerationConfirm | null>(null);
  const [feedback, setFeedback] = useState('');

  const today = new Date().toISOString().slice(0, 10);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const toggleFlag = (id: string, title: string) => {
    setFlaggedIds((prev) => {
      const exists = prev.includes(id);
      notify(
        exists
          ? `Cleared moderation flag on "${title}".`
          : `Flagged "${title}" for platform review.`
      );
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...state.events]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((ev) => {
        const lc = ev.archived ? 'Archived' : getEventLifecycle(ev);
        if (clubFilter !== 'ALL' && ev.clubId !== clubFilter) return false;
        if (statusFilter !== 'ALL' && lc !== statusFilter) return false;
        if (dateFilter === 'upcoming' && ev.date < today) return false;
        if (dateFilter === 'past' && ev.date >= today) return false;
        if (!q) return true;
        const clubName = state.clubs.find((c) => c.id === ev.clubId)?.name ?? '';
        return (
          ev.title.toLowerCase().includes(q) ||
          ev.venue.toLowerCase().includes(q) ||
          clubName.toLowerCase().includes(q)
        );
      });
  }, [state.events, state.clubs, query, clubFilter, statusFilter, dateFilter, today]);

  const filteredInductions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...state.inductions]
      .sort((a, b) => b.deadline.localeCompare(a.deadline))
      .filter((ind) => {
        const club = state.clubs.find((c) => c.id === ind.clubId);
        const st = ind.archived
          ? 'Archived'
          : club
          ? resolveInductionWindowState(club, ind)
          : 'Closed';
        if (clubFilter !== 'ALL' && ind.clubId !== clubFilter) return false;
        if (statusFilter !== 'ALL' && st !== statusFilter) return false;
        if (dateFilter === 'upcoming' && ind.deadline < today) return false;
        if (dateFilter === 'past' && ind.deadline >= today) return false;
        if (!q) return true;
        return (
          ind.title.toLowerCase().includes(q) ||
          (club?.name ?? '').toLowerCase().includes(q)
        );
      });
  }, [state.inductions, state.clubs, query, clubFilter, statusFilter, dateFilter, today]);

  const switchTab = (next: TabKey) => {
    setTab(next);
    setStatusFilter('ALL');
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Central Administration"
        title="Events & Inductions"
        description="Monitor events and induction windows across all clubs, track registration/application volume, and apply moderation actions when required."
        actions={
          <div role="tablist" aria-label="Oversight view" className="inline-flex gap-1 rounded-lg border border-[#DCE3EE] bg-white p-1">
            {(
              [
                ['events', `Events (${state.events.length})`],
                ['inductions', `Inductions (${state.inductions.length})`],
              ] as const
            ).map(([id, label]) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchTab(id)}
                  className={`relative cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active ? 'text-white' : 'text-[#52627A] hover:text-[#0F1B2D]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sa-ev-ind-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-[#132542]"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        }
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      {/* Filters */}
      <Card className="flex flex-col gap-3 p-4 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52627A]" strokeWidth={1.75} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tab === 'events' ? 'Search event, venue, or club...' : 'Search induction cycle or club...'}
            aria-label="Search events and inductions"
            className="h-9 w-full rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] pr-3 pl-9 text-sm"
          />
        </div>
        <select value={clubFilter} onChange={(e) => setClubFilter(e.target.value)} aria-label="Filter by club" className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs">
          <option value="ALL">All Clubs</option>
          {state.clubs.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value as 'ALL' | 'upcoming' | 'past')} aria-label="Filter by date" className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs">
          <option value="ALL">All Dates</option>
          <option value="upcoming">Upcoming / Active</option>
          <option value="past">Past</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status" className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs">
          <option value="ALL">All Statuses</option>
          {tab === 'events' ? (
            <>
              <option value="Upcoming">Upcoming</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Completed">Completed</option>
              <option value="Archived">Archived</option>
            </>
          ) : (
            <>
              <option value="Open">Open</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Closed">Closed</option>
              <option value="Archived">Archived</option>
            </>
          )}
        </select>
      </Card>

      {tab === 'events' ? (
        filteredEvents.length === 0 ? (
          <EmptyState icon={Calendar} title="No events match your filters" description="Try another club, date, or status filter." />
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-[#DCE3EE] bg-[#F5F8FC] text-[11px] font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                  <tr>
                    <th className="px-5 py-3">Event</th>
                    <th className="px-5 py-3">Club</th>
                    <th className="px-5 py-3">Date &amp; Venue</th>
                    <th className="px-5 py-3">Eligibility</th>
                    <th className="px-5 py-3">Regs</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Oversight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE3EE]">
                  {filteredEvents.map((ev) => {
                    const club = state.clubs.find((c) => c.id === ev.clubId);
                    const lc = ev.archived ? 'Archived' : getEventLifecycle(ev);
                    const isFlagged = flaggedIds.includes(ev.id);
                    const regCount = state.eventRegistrations.filter(
                      (r) => r.eventId === ev.id && r.status !== 'Cancelled'
                    ).length;
                    return (
                      <tr key={ev.id} className="hover:bg-[#F5F8FC]/70">
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="font-semibold text-[#0F1B2D]">{ev.title}</p>
                            {isFlagged && <Badge variant="danger">Flagged</Badge>}
                          </div>
                          <p className="text-xs text-[#52627A]">{ev.category}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-medium text-[#0F1B2D]">{club?.name ?? ev.clubId}</td>
                        <td className="px-5 py-3.5 text-xs text-[#52627A]">
                          <p>{formatIsoDate(ev.date)}</p>
                          <p>{ev.venue}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant={ev.allowExternal ? 'success' : 'outline'}>
                            {ev.allowExternal ? 'External Open' : 'NITR Only'}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-semibold tabular-nums text-[#0F1B2D]">{regCount}</td>
                        <td className="px-5 py-3.5">
                          <Badge variant={lc === 'Archived' || lc === 'Completed' ? 'default' : lc === 'Ongoing' ? 'warning' : 'primary'}>
                            {lc}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex gap-1.5">
                            <Button type="button" variant="outline" size="sm" onClick={() => setInspectEvent(ev)}>
                              Inspect
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleFlag(ev.id, ev.title)}
                              aria-label="Toggle flag"
                            >
                              <Flag className={`h-3.5 w-3.5 ${isFlagged ? 'text-[#B42318]' : ''}`} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )
      ) : filteredInductions.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No inductions match your filters" description="Try another club, date, or status filter." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[#DCE3EE] bg-[#F5F8FC] text-[11px] font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                <tr>
                  <th className="px-5 py-3">Induction Cycle</th>
                  <th className="px-5 py-3">Club</th>
                  <th className="px-5 py-3">Window</th>
                  <th className="px-5 py-3">Applications</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Oversight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EE]">
                {filteredInductions.map((ind) => {
                  const club = state.clubs.find((c) => c.id === ind.clubId);
                  const st = ind.archived
                    ? 'Archived'
                    : club
                    ? resolveInductionWindowState(club, ind)
                    : 'Closed';
                  const appCount = state.applications.filter((a) => a.inductionId === ind.id).length;
                  const isFlagged = flaggedIds.includes(ind.id);
                  return (
                    <tr key={ind.id} className="hover:bg-[#F5F8FC]/70">
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="font-semibold text-[#0F1B2D]">{ind.title}</p>
                          {isFlagged && <Badge variant="danger">Flagged</Badge>}
                        </div>
                        <p className="text-xs text-[#52627A]">{ind.eligibility}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-[#0F1B2D]">{club?.name ?? ind.clubId}</td>
                      <td className="px-5 py-3.5 text-xs text-[#52627A]">
                        {formatIsoDate(ind.openingDate)} – {formatIsoDate(ind.deadline)}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold tabular-nums text-[#0F1B2D]">{appCount}</td>
                      <td className="px-5 py-3.5">
                        <Badge variant={st === 'Open' ? 'success' : st === 'Upcoming' ? 'warning' : 'default'}>
                          {st}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex gap-1.5">
                          <Button type="button" variant="outline" size="sm" onClick={() => setInspectInduction(ind)}>
                            Inspect
                          </Button>
                          <Button type="button" variant="ghost" size="sm" onClick={() => toggleFlag(ind.id, ind.title)} aria-label="Toggle flag">
                            <Flag className={`h-3.5 w-3.5 ${isFlagged ? 'text-[#B42318]' : ''}`} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Event Detail Inspection Modal */}
      <Dialog open={Boolean(inspectEvent)} onOpenChange={(o) => !o && setInspectEvent(null)}>
        <DialogContent className="top-1/2 max-w-lg -translate-y-1/2 p-6">
          {inspectEvent && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="navy">{inspectEvent.category}</Badge>
                <Badge variant={inspectEvent.allowExternal ? 'success' : 'outline'}>
                  {inspectEvent.allowExternal ? 'External Open' : 'NITR Only'}
                </Badge>
              </div>
              <DialogTitle className="font-editorial text-2xl font-semibold text-[#0F1B2D]">
                {inspectEvent.title}
              </DialogTitle>
              <DialogDescription className="text-sm text-[#52627A]">
                {inspectEvent.fullDescription}
              </DialogDescription>
              <dl className="space-y-1.5 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs">
                <p className="flex items-center gap-2 text-[#0F1B2D]">
                  <Calendar className="h-3.5 w-3.5 text-[#3B6EA5]" />
                  {formatIsoDate(inspectEvent.date)} · {inspectEvent.time}
                </p>
                <p className="flex items-center gap-2 text-[#0F1B2D]">
                  <MapPin className="h-3.5 w-3.5 text-[#3B6EA5]" />
                  {inspectEvent.venue}
                </p>
              </dl>
              <div className="flex flex-wrap justify-between gap-2 border-t border-[#DCE3EE] pt-4">
                <Button
                  type="button"
                  variant={inspectEvent.archived ? 'navy' : 'destructiveOutline'}
                  size="sm"
                  onClick={() => {
                    const ev = inspectEvent;
                    setInspectEvent(null);
                    setConfirmMod({
                      kind: 'event',
                      id: ev.id,
                      title: ev.title,
                      actionLabel: ev.archived ? 'Restore Event' : 'Archive / Suspend Event',
                      execute: () =>
                        notify(
                          updateEvent(ev.id, {
                            archived: !ev.archived,
                            registrationOpen: ev.archived ? ev.registrationOpen : false,
                          }).message
                        ),
                    });
                  }}
                >
                  <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{inspectEvent.archived ? 'Restore Event' : 'Archive Event'}</span>
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => setInspectEvent(null)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Induction Detail Inspection Modal */}
      <Dialog open={Boolean(inspectInduction)} onOpenChange={(o) => !o && setInspectInduction(null)}>
        <DialogContent className="top-1/2 max-w-lg -translate-y-1/2 p-6">
          {inspectInduction && (
            <div className="space-y-4">
              <Badge variant="primary">Induction Cycle (Read-Only Oversight)</Badge>
              <DialogTitle className="font-editorial text-2xl font-semibold text-[#0F1B2D]">
                {inspectInduction.title}
              </DialogTitle>
              <DialogDescription className="text-sm text-[#52627A]">
                {inspectInduction.intro}
              </DialogDescription>
              <dl className="grid grid-cols-2 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs">
                <div>
                  <dt className="text-[#52627A]">Window</dt>
                  <dd className="font-semibold text-[#0F1B2D]">
                    {formatIsoDate(inspectInduction.openingDate)} – {formatIsoDate(inspectInduction.deadline)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#52627A]">Eligibility</dt>
                  <dd className="font-semibold text-[#0F1B2D]">{inspectInduction.eligibility}</dd>
                </div>
              </dl>
              <div className="flex flex-wrap justify-between gap-2 border-t border-[#DCE3EE] pt-4">
                <Button
                  type="button"
                  variant={inspectInduction.archived ? 'navy' : 'destructiveOutline'}
                  size="sm"
                  onClick={() => {
                    const ind = inspectInduction;
                    setInspectInduction(null);
                    setConfirmMod({
                      kind: 'induction',
                      id: ind.id,
                      title: ind.title,
                      actionLabel: ind.archived ? 'Restore Induction' : 'Archive Induction',
                      execute: () =>
                        notify(archiveInductionCampaign(ind.id, !ind.archived).message),
                    });
                  }}
                >
                  <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{inspectInduction.archived ? 'Restore Induction' : 'Archive Induction'}</span>
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => setInspectInduction(null)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Moderation Confirmation Dialog */}
      <Dialog open={Boolean(confirmMod)} onOpenChange={(o) => !o && setConfirmMod(null)}>
        <DialogContent className="top-1/2 max-w-md -translate-y-1/2 p-6">
          {confirmMod && (
            <div className="space-y-4">
              <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
                {confirmMod.actionLabel}?
              </DialogTitle>
              <DialogDescription className="text-sm text-[#52627A]">
                Apply platform-level moderation to <strong>{confirmMod.title}</strong>.
              </DialogDescription>
              <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setConfirmMod(null)}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    confirmMod.execute();
                    setConfirmMod(null);
                  }}
                >
                  Confirm
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
