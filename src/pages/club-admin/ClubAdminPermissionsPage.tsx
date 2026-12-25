import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Shield } from 'lucide-react';
import {
  ContentContainer,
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
  CLUB_PERMISSION_METADATA,
  getClubById,
  getClubRoster,
  type ClubRosterRow,
} from '@/services/clubAdminPortal';
import type { ClubAdminPermission, ClubRole } from '@/types/platform';
import {
  ALL_CLUB_ADMIN_PERMISSIONS,
  DEFAULT_CLUB_EB_PERMISSIONS,
  getUserClubPermissions,
} from '@/utils/permissions';

export function ClubAdminPermissionsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, currentUser, updateClubMemberRole } = usePlatform();

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const roster = useMemo(
    () => getClubRoster(state, clubId).filter((r) => r.membership.status === 'active'),
    [state, clubId]
  );

  const actorPermissions = useMemo(
    () => getUserClubPermissions(currentUser, clubId, state.memberships),
    [currentUser, clubId, state.memberships]
  );
  const isSuperAdmin = currentUser?.platformRole === 'super_admin';

  const [editing, setEditing] = useState<ClubRosterRow | null>(null);
  const [roleDraft, setRoleDraft] = useState<ClubRole>('member');
  const [desigDraft, setDesigDraft] = useState('');
  const [permDraft, setPermDraft] = useState<ClubAdminPermission[]>([]);
  const [feedback, setFeedback] = useState('');

  if (!club) return null;

  const openEditor = (row: ClubRosterRow) => {
    setEditing(row);
    setRoleDraft(row.membership.role);
    setDesigDraft(row.membership.designation);
    setPermDraft(
      row.membership.role === 'club_admin'
        ? row.membership.permissions ?? [...DEFAULT_CLUB_EB_PERMISSIONS]
        : [...DEFAULT_CLUB_EB_PERMISSIONS]
    );
  };

  const togglePerm = (perm: ClubAdminPermission) => {
    if (!isSuperAdmin && !actorPermissions.includes(perm)) return;
    setPermDraft((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleSave = () => {
    if (!editing) return;
    const res = updateClubMemberRole(
      clubId,
      editing.membership.id,
      roleDraft,
      desigDraft,
      roleDraft === 'club_admin' ? permDraft : undefined
    );
    setFeedback(res.message);
    setTimeout(() => setFeedback(''), 3000);
    if (res.ok) setEditing(null);
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="EB & Permission Management"
        description="Club Admin / EB is a single unified role. Titles like President or Secretary are designations, while granular permissions control what each EB member can manage."
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      <Card className="divide-y divide-[#DCE3EE]">
        {roster.map((row) => {
          const isAdmin = row.membership.role === 'club_admin';
          const perms = isAdmin
            ? row.membership.permissions ?? [...DEFAULT_CLUB_EB_PERMISSIONS]
            : [];
          return (
            <div
              key={row.membership.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-[#0F1B2D]">{row.user.name}</p>
                  <Badge variant={isAdmin ? 'navy' : 'outline'}>
                    {isAdmin ? 'Club Admin / EB' : 'Member'}
                  </Badge>
                  <span className="text-xs text-[#52627A]">
                    {row.membership.designation}
                  </span>
                </div>
                <p className="text-xs text-[#52627A]">
                  {isAdmin
                    ? `${perms.length} of ${ALL_CLUB_ADMIN_PERMISSIONS.length} permissions assigned`
                    : 'Member workspace access only'}
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => openEditor(row)}>
                <Shield className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Configure Access</span>
              </Button>
            </div>
          );
        })}
      </Card>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="top-1/2 max-h-[88vh] max-w-xl -translate-y-1/2 overflow-y-auto p-6">
          {editing && (
            <div className="space-y-4">
              <div>
                <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
                  Access for {editing.user.name}
                </DialogTitle>
                <DialogDescription className="text-xs text-[#52627A]">
                  You can only grant permissions that your own account already holds.
                </DialogDescription>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="p-role" className="block text-xs font-semibold text-[#0F1B2D]">
                    Club Role
                  </label>
                  <select
                    id="p-role"
                    value={roleDraft}
                    onChange={(e) => setRoleDraft(e.target.value as ClubRole)}
                    className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  >
                    <option value="member">Member</option>
                    <option value="club_admin">Club Admin / EB</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="p-desig" className="block text-xs font-semibold text-[#0F1B2D]">
                    Designation (Title Only)
                  </label>
                  <input
                    id="p-desig"
                    value={desigDraft}
                    onChange={(e) => setDesigDraft(e.target.value)}
                    placeholder="e.g., President, Secretary, Coordinator"
                    className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
              </div>

              {roleDraft === 'club_admin' && (
                <div className="space-y-2 border-t border-[#DCE3EE] pt-4">
                  <p className="text-xs font-semibold text-[#0F1B2D]">
                    Granular Permissions ({permDraft.length})
                  </p>
                  <div className="divide-y divide-[#DCE3EE] rounded-[10px] border border-[#DCE3EE]">
                    {ALL_CLUB_ADMIN_PERMISSIONS.map((perm) => {
                      const meta = CLUB_PERMISSION_METADATA[perm];
                      const allowedToGrant = isSuperAdmin || actorPermissions.includes(perm);
                      const checked = permDraft.includes(perm);
                      return (
                        <label
                          key={perm}
                          className={`flex items-start justify-between gap-3 p-3 text-xs ${
                            allowedToGrant ? 'cursor-pointer hover:bg-[#F5F8FC]' : 'cursor-not-allowed opacity-55'
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-[#0F1B2D]">{meta.label}</p>
                            <p className="text-[#52627A]">{meta.description}</p>
                          </div>
                          <input
                            type="checkbox"
                            disabled={!allowedToGrant}
                            checked={checked}
                            onChange={() => togglePerm(perm)}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-[#3B6EA5]"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="button" size="sm" onClick={handleSave}>
                  Save Access
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
