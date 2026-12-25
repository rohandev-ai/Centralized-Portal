import type {
  Announcement,
  Club,
  EventRegistration,
  EventRegistrationStatus,
  NotificationItem,
  PlatformEvent,
  PlatformState,
  User,
} from '@/types/platform';
import { getEventLifecycle } from '@/utils/permissions';

/**
 * Backend-ready selector/service layer for the External User Dashboard.
 * Swap these pure state readers with API calls when a backend is introduced.
 */

export interface ExternalEventView {
  event: PlatformEvent;
  organizer: Club | null;
  lifecycle: 'Upcoming' | 'Ongoing' | 'Completed';
  isExternalEligible: boolean;
  canRegister: boolean;
  registration: EventRegistration | null;
}

export interface ExternalRegistrationView {
  registration: EventRegistration;
  event: PlatformEvent | null;
  organizer: Club | null;
  lifecycle: 'Upcoming' | 'Ongoing' | 'Completed';
  isPast: boolean;
  hasPass: boolean;
  passCode: string | null;
}

export interface ExternalPassView {
  passId: string;
  passCode: string;
  attendeeName: string;
  attendeeEmail: string;
  organization: string;
  event: PlatformEvent;
  organizer: Club | null;
  registration: EventRegistration;
  lifecycle: 'Upcoming' | 'Ongoing' | 'Completed';
}

export function buildPrototypePassCode(registrationId: string, eventId: string): string {
  const evtPart = eventId.replace(/^evt-/, '').slice(0, 6).toUpperCase();
  const regPart = registrationId.replace(/^reg-/, '').slice(-6).toUpperCase();
  return `DEMO-${evtPart}-${regPart}`;
}

export function getExternalEventViews(
  state: PlatformState,
  user: User | null
): ExternalEventView[] {
  return [...state.events]
    .filter((event) => !event.archived)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((event) => {
      const organizer = state.clubs.find((c) => c.id === event.clubId) ?? null;
      const lifecycle = getEventLifecycle(event);
      const isExternalEligible = Boolean(event.allowExternal);
      const registration = user
        ? state.eventRegistrations.find(
            (r) =>
              r.eventId === event.id &&
              r.userId === user.id &&
              r.status !== 'Cancelled'
          ) ?? null
        : null;
      const canRegister =
        isExternalEligible &&
        event.registrationOpen &&
        lifecycle !== 'Completed' &&
        !registration;

      return {
        event,
        organizer,
        lifecycle,
        isExternalEligible,
        canRegister,
        registration,
      };
    });
}

export function getExternalRegistrationViews(
  state: PlatformState,
  user: User
): ExternalRegistrationView[] {
  return state.eventRegistrations
    .filter((r) => r.userId === user.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((registration) => {
      const event = state.events.find((e) => e.id === registration.eventId) ?? null;
      const organizer =
        state.clubs.find((c) => c.id === registration.clubId) ?? null;
      const lifecycle = event ? getEventLifecycle(event) : 'Completed';
      const isPast = lifecycle === 'Completed';
      const hasPass =
        Boolean(event) && registration.status === 'Confirmed';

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

export function getExternalPasses(
  state: PlatformState,
  user: User
): ExternalPassView[] {
  return getExternalRegistrationViews(state, user)
    .filter((item): item is ExternalRegistrationView & { event: PlatformEvent; passCode: string } =>
      Boolean(item.hasPass && item.event && item.passCode)
    )
    .map((item) => ({
      passId: `pass-${item.registration.id}`,
      passCode: item.passCode,
      attendeeName: user.name,
      attendeeEmail: user.email,
      organization: user.organization ?? 'External Guest Participant',
      event: item.event,
      organizer: item.organizer,
      registration: item.registration,
      lifecycle: item.lifecycle,
    }));
}

export function getExternalNotifications(
  state: PlatformState,
  user: User
): NotificationItem[] {
  return [...state.notifications]
    .filter((n) => n.userId === user.id)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export function getPublicEventAnnouncements(
  state: PlatformState
): Announcement[] {
  return [...state.announcements]
    .filter((a) => a.audience === 'Public' && !a.archived)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getRegistrationStatusTone(
  status: EventRegistrationStatus
): 'success' | 'warning' | 'danger' | 'primary' | 'default' {
  switch (status) {
    case 'Confirmed':
      return 'success';
    case 'Under Review':
    case 'Waitlisted':
      return 'warning';
    case 'Cancelled':
      return 'danger';
    case 'Registered':
      return 'primary';
  }
}

export function getRegistrationStatusLabel(status: EventRegistrationStatus): string {
  return status;
}
