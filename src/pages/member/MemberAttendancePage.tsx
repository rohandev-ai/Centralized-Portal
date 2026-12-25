import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Info,
  XCircle,
} from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
  StatCard,
  StatsStrip,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import {
  getDemoAttendanceRecords,
  type DemoAttendanceRecord,
} from '@/data/memberDemoData';
import {
  getAttendanceTone,
  getMemberActiveClub,
  getMemberAttendanceForClub,
} from '@/services/memberPortal';
import { formatIsoDate } from '@/utils/permissions';

export function MemberAttendancePage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, currentUser } = usePlatform();

  const club = useMemo(
    () => getMemberActiveClub(state, clubId),
    [state, clubId]
  );

  const { rows, hasDemoAttendance } = useMemo(() => {
    const real: DemoAttendanceRecord[] = currentUser
      ? getMemberAttendanceForClub(state, currentUser, clubId).map((item) => ({
          record: item.record,
          meetingTitle: item.meeting?.title ?? 'Club Meeting',
          date: item.meeting?.date ?? item.record.updatedAt,
          venue: item.meeting?.venue ?? '—',
          recordType: 'Meeting',
          isDemo: false,
        }))
      : [];
    if (real.length >= 4) return { rows: real, hasDemoAttendance: false };
    const sup = currentUser
      ? getDemoAttendanceRecords(clubId, currentUser.id).slice(
          0,
          4 - real.length
        )
      : [];
    return {
      rows: [...real, ...sup],
      hasDemoAttendance: sup.length > 0,
    };
  }, [state, currentUser, clubId]);

  const summary = useMemo(() => {
    const total = rows.length;
    const present = rows.filter((r) => r.record.status === 'Present').length;
    const excused = rows.filter((r) => r.record.status === 'Excused').length;
    const absent = rows.filter((r) => r.record.status === 'Absent').length;
    return {
      total,
      present,
      excused,
      absent,
      percentage: total > 0 ? Math.round((present / total) * 100) : null,
    };
  }, [rows]);

  if (!club) return null;

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Attendance"
        description={`Personal meeting and event attendance summary inside ${club.name}. You can only view your own records.`}
      />

      {hasDemoAttendance && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Rows marked{' '}
            <em>Sample Data</em> are demo entries used to demonstrate attendance
            summaries and percentages; they are not official attendance logs.
          </p>
        </div>
      )}

      {summary.total > 0 && (
        <StatsStrip>
          <StatCard
            label="Attendance Rate"
            value={`${summary.percentage}%`}
            meta={`Across ${summary.total} recorded ${summary.total === 1 ? 'session' : 'sessions'}`}
            icon={ClipboardCheck}
            tone={(summary.percentage ?? 0) >= 75 ? 'success' : 'warning'}
          />
          <StatCard
            label="Present"
            value={summary.present}
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            label="Excused"
            value={summary.excused}
            icon={Clock}
            tone="warning"
          />
          <StatCard
            label="Absent"
            value={summary.absent}
            icon={XCircle}
            tone="danger"
          />
        </StatsStrip>
      )}

      {rows.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No attendance records yet"
          description={`Attendance marked by ${club.name} executives after club meetings will appear here.`}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left text-sm">
              <thead className="border-b border-[#DCE3EE] bg-[#F5F8FC] text-[11px] font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                <tr>
                  <th className="px-5 py-3">Meeting / Event</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Venue</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EE]">
                {rows.map((item) => (
                  <tr key={item.record.id} className="hover:bg-[#F5F8FC]/70">
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-[#0F1B2D]">
                          {item.meetingTitle}
                        </span>
                        {item.isDemo && (
                          <Badge variant="warning" className="text-[10px]">
                            Sample
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#52627A]">
                      <Badge variant="outline">{item.recordType}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#52627A]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#3B6EA5]" strokeWidth={1.75} />
                        {formatIsoDate(item.date)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#52627A]">
                      {item.venue}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Badge variant={getAttendanceTone(item.record.status)}>
                        {item.record.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </ContentContainer>
  );
}
