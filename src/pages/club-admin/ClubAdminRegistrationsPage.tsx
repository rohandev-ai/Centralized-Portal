import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download, Search, Ticket } from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import { getClubById } from '@/services/clubAdminPortal';
import { getRegistrationStatusTone } from '@/services/externalPortal';
import type { EventRegistrationStatus } from '@/types/platform';
import { formatIsoDate } from '@/utils/permissions';

const REG_STATUSES: readonly EventRegistrationStatus[] = [
  'Registered',
  'Under Review',
  'Confirmed',
  'Waitlisted',
  'Cancelled',
];

export function ClubAdminRegistrationsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, updateEventRegistrationStatus } = usePlatform();

  const [query, setQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'All' | EventRegistrationStatus>('All');
  const [feedback, setFeedback] = useState('');

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const clubEvents = useMemo(
    () => state.events.filter((e) => e.clubId === clubId),
    [state.events, clubId]
  );

  const registrations = useMemo(
    () =>
      state.eventRegistrations
        .filter((r) => r.clubId === clubId)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [state.eventRegistrations, clubId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return registrations.filter((r) => {
      if (eventFilter !== 'ALL' && r.eventId !== eventFilter) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.studentName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.rollNumber.toLowerCase().includes(q)
      );
    });
  }, [registrations, query, eventFilter, statusFilter]);

  const handleExportCsv = () => {
    const headers = ['Event', 'Participant', 'Type', 'Roll/ID', 'Email', 'Status', 'Registered'];
    const rows = filtered.map((r) => {
      const ev = clubEvents.find((e) => e.id === r.eventId)?.title ?? r.eventId;
      const user = state.users.find((u) => u.id === r.userId);
      const type = user?.platformRole === 'external' ? 'External' : 'Student';
      return [ev, r.studentName, type, r.rollNumber, r.email, r.status, formatIsoDate(r.registeredAt)]
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${clubId}-registrations.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!club) return null;

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Event Registrations"
        description={`Manage student and external participants registered for ${club.name} events.`}
        actions={
          filtered.length > 0 ? (
            <Button type="button" variant="outline" size="sm" onClick={handleExportCsv}>
              <Download className="h-4 w-4" strokeWidth={1.75} />
              <span>Export CSV</span>
            </Button>
          ) : undefined
        }
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      <Card className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52627A]" strokeWidth={1.75} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search participant, email, or roll number..."
            aria-label="Search event registrations"
            className="h-9 w-full rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] pr-3 pl-9 text-sm focus:border-[#3B6EA5] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value)}
          aria-label="Filter by event"
          className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs font-medium focus:border-[#3B6EA5] focus:outline-none"
        >
          <option value="ALL">All Club Events</option>
          {clubEvents.map((ev) => (
            <option key={ev.id} value={ev.id}>{ev.title}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | EventRegistrationStatus)}
          aria-label="Filter by registration status"
          className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs font-medium focus:border-[#3B6EA5] focus:outline-none"
        >
          <option value="All">All Statuses</option>
          {REG_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No registrations found"
          description="No event registrations match the selected filters."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="border-b border-[#DCE3EE] bg-[#F5F8FC] text-[11px] font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                <tr>
                  <th className="px-5 py-3">Participant</th>
                  <th className="px-5 py-3">Event</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EE]">
                {filtered.map((reg) => {
                  const ev = clubEvents.find((e) => e.id === reg.eventId);
                  const user = state.users.find((u) => u.id === reg.userId);
                  const isExternal = user?.platformRole === 'external';
                  return (
                    <tr key={reg.id} className="hover:bg-[#F5F8FC]/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#0F1B2D]">{reg.studentName}</p>
                        <p className="text-xs text-[#52627A]">
                          {reg.email} · {reg.rollNumber}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-[#0F1B2D]">
                        {ev?.title ?? 'Event'}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={isExternal ? 'warning' : 'outline'}>
                          {isExternal ? 'External' : 'Student'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={getRegistrationStatusTone(reg.status)}>
                          {reg.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <select
                          aria-label={`Update status for ${reg.studentName}`}
                          value={reg.status}
                          onChange={(e) => {
                            const next = e.target.value as EventRegistrationStatus;
                            const res = updateEventRegistrationStatus(reg.id, next, reg.remarks);
                            setFeedback(res.message);
                            setTimeout(() => setFeedback(''), 2500);
                          }}
                          className="h-8 rounded-md border border-[#DCE3EE] bg-[#F5F8FC] px-2 text-xs font-medium text-[#0F1B2D]"
                        >
                          {REG_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </ContentContainer>
  );
}
