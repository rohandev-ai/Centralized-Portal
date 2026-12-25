import { Shield } from 'lucide-react';
import {
  ContentContainer,
  PageHeader,
  PageSectionHeader,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import { CLUB_PERMISSION_METADATA } from '@/services/clubAdminPortal';
import {
  ALL_CLUB_ADMIN_PERMISSIONS,
  DEFAULT_CLUB_EB_PERMISSIONS,
} from '@/utils/permissions';

export function SuperAdminPermissionsPage() {
  const { state } = usePlatform();

  const superAdmins = state.users.filter((u) => u.platformRole === 'super_admin');
  const clubAdminAssignments = state.memberships.filter(
    (m) => m.status === 'active' && m.role === 'club_admin'
  );

  return (
    <ContentContainer className="space-y-8">
      <PageHeader
        eyebrow="Governance"
        title="Platform Permissions Overview"
        description="Clear separation between platform-wide roles and club-scoped administrative permissions. Club Admin permissions never grant platform-level privileges."
      />

      {/* Platform-Level Roles */}
      <section className="space-y-4">
        <PageSectionHeader
          title="Platform Account Roles"
          description="Exactly five dashboard experiences built on three platform account types plus club membership records."
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="p-5">
            <Badge variant="warning">external</Badge>
            <h3 className="mt-2.5 text-sm font-semibold text-[#0F1B2D]">External User</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#52627A]">
              Personal email accounts outside NIT Rourkela. Can browse and register only for
              events explicitly marked as external eligible.
            </p>
          </Card>
          <Card className="p-5">
            <Badge variant="primary">student</Badge>
            <h3 className="mt-2.5 text-sm font-semibold text-[#0F1B2D]">
              Student / Member / Club Admin
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#52627A]">
              Verified NITR student account. Gains Club Member or Club Admin / EB workspace
              access strictly through approved club membership records.
            </p>
          </Card>
          <Card className="p-5">
            <Badge variant="navy">super_admin</Badge>
            <h3 className="mt-2.5 text-sm font-semibold text-[#0F1B2D]">Super Admin</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#52627A]">
              Privileged platform operator role overseeing users, clubs, club admin assignments,
              events, announcements, reports, audit logs, and settings.
            </p>
          </Card>
        </div>
      </section>

      {/* Privileged Platform Accounts */}
      <section className="space-y-4">
        <PageSectionHeader
          title={`Privileged Super Admin Accounts (${superAdmins.length})`}
          description="Public registration never allows selecting privileged roles."
        />
        <Card className="divide-y divide-[#DCE3EE]">
          {superAdmins.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="text-sm font-semibold text-[#0F1B2D]">{u.name}</p>
                <p className="text-xs text-[#52627A]">
                  {u.email} · {u.rollNumber}
                </p>
              </div>
              <Badge variant="navy">
                <Shield className="h-3 w-3" strokeWidth={1.75} />
                <span>Platform Super Admin</span>
              </Badge>
            </div>
          ))}
        </Card>
      </section>

      {/* Club-Level Granular Permission Catalog */}
      <Card>
        <CardHeader>
          <CardTitle>
            Club-Level Permission Catalog ({ALL_CLUB_ADMIN_PERMISSIONS.length})
          </CardTitle>
          <p className="text-xs text-[#52627A]">
            Applies strictly inside each authorized club&apos;s workspace. Currently{' '}
            <strong className="text-[#0F1B2D]">{clubAdminAssignments.length}</strong> active
            Club Admin / EB assignments exist across the registry.
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-[#DCE3EE] border-t border-[#DCE3EE]">
            {ALL_CLUB_ADMIN_PERMISSIONS.map((perm) => {
              const meta = CLUB_PERMISSION_METADATA[perm];
              const isDefault = DEFAULT_CLUB_EB_PERMISSIONS.includes(perm);
              return (
                <div
                  key={perm}
                  className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0F1B2D]">{meta.label}</p>
                    <p className="text-xs text-[#52627A]">{meta.description}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-[11px] text-[#52627A]">{perm}</span>
                    <Badge variant={isDefault ? 'primary' : 'warning'}>
                      {isDefault ? 'Standard EB' : 'Elevated'}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </ContentContainer>
  );
}
