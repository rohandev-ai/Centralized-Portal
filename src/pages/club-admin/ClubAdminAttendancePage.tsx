import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  History,
  Info,
  Save,
  XCircle,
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
import {
  ACADEMIC_YEARS,
  getSampleAttendanceSessions,
  getSampleMembersByYear,
  type AcademicYearOption,
  type SampleAttendanceSession,
} from '@/data/clubAdminDemoData';
import { getClubById, getClubRoster } from '@/services/clubAdminPortal';
import type { AttendanceStatus } from '@/types/platform';
import { formatIsoDate } from '@/utils/permissions';

interface YearMemberItem {
  id: string;
  userId: string;
  name: string;
  avatarInitials: string;
  department: string;
  designation: string;
  year: AcademicYearOption;
  isDemo: boolean;
}

function normalizeYear(raw: string): AcademicYearOption | null {
  const n = raw.toLowerCase();
  if (n.includes('1st')) return '1st Year';
  if (n.includes('2nd')) return '2nd Year';
  if (n.includes('3rd')) return '3rd Year';
  if (n.includes('4th') || n.includes('final')) return '4th Year';
  return null;
}

/**
 * Organized Year-Wise Attendance Management for Club Admin / EB.
 * - Top selector: 1st Year | 2nd Year | 3rd Year | 4th Year (sliding active pill)
 * - Displays ONLY members from the selected academic year
 * - Independent per-year attendance state (never overwrites another year)
 * - Separate Attendance History view with inspectable saved & sample sessions.
 */
export function ClubAdminAttendancePage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, markAttendance } = usePlatform();

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const meetings = useMemo(
    () => state.meetings.filter((m) => m.clubId === clubId).sort((a, b) => b.date.localeCompare(a.date)),
    [state.meetings, clubId]
  );
  const events = useMemo(
    () => state.events.filter((e) => e.clubId === clubId && !e.archived).sort((a, b) => b.date.localeCompare(a.date)),
    [state.events, clubId]
  );

  const sessionOptions = useMemo(() => {
    const opts: Array<{ id: string; label: string; kind: 'Meeting' | 'Event' | 'Activity' }> = [];
    for (const m of meetings) {
      opts.push({ id: `mtg:${m.id}`, label: `Meeting: ${m.title}`, kind: 'Meeting' });
    }
    for (const e of events) {
      opts.push({ id: `ev:${e.id}`, label: `Event: ${e.title}`, kind: 'Event' });
    }
    opts.push({ id: `act:general`, label: 'Activity: Regular Club Lab / Practice', kind: 'Activity' });
    return opts;
  }, [meetings, events]);

  const [viewMode, setViewMode] = useState<'mark' | 'history'>('mark');
  const [selectedYear, setSelectedYear] = useState<AcademicYearOption>('1st Year');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedSessionKey, setSelectedSessionKey] = useState(sessionOptions[0]?.id ?? 'act:general');

  // Keyed strictly by `${sessionDate}::${selectedSessionKey}::${year}` -> memberId -> status
  const [draftMarksByYearKey, setDraftMarksByYearKey] = useState<
    Record<string, Record<string, AttendanceStatus>>
  >({});

  const [savedSessions, setSavedSessions] = useState<SampleAttendanceSession[]>([]);
  const [inspectSession, setInspectSession] = useState<SampleAttendanceSession | null>(null);
  const [feedback, setFeedback] = useState('');

  const allYearMembers = useMemo<YearMemberItem[]>(() => {
    const realRoster = getClubRoster(state, clubId)
      .filter((r) => r.membership.status === 'active')
      .map((r): YearMemberItem | null => {
        const y = normalizeYear(r.user.year);
        if (!y) return null;
        return {
          id: r.membership.id,
          userId: r.user.id,
          name: r.user.name,
          avatarInitials: r.user.avatarInitials,
          department: r.user.department,
          designation: r.membership.designation,
          year: y,
          isDemo: false,
        };
      })
      .filter((x): x is YearMemberItem => x !== null);

    const samplePool = getSampleMembersByYear(clubId);
    const merged: YearMemberItem[] = [...realRoster];
    for (const yr of ACADEMIC_YEARS) {
      const existingCount = merged.filter((m) => m.year === yr).length;
      if (existingCount < 3) {
        const sup = samplePool
          .filter((m) => m.year === yr)
          .slice(0, 3 - existingCount)
          .map((m) => ({
            id: m.id,
            userId: m.id,
            name: m.name,
            avatarInitials: m.avatarInitials,
            department: m.department,
            designation: m.designation,
            year: yr,
            isDemo: true,
          }));
        merged.push(...sup);
      }
    }
    return merged;
  }, [state, clubId]);

  const yearMembers = useMemo(
    () => allYearMembers.filter((m) => m.year === selectedYear),
    [allYearMembers, selectedYear]
  );

  const activeKey = `${sessionDate}::${selectedSessionKey}::${selectedYear}`;
  const currentMarks = draftMarksByYearKey[activeKey] ?? {};

  const presentCount = yearMembers.filter((m) => currentMarks[m.id] === 'Present').length;
  const absentCount = yearMembers.filter((m) => currentMarks[m.id] === 'Absent').length;
  const markedCount = presentCount + absentCount;
  const completionStatus =
    yearMembers.length === 0
      ? 'No Members'
      : markedCount === yearMembers.length
      ? 'Completed'
      : markedCount > 0
      ? 'In Progress'
      : 'Not Started';

  const historySessions = useMemo<SampleAttendanceSession[]>(() => {
    const demoHistory = getSampleAttendanceSessions(clubId);
    return [...savedSessions, ...demoHistory].sort((a, b) => b.date.localeCompare(a.date));
  }, [savedSessions, clubId]);

  if (!club) return null;

  const setStatus = (member: YearMemberItem, status: AttendanceStatus) => {
    setDraftMarksByYearKey((prev) => ({
      ...prev,
      [activeKey]: {
        ...(prev[activeKey] ?? {}),
        [member.id]: status,
      },
    }));

    // Persist real meeting attendance straight into PlatformContext when applicable
    if (!member.isDemo && selectedSessionKey.startsWith('mtg:')) {
      const mtgId = selectedSessionKey.slice(4);
      markAttendance(mtgId, clubId, member.userId, status);
    }
  };

  const handleSaveSession = () => {
    const opt = sessionOptions.find((o) => o.id === selectedSessionKey);
    const sessionName = opt ? opt.label.replace(/^(Meeting|Event|Activity):\s*/, '') : 'Club Activity';
    const newSession: SampleAttendanceSession = {
      id: `saved-${Date.now()}`,
      clubId,
      date: sessionDate,
      sessionName,
      sessionType: opt?.kind ?? 'Activity',
      year: selectedYear,
      records: yearMembers.map((m) => ({
        memberId: m.id,
        memberName: m.name,
        department: m.department,
        designation: m.designation,
        status: currentMarks[m.id] ?? 'Absent',
      })),
      savedAt: new Date().toISOString(),
      isDemo: false,
    };
    setSavedSessions((prev) => [newSession, ...prev]);
    setFeedback(`Saved ${selectedYear} attendance for "${sessionName}" (${formatIsoDate(sessionDate)}).`);
    setTimeout(() => setFeedback(''), 3500);
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Attendance"
        description={`Mark and track attendance independently by academic year for ${club.name}. Switching years never overwrites another cohort's records.`}
        actions={
          <div className="inline-flex gap-1 rounded-lg border border-[#DCE3EE] bg-white p-1">
            {(
              [
                ['mark', 'Mark Attendance'],
                ['history', `Attendance History (${historySessions.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setViewMode(id)}
                className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === id
                    ? 'bg-[#132542] text-white'
                    : 'text-[#52627A] hover:bg-[#EEF3F9]'
                }`}
              >
                {id === 'history' && <History className="mr-1.5 inline h-3.5 w-3.5" />}
                {label}
              </button>
            ))}
          </div>
        }
      />

      {feedback && (
        <div role="status" className="flex items-center gap-2 rounded-lg border border-[#17734A]/25 bg-[#ECF7F1] px-4 py-2.5 text-xs font-medium text-[#17734A]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {viewMode === 'mark' ? (
        <div className="space-y-5">
          {/* A. Academic Year Selector (1st -> 2nd -> 3rd -> 4th) with animated pill */}
          <div
            role="tablist"
            aria-label="Select academic year"
            className="grid grid-cols-2 gap-2 rounded-xl border border-[#DCE3EE] bg-white p-1.5 sm:grid-cols-4"
          >
            {ACADEMIC_YEARS.map((yr) => {
              const active = selectedYear === yr;
              const count = allYearMembers.filter((m) => m.year === yr).length;
              return (
                <button
                  key={yr}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedYear(yr)}
                  className={`relative cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                    active ? 'text-white' : 'text-[#52627A] hover:text-[#0F1B2D]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="eb-att-year-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#132542]"
                    />
                  )}
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <span>{yr}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                        active ? 'bg-white/15 text-[#9FD0FF]' : 'bg-[#EEF3F9] text-[#52627A]'
                      }`}
                    >
                      {count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* C. Attendance Session Controls & Summary Strip */}
          <Card className="space-y-4 p-5">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
              <div className="md:col-span-3">
                <label htmlFor="att-date" className="block text-xs font-semibold text-[#0F1B2D]">
                  Attendance Date
                </label>
                <input
                  id="att-date"
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                />
              </div>

              <div className="md:col-span-6">
                <label htmlFor="att-session" className="block text-xs font-semibold text-[#0F1B2D]">
                  Meeting / Event / Activity
                </label>
                <select
                  id="att-session"
                  value={selectedSessionKey}
                  onChange={(e) => setSelectedSessionKey(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                >
                  {sessionOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex md:col-span-3 md:justify-end">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleSaveSession}
                  disabled={yearMembers.length === 0}
                  className="w-full md:w-auto"
                >
                  <Save className="h-4 w-4" strokeWidth={1.75} />
                  <span>Save {selectedYear}</span>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[#DCE3EE] pt-4 sm:grid-cols-4">
              <div className="rounded-lg bg-[#F5F8FC] px-3.5 py-2.5">
                <p className="text-[11px] text-[#52627A]">Total ({selectedYear})</p>
                <p className="mt-0.5 text-lg font-semibold text-[#0F1B2D] tabular-nums">{yearMembers.length}</p>
              </div>
              <div className="rounded-lg bg-[#ECF7F1] px-3.5 py-2.5">
                <p className="text-[11px] text-[#17734A]">Present</p>
                <p className="mt-0.5 text-lg font-semibold text-[#17734A] tabular-nums">{presentCount}</p>
              </div>
              <div className="rounded-lg bg-[#FDF2F1] px-3.5 py-2.5">
                <p className="text-[11px] text-[#B42318]">Absent</p>
                <p className="mt-0.5 text-lg font-semibold text-[#B42318] tabular-nums">{absentCount}</p>
              </div>
              <div className="flex flex-col justify-center rounded-lg bg-[#F5F8FC] px-3.5 py-2.5">
                <p className="text-[11px] text-[#52627A]">Completion</p>
                <div className="mt-1">
                  <Badge
                    variant={
                      completionStatus === 'Completed'
                        ? 'success'
                        : completionStatus === 'In Progress'
                        ? 'warning'
                        : 'outline'
                    }
                  >
                    {completionStatus}
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
            <p>
              <strong>Prototype Note:</strong> Members marked <em>Sample</em> are
              demo entries ensuring every academic year can be demonstrated.
            </p>
          </div>

          {/* B. Year-Filtered Member Marking List */}
          {yearMembers.length === 0 ? (
            <EmptyState
              icon={ClipboardCheck}
              title={`No members in ${selectedYear}`}
              description="Add members in this academic year from the Members section."
            />
          ) : (
            <Card className="divide-y divide-[#DCE3EE]">
              {yearMembers.map((member) => {
                const status = currentMarks[member.id];
                return (
                  <div
                    key={member.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#132542] text-xs font-semibold text-[#9FD0FF]">
                        {member.avatarInitials}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold text-[#0F1B2D]">
                            {member.name}
                          </p>
                          {member.isDemo && (
                            <Badge variant="warning" className="text-[10px]">
                              Sample
                            </Badge>
                          )}
                        </div>
                        <p className="truncate text-xs text-[#52627A]">
                          {member.department} · {member.designation}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setStatus(member, 'Present')}
                        className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors ${
                          status === 'Present'
                            ? 'border-[#17734A] bg-[#17734A] text-white'
                            : 'border-[#DCE3EE] bg-white text-[#52627A] hover:border-[#17734A] hover:text-[#17734A]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
                        <span>Present</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus(member, 'Absent')}
                        className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors ${
                          status === 'Absent'
                            ? 'border-[#B42318] bg-[#B42318] text-white'
                            : 'border-[#DCE3EE] bg-white text-[#52627A] hover:border-[#B42318] hover:text-[#B42318]'
                        }`}
                      >
                        <XCircle className="h-3.5 w-3.5" strokeWidth={2} />
                        <span>Absent</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </Card>
          )}
        </div>
      ) : (
        /* D. Separate Attendance History View */
        <div className="space-y-4">
          {historySessions.length === 0 ? (
            <EmptyState
              icon={History}
              title="No saved attendance sessions"
              description="Mark and save a year-wise attendance session to view it here."
            />
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-[#DCE3EE] bg-[#F5F8FC] text-[11px] font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                    <tr>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Session</th>
                      <th className="px-5 py-3">Academic Year</th>
                      <th className="px-5 py-3">Present</th>
                      <th className="px-5 py-3">Absent</th>
                      <th className="px-5 py-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE3EE]">
                    {historySessions.map((s) => {
                      const p = s.records.filter((r) => r.status === 'Present').length;
                      const a = s.records.filter((r) => r.status === 'Absent').length;
                      return (
                        <tr key={s.id} className="hover:bg-[#F5F8FC]/70">
                          <td className="px-5 py-3.5 text-xs text-[#52627A]">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-[#3B6EA5]" />
                              {formatIsoDate(s.date)}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-[#0F1B2D]">{s.sessionName}</span>
                              {s.isDemo && <Badge variant="warning" className="text-[10px]">Sample</Badge>}
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <Badge variant="navy">{s.year}</Badge>
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-[#17734A] tabular-nums">{p}</td>
                          <td className="px-5 py-3.5 font-semibold text-[#B42318] tabular-nums">{a}</td>
                          <td className="px-5 py-3.5 text-right">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setInspectSession(s)}
                            >
                              Inspect
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Attendance History Detail Dialog */}
      <Dialog open={Boolean(inspectSession)} onOpenChange={(o) => !o && setInspectSession(null)}>
        <DialogContent className="top-1/2 max-h-[85vh] max-w-xl -translate-y-1/2 overflow-y-auto p-6">
          {inspectSession && (
            <div className="space-y-4">
              <div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="navy">{inspectSession.year}</Badge>
                  <Badge variant="outline">{inspectSession.sessionType}</Badge>
                  {inspectSession.isDemo && <Badge variant="warning">Sample Data</Badge>}
                </div>
                <DialogTitle className="mt-2 font-editorial text-xl font-semibold text-[#0F1B2D]">
                  {inspectSession.sessionName}
                </DialogTitle>
                <DialogDescription className="text-xs text-[#52627A]">
                  Recorded on {formatIsoDate(inspectSession.date)}
                </DialogDescription>
              </div>

              <div className="divide-y divide-[#DCE3EE] rounded-[10px] border border-[#DCE3EE]">
                {inspectSession.records.map((rec) => (
                  <div key={rec.memberId} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#0F1B2D]">{rec.memberName}</p>
                      <p className="text-[#52627A]">{rec.department} · {rec.designation}</p>
                    </div>
                    <Badge variant={rec.status === 'Present' ? 'success' : 'danger'}>
                      {rec.status}
                    </Badge>
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <Button type="button" variant="outline" size="sm" onClick={() => setInspectSession(null)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
