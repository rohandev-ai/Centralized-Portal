import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, RotateCcw, Shield } from 'lucide-react';
import {
  ContentContainer,
  PageHeader,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import { ALL_CLUB_ADMIN_PERMISSIONS } from '@/utils/permissions';

export function SuperAdminSettingsPage() {
  const { state, updatePlatformSettings, resetDemoData } = usePlatform();

  const [institutionName, setInstitutionName] = useState(
    state.platformSettings.institutionName
  );
  const [academicTerm, setAcademicTerm] = useState(
    state.platformSettings.academicTerm
  );
  const [sacEmail, setSacEmail] = useState(state.platformSettings.sacEmail);
  const [allowPublicBrowsing, setAllowPublicBrowsing] = useState(
    state.platformSettings.allowPublicBrowsing
  );
  const [requireSacClubApproval, setRequireSacClubApproval] = useState(
    state.platformSettings.requireSacClubApproval
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    setInstitutionName(state.platformSettings.institutionName);
    setAcademicTerm(state.platformSettings.academicTerm);
    setSacEmail(state.platformSettings.sacEmail);
    setAllowPublicBrowsing(state.platformSettings.allowPublicBrowsing);
    setRequireSacClubApproval(state.platformSettings.requireSacClubApproval);
  }, [state.platformSettings]);

  const superAdmins = state.users.filter((u) => u.platformRole === 'super_admin');
  const activeClubAdminAssignments = state.memberships.filter(
    (m) => m.status === 'active' && m.role === 'club_admin'
  ).length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = updatePlatformSettings({
      institutionName: institutionName.trim() || state.platformSettings.institutionName,
      academicTerm: academicTerm.trim() || state.platformSettings.academicTerm,
      sacEmail: sacEmail.trim() || state.platformSettings.sacEmail,
      allowPublicBrowsing,
      requireSacClubApproval,
    });
    setSavedMsg(res.message);
    setTimeout(() => setSavedMsg(''), 3000);
  };

  return (
    <ContentContainer size="narrow" className="space-y-6">
      <PageHeader
        eyebrow="Central Administration"
        title="Settings"
        description="Platform-level portal information, global governance defaults, and concise role/permission overview."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Portal Information</CardTitle>
            <CardDescription>
              Institutional identity displayed across platform consoles and public notices.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="ps-inst" className="block text-xs font-semibold text-[#0F1B2D]">
                Institution Name
              </label>
              <input
                id="ps-inst"
                required
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="ps-term" className="block text-xs font-semibold text-[#0F1B2D]">
                Academic Term
              </label>
              <input
                id="ps-term"
                required
                value={academicTerm}
                onChange={(e) => setAcademicTerm(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="ps-email" className="block text-xs font-semibold text-[#0F1B2D]">
                Central SAC / Admin Email
              </label>
              <input
                id="ps-email"
                type="email"
                required
                value={sacEmail}
                onChange={(e) => setSacEmail(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Global Access Settings</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-[#DCE3EE] pt-0">
            <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
              <div>
                <p className="text-sm font-medium text-[#0F1B2D]">Allow Public Browsing</p>
                <p className="text-xs text-[#52627A]">
                  Permit visitors without an account to browse public clubs, events, and announcements.
                </p>
              </div>
              <input
                type="checkbox"
                checked={allowPublicBrowsing}
                onChange={(e) => setAllowPublicBrowsing(e.target.checked)}
                className="h-4 w-4 accent-[#3B6EA5]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
              <div>
                <p className="text-sm font-medium text-[#0F1B2D]">
                  Require Approval for New Clubs
                </p>
                <p className="text-xs text-[#52627A]">
                  Newly submitted club registrations remain Pending until approved by Super Admin.
                </p>
              </div>
              <input
                type="checkbox"
                checked={requireSacClubApproval}
                onChange={(e) => setRequireSacClubApproval(e.target.checked)}
                className="h-4 w-4 accent-[#3B6EA5]"
              />
            </label>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {savedMsg ? (
            <p role="status" className="flex items-center gap-1.5 text-xs font-medium text-[#17734A]">
              <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
              <span>{savedMsg}</span>
            </p>
          ) : (
            <span className="text-xs text-[#52627A]">
              Changes take effect across the prototype immediately.
            </span>
          )}
          <Button type="submit">Save Settings</Button>
        </div>
      </form>

      {/* Consolidated Access & Permission Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#3B6EA5]" strokeWidth={1.75} />
            <span>Access &amp; Permission Overview</span>
          </CardTitle>
          <CardDescription>
            Exactly five dashboard experiences powered by three account types. Club Admin permissions never grant platform-level control.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] p-3">
              <Badge variant="warning">external</Badge>
              <p className="mt-2 font-semibold text-[#0F1B2D]">External User</p>
              <p className="mt-0.5 text-[#52627A]">Public events eligible for external guests.</p>
            </div>
            <div className="rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] p-3">
              <Badge variant="primary">student</Badge>
              <p className="mt-2 font-semibold text-[#0F1B2D]">Student / Member / EB</p>
              <p className="mt-0.5 text-[#52627A]">Single account with scoped club permissions ({activeClubAdminAssignments} active EB).</p>
            </div>
            <div className="rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] p-3">
              <Badge variant="navy">super_admin</Badge>
              <p className="mt-2 font-semibold text-[#0F1B2D]">Super Admin</p>
              <p className="mt-0.5 text-[#52627A]">{superAdmins.length} privileged account(s) overseeing the portal.</p>
            </div>
          </div>

          <p className="text-xs text-[#52627A]">
            {ALL_CLUB_ADMIN_PERMISSIONS.length} granular club-level permissions are scoped exclusively inside individual Club Admin workspaces.
          </p>
        </CardContent>
      </Card>

      {/* Prototype Data Reset */}
      <Card className="border-[#B42318]/25">
        <CardHeader>
          <CardTitle className="text-[#B42318]">Prototype Data Reset</CardTitle>
          <CardDescription>
            Restore all client-side <code>localStorage</code> demo records to their initial seeded state.
            This signs out the current session.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          {confirmReset ? (
            <>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
              >
                Confirm Reset Demo Data
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setConfirmReset(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <Button type="button" variant="destructiveOutline" size="sm" onClick={() => setConfirmReset(true)}>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Reset Demo State</span>
            </Button>
          )}
        </CardContent>
      </Card>
    </ContentContainer>
  );
}
