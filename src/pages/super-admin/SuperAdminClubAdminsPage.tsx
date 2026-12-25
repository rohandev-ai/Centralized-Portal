import { useMemo, useState, type FormEvent } from 'react';
import { Trash2, UserCog } from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import { ALL_CLUB_ADMIN_PERMISSIONS, DEFAULT_CLUB_EB_PERMISSIONS } from '@/utils/permissions';

export function SuperAdminClubAdminsPage() {
  const { state, assignUserClubMembership, removeClubMembership } = usePlatform();
  const [userId, setUserId] = useState(
    state.users.find((u) => u.platformRole === 'student')?.id ?? ''
  );
  const [clubId, setClubId] = useState(state.clubs[0]?.id ?? '');
  const [designation, setDesignation] = useState('Secretary (EB)');
  const [preset, setPreset] = useState<'default' | 'full'>('default');
  const [feedback, setFeedback] = useState('');

  const eligibleUsers = state.users.filter((u) => u.platformRole === 'student');

  const assignments = useMemo(
    () =>
      state.memberships
        .filter((m) => m.status === 'active' && m.role === 'club_admin')
        .map((m) => ({
          membership: m,
          user: state.users.find((u) => u.id === m.userId),
          club: state.clubs.find((c) => c.id === m.clubId),
        }))
        .filter((item) => Boolean(item.user && item.club)),
    [state.memberships, state.users, state.clubs]
  );

  const handleAssign = (e: FormEvent) => {
    e.preventDefault();
    if (!userId || !clubId) return;
    const permissions =
      preset === 'full' ? [...ALL_CLUB_ADMIN_PERMISSIONS] : [...DEFAULT_CLUB_EB_PERMISSIONS];
    const res = assignUserClubMembership(
      userId,
      clubId,
      'club_admin',
      designation.trim() || 'EB Coordinator',
      permissions
    );
    setFeedback(res.message);
    setTimeout(() => setFeedback(''), 3000);
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Platform Oversight"
        title="Club Admins / EB Assignments"
        description="Assign unified Club Admin / EB authority scoped to individual clubs. Designations like President, Secretary, or Treasurer are titles — permissions govern actual access."
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Assign Club Admin / EB</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAssign} className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
            <select
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              aria-label="Select student account"
              className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs"
            >
              {eligibleUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.rollNumber})
                </option>
              ))}
            </select>
            <select
              value={clubId}
              onChange={(e) => setClubId(e.target.value)}
              aria-label="Select club"
              className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs"
            >
              {state.clubs.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="Designation (e.g., President)"
              aria-label="Designation"
              className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs"
            />
            <select
              value={preset}
              onChange={(e) => setPreset(e.target.value as 'default' | 'full')}
              aria-label="Permission preset"
              className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs"
            >
              <option value="default">Standard EB Permissions ({DEFAULT_CLUB_EB_PERMISSIONS.length})</option>
              <option value="full">Full Club Permissions ({ALL_CLUB_ADMIN_PERMISSIONS.length})</option>
            </select>
            <Button type="submit" size="sm" className="h-9">
              Assign EB
            </Button>
          </form>
        </CardContent>
      </Card>

      {assignments.length === 0 ? (
        <EmptyState
          icon={UserCog}
          title="No active Club Admin / EB assignments"
          description="Use the form above to authorize an executive for a club workspace."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-[#DCE3EE] bg-[#F5F8FC] text-[11px] font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                <tr>
                  <th className="px-5 py-3">Administrator</th>
                  <th className="px-5 py-3">Assigned Club</th>
                  <th className="px-5 py-3">Designation</th>
                  <th className="px-5 py-3">Permissions</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EE]">
                {assignments.map(({ membership, user, club }) => (
                  <tr key={membership.id} className="hover:bg-[#F5F8FC]/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0F1B2D]">{user!.name}</p>
                      <p className="text-xs text-[#52627A]">{user!.email}</p>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#0F1B2D]">{club!.name}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant="navy">{membership.designation}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#52627A]">
                      {(membership.permissions ?? DEFAULT_CLUB_EB_PERMISSIONS).length} /{' '}
                      {ALL_CLUB_ADMIN_PERMISSIONS.length}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="destructiveOutline"
                        size="sm"
                        onClick={() => {
                          const res = removeClubMembership(membership.id);
                          setFeedback(res.message);
                          setTimeout(() => setFeedback(''), 2500);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Remove</span>
                      </Button>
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
