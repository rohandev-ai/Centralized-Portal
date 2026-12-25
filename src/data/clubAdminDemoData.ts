import { CAMPUS_MEDIA } from '@/assets/media';
import type {
  Achievement,
  Announcement,
  ApplicationStatus,
  AttendanceStatus,
  ClubMeeting,
  ClubTask,
  EventRegistrationStatus,
  InductionApplication,
  InductionCampaign,
  PlatformEvent,
} from '@/types/platform';

/**
 * Separate, clearly-labelled SAMPLE / DEMO data module for the Club Admin / EB
 * Dashboard prototype. Never overwrites `PlatformState`, `seedData.ts`, or
 * real user-created records. Every item carries `isDemo: true` or "(Sample)"
 * and is surfaced with visible Sample/Demo indicators in the UI.
 */

export const MEMBER_DESIGNATION_TAGS = [
  'President',
  'Vice President',
  'Secretary',
  'Treasurer',
  'Executive Member',
  'Core Member',
  'Member',
  'Domain Lead',
] as const;

export const ACADEMIC_YEARS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
] as const;

export type AcademicYearOption = (typeof ACADEMIC_YEARS)[number];

export type InductionFieldType =
  | 'short_text'
  | 'long_text'
  | 'email'
  | 'phone'
  | 'dropdown'
  | 'single_choice'
  | 'multiple_choice'
  | 'file_upload';

export interface InductionFormField {
  id: string;
  label: string;
  type: InductionFieldType;
  required: boolean;
  description?: string;
  options?: string[];
}

export interface InductionStageTask {
  id: string;
  title: string;
  description: string;
  deadline?: string;
  status: 'Pending' | 'Active' | 'Completed';
}

export interface DemoClubAchievement extends Achievement {
  isDemo?: boolean;
}

export interface ClubAdminSampleMember {
  id: string;
  name: string;
  avatarInitials: string;
  department: string;
  year: 'Alumni' | AcademicYearOption;
  alumniBatch?: string;
  designation: string;
  team: string;
  email: string;
  joinedAt: string;
  role: 'member' | 'club_admin';
  highlights: string[];
  isDemo: true;
}

export interface SampleAttendanceSession {
  id: string;
  clubId: string;
  date: string;
  sessionName: string;
  sessionType: 'Meeting' | 'Event' | 'Activity';
  year: AcademicYearOption;
  records: Array<{
    memberId: string;
    memberName: string;
    department: string;
    designation: string;
    status: AttendanceStatus;
  }>;
  savedAt: string;
  isDemo?: boolean;
}

export interface SampleEventParticipant {
  id: string;
  eventId: string;
  name: string;
  email: string;
  registrationType: 'Individual' | 'Team';
  teamName?: string;
  registeredAt: string;
  status: EventRegistrationStatus;
  isDemo: true;
}

function isoOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function isoHoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

export function getDefaultInductionFields(): InductionFormField[] {
  return [
    {
      id: 'fld-why',
      label: 'Why do you want to join this club?',
      type: 'long_text',
      required: true,
      description: 'Share your motivation and what you hope to learn.',
    },
    {
      id: 'fld-domain',
      label: 'Preferred Domain / Team',
      type: 'dropdown',
      required: true,
      options: ['Technical / Core', 'Design & Media', 'Events & Operations', 'Outreach'],
    },
    {
      id: 'fld-portfolio',
      label: 'Portfolio or Project Link (Optional)',
      type: 'short_text',
      required: false,
      description: 'GitHub, Behance, Drive, or demo link.',
    },
    {
      id: 'fld-resume',
      label: 'Supporting Document / Sample Work',
      type: 'file_upload',
      required: false,
      description: 'Frontend placeholder for PDF/image upload.',
    },
  ];
}

export function getDefaultInductionStages(): InductionStageTask[] {
  return [
    {
      id: 'stg-app',
      title: 'Initial Application',
      description: 'Online form screening for eligibility and core interest.',
      deadline: isoOffset(4),
      status: 'Active',
    },
    {
      id: 'stg-assign',
      title: 'Short Task / Assignment',
      description: 'Domain-specific mini task or portfolio review.',
      deadline: isoOffset(9),
      status: 'Pending',
    },
    {
      id: 'stg-interview',
      title: 'Interactive Interview',
      description: '10–15 minute conversation with the club Executive Body.',
      deadline: isoOffset(13),
      status: 'Pending',
    },
    {
      id: 'stg-final',
      title: 'Final Selection & Confirmation',
      description: 'Selected students receive confirmed Club Member workspace access.',
      deadline: isoOffset(16),
      status: 'Pending',
    },
  ];
}

/** 4 Sample Club Achievements */
export function getSampleClubAchievements(clubId: string): DemoClubAchievement[] {
  return [
    {
      id: `demo-eb-ach-${clubId}-1`,
      clubId,
      title: 'Autonomous Navigation Rover Trial Milestone (Sample)',
      description:
        'Sample demo record: Completed closed-loop lidar SLAM navigation across outdoor waypoints during internal club trials.',
      category: 'Milestone',
      date: isoOffset(-12),
      image: CAMPUS_MEDIA.heroTechfest,
      isDemo: true,
    },
    {
      id: `demo-eb-ach-${clubId}-2`,
      clubId,
      title: 'Inter-Club Hardware Sprint Finalist (Sample)',
      description:
        'Sample demo record: Prototype chassis and embedded telemetry board ranked among top finalist builds.',
      category: 'Award',
      date: isoOffset(-28),
      image: CAMPUS_MEDIA.eventWorkshop,
      isDemo: true,
    },
    {
      id: `demo-eb-ach-${clubId}-3`,
      clubId,
      title: 'Open PCB Design & Soldering Clinic (Sample)',
      description:
        'Sample demo record: Hosted hands-on schematic capture and assembly bootcamp for first- and second-year attendees.',
      category: 'Workshop',
      date: isoOffset(-45),
      image: CAMPUS_MEDIA.societyTechnical,
      isDemo: true,
    },
    {
      id: `demo-eb-ach-${clubId}-4`,
      clubId,
      title: 'Campus Innovation Exhibition Showcase (Sample)',
      description:
        'Sample demo record: Presented working rover and embedded prototypes at the annual campus exhibition pavilion.',
      category: 'Competition Win',
      date: isoOffset(-64),
      image: CAMPUS_MEDIA.societyCardTechnical,
      isDemo: true,
    },
  ];
}

/** Sample Alumni (2) + 3–4 members per Academic Year (1st, 2nd, 3rd, 4th) */
export function getSampleAlumniForClub(clubId: string): ClubAdminSampleMember[] {
  return [
    {
      id: `demo-alumni-${clubId}-1`,
      name: 'Subham Nayak (Sample)',
      avatarInitials: 'SN',
      department: 'Computer Science & Engineering',
      year: 'Alumni',
      alumniBatch: 'Class of 2025',
      designation: 'Former Technical Lead',
      team: 'Alumni Mentor · Autonomy',
      email: 'alumni.mentor1@nitrkl-demo.ac.in',
      joinedAt: '2021-08-24',
      role: 'member',
      highlights: ['Mentored autonomous rover navigation cohort (Sample)'],
      isDemo: true,
    },
    {
      id: `demo-alumni-${clubId}-2`,
      name: 'Meghna Pattnaik (Sample)',
      avatarInitials: 'MP',
      department: 'Electronics & Communication',
      year: 'Alumni',
      alumniBatch: 'Class of 2024',
      designation: 'Former President',
      team: 'Alumni Mentor · Embedded',
      email: 'alumni.mentor2@nitrkl-demo.ac.in',
      joinedAt: '2020-09-02',
      role: 'member',
      highlights: ['Standardized lab safety SOPs & handover docs (Sample)'],
      isDemo: true,
    },
  ];
}

export function getSampleMembersByYear(clubId: string): ClubAdminSampleMember[] {
  return [
    // 1st Year (4)
    { id: `demo-y1-${clubId}-1`, name: 'Tanvi Mishra (Sample)', avatarInitials: 'TM', department: 'Electrical Engineering', year: '1st Year', designation: 'Power Trainee', team: 'Power & Telemetry', email: 'tanvi.y1@nitrkl-demo.ac.in', joinedAt: '2026-01-12', role: 'member', highlights: ['Completed lab safety orientation (Sample)'], isDemo: true },
    { id: `demo-y1-${clubId}-2`, name: 'Aditya Jena (Sample)', avatarInitials: 'AJ', department: 'Mechanical Engineering', year: '1st Year', designation: 'Fabrication Trainee', team: 'Mechanical Design', email: 'aditya.y1@nitrkl-demo.ac.in', joinedAt: '2026-01-14', role: 'member', highlights: ['Assisted CAD bracket drafting (Sample)'], isDemo: true },
    { id: `demo-y1-${clubId}-3`, name: 'Riya Sahoo (Sample)', avatarInitials: 'RS', department: 'Computer Science', year: '1st Year', designation: 'Member', team: 'Autonomy & ROS2', email: 'riya.y1@nitrkl-demo.ac.in', joinedAt: '2026-01-18', role: 'member', highlights: ['Attended ROS2 kickoff lab (Sample)'], isDemo: true },
    { id: `demo-y1-${clubId}-4`, name: 'Arjun Rout (Sample)', avatarInitials: 'AR', department: 'Physics (Int. MSc)', year: '1st Year', designation: 'Member', team: 'Sensors & Testing', email: 'arjun.y1@nitrkl-demo.ac.in', joinedAt: '2026-01-20', role: 'member', highlights: ['Joined sensor calibration squad (Sample)'], isDemo: true },
    // 2nd Year (3)
    { id: `demo-y2-${clubId}-1`, name: 'Sneha Panda (Sample)', avatarInitials: 'SP', department: 'Computer Science', year: '2nd Year', designation: 'Core Member', team: 'Autonomy & ROS2', email: 'sneha.y2@nitrkl-demo.ac.in', joinedAt: '2025-09-05', role: 'member', highlights: ['Configured Nav2 simulation scripts (Sample)'], isDemo: true },
    { id: `demo-y2-${clubId}-2`, name: 'Ritvik Swain (Sample)', avatarInitials: 'RS', department: 'Mechanical Engineering', year: '2nd Year', designation: 'Core Member', team: 'Mechanical Design', email: 'ritvik.y2@nitrkl-demo.ac.in', joinedAt: '2025-09-08', role: 'member', highlights: ['Delivered chassis revision v2.1 (Sample)'], isDemo: true },
    { id: `demo-y2-${clubId}-3`, name: 'Neha Behera (Sample)', avatarInitials: 'NB', department: 'Biotechnology', year: '2nd Year', designation: 'Outreach Coordinator', team: 'Events & Outreach', email: 'neha.y2@nitrkl-demo.ac.in', joinedAt: '2025-09-12', role: 'member', highlights: ['Managed workshop registration desk (Sample)'], isDemo: true },
    // 3rd Year (3)
    { id: `demo-y3-${clubId}-1`, name: 'Karan Mohapatra (Sample)', avatarInitials: 'KM', department: 'Electronics & Comm.', year: '3rd Year', designation: 'Domain Lead', team: 'Embedded & PCB', email: 'karan.y3@nitrkl-demo.ac.in', joinedAt: '2024-08-19', role: 'club_admin', highlights: ['Led SMD Soldering Bootcamp (Sample)'], isDemo: true },
    { id: `demo-y3-${clubId}-2`, name: 'Ishita Das (Sample)', avatarInitials: 'ID', department: 'Chemical Engineering', year: '3rd Year', designation: 'Treasurer', team: 'Finance & Inventory', email: 'ishita.y3@nitrkl-demo.ac.in', joinedAt: '2024-08-22', role: 'club_admin', highlights: ['Balanced lab component procurement sheet (Sample)'], isDemo: true },
    { id: `demo-y3-${clubId}-3`, name: 'Devansh Tripathy (Sample)', avatarInitials: 'DT', department: 'Civil Engineering', year: '3rd Year', designation: 'Executive Member', team: 'Operations', email: 'devansh.y3@nitrkl-demo.ac.in', joinedAt: '2024-08-26', role: 'member', highlights: ['Coordinated outdoor trial track layout (Sample)'], isDemo: true },
    // 4th Year (3)
    { id: `demo-y4-${clubId}-1`, name: 'Ankit Mohanty (Sample)', avatarInitials: 'AM', department: 'Metallurgical & Materials', year: '4th Year', designation: 'Vice President', team: 'Executive Body', email: 'ankit.y4@nitrkl-demo.ac.in', joinedAt: '2023-08-18', role: 'club_admin', highlights: ['Mentored 2nd-year hardware fabrication leads (Sample)'], isDemo: true },
    { id: `demo-y4-${clubId}-2`, name: 'Shruti Patel (Sample)', avatarInitials: 'SP', department: 'Electrical Engineering', year: '4th Year', designation: 'Secretary', team: 'Executive Body', email: 'shruti.y4@nitrkl-demo.ac.in', joinedAt: '2023-08-21', role: 'club_admin', highlights: ['Authored annual club activity report (Sample)'], isDemo: true },
    { id: `demo-y4-${clubId}-3`, name: 'Pranav Lenka (Sample)', avatarInitials: 'PL', department: 'Computer Science', year: '4th Year', designation: 'Senior Mentor', team: 'Autonomy & ROS2', email: 'pranav.y4@nitrkl-demo.ac.in', joinedAt: '2023-08-29', role: 'member', highlights: ['Reviewed final-year rover codebase (Sample)'], isDemo: true },
  ];
}

/** 3 Sample Inductions (Open, Upcoming, Closed) */
export function getSampleInductions(clubId: string, clubName: string, banner: string): Array<InductionCampaign & { demoStatus: 'Open' | 'Upcoming' | 'Closed'; isDemo: true }> {
  return [
    {
      id: `demo-ind-${clubId}-open`,
      clubId,
      title: `${clubName} Spring Inductions (Sample)`,
      banner,
      intro: 'Sample open induction cycle for students across technical, design, and operations domains.',
      eligibility: '1st & 2nd Year NITR Students',
      openingDate: isoOffset(-3),
      deadline: isoOffset(10),
      customQuestions: ['Preferred domain or team?', 'Share any project or portfolio link'],
      demoStatus: 'Open',
      isDemo: true,
    },
    {
      id: `demo-ind-${clubId}-upcoming`,
      clubId,
      title: `${clubName} Embedded & Systems Track (Sample)`,
      banner: CAMPUS_MEDIA.eventWorkshop,
      intro: 'Sample upcoming specialized track focusing on microcontroller firmware and PCB layout.',
      eligibility: '2nd & 3rd Year Students',
      openingDate: isoOffset(7),
      deadline: isoOffset(20),
      customQuestions: ['List any embedded boards used previously'],
      demoStatus: 'Upcoming',
      isDemo: true,
    },
    {
      id: `demo-ind-${clubId}-closed`,
      clubId,
      title: `${clubName} Autumn General Intake (Sample)`,
      banner: CAMPUS_MEDIA.societyCardTechnical,
      intro: 'Sample closed induction cycle retained for historical application review and archive reference.',
      eligibility: 'All Undergraduate Students',
      openingDate: isoOffset(-45),
      deadline: isoOffset(-20),
      customQuestions: ['Why did you apply this semester?'],
      demoStatus: 'Closed',
      isDemo: true,
    },
  ];
}

/** 5 Sample Applications with different review statuses */
export function getSampleApplications(clubId: string): Array<InductionApplication & { isDemo: true }> {
  const statuses: Array<{ status: ApplicationStatus; name: string; roll: string; dept: string; year: string; skills: string; rem: string }> = [
    { status: 'Submitted', name: 'Nikhil Dash (Sample)', roll: '126ME0041', dept: 'Mechanical Engineering', year: '1st Year', skills: 'SolidWorks, Basic Arduino', rem: '' },
    { status: 'Under Review', name: 'Kavya Nair (Sample)', roll: '125CS0112', dept: 'Computer Science', year: '2nd Year', skills: 'Python, OpenCV, ROS2 basics', rem: 'Strong GitHub profile — reviewing assignment.' },
    { status: 'Shortlisted', name: 'Samarth Roy (Sample)', roll: '125EE0078', dept: 'Electrical Engineering', year: '2nd Year', skills: 'KiCad, ESP32, PWM control', rem: 'Shortlisted for technical interview round.' },
    { status: 'Selected', name: 'Diya Sen (Sample)', roll: '126EC0055', dept: 'Electronics & Comm.', year: '1st Year', skills: 'Embedded C, Soldering, Figma', rem: 'Recommended by hardware & design panel.' },
    { status: 'Rejected', name: 'Aman Verma (Sample)', roll: '126CE0093', dept: 'Civil Engineering', year: '1st Year', skills: 'CAD fundamentals, Event ops', rem: 'Encouraged to reapply next cycle.' },
  ];

  return statuses.map((s, i) => ({
    id: `demo-app-${clubId}-${i + 1}`,
    inductionId: `demo-ind-${clubId}-open`,
    clubId,
    userId: `demo-applicant-${i + 1}`,
    applicantName: s.name,
    rollNumber: s.roll,
    email: `applicant${i + 1}@nitrkl-demo.ac.in`,
    department: s.dept,
    year: s.year,
    whyJoin: 'Sample application response: Excited to collaborate with peers on practical campus builds.',
    skills: s.skills,
    experience: 'Sample project portfolio submitted during demo induction.',
    customAnswers: { 'Preferred domain or team?': i % 2 === 0 ? 'Technical / Core' : 'Design & Media' },
    status: s.status,
    membershipConfirmed: false,
    remarks: s.rem,
    submittedAt: isoHoursAgo(12 + i * 22),
    updatedAt: isoHoursAgo(4 + i * 10),
    isDemo: true,
  }));
}

/** 4 Sample Events (Upcoming, Open, Closed, Completed) */
export function getSampleClubEvents(clubId: string): Array<PlatformEvent & { isDemo: true }> {
  return [
    {
      id: `demo-eb-ev-${clubId}-1`,
      clubId,
      title: 'Autonomous Field Navigation Sprint (Sample)',
      category: 'Technical',
      poster: CAMPUS_MEDIA.heroTechfest,
      shortDescription: 'Sample upcoming sprint testing waypoint tracking and sensor telemetry across outdoor gates.',
      fullDescription: 'Full sample event description for prototype demonstration inside the Club Admin Events page.',
      date: isoOffset(6),
      time: '04:00 PM – 07:00 PM',
      venue: 'SAC Grounds',
      registrationDeadline: isoOffset(4),
      registrationOpen: true,
      requirements: 'Sample: Safety kill-switch & charged battery pack.',
      schedule: ['04:00 PM — Check-in', '05:00 PM — Timed run'],
      allowExternal: false,
      isDemo: true,
    },
    {
      id: `demo-eb-ev-${clubId}-2`,
      clubId,
      title: 'PCB Layout & Reflow Workshop (Sample)',
      category: 'Technical',
      poster: CAMPUS_MEDIA.eventWorkshop,
      shortDescription: 'Sample open workshop guiding students from schematic capture to assembled test boards.',
      fullDescription: 'Hands-on KiCad and SMD assembly session demonstrating open external + student registrations.',
      date: isoOffset(14),
      time: '10:00 AM – 01:30 PM',
      venue: 'Room 112 Lab',
      registrationDeadline: isoOffset(11),
      registrationOpen: true,
      requirements: 'Sample: Bring laptop with KiCad installed.',
      schedule: ['10:00 AM — Schematic review', '11:30 AM — Soldering demo'],
      allowExternal: true,
      isDemo: true,
    },
    {
      id: `demo-eb-ev-${clubId}-3`,
      clubId,
      title: 'Closed Internal Code Review Jam (Sample)',
      category: 'Technical',
      poster: CAMPUS_MEDIA.societyTechnical,
      shortDescription: 'Sample event with registration manually closed ahead of peer code audits.',
      fullDescription: 'Internal team review session aligning hardware and autonomy interfaces.',
      date: isoOffset(20),
      time: '06:00 PM – 08:30 PM',
      venue: 'LA-208 Seminar Room',
      registrationDeadline: isoOffset(17),
      registrationOpen: false,
      requirements: 'Sample: Internal members only.',
      schedule: ['06:00 PM — PR walkthroughs'],
      allowExternal: false,
      isDemo: true,
    },
    {
      id: `demo-eb-ev-${clubId}-4`,
      clubId,
      title: 'Inter-Hall Line Follower Showcase (Sample)',
      category: 'Technical',
      poster: CAMPUS_MEDIA.societyCardTechnical,
      shortDescription: 'Sample completed showcase event retained for participation history.',
      fullDescription: 'Past exhibition event demonstrating completed event lifecycle badge.',
      date: isoOffset(-11),
      time: '03:00 PM – 06:00 PM',
      venue: 'BBA Foyer',
      registrationDeadline: isoOffset(-14),
      registrationOpen: false,
      requirements: 'Completed sample event.',
      schedule: ['03:00 PM — Track calibration', '04:00 PM — Exhibition laps'],
      allowExternal: true,
      lifecycleOverride: 'Completed',
      isDemo: true,
    },
  ];
}

/** 4 Sample Participants for demo events only (never added to real events) */
export function getSampleParticipantsForDemoEvent(eventId: string): SampleEventParticipant[] {
  return [
    { id: `demo-reg-${eventId}-1`, eventId, name: 'Aarav Mohanty (Sample)', email: 'aarav.demo@nitrkl-demo.ac.in', registrationType: 'Team', teamName: 'NavBots Alpha', registeredAt: isoHoursAgo(18), status: 'Confirmed', isDemo: true },
    { id: `demo-reg-${eventId}-2`, eventId, name: 'Sneha Panda (Sample)', email: 'sneha.demo@nitrkl-demo.ac.in', registrationType: 'Team', teamName: 'NavBots Alpha', registeredAt: isoHoursAgo(20), status: 'Confirmed', isDemo: true },
    { id: `demo-reg-${eventId}-3`, eventId, name: 'Rohan Dash (Sample)', email: 'rohan.demo@nitrkl-demo.ac.in', registrationType: 'Individual', registeredAt: isoHoursAgo(30), status: 'Under Review', isDemo: true },
    { id: `demo-reg-${eventId}-4`, eventId, name: 'Meera Nair (Sample)', email: 'meera.guest@gmail.com', registrationType: 'Individual', registeredAt: isoHoursAgo(42), status: 'Waitlisted', isDemo: true },
  ];
}

/** 4 Sample Announcements */
export function getSampleClubAnnouncements(clubId: string): Array<Announcement & { image: string; isDemo: true }> {
  return [
    { id: `demo-eb-ann-${clubId}-1`, clubId, title: 'Field Trial Safety & Kill-Switch Check (Sample)', content: 'Sample announcement: All prototypes entering the outdoor field track must complete physical kill-switch verification before power-on.', category: 'Notice', audience: 'Members', publishedAt: isoHoursAgo(6), authorName: 'Safety Lead (Sample)', image: CAMPUS_MEDIA.heroTechfest, isDemo: true },
    { id: `demo-eb-ann-${clubId}-2`, clubId, title: 'Component Kit Pickup Schedule (Sample)', content: 'Sample announcement: Registered bootcamp attendees can collect sample PCB kits from Room 112 between 4:00 PM and 6:00 PM.', category: 'Club', audience: 'Members', publishedAt: isoHoursAgo(28), authorName: 'Inventory Desk (Sample)', image: CAMPUS_MEDIA.eventWorkshop, isDemo: true },
    { id: `demo-eb-ann-${clubId}-3`, clubId, title: 'Public Showcase Volunteer Call (Sample)', content: 'Sample public announcement: Visitors across campus are invited to attend live prototype demonstrations at the foyer pavilion.', category: 'Club', audience: 'Public', publishedAt: isoHoursAgo(52), authorName: 'Outreach Team (Sample)', image: CAMPUS_MEDIA.societyTechnical, isDemo: true },
    { id: `demo-eb-ann-${clubId}-4`, clubId, title: 'Lab Maintenance Window This Sunday (Sample)', content: 'Sample notice: Workbenches near the 3D printer bay will undergo scheduled firmware calibration on Sunday morning.', category: 'Notice', audience: 'Members', publishedAt: isoHoursAgo(90), authorName: 'Lab Ops (Sample)', image: CAMPUS_MEDIA.societyCardTechnical, isDemo: true },
  ];
}

/** 4 Sample Tasks (varied priorities & statuses) */
export function getSampleClubTasks(clubId: string): Array<ClubTask & { assigneeName: string; isDemo: true }> {
  return [
    { id: `demo-eb-task-${clubId}-1`, clubId, title: 'Verify battery telemetry cutoff (Sample)', description: 'Confirm low-voltage alarm triggers cleanly at 3.5V per cell.', assignedToUserId: 'demo-y1', assignedByUserId: 'demo-eb', assigneeName: 'Tanvi Mishra (Sample)', assignedAt: isoOffset(-3), deadline: isoOffset(2), priority: 'Urgent', status: 'Pending', isDemo: true },
    { id: `demo-eb-task-${clubId}-2`, clubId, title: 'Calibrate PID wheel odometry (Sample)', description: 'Log overshoot curves on the test mat ahead of Friday trials.', assignedToUserId: 'demo-y2', assignedByUserId: 'demo-eb', assigneeName: 'Sneha Panda (Sample)', assignedAt: isoOffset(-4), deadline: isoOffset(5), priority: 'High', status: 'In Progress', isDemo: true },
    { id: `demo-eb-task-${clubId}-3`, clubId, title: 'Prepare workshop slide deck (Sample)', description: 'Finalize KiCad DRC checklist slides for beginner participants.', assignedToUserId: 'demo-y3', assignedByUserId: 'demo-eb', assigneeName: 'Karan Mohapatra (Sample)', assignedAt: isoOffset(-6), deadline: isoOffset(9), priority: 'Medium', status: 'In Progress', isDemo: true },
    { id: `demo-eb-task-${clubId}-4`, clubId, title: 'Publish lab safety checklist (Sample)', description: 'Archived sample checklist completed before semester sprints.', assignedToUserId: 'demo-y4', assignedByUserId: 'demo-eb', assigneeName: 'Shruti Patel (Sample)', assignedAt: isoOffset(-14), deadline: isoOffset(-5), priority: 'Low', status: 'Completed', isDemo: true },
  ];
}

/** 4 Sample Meetings (2 Upcoming, 2 Past) */
export function getSampleClubMeetings(clubId: string): Array<ClubMeeting & { isDemo: true }> {
  return [
    { id: `demo-eb-mtg-${clubId}-1`, clubId, title: 'Pre-Trial Wiring & Safety Sync (Sample)', date: isoOffset(2), time: '06:00 PM – 07:30 PM', venue: 'Lab Room 112', meetingLink: 'https://meet.example.edu/trial-sync', description: 'Final hardware rigidity review, harness inspection, and kill-switch tests.', createdByUserId: 'demo-eb', isDemo: true },
    { id: `demo-eb-mtg-${clubId}-2`, clubId, title: 'ROS2 Stack Architecture Review (Sample)', date: isoOffset(8), time: '07:00 PM – 08:15 PM', venue: 'LA-208 Seminar Room', description: 'Align TF frame transforms, Nav2 costmap settings, and rosbag conventions.', createdByUserId: 'demo-eb', isDemo: true },
    { id: `demo-eb-mtg-${clubId}-3`, clubId, title: 'Sprint Retrospective & Audit (Sample)', date: isoOffset(-7), time: '05:30 PM – 06:30 PM', venue: 'Lab Room 112', description: 'Reviewed soldering station ventilation and component restock list.', createdByUserId: 'demo-eb', isDemo: true },
    { id: `demo-eb-mtg-${clubId}-4`, clubId, title: 'Term Kickoff Planning (Sample)', date: isoOffset(-18), time: '06:00 PM – 07:00 PM', venue: 'Online (Meet Demo)', meetingLink: 'https://meet.example.edu/kickoff', description: 'Mapped semester milestones and domain mentorship pairings.', createdByUserId: 'demo-eb', isDemo: true },
  ];
}

/** 4 Sample Saved Attendance Sessions (one per Academic Year) */
export function getSampleAttendanceSessions(clubId: string): SampleAttendanceSession[] {
  const byYear = getSampleMembersByYear(clubId);
  return ACADEMIC_YEARS.map((year, idx) => {
    const cohort = byYear.filter((m) => m.year === year);
    const date = isoOffset(-(idx + 1) * 5);
    return {
      id: `demo-attsess-${clubId}-${idx + 1}`,
      clubId,
      date,
      sessionName:
        idx === 0
          ? 'Lab Safety & Orientation (Sample)'
          : idx === 1
          ? 'CAD & Autonomy Sync (Sample)'
          : idx === 2
          ? 'PCB Layout Review (Sample)'
          : 'Executive Handover Prep (Sample)',
      sessionType: idx % 2 === 0 ? 'Meeting' : 'Activity',
      year,
      records: cohort.map((m, mi) => ({
        memberId: m.id,
        memberName: m.name,
        department: m.department,
        designation: m.designation,
        status: mi === cohort.length - 1 && idx % 2 === 0 ? 'Absent' : 'Present',
      })),
      savedAt: `${date}T19:00:00.000Z`,
      isDemo: true,
    };
  });
}

/** Sample fallback club metadata (faculty advisor & desk phone) when not yet set on the Club record. */
export function getSampleClubMeta(clubId: string): {
  facultyAdvisor: string;
  contactPhone: string;
  isDemo: true;
} {
  const presets: Record<string, { facultyAdvisor: string; contactPhone: string }> = {
    'club-robotics': {
      facultyAdvisor: 'Prof. S. K. Sahoo (Sample Advisor)',
      contactPhone: '+91 661-246-0001 (Sample)',
    },
    'club-coding': {
      facultyAdvisor: 'Prof. A. K. Jena (Sample Advisor)',
      contactPhone: '+91 661-246-0002 (Sample)',
    },
    'club-music': {
      facultyAdvisor: 'Prof. M. Dash (Sample Advisor)',
      contactPhone: '+91 661-246-0003 (Sample)',
    },
    'club-dance': {
      facultyAdvisor: 'Prof. P. Mohanty (Sample Advisor)',
      contactPhone: '+91 661-246-0004 (Sample)',
    },
    'club-ecell': {
      facultyAdvisor: 'Prof. R. K. Nayak (Sample Advisor)',
      contactPhone: '+91 661-246-0005 (Sample)',
    },
    'club-photography': {
      facultyAdvisor: 'Prof. D. Patel (Sample Advisor)',
      contactPhone: '+91 661-246-0006 (Sample)',
    },
  };
  const match = presets[clubId] ?? {
    facultyAdvisor: 'Faculty Advisor — Pending Assignment (Sample)',
    contactPhone: '+91 661-246-0000 (Sample)',
  };
  return { ...match, isDemo: true };
}
