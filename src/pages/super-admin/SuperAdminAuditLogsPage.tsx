import { useMemo, useState } from 'react';
import { Info, ScrollText, Search } from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import type { AuditLogEntry } from '@/types/platform';
import { formatIsoDate, formatTimeAgo } from '@/utils/permissions';

type EntityFilter = 'all' | AuditLogEntry['entityType'];

export function SuperAdminAuditLogsPage() {
  const { state } = usePlatform();
  const [query, setQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState<EntityFilter>('all');

  const logs = state.auditLogs ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((entry) => {
      if (entityFilter !== 'all' && entry.entityType !== entityFilter) return false;
      if (!q) return true;
      return (
        entry.action.toLowerCase().includes(q) ||
        entry.actorName.toLowerCase().includes(q) ||
        entry.entityLabel.toLowerCase().includes(q) ||
        entry.details.toLowerCase().includes(q)
      );
    });
  }, [logs, query, entityFilter]);

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Governance"
        title="Audit Logs"
        description="Review privileged administrative actions performed in this session."
      />

      <div className="flex items-start gap-2.5 rounded-[10px] border border-[#8A5A00]/25 bg-[#FEF6E6] px-4 py-3 text-xs leading-relaxed text-[#8A5A00]">
        <Info className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
        <p>
          <strong className="font-semibold">Prototype Logging Notice:</strong>{' '}
          Entries displayed here are recorded in browser <code>localStorage</code> during
          this demo session. Immutable, tamper-evident audit logging requires a production
          backend service.
        </p>
      </div>

      <Card className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <div className="relative flex-1 md:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52627A]" strokeWidth={1.75} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search action, actor, or entity..."
            aria-label="Search audit logs"
            className="h-9 w-full rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] pr-3 pl-9 text-sm focus:border-[#3B6EA5] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value as EntityFilter)}
          aria-label="Filter by entity type"
          className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs font-medium"
        >
          <option value="all">All Entities</option>
          <option value="user">Users</option>
          <option value="club">Clubs</option>
          <option value="membership">Memberships / EB</option>
          <option value="event">Events</option>
          <option value="announcement">Announcements</option>
          <option value="settings">Settings</option>
        </select>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title={logs.length === 0 ? 'No audit events recorded yet' : 'No matching audit entries'}
          description={
            logs.length === 0
              ? 'Actions such as changing user roles, updating club approvals, assigning EB access, or saving platform settings will appear here automatically.'
              : 'Try broadening your search or entity filter.'
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[#DCE3EE] bg-[#F5F8FC] text-[11px] font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                <tr>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Actor</th>
                  <th className="px-5 py-3">Affected Entity</th>
                  <th className="px-5 py-3">Details</th>
                  <th className="px-5 py-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EE]">
                {filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#F5F8FC]/70">
                    <td className="px-5 py-3.5 font-semibold text-[#0F1B2D]">{entry.action}</td>
                    <td className="px-5 py-3.5 text-xs text-[#52627A]">{entry.actorName}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline">{entry.entityType}</Badge>
                        <span className="text-xs font-medium text-[#0F1B2D]">
                          {entry.entityLabel}
                        </span>
                      </div>
                    </td>
                    <td className="max-w-[260px] truncate px-5 py-3.5 font-mono text-[11px] text-[#52627A]">
                      {entry.details}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-[#52627A]">
                      <p>{formatTimeAgo(entry.timestamp)}</p>
                      <p className="text-[10px]">{formatIsoDate(entry.timestamp)}</p>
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
