import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarClock,
  CheckSquare,
  Compass,
  Megaphone,
  Users,
} from 'lucide-react';
import { ClubEmblem } from '@/components/ClubEmblem';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
import { EASE_EDITORIAL, REVEAL_TRANSITION } from '@/components/motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import {
  getMemberAnnouncementsForClub,
  getMemberMeetingsForClub,
  getMemberTasksForClub,
  getMemberWorkspaces,
} from '@/services/memberPortal';
import { formatIsoDate } from '@/utils/permissions';

/**
 * Dedicated entry page for the Club Member Dashboard ("My Clubs").
 * Lists ONLY clubs where the signed-in student holds approved active membership.
 * Never displays applied-only clubs or invented memberships.
 */
export function MemberMyClubsPage() {
  const { state, currentUser } = usePlatform();

  const workspaces = useMemo(
    () => getMemberWorkspaces(state, currentUser),
    [state, currentUser]
  );

  if (!currentUser) return null;

  const firstName = currentUser.name.split(' ')[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={REVEAL_TRANSITION}
    >
      <ContentContainer className="space-y-8">
        <PageHeader
          eyebrow="Club Member · Multi-Club Account"
          title="My Clubs"
          description={`Welcome back, ${firstName}. Select an approved club below to open its dedicated workspace. All clubs share your single NIT Rourkela student account (${currentUser.email}).`}
        />

        {workspaces.length === 0 ? (
          <EmptyState
            icon={Compass}
            title="No approved club memberships yet"
            description="Only clubs where your membership has been approved and confirmed appear here. Clubs you have applied to remain outside your member workspace until confirmed."
            action={
              <Button asChild size="sm" variant="navy">
                <Link to="/member/explore-clubs">Explore Clubs</Link>
              </Button>
            }
          />
        ) : (
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#52627A]">
              {workspaces.length}{' '}
              {workspaces.length === 1
                ? 'approved club membership'
                : 'approved club memberships'}
            </p>

            <div
              className={`grid grid-cols-1 gap-5 ${
                workspaces.length === 1
                  ? 'max-w-xl'
                  : 'md:grid-cols-2 xl:grid-cols-3'
              }`}
            >
              {workspaces.map((ws, idx) => {
                const openTasks = getMemberTasksForClub(
                  state,
                  currentUser,
                  ws.club.id
                ).filter((t) => t.task.status !== 'Completed').length;
                const upcomingMeetings = getMemberMeetingsForClub(
                  state,
                  currentUser,
                  ws.club.id
                ).filter((m) => !m.isPast).length;
                const announcements = getMemberAnnouncementsForClub(
                  state,
                  ws.club.id
                ).length;

                return (
                  <motion.div
                    key={ws.club.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: Math.min(idx * 0.06, 0.24),
                      ease: EASE_EDITORIAL,
                    }}
                    whileHover={{ y: -3 }}
                    className="flex"
                  >
                    <Card className="flex w-full flex-col overflow-hidden transition-all duration-200 hover:border-[#3B6EA5]/50 hover:shadow-[0_12px_28px_-14px_rgba(15,27,45,0.2)]">
                      <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#132542]">
                        <img
                          src={ws.club.banner}
                          alt={ws.club.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/80 via-[#060D1A]/25 to-[#060D1A]/20" />
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          <Badge variant="navy" className="border-white/20 bg-[#060D1A]/85 text-white shadow-sm">
                            {ws.club.category}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="border-white/60 bg-[#EEF3F9]/95 text-[#0F1B2D] shadow-sm"
                          >
                            {ws.role === 'club_admin' ? 'EB / Admin' : 'Member'}
                          </Badge>
                        </div>
                        <p className="absolute right-4 bottom-3 left-4 truncate text-xs font-medium text-white">
                          {ws.designation}
                        </p>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-start gap-3.5">
                          <div className="shrink-0 overflow-hidden rounded-lg [&_div]:h-11 [&_div]:w-11 [&_div]:rounded-lg [&_div]:border-[#DCE3EE]">
                            <ClubEmblem
                              kind={ws.club.emblem}
                              monogram={ws.club.monogram}
                              variant="light"
                              size="sm"
                            />
                          </div>
                          <div className="min-w-0">
                            <h2 className="truncate font-editorial text-xl font-semibold text-[#0F1B2D]">
                              {ws.club.name}
                            </h2>
                            <p className="mt-0.5 text-[11px] text-[#52627A]">
                              Est. {ws.club.foundedYear}
                              {ws.membership?.joinedAt
                                ? ` · Joined ${formatIsoDate(ws.membership.joinedAt)}`
                                : ''}
                            </p>
                          </div>
                        </div>

                        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#52627A]">
                          {ws.club.shortIntro}
                        </p>

                        <dl className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] p-3 text-center">
                          <div>
                            <dt className="flex items-center justify-center gap-1 text-[10px] font-medium text-[#52627A]">
                              <CheckSquare className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
                              <span>Tasks</span>
                            </dt>
                            <dd className="mt-0.5 text-sm font-semibold text-[#0F1B2D] tabular-nums">
                              {openTasks}
                            </dd>
                          </div>
                          <div>
                            <dt className="flex items-center justify-center gap-1 text-[10px] font-medium text-[#52627A]">
                              <CalendarClock className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
                              <span>Meetings</span>
                            </dt>
                            <dd className="mt-0.5 text-sm font-semibold text-[#0F1B2D] tabular-nums">
                              {upcomingMeetings}
                            </dd>
                          </div>
                          <div>
                            <dt className="flex items-center justify-center gap-1 text-[10px] font-medium text-[#52627A]">
                              <Megaphone className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
                              <span>Notices</span>
                            </dt>
                            <dd className="mt-0.5 text-sm font-semibold text-[#0F1B2D] tabular-nums">
                              {announcements}
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-auto pt-4">
                          <div className="flex items-center justify-between gap-3 border-t border-[#DCE3EE] pt-3.5">
                            <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] text-[#52627A]">
                              <Users className="h-3.5 w-3.5 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                              <span className="truncate">{ws.club.meetingVenue}</span>
                            </span>
                            <Button asChild size="sm" variant="navy" className="shrink-0">
                              <Link to={`/member/clubs/${ws.club.id}`}>
                                <span>Open Workspace</span>
                                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </ContentContainer>
    </motion.div>
  );
}
