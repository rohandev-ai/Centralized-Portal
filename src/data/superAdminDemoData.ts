import type {
  Announcement,
  ClubEmblemKind,
  SocietyCategory,
} from '@/types/platform';

/**
 * Clearly-labelled SAMPLE / DEMO data module exclusively for the Super Admin
 * Dashboard prototype. Never overwrites `PlatformState`, `seedData.ts`, or
 * real club/user records.
 */

export type ClubGovernanceStatus =
  | 'Active'
  | 'Pending'
  | 'Inactive'
  | 'Suspended'
  | 'Rejected';

export type UserDisplayStatus = 'Active' | 'Inactive' | 'Suspended';

export interface SamplePendingClubRequest {
  id: string;
  name: string;
  monogram: string;
  emblem: ClubEmblemKind;
  category: SocietyCategory;
  shortIntro: string;
  fullDescription: string;
  facultyAdvisor: string;
  contactEmail: string;
  meetingVenue: string;
  foundedYear: string;
  requestedBy: string;
  submittedAt: string;
  status: ClubGovernanceStatus;
  isDemo: true;
}

export interface SamplePlatformActivityItem {
  id: string;
  entityType: 'Club Request' | 'User' | 'Induction' | 'Announcement' | 'Settings';
  action: string;
  entityLabel: string;
  actorName: string;
  timestamp: string;
  isDemo: true;
}

export interface SampleDraftPlatformNotice {
  id: string;
  title: string;
  content: string;
  audience: 'Public';
  savedAt: string;
  isDemo: true;
}

export interface SampleGrowthPoint {
  month: string;
  users: number;
  registrations: number;
  applications: number;
}

function isoHoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

function isoDaysAgo(days: number): string {
  return new Date(Date.now() - days * 86400 * 1000).toISOString().slice(0, 10);
}

/** 3 Sample Pending Club Registration Requests for Super Admin Review */
export function getSamplePendingClubRequests(): SamplePendingClubRequest[] {
  return [
    {
      id: 'demo-req-aeromodelling',
      name: 'Aero Modelling Guild (Sample)',
      monogram: 'AM',
      emblem: 'astronomy',
      category: 'Technical',
      shortIntro: 'Fixed-wing UAV prototyping, RC aerodynamics labs, and national aero-design builds.',
      fullDescription:
        'Sample pending club registration request: Student collective proposing hands-on fuselage fabrication, telemetry testing, and flight-safety workshops supervised by faculty.',
      facultyAdvisor: 'Prof. R. S. Panigrahi (Sample Advisor)',
      contactEmail: 'aero.guild@nitrkl-demo.ac.in',
      meetingVenue: 'Mechanical Annex Workshop Bay',
      foundedYear: '2026',
      requestedBy: 'Vikramaditya Sen (Sample Applicant)',
      submittedAt: isoDaysAgo(2),
      status: 'Pending',
      isDemo: true,
    },
    {
      id: 'demo-req-infosec',
      name: 'Cybersecurity & CTF Circle (Sample)',
      monogram: 'CS',
      emblem: 'computing',
      category: 'Technical',
      shortIntro: 'Capture-the-flag practice rounds, secure coding clinics, and network defense research.',
      fullDescription:
        'Sample pending club registration request: Focused on ethical security fundamentals, cryptography study groups, and weekly CTF problem-solving nights.',
      facultyAdvisor: 'Prof. K. Behera (Sample Advisor)',
      contactEmail: 'infosec.circle@nitrkl-demo.ac.in',
      meetingVenue: 'CS Seminar Room LA-204',
      foundedYear: '2026',
      requestedBy: 'Nandini Rao (Sample Applicant)',
      submittedAt: isoDaysAgo(5),
      status: 'Pending',
      isDemo: true,
    },
    {
      id: 'demo-req-greencampus',
      name: 'Sustainability Forum (Sample)',
      monogram: 'SF',
      emblem: 'outreach',
      category: 'Social Outreach',
      shortIntro: 'Zero-waste festival drives, campus biodiversity audits, and clean-energy discussions.',
      fullDescription:
        'Sample pending club registration request: Coordinating recycling audits during fests, hostel composting awareness, and ecological workshops.',
      facultyAdvisor: 'Prof. S. Mohanty (Sample Advisor)',
      contactEmail: 'sustainability@nitrkl-demo.ac.in',
      meetingVenue: 'SAC Conference Room 2',
      foundedYear: '2026',
      requestedBy: 'Prateek Mishra (Sample Applicant)',
      submittedAt: isoDaysAgo(8),
      status: 'Pending',
      isDemo: true,
    },
  ];
}

/** 5 Sample Recent Platform Activity Records */
export function getSamplePlatformActivity(): SamplePlatformActivityItem[] {
  return [
    {
      id: 'demo-act-1',
      entityType: 'Club Request',
      action: 'Submitted new club charter request',
      entityLabel: 'Aero Modelling Guild (Sample)',
      actorName: 'Vikramaditya Sen',
      timestamp: isoHoursAgo(5),
      isDemo: true,
    },
    {
      id: 'demo-act-2',
      entityType: 'Announcement',
      action: 'Published platform-wide notice',
      entityLabel: 'Academic Fest Calendar Window (Sample)',
      actorName: 'Super Admin Office',
      timestamp: isoHoursAgo(18),
      isDemo: true,
    },
    {
      id: 'demo-act-3',
      entityType: 'Induction',
      action: 'Opened spring induction window',
      entityLabel: 'Robotics Club Inductions',
      actorName: 'Club EB Office',
      timestamp: isoHoursAgo(34),
      isDemo: true,
    },
    {
      id: 'demo-act-4',
      entityType: 'User',
      action: 'Verified institutional account batch',
      entityLabel: '1st Year Onboarding (Sample)',
      actorName: 'Super Admin Office',
      timestamp: isoHoursAgo(60),
      isDemo: true,
    },
    {
      id: 'demo-act-5',
      entityType: 'Settings',
      action: 'Updated club approval requirement',
      entityLabel: 'Governance Policy',
      actorName: 'Super Admin Office',
      timestamp: isoHoursAgo(96),
      isDemo: true,
    },
  ];
}

/** Sample Platform-Wide Announcements (used only when real SAC notices < 4) */
export function getSamplePlatformNotices(): Array<Announcement & { isDemo: true }> {
  return [
    {
      id: 'demo-sa-ann-1',
      clubId: 'sac',
      title: 'Spring Semester Club Activity Calendar Submission (Sample)',
      content:
        'Sample platform notice: All recognized societies are requested to confirm flagship event dates and venue bookings with the central office before the academic mid-term break.',
      category: 'College',
      audience: 'Public',
      publishedAt: isoHoursAgo(14),
      authorName: 'Central SAC Office (Sample)',
      isDemo: true,
    },
    {
      id: 'demo-sa-ann-2',
      clubId: 'sac',
      title: 'External Guest Registration Guidelines (Sample)',
      content:
        'Sample platform notice: Only events explicitly approved for external participation may collect non-NITR guest registrations through the Centralized Campus Portal.',
      category: 'Notice',
      audience: 'Public',
      publishedAt: isoHoursAgo(46),
      authorName: 'Platform Administration (Sample)',
      isDemo: true,
    },
    {
      id: 'demo-sa-ann-3',
      clubId: 'sac',
      title: 'Annual Club Governance & Handover Window (Sample)',
      content:
        'Sample platform notice: Executive Body transitions must record updated faculty advisor contacts and official society emails inside each Club Profile.',
      category: 'College',
      audience: 'Public',
      publishedAt: isoHoursAgo(110),
      authorName: 'Central SAC Office (Sample)',
      isDemo: true,
    },
  ];
}

/** 2 Sample Draft Platform-Wide Announcements */
export function getSamplePlatformDrafts(): SampleDraftPlatformNotice[] {
  return [
    {
      id: 'demo-sa-draft-1',
      title: 'Inter-Society Innovation Week Call for Proposals (Sample Draft)',
      content:
        'Draft notice inviting technical, cultural, and outreach societies to submit joint exhibition proposals for the upcoming campus innovation showcase.',
      audience: 'Public',
      savedAt: isoHoursAgo(20),
      isDemo: true,
    },
    {
      id: 'demo-sa-draft-2',
      title: 'Scheduled Portal Maintenance Notice (Sample Draft)',
      content:
        'Planned maintenance window announcement to notify students and club administrators ahead of routine portal upgrades.',
      audience: 'Public',
      savedAt: isoHoursAgo(72),
      isDemo: true,
    },
  ];
}

/** 6-Month Sample Growth Trend Series (labelled Sample Projection on Reports) */
export function getSampleGrowthTrends(): SampleGrowthPoint[] {
  return [
    { month: 'Jul', users: 14, registrations: 18, applications: 9 },
    { month: 'Aug', users: 22, registrations: 34, applications: 24 },
    { month: 'Sep', users: 29, registrations: 47, applications: 38 },
    { month: 'Oct', users: 35, registrations: 62, applications: 42 },
    { month: 'Nov', users: 41, registrations: 79, applications: 51 },
    { month: 'Dec', users: 48, registrations: 94, applications: 58 },
  ];
}
