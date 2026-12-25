import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Award, Calendar, CheckCircle2, FileBadge, Sparkles } from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
  PageSectionHeader,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import {
  getStudentApplicationViews,
  getStudentRegistrationViews,
} from '@/services/studentPortal';
import { formatIsoDate } from '@/utils/permissions';

export function StudentAchievementsPage() {
  const { state, currentUser } = usePlatform();

  const registrations = useMemo(
    () => (currentUser ? getStudentRegistrationViews(state, currentUser) : []),
    [state, currentUser]
  );

  const participationHistory = useMemo(
    () =>
      registrations.filter(
        (r) =>
          r.registration.status === 'Confirmed' ||
          r.registration.status === 'Registered'
      ),
    [registrations]
  );

  const selectedInductions = useMemo(
    () =>
      (currentUser ? getStudentApplicationViews(state, currentUser) : []).filter(
        (a) => a.application.status === 'Selected'
      ),
    [state, currentUser]
  );

  const campusHighlights = useMemo(
    () =>
      [...state.achievements].sort((a, b) => b.date.localeCompare(a.date)),
    [state.achievements]
  );

  return (
    <ContentContainer className="space-y-8">
      <PageHeader
        eyebrow="Activity & Recognition"
        title="Achievements"
        description="Review your event participation records, selected club inductions, and public campus milestones. Official certificates are only listed when issued by the institute."
      />

      {/* Personal Certificates — honest empty state (no fabricated certificates) */}
      <section className="space-y-4">
        <PageSectionHeader
          title="Issued Certificates"
          description="Verified digital certificates issued after official event completion and attendance verification."
        />
        <EmptyState
          icon={FileBadge}
          title="No issued certificates on file"
          description="Certificates are not generated in this frontend prototype. Verified certificates will appear here once issued by organizing clubs and SAC."
        />
      </section>

      {/* Personal Event Participation History (real records from state.eventRegistrations) */}
      <section className="space-y-4">
        <PageSectionHeader
          title={`Event Participation History (${participationHistory.length})`}
          description="Derived strictly from your active and past event registration records."
          actions={
            <Button asChild variant="outline" size="sm">
              <Link to="/student/registrations">View Registrations</Link>
            </Button>
          }
        />

        {participationHistory.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No event participation recorded yet"
            description="Register for eligible workshops, hackathons, and campus competitions to build your activity record."
            action={
              <Button asChild size="sm">
                <Link to="/student/events">Explore Events</Link>
              </Button>
            }
          />
        ) : (
          <Card className="divide-y divide-[#DCE3EE]">
            {participationHistory.map((item) => (
              <div
                key={item.registration.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#ECF7F1] text-[#17734A]">
                    <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0F1B2D]">
                      {item.event?.title ?? 'Event record'}
                    </p>
                    <p className="text-xs text-[#52627A]">
                      {item.organizer?.name ?? 'Campus Club'} ·{' '}
                      {item.event
                        ? formatIsoDate(item.event.date)
                        : formatIsoDate(item.registration.registeredAt)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={item.isPast ? 'default' : 'primary'}>
                    {item.isPast ? 'Completed' : item.lifecycle}
                  </Badge>
                  <Badge
                    variant={
                      item.registration.status === 'Confirmed'
                        ? 'success'
                        : 'outline'
                    }
                  >
                    {item.registration.status}
                  </Badge>
                </div>
              </div>
            ))}
          </Card>
        )}
      </section>

      {/* Selected Induction Recognitions */}
      {selectedInductions.length > 0 && (
        <section className="space-y-4">
          <PageSectionHeader
            title="Selected Club Inductions"
            description="Induction applications where you received a Selected decision."
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {selectedInductions.map((item) => (
              <Card key={item.application.id} className="p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#132542] text-[#9FD0FF]">
                    <Award className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F1B2D]">
                      {item.club?.name ?? 'Campus Club'}
                    </p>
                    <p className="text-xs text-[#52627A]">
                      {item.induction?.title ?? 'Induction Cycle'} · Updated{' '}
                      {formatIsoDate(item.application.updatedAt)}
                    </p>
                    <Badge variant="success" className="mt-2">
                      {item.application.membershipConfirmed
                        ? 'Membership Confirmed'
                        : 'Selected — Awaiting Confirmation'}
                    </Badge>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Public Campus Milestones (distinctly labeled as campus-wide, not personal) */}
      <section className="space-y-4">
        <PageSectionHeader
          title="Campus Community Milestones"
          description="Recent public recognitions published by NIT Rourkela clubs and societies."
        />
        {campusHighlights.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No public milestones published yet"
            description="Club recognitions and community highlights will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {campusHighlights.map((ach) => {
              const club = state.clubs.find((c) => c.id === ach.clubId);
              return (
                <Card key={ach.id} className="flex flex-col overflow-hidden">
                  <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#132542]">
                    <img
                      src={ach.image}
                      alt={ach.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge variant="navy">{ach.category}</Badge>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-medium text-[#52627A]">
                      {club?.name ?? 'NITR Society'} · {formatIsoDate(ach.date)}
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-[#0F1B2D]">
                      {ach.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#52627A]">
                      {ach.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </ContentContainer>
  );
}
