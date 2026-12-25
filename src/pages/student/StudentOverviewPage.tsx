import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Building2,
  Calendar,
  ClipboardList,
  Compass,
  FileText,
  MapPin,
  Megaphone,
  Ticket,
} from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
  PageSectionHeader,
  StatCard,
  StatsStrip,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import {
  getApplicationStatusTone,
  getRegistrationStatusTone,
  getStudentApplicationViews,
  getStudentEventViews,
  getStudentInductionViews,
  getStudentRegistrationViews,
  getStudentVisibleAnnouncements,
  type StudentEventView,
  type StudentInductionView,
} from '@/services/studentPortal';
import { formatIsoDate, formatTimeAgo, getUserMemberships } from '@/utils/permissions';
import { StudentEventDialog } from './StudentEventDialog';
import { StudentInductionDialog } from './StudentInductionDialog';

export function StudentOverviewPage() {
  const { state, currentUser } = usePlatform();
  const [selectedEvent, setSelectedEvent] = useState<StudentEventView | null>(null);
  const [eventRegister, setEventRegister] = useState(false);
  const [selectedInduction, setSelectedInduction] = useState<StudentInductionView | null>(null);

  const memberships = useMemo(
    () => (currentUser ? getUserMemberships(currentUser.id, state.memberships) : []),
    [currentUser, state.memberships]
  );

  const applications = useMemo(
    () => (currentUser ? getStudentApplicationViews(state, currentUser) : []),
    [state, currentUser]
  );

  const registrations = useMemo(
    () => (currentUser ? getStudentRegistrationViews(state, currentUser) : []),
    [state, currentUser]
  );

  const inductions = useMemo(
    () => getStudentInductionViews(state, currentUser),
    [state, currentUser]
  );
  const openInductions = inductions.filter((i) => i.windowState === 'Open');

  const events = useMemo(
    () => getStudentEventViews(state, currentUser),
    [state, currentUser]
  );
  const upcomingEvents = events.filter((e) => e.lifecycle !== 'Completed');

  const announcements = useMemo(
    () => getStudentVisibleAnnouncements(state).slice(0, 3),
    [state]
  );

  const recentNotifications = useMemo(
    () =>
      currentUser
        ? [...state.notifications]
            .filter((n) => n.userId === currentUser.id)
            .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
            .slice(0, 3)
        : [],
    [state.notifications, currentUser]
  );

  const activeRegs = registrations.filter(
    (r) => !r.isPast && r.registration.status !== 'Cancelled'
  );
  const pendingApps = applications.filter((a) =>
    ['Submitted', 'Under Review', 'Shortlisted'].includes(a.application.status)
  );

  const firstName = currentUser?.name.split(' ')[0] ?? 'Student';

  return (
    <ContentContainer className="space-y-8">
      <PageHeader
        eyebrow={`NIT Rourkela · ${currentUser?.department ?? 'Student Portal'}`}
        title={`Welcome, ${firstName}`}
        description="Discover societies, apply for open inductions, register for eligible campus events, and track your applications in one place."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/student/clubs">
                <Compass className="h-4 w-4" strokeWidth={1.75} />
                <span>Explore Clubs</span>
              </Link>
            </Button>
            <Button asChild>
              <Link to="/student/inductions">
                <ClipboardList className="h-4 w-4" strokeWidth={1.75} />
                <span>View Inductions</span>
              </Link>
            </Button>
          </>
        }
      />

      {/* Contextual workspace banner ONLY if student already has approved club memberships */}
      {memberships.length > 0 && (
        <Card className="flex flex-col gap-3 border-[#3B6EA5]/25 bg-[#EEF3F9] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#132542] text-[#9FD0FF]">
              <Building2 className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#0F1B2D]">
                You have approved membership in {memberships.length}{' '}
                {memberships.length === 1 ? 'club' : 'clubs'}
              </p>
              <p className="text-xs text-[#52627A]">
                Switch to your Club Member workspace for internal tasks, meetings,
                attendance, and announcements.
              </p>
            </div>
          </div>
          <Button asChild variant="navy" size="sm" className="shrink-0">
            <Link to={`/member/clubs/${memberships[0].clubId}`}>
              <span>Open Club Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </Button>
        </Card>
      )}

      <StatsStrip>
        <StatCard
          label="Active Applications"
          value={pendingApps.length}
          meta={`${applications.length} total submitted`}
          icon={FileText}
          tone="primary"
        />
        <StatCard
          label="Upcoming Registrations"
          value={activeRegs.length}
          meta={`${registrations.length} total event records`}
          icon={Ticket}
          tone="success"
        />
        <StatCard
          label="Open Inductions"
          value={openInductions.length}
          meta="Accepting student applications"
          icon={ClipboardList}
          tone="warning"
        />
        <StatCard
          label="Upcoming Events"
          value={upcomingEvents.length}
          meta="Eligible for NITR students"
          icon={Calendar}
          tone="default"
        />
      </StatsStrip>

      {/* Upcoming Eligible Events */}
      <section className="space-y-4">
        <PageSectionHeader
          title="Upcoming Eligible Events"
          description="Campus workshops, competitions, and showcases open to verified NIT Rourkela students."
          actions={
            <Button asChild variant="ghost" size="sm">
              <Link to="/student/events">
                <span>All events</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </Button>
          }
        />

        {upcomingEvents.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No upcoming events"
            description="Check back soon for new workshops, hackathons, and cultural events."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {upcomingEvents.slice(0, 3).map((item) => (
              <Card key={item.event.id} className="flex flex-col overflow-hidden">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#132542]">
                  <img
                    src={item.event.poster}
                    alt={item.event.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <Badge variant="navy">{item.event.category}</Badge>
                    {item.lifecycle === 'Ongoing' && (
                      <Badge variant="warning">Ongoing</Badge>
                    )}
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-medium text-[#52627A]">
                    {item.organizer?.name ?? 'Campus Club'}
                  </p>
                  <h3 className="mt-1 line-clamp-2 text-[15px] leading-snug font-semibold text-[#0F1B2D]">
                    {item.event.title}
                  </h3>
                  <div className="mt-3 space-y-1 text-xs text-[#52627A]">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                      <span>{formatIsoDate(item.event.date)} · {item.event.time}</span>
                    </p>
                    <p className="flex items-center gap-1.5 truncate">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                      <span className="truncate">{item.event.venue}</span>
                    </p>
                  </div>
                  <div className="mt-auto pt-4">
                    <div className="flex items-center justify-between gap-2 border-t border-[#DCE3EE] pt-3.5">
                      {item.registration ? (
                        <Badge variant={getRegistrationStatusTone(item.registration.status)}>
                          {item.registration.status}
                        </Badge>
                      ) : (
                        <span className="text-[11px] text-[#52627A]">
                          Due {formatIsoDate(item.event.registrationDeadline)}
                        </span>
                      )}
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedEvent(item);
                            setEventRegister(false);
                          }}
                        >
                          Details
                        </Button>
                        {item.canRegister && (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              setSelectedEvent(item);
                              setEventRegister(true);
                            }}
                          >
                            Register
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Active Inductions + Application Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-7">
          <PageSectionHeader
            title="Active Induction Opportunities"
            description="Clubs currently accepting applications. Membership begins only after approval."
            actions={
              <Button asChild variant="ghost" size="sm">
                <Link to="/student/inductions">
                  <span>All inductions</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
              </Button>
            }
          />

          {openInductions.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No open induction cycles"
              description="All clubs are currently between recruitment windows."
            />
          ) : (
            <Card className="divide-y divide-[#DCE3EE]">
              {openInductions.slice(0, 4).map((item) => (
                <div
                  key={item.induction.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-[#0F1B2D]">
                        {item.club?.name ?? item.induction.title}
                      </p>
                      <Badge variant="success">Open</Badge>
                      {item.application && (
                        <Badge variant={getApplicationStatusTone(item.application.status)}>
                          {item.application.status}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#52627A]">
                      {item.induction.eligibility} · Deadline{' '}
                      {formatIsoDate(item.induction.deadline)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant={item.canApply ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedInduction(item)}
                  >
                    {item.canApply ? 'Apply' : 'View'}
                  </Button>
                </div>
              ))}
            </Card>
          )}
        </section>

        <section className="space-y-4 lg:col-span-5">
          <PageSectionHeader
            title="Recent Applications"
            actions={
              <Button asChild variant="ghost" size="sm">
                <Link to="/student/applications">
                  <span>Track all</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
              </Button>
            }
          />

          {applications.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No applications submitted"
              description="Apply to an open club induction to track its review status here."
              action={
                <Button asChild size="sm">
                  <Link to="/student/inductions">Explore Inductions</Link>
                </Button>
              }
            />
          ) : (
            <Card className="divide-y divide-[#DCE3EE]">
              {applications.slice(0, 3).map((item) => (
                <div key={item.application.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0F1B2D]">
                      {item.club?.name ?? 'Campus Club'}
                    </p>
                    <Badge variant={getApplicationStatusTone(item.application.status)}>
                      {item.application.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-[#52627A]">
                    Updated {formatTimeAgo(item.application.updatedAt)}
                  </p>
                  {item.application.remarks && (
                    <p className="mt-1.5 text-xs text-[#0F1B2D]">
                      {item.application.remarks}
                    </p>
                  )}
                </div>
              ))}
            </Card>
          )}
        </section>
      </div>

      {/* Recent Announcements + Recent Notifications */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-7">
          <PageSectionHeader
            title="Recent Announcements"
            actions={
              <Button asChild variant="ghost" size="sm">
                <Link to="/student/announcements">
                  <span>All announcements</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
              </Button>
            }
          />

          {announcements.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="No public announcements"
              description="Institute and public club notices will appear here."
            />
          ) : (
            <div className="space-y-3">
              {announcements.map((ann) => (
                <Card key={ann.id} className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline">{ann.category}</Badge>
                    <span className="text-[11px] text-[#52627A]">
                      {formatTimeAgo(ann.publishedAt)}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-[#0F1B2D]">
                    {ann.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#52627A]">
                    {ann.content}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4 lg:col-span-5">
          <PageSectionHeader
            title="Recent Notifications"
            actions={
              <Button asChild variant="ghost" size="sm">
                <Link to="/student/notifications">
                  <span>Inbox</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
              </Button>
            }
          />

          {recentNotifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No notifications yet"
              description="Application updates and event reminders will appear here."
            />
          ) : (
            <Card className="divide-y divide-[#DCE3EE]">
              {recentNotifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 ${!n.read ? 'bg-[#F5F8FC]' : 'bg-white'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-[#0F1B2D]">
                      {n.title}
                    </p>
                    {!n.read && <Badge variant="primary">New</Badge>}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-[#52627A]">
                    {n.description}
                  </p>
                  <p className="mt-1 text-[11px] text-[#52627A]/80">
                    {formatTimeAgo(n.timestamp)}
                  </p>
                </div>
              ))}
            </Card>
          )}
        </section>
      </div>

      <StudentEventDialog
        item={selectedEvent}
        open={Boolean(selectedEvent)}
        onOpenChange={(open) => {
          if (!open) setSelectedEvent(null);
        }}
        defaultShowForm={eventRegister}
      />

      <StudentInductionDialog
        item={selectedInduction}
        open={Boolean(selectedInduction)}
        onOpenChange={(open) => {
          if (!open) setSelectedInduction(null);
        }}
      />
    </ContentContainer>
  );
}
