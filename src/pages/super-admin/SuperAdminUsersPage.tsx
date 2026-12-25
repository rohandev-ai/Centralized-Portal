import { useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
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
import type { UserDisplayStatus } from '@/data/superAdminDemoData';
import type { PlatformRole, User } from '@/types/platform';

type CategoryFilter =
  | 'all'
  | 'external'
  | 'student_plain'
  | 'member'
  | 'club_admin'
  | 'super_admin';

interface ConfirmUserAction {
  user: User;
  nextStatus: UserDisplayStatus;
}

function statusVariant(status: UserDisplayStatus) {
  if (status === 'Active') return 'success' as const;
  if (status === 'Suspended') return 'danger' as const;
  return 'default' as const;
}

export function SuperAdminUsersPage() {
  const { state, currentUser, updateUserPlatformRole, updateUserAccountStatus } =
    usePlatform();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [selected, setSelected] = useState<User | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmUserAction | null>(null);
  const [suspendedIds, setSuspendedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');

  const describeUser = (u: User) => {
    const activeMemberships = state.memberships.filter(
      (m) => m.userId === u.id && m.status === 'active'
    );
    const isAdmin = activeMemberships.some((m) => m.role === 'club_admin');
    const isMember = activeMemberships.length > 0;
    const status: UserDisplayStatus = suspendedIds.includes(u.id)
      ? 'Suspended'
      : u.accountStatus === 'inactive'
      ? 'Inactive'
      : 'Active';
    return { activeMemberships, isAdmin, isMember, status };
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.users.filter((u) => {
      const { isAdmin, isMember } = describeUser(u);
      if (category === 'external' && u.platformRole !== 'external') return false;
      if (category === 'student_plain' && (u.platformRole !== 'student' || isMember))
        return false;
      if (category === 'member' && (!isMember || isAdmin)) return false;
      if (category === 'club_admin' && !isAdmin) return false;
      if (category === 'super_admin' && u.platformRole !== 'super_admin') return false;
      if (!q) return true;
      const roleTokens = `${u.platformRole} ${isAdmin ? 'club admin eb' : ''} ${
        isMember ? 'club member' : ''
      }`.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.rollNumber.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        roleTokens.includes(q)
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.users, state.memberships, query, category, suspendedIds]);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const applyAccountStatus = (user: User, nextStatus: UserDisplayStatus) => {
    if (nextStatus === 'Suspended') {
      setSuspendedIds((p) => (p.includes(user.id) ? p : [...p, user.id]));
      const res = updateUserAccountStatus(user.id, 'inactive');
      notify(res.ok ? `Suspended account for ${user.name}.` : res.message);
    } else if (nextStatus === 'Inactive') {
      setSuspendedIds((p) => p.filter((id) => id !== user.id));
      const res = updateUserAccountStatus(user.id, 'inactive');
      notify(res.message);
    } else {
      setSuspendedIds((p) => p.filter((id) => id !== user.id));
      const res = updateUserAccountStatus(user.id, 'active');
      notify(res.message);
    }
    if (selected?.id === user.id) {
      setSelected({
        ...user,
        accountStatus: nextStatus === 'Active' ? 'active' : 'inactive',
      });
    }
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Central Administration"
        title="Users"
        description="View and govern every portal account. A single student account holds approved club memberships and EB permissions without creating duplicate accounts."
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      <Card className="space-y-3 p-4">
        <div className="relative md:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52627A]" strokeWidth={1.75} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, official email, branch, or role..."
            aria-label="Search portal users"
            className="h-9 w-full rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] pr-3 pl-9 text-sm focus:border-[#3B6EA5] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', 'All Users'],
              ['external', 'External Users'],
              ['student_plain', 'Students'],
              ['member', 'Club Members'],
              ['club_admin', 'Club Admins / EB'],
              ['super_admin', 'Super Admin'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategory(id)}
              className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-medium ${
                category === id
                  ? 'border-[#132542] bg-[#132542] text-white'
                  : 'border-[#DCE3EE] bg-white text-[#52627A] hover:bg-[#EEF3F9]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching users"
          description="Try broadening your search or selecting another role filter."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[#DCE3EE] bg-[#F5F8FC] text-[11px] font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role &amp; Access</th>
                  <th className="px-5 py-3">Branch / Affiliation</th>
                  <th className="px-5 py-3">Memberships</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EE]">
                {filtered.map((user) => {
                  const { activeMemberships, isAdmin, isMember, status } = describeUser(user);
                  return (
                    <tr key={user.id} className="hover:bg-[#F5F8FC]/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#0F1B2D]">{user.name}</p>
                        <p className="text-xs text-[#52627A]">{user.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge
                            variant={
                              user.platformRole === 'super_admin'
                                ? 'navy'
                                : user.platformRole === 'external'
                                ? 'warning'
                                : 'primary'
                            }
                          >
                            {user.platformRole === 'super_admin'
                              ? 'Super Admin'
                              : user.platformRole === 'external'
                              ? 'External'
                              : 'Student'}
                          </Badge>
                          {isAdmin && <Badge variant="outline">EB Admin</Badge>}
                          {!isAdmin && isMember && <Badge variant="outline">Member</Badge>}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#52627A]">
                        {user.department}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#52627A]">
                        {activeMemberships.length === 0
                          ? 'None'
                          : `${activeMemberships.length} active`}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={statusVariant(status)}>{status}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button type="button" variant="outline" size="sm" onClick={() => setSelected(user)}>
                          Details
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

      {/* User Detail Dialog */}
      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="top-1/2 max-h-[88vh] max-w-lg -translate-y-1/2 overflow-y-auto p-6">
          {selected && (() => {
            const { activeMemberships, status } = describeUser(selected);
            const isSelf = selected.id === currentUser?.id;
            return (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
                      {selected.name}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-[#52627A]">
                      {selected.email} · {selected.rollNumber}
                    </DialogDescription>
                  </div>
                  <Badge variant={statusVariant(status)}>{status}</Badge>
                </div>

                <dl className="grid grid-cols-2 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-3.5 text-xs">
                  <div>
                    <dt className="text-[#52627A]">Department / Affiliation</dt>
                    <dd className="font-semibold text-[#0F1B2D]">{selected.department}</dd>
                  </div>
                  <div>
                    <dt className="text-[#52627A]">Year / Type</dt>
                    <dd className="font-semibold text-[#0F1B2D]">{selected.year}</dd>
                  </div>
                </dl>

                <div>
                  <p className="text-xs font-semibold text-[#0F1B2D]">Club Memberships (Single Account)</p>
                  {activeMemberships.length === 0 ? (
                    <p className="mt-1 text-xs text-[#52627A]">No approved club memberships.</p>
                  ) : (
                    <ul className="mt-1.5 space-y-1.5 text-xs">
                      {activeMemberships.map((m) => {
                        const c = state.clubs.find((item) => item.id === m.clubId);
                        return (
                          <li key={m.id} className="flex items-center justify-between rounded-md border border-[#DCE3EE] px-3 py-2">
                            <span className="font-medium text-[#0F1B2D]">{c?.name ?? m.clubId}</span>
                            <Badge variant={m.role === 'club_admin' ? 'navy' : 'outline'}>
                              {m.role === 'club_admin' ? `EB · ${m.designation}` : m.designation}
                            </Badge>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="space-y-2 border-t border-[#DCE3EE] pt-4">
                  <label htmlFor="sa-role" className="block text-xs font-semibold text-[#0F1B2D]">
                    Platform Account Role
                  </label>
                  <select
                    id="sa-role"
                    value={selected.platformRole}
                    disabled={isSelf}
                    onChange={(e) => {
                      const next = e.target.value as PlatformRole;
                      const res = updateUserPlatformRole(selected.id, next);
                      notify(res.message);
                      if (res.ok) setSelected({ ...selected, platformRole: next });
                    }}
                    className="h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm disabled:opacity-60"
                  >
                    <option value="external">External User</option>
                    <option value="student">Student</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE3EE] pt-4">
                  {isSelf ? (
                    <span className="text-xs text-[#52627A]">Current account cannot be deactivated.</span>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {status !== 'Active' && (
                        <Button type="button" variant="navy" size="sm" onClick={() => setConfirmAction({ user: selected, nextStatus: 'Active' })}>
                          Activate
                        </Button>
                      )}
                      {status === 'Active' && (
                        <Button type="button" variant="outline" size="sm" onClick={() => setConfirmAction({ user: selected, nextStatus: 'Inactive' })}>
                          Deactivate
                        </Button>
                      )}
                      {status !== 'Suspended' && (
                        <Button type="button" variant="destructiveOutline" size="sm" onClick={() => setConfirmAction({ user: selected, nextStatus: 'Suspended' })}>
                          Suspend
                        </Button>
                      )}
                    </div>
                  )}
                  <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(null)}>
                    Close
                  </Button>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Account Status Confirmation Dialog */}
      <Dialog open={Boolean(confirmAction)} onOpenChange={(o) => !o && setConfirmAction(null)}>
        <DialogContent className="top-1/2 max-w-md -translate-y-1/2 p-6">
          {confirmAction && (
            <div className="space-y-4">
              <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
                {confirmAction.nextStatus === 'Active'
                  ? `Activate ${confirmAction.user.name}?`
                  : confirmAction.nextStatus === 'Suspended'
                  ? `Suspend ${confirmAction.user.name}?`
                  : `Deactivate ${confirmAction.user.name}?`}
              </DialogTitle>
              <DialogDescription className="text-sm text-[#52627A]">
                {confirmAction.nextStatus === 'Active'
                  ? 'Restores portal sign-in access for this account.'
                  : 'Prevents sign-in across all dashboard namespaces until reactivated by Super Admin.'}
              </DialogDescription>
              <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setConfirmAction(null)}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={confirmAction.nextStatus === 'Active' ? 'navy' : 'destructive'}
                  onClick={() => {
                    applyAccountStatus(confirmAction.user, confirmAction.nextStatus);
                    setConfirmAction(null);
                  }}
                >
                  Confirm {confirmAction.nextStatus}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
