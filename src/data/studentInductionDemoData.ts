import { CAMPUS_MEDIA } from '@/assets/media';
import type { ApplicationStatus, Club, InductionCampaign } from '@/types/platform';

/**
 * Clearly labelled SAMPLE / DEMO induction metadata for the Student / Non-Member
 * Dashboard Scroll Stack experience. Never overwrites real `PlatformState` records
 * or real student memberships.
 */

export type InductionLifecycleStatus = 'Open' | 'Upcoming' | 'Closed' | 'Completed';

export interface InductionDetailExtras {
  instructions: string;
  stages: Array<{ title: string; detail: string; dateHint: string }>;
  requiredDocuments: string[];
}

export interface SampleStudentInductionRecord {
  induction: InductionCampaign;
  clubId: string;
  status: InductionLifecycleStatus;
  extras: InductionDetailExtras;
  isDemo: true;
}

export interface SampleStudentApplicationRecord {
  id: string;
  inductionId: string;
  clubId: string;
  clubName: string;
  inductionTitle: string;
  status: ApplicationStatus;
  submittedAt: string;
  remarks: string;
  isDemo: true;
}

function isoOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getDefaultInductionExtras(
  title: string,
  openingDate: string,
  deadline: string
): InductionDetailExtras {
  return {
    instructions: `Complete all required fields honestly before ${deadline}. Keep your NIT Rourkela institutional email active for shortlist notifications and interview schedules.`,
    stages: [
      {
        title: 'Online Application Screening',
        detail: 'Submit your motivation, domain preferences, and any optional project links.',
        dateHint: `${openingDate} – ${deadline}`,
      },
      {
        title: 'Domain Task / Audition',
        detail: 'Shortlisted applicants receive a compact introductory challenge or portfolio prompt.',
        dateHint: 'Within 5 days after deadline',
      },
      {
        title: 'Interactive Panel Round',
        detail: 'Short conversation with current club mentors and Executive Body coordinators.',
        dateHint: 'Announced via portal updates',
      },
      {
        title: 'Final Result & Membership Confirmation',
        detail: 'Selected students gain Club Member workspace access only after final confirmation.',
        dateHint: 'Published inside Student Portal',
      },
    ],
    requiredDocuments: [
      'Official NIT Rourkela institutional email',
      'Brief statement of interest & preferred domain',
      `Relevant portfolio, GitHub, or sample work for ${title} (optional)`,
    ],
  };
}

/** 5 clearly labelled SAMPLE inductions spanning Open, Upcoming, Closed & Completed */
export function getSampleStudentInductions(clubs: Club[]): SampleStudentInductionRecord[] {
  const pickClub = (preferredId: string, fallbackIdx: number) =>
    clubs.find((c) => c.id === preferredId) ?? clubs[fallbackIdx % Math.max(1, clubs.length)];

  const c1 = pickClub('club-robotics', 0);
  const c2 = pickClub('club-coding', 1);
  const c3 = pickClub('club-photography', 2);
  const c4 = pickClub('club-ecell', 3);
  const c5 = pickClub('club-music', 4);

  const specs: Array<{
    id: string;
    club: Club | undefined;
    title: string;
    banner: string;
    intro: string;
    eligibility: string;
    openDelta: number;
    closeDelta: number;
    status: InductionLifecycleStatus;
    questions: string[];
    docs: string[];
  }> = [
    {
      id: 'demo-stu-ind-robotics',
      club: c1,
      title: 'Autonomous Systems & Mechatronics Intake (Sample)',
      banner: CAMPUS_MEDIA.heroTechfest,
      intro:
        'Hands-on rover autonomy, PCB layout, ROS2 simulation, and mechanical fabrication cohort open to enthusiastic undergraduates.',
      eligibility: '1st & 2nd Year B.Tech / Int. MSc (All Branches)',
      openDelta: -3,
      closeDelta: 11,
      status: 'Open',
      questions: ['Which sub-team excites you most (Autonomy, Embedded, Mechanical)?', 'Share a project or curiosity link'],
      docs: ['NITR institutional email', 'Optional CAD / GitHub / electronics photo'],
    },
    {
      id: 'demo-stu-ind-coding',
      club: c2,
      title: 'Open-Source & Product Engineering Cycle (Sample)',
      banner: CAMPUS_MEDIA.eventWorkshop,
      intro:
        'Build campus software tools, contribute to open-source repositories, and join competitive programming & UI/UX sprints.',
      eligibility: 'All Undergraduate Students',
      openDelta: -2,
      closeDelta: 15,
      status: 'Open',
      questions: ['Preferred track (Web/App, Systems, AI/ML, UI/UX)?', 'Share GitHub or design portfolio URL'],
      docs: ['NITR institutional email', 'GitHub / Figma / personal site (optional)'],
    },
    {
      id: 'demo-stu-ind-photo',
      club: c3,
      title: 'Visual Storytelling & Cinematography Batch (Sample)',
      banner: CAMPUS_MEDIA.societyPhotography,
      intro:
        'Documentary photography, campus architecture essays, fest aftermovies, lighting clinics, and color-grading workshops.',
      eligibility: '1st, 2nd & 3rd Year Students',
      openDelta: 6,
      closeDelta: 22,
      status: 'Upcoming',
      questions: ['Do you own a camera or shoot on mobile?'],
      docs: ['NITR institutional email', '3–5 sample photographs or short reel link (recommended)'],
    },
    {
      id: 'demo-stu-ind-ecell',
      club: c4,
      title: 'Startup Strategy & Outreach Cohort (Sample)',
      banner: CAMPUS_MEDIA.societyEntrepreneurship,
      intro:
        'Product teardowns, campus pitch nights, sponsor outreach, and alumni founder dialogues organized across semesters.',
      eligibility: '1st & 2nd Year Students',
      openDelta: -28,
      closeDelta: -7,
      status: 'Closed',
      questions: ['Share one campus problem you would solve as a venture'],
      docs: ['NITR institutional email', 'One-page pitch or résumé (optional)'],
    },
    {
      id: 'demo-stu-ind-music',
      club: c5,
      title: 'Autumn Acoustic & Production Auditions (Sample)',
      banner: CAMPUS_MEDIA.eventConcert,
      intro:
        'Completed sample audition round covering classical recitals, indie ensembles, percussion, vocals, and live sound engineering.',
      eligibility: 'All NITR Students',
      openDelta: -62,
      closeDelta: -42,
      status: 'Completed',
      questions: ['Primary instrument, vocal range, or DAW tool'],
      docs: ['NITR institutional email', '90-second audio/video clip (archived cycle)'],
    },
  ];

  return specs
    .filter((s): s is typeof s & { club: Club } => Boolean(s.club))
    .map((s) => {
      const openingDate = isoOffset(s.openDelta);
      const deadline = isoOffset(s.closeDelta);
      return {
        induction: {
          id: s.id,
          clubId: s.club.id,
          title: s.title,
          banner: s.banner,
          intro: s.intro,
          eligibility: s.eligibility,
          openingDate,
          deadline,
          customQuestions: s.questions,
        },
        clubId: s.club.id,
        status: s.status,
        extras: {
          ...getDefaultInductionExtras(s.title, openingDate, deadline),
          requiredDocuments: s.docs,
        },
        isDemo: true,
      };
    });
}

/** Sample application status chips across multiple review stages */
export function getSampleStudentApplications(clubs: Club[]): SampleStudentApplicationRecord[] {
  const c1 = clubs.find((c) => c.id === 'club-ecell') ?? clubs[0];
  const c2 = clubs.find((c) => c.id === 'club-music') ?? clubs[1] ?? clubs[0];
  const c3 = clubs.find((c) => c.id === 'club-photography') ?? clubs[2] ?? clubs[0];
  if (!c1) return [];

  return [
    {
      id: 'demo-stu-app-1',
      inductionId: 'demo-stu-ind-ecell',
      clubId: c1.id,
      clubName: c1.name,
      inductionTitle: 'Startup Strategy & Outreach Cohort (Sample)',
      status: 'Under Review',
      submittedAt: isoOffset(-9),
      remarks: 'Sample status: Executive Body panel is reviewing your venture note.',
      isDemo: true,
    },
    ...(c2
      ? [
          {
            id: 'demo-stu-app-2',
            inductionId: 'demo-stu-ind-music',
            clubId: c2.id,
            clubName: c2.name,
            inductionTitle: 'Autumn Acoustic & Production Auditions (Sample)',
            status: 'Shortlisted' as ApplicationStatus,
            submittedAt: isoOffset(-48),
            remarks: 'Sample status: Shortlisted for studio interaction round.',
            isDemo: true as const,
          },
        ]
      : []),
    ...(c3
      ? [
          {
            id: 'demo-stu-app-3',
            inductionId: 'demo-stu-ind-photo',
            clubId: c3.id,
            clubName: c3.name,
            inductionTitle: 'Visual Storytelling & Cinematography Batch (Sample)',
            status: 'Submitted' as ApplicationStatus,
            submittedAt: isoOffset(-2),
            remarks: 'Sample status: Draft interest logged ahead of upcoming cycle.',
            isDemo: true as const,
          },
        ]
      : []),
  ];
}
