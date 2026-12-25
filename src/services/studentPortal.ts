import type {
  Announcement,
  ApplicationStatus,
  Club,
  ClubMembership,
  EventRegistration,
  InductionApplication,
  InductionCampaign,
  PlatformEvent,
  PlatformState,
  User,
} from '@/types/platform';
import {
  buildPrototypePassCode,
  getRegistrationStatusTone,
} from '@/services/externalPortal';
import { getEventLifecycle, getUserMemberships } from '@/utils/permissions';

export { buildPrototypePassCode, getRegistrationStatusTone };

/**
 * Backend-ready selector/service layer for the Student Dashboard.
 * Pure readers over PlatformState; swap with API queries in production.
 */

export type InductionWindowState = 'Open' | 'Upcoming' | 'Closed';

export interface StudentClubView {
  club: Club;
  induction: InductionCampaign | null;
  inductionState: InductionWindowState;
  membership: ClubMembership | null;
  application: InductionApplication | null;
}

export interface StudentInductionView {
  induction: InductionCampaign;
  club: Club | null;
  windowState: InductionWindowState;
  membership: ClubMembership | null;
  application: InductionApplication | null;
  canApply: boolean;
}

export interface StudentApplicationView {
  application: InductionApplication;
  club: Club | null;
  induction: InductionCampaign | null;
  nextStep: string;
}

export interface StudentEventView {
  event: PlatformEvent;
  organizer: Club | null;
  lifecycle: 'Upcoming' | 'Ongoing' | 'Completed';
  canRegister: boolean;
  registration: EventRegistration | null;
}

export interface StudentRegistrationView {
  registration: EventRegistration;
  event: PlatformEvent | null;
  organizer: Club | null;
  lifecycle: 'Upcoming' | 'Ongoing' | 'Completed';
  isPast: boolean;
  hasPass: boolean;
  passCode: string | null;
}

export function resolveInductionWindowState(
  club: Club | null,
  induction: InductionCampaign | null
): InductionWindowState {
  if (!club || !induction) return 'Closed';
  if (club.inductionStatus !== 'OPEN') return 'Closed';
  const today = new Date().toISOString().slice(0, 10);
  if (induction.openingDate > today) return 'Upcoming';
  if (induction.deadline < today) return 'Closed';
  return 'Open';
}

export function getStudentClubViews(
  state: PlatformState,
  user: User | null
): StudentClubView[] {
  const userMemberships = user ? getUserMemberships(user.id, state.memberships) : [];
  return [...state.clubs]
    .filter((club) => club.isVisible)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((club) => {
      const induction =
        state.inductions.find((i) => i.clubId === club.id && !i.archived) ?? null;
      const membership =
        userMemberships.find((m) => m.clubId === club.id) ?? null;
      const application = user
        ? state.applications.find(
            (a) => a.userId === user.id && a.clubId === club.id
          ) ?? null
        : null;

      return {
        club,
        induction,
        inductionState: resolveInductionWindowState(club, induction),
        membership,
        application,
      };
    });
}

export function getStudentInductionViews(
  state: PlatformState,
  user: User | null
): StudentInductionView[] {
  const userMemberships = user ? getUserMemberships(user.id, state.memberships) : [];
  return [...state.inductions]
    .filter((induction) => !induction.archived)
    .map((induction) => {
      const club = state.clubs.find((c) => c.id === induction.clubId) ?? null;
      const windowState = resolveInductionWindowState(club, induction);
      const membership =
        userMemberships.find((m) => m.clubId === induction.clubId) ?? null;
      const application = user
        ? state.applications.find(
            (a) => a.userId === user.id && a.inductionId === induction.id
          ) ?? null
        : null;
      const canApply =
        Boolean(club) &&
        windowState === 'Open' &&
        !membership &&
        !application;

      return {
        induction,
        club,
        windowState,
        membership,
        application,
        canApply,
      };
    })
    .sort((a, b) => {
      const rank = { Open: 0, Upcoming: 1, Closed: 2 };
      if (rank[a.windowState] !== rank[b.windowState]) {
        return rank[a.windowState] - rank[b.windowState];
      }
      return a.induction.deadline.localeCompare(b.induction.deadline);
    });
}

export function getApplicationStatusTone(
  status: ApplicationStatus
): 'success' | 'warning' | 'danger' | 'primary' | 'default' {
  switch (status) {
    case 'Selected':
      return 'success';
    case 'Shortlisted':
      return 'warning';
    case 'Under Review':
      return 'primary';
    case 'Rejected':
      return 'danger';
    case 'Submitted':
      return 'default';
  }
}

function getApplicationNextStep(app: InductionApplication): string {
  switch (app.status) {
    case 'Submitted':
      return 'Your application is queued for initial review by the club Executive Body.';
    case 'Under Review':
      return 'The club team is reviewing your responses and profile. Watch for remarks or interview updates.';
    case 'Shortlisted':
      return 'Prepare for the club interaction or audition round. Check organizer remarks and announcements.';
    case 'Selected':
      return app.membershipConfirmed
        ? 'Membership approved and confirmed. You can now access this club workspace.'
        : 'Selected by the club — waiting for final membership confirmation before Club Member workspace access is enabled.';
    case 'Rejected':
      return 'Not selected in this cycle. You may apply again during the next open induction window.';
  }
}

export function getStudentApplicationViews(
  state: PlatformState,
  user: User
): StudentApplicationView[] {
  return state.applications
    .filter((a) => a.userId === user.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((application) => ({
      application,
      club: state.clubs.find((c) => c.id === application.clubId) ?? null,
      induction:
        state.inductions.find((i) => i.id === application.inductionId) ?? null,
      nextStep: getApplicationNextStep(application),
    }));
}

export function getStudentEventViews(
  state: PlatformState,
  user: User | null
): StudentEventView[] {
  return [...state.events]
    .filter((event) => !event.archived)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((event) => {
      const organizer = state.clubs.find((c) => c.id === event.clubId) ?? null;
      const lifecycle = getEventLifecycle(event);
      const registration = user
        ? state.eventRegistrations.find(
            (r) =>
              r.eventId === event.id &&
              r.userId === user.id &&
              r.status !== 'Cancelled'
          ) ?? null
        : null;
      const canRegister =
        event.registrationOpen && lifecycle !== 'Completed' && !registration;

      return {
        event,
        organizer,
        lifecycle,
        canRegister,
        registration,
      };
    });
}

export function getStudentRegistrationViews(
  state: PlatformState,
  user: User
): StudentRegistrationView[] {
  return state.eventRegistrations
    .filter((r) => r.userId === user.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((registration) => {
      const event = state.events.find((e) => e.id === registration.eventId) ?? null;
      const organizer =
        state.clubs.find((c) => c.id === registration.clubId) ?? null;
      const lifecycle = event ? getEventLifecycle(event) : 'Completed';
      const isPast = lifecycle === 'Completed';
      const hasPass = Boolean(event) && registration.status === 'Confirmed';

      return {
        registration,
        event,
        organizer,
        lifecycle,
        isPast,
        hasPass,
        passCode:
          hasPass && event
            ? buildPrototypePassCode(registration.id, event.id)
            : null,
      };
    });
}

/**
 * Only institute-level and public club announcements are visible in the Student Dashboard.
 * Internal `Members`-only club notices remain strictly inside Club Member workspaces.
 */
export function getStudentVisibleAnnouncements(
  state: PlatformState
): Announcement[] {
  return [...state.announcements]
    .filter((a) => a.audience === 'Public' && !a.archived)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
