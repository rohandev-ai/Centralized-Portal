import { CAMPUS_MEDIA } from '@/assets/media';
import type {
  Achievement,
  Announcement,
  AttendanceRecord,
  ClubMeeting,
  ClubTask,
  PlatformEvent,
} from '@/types/platform';
import type { MemberDirectoryEntry } from '@/services/memberPortal';

/**
 * Clearly labelled SAMPLE / DEMO supplement data for the Club Member Dashboard
 * prototype. Used strictly as a read-only visual supplement when a selected club
 * has fewer real records than needed to showcase the slideshow, expandable cards,
 * attendance summary, and member directory.
 *
 * NEVER overwrites `PlatformState`, `seedData.ts`, or user-created records.
 * Every record created here is prefixed with `demo-` and flagged visually as
 * "Sample Data" inside the Club Member UI.
 */

function isoOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function isoHoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

export interface DemoClubEvent extends PlatformEvent {
  isDemo?: boolean;
}

export interface DemoAchievement extends Achievement {
  isDemo?: boolean;
}

export interface DemoTask {
  task: ClubTask;
  assignedByName: string;
  isOverdue: boolean;
  isDemo?: boolean;
}

export interface DemoMeeting {
  meeting: ClubMeeting;
  organizerName: string;
  isPast: boolean;
  notes?: string;
  isDemo?: boolean;
}

export interface DemoAnnouncement extends Announcement {
  image?: string;
  isDemo?: boolean;
}

export interface DemoAttendanceRecord {
  record: AttendanceRecord;
  meetingTitle: string;
  date: string;
  venue: string;
  recordType: 'Meeting' | 'Event';
  isDemo?: boolean;
}

export interface DemoMemberEntry extends MemberDirectoryEntry {
  team: string;
  alumniBatch?: string;
  contactEmail?: string;
  bio?: string;
  highlights?: string[];
  isDemo?: boolean;
}

const ROBOTICS_DEMO_EVENTS: DemoClubEvent[] = [
  {
    id: 'demo-ev-rob-1',
    clubId: 'club-robotics',
    title: 'Autonomous Rover Field Trials (Sample)',
    category: 'Technical',
    poster: CAMPUS_MEDIA.heroTechfest,
    shortDescription:
      'Outdoor obstacle navigation trials testing lidar SLAM, wheel odometry, and telemetry failsafes.',
    fullDescription:
      'Sample club event entry demonstrating the full-width slideshow. Teams run autonomous rover builds through marked terrain gates, logging latency and power draw across three timed heats.',
    date: isoOffset(6),
    time: '04:00 PM – 07:00 PM',
    venue: 'SAC Grounds & Robotics Bay',
    registrationDeadline: isoOffset(4),
    registrationOpen: true,
    requirements: 'Sample requirement: Rover safety kill-switch and charged LiPo pack.',
    schedule: [
      '04:00 PM — Safety inspection & telemetry check',
      '04:45 PM — Autonomous waypoint heat 1',
      '06:00 PM — Obstacle course heat 2 & debrief',
    ],
    allowExternal: false,
    isDemo: true,
  },
  {
    id: 'demo-ev-rob-2',
    clubId: 'club-robotics',
    title: 'PCB Design & SMD Soldering Bootcamp (Sample)',
    category: 'Technical',
    poster: CAMPUS_MEDIA.eventWorkshop,
    shortDescription:
      'Hands-on KiCad schematic capture, 2-layer routing, and bench reflow soldering clinic.',
    fullDescription:
      'Sample workshop guiding new and active members from schematic capture to assembled microcontroller breakout boards with live multimeter and oscilloscope debugging.',
    date: isoOffset(13),
    time: '10:00 AM – 01:30 PM',
    venue: 'Robotics Lab — Room 112',
    registrationDeadline: isoOffset(10),
    registrationOpen: true,
    requirements: 'Sample requirement: Laptop with KiCad installed.',
    schedule: [
      '10:00 AM — Schematic & DRC review',
      '11:15 AM — Gerber export & soldering demo',
      '12:30 PM — Continuity testing',
    ],
    allowExternal: true,
    isDemo: true,
  },
  {
    id: 'demo-ev-rob-3',
    clubId: 'club-robotics',
    title: 'ROS2 & Perception Lab Night (Sample)',
    category: 'Technical',
    poster: CAMPUS_MEDIA.societyTechnical,
    shortDescription:
      'Internal lab session covering TF trees, depth-camera calibration, and simulated Nav2 stacks.',
    fullDescription:
      'Sample evening lab walk-through pairing simulation teams with embedded hardware squads so ROS2 topics align cleanly before track testing.',
    date: isoOffset(21),
    time: '06:30 PM – 09:00 PM',
    venue: 'LA-208 Computer Seminar Room',
    registrationDeadline: isoOffset(18),
    registrationOpen: true,
    requirements: 'Sample requirement: Ubuntu/WSL2 with ROS2 workspace.',
    schedule: [
      '06:30 PM — Nav2 parameter walkthrough',
      '07:30 PM — Gazebo obstacle debugging',
      '08:30 PM — Integration checklist',
    ],
    allowExternal: false,
    isDemo: true,
  },
  {
    id: 'demo-ev-rob-4',
    clubId: 'club-robotics',
    title: 'Inter-Hall Line Follower Showcase (Sample)',
    category: 'Technical',
    poster: CAMPUS_MEDIA.societyCardTechnical,
    shortDescription:
      'Friendly exhibition runs showcasing tuned PID controllers and lightweight chassis designs.',
    fullDescription:
      'Sample showcase featuring open floor demonstrations, live lap-time displays, and Q&A tables for first-year students curious about robotics engineering.',
    date: isoOffset(-10),
    time: '03:00 PM – 06:00 PM',
    venue: 'BBA Foyer',
    registrationDeadline: isoOffset(-12),
    registrationOpen: false,
    requirements: 'Sample requirement: Standard AA/Li-ion battery enclosure.',
    schedule: [
      '03:00 PM — Track calibration',
      '04:00 PM — Timed exhibition laps',
      '05:30 PM — Pit-table walkthrough',
    ],
    allowExternal: true,
    isDemo: true,
  },
];

const MUSIC_DEMO_EVENTS: DemoClubEvent[] = [
  {
    id: 'demo-ev-mus-1',
    clubId: 'club-music',
    title: 'Twilight Acoustic Session (Sample)',
    category: 'Cultural',
    poster: CAMPUS_MEDIA.eventConcert,
    shortDescription:
      'Open-air evening unplugged showcase featuring classical ensembles, indie duets, and percussion.',
    fullDescription:
      'Sample cultural event illustrating the slideshow experience for Music Club members. Live acoustic sets recorded for the semester archive.',
    date: isoOffset(8),
    time: '06:00 PM – 08:30 PM',
    venue: 'Amphitheatre Lawn',
    registrationDeadline: isoOffset(5),
    registrationOpen: true,
    requirements: 'Sample requirement: Performers bring personal cables/capos.',
    schedule: [
      '06:00 PM — Soundcheck',
      '06:30 PM — Instrumental ensemble opening',
      '07:30 PM — Acoustic bands & jam finale',
    ],
    allowExternal: true,
    isDemo: true,
  },
  {
    id: 'demo-ev-mus-2',
    clubId: 'club-music',
    title: 'Rhythm & Percussion Lab (Sample)',
    category: 'Cultural',
    poster: CAMPUS_MEDIA.societyCardFilmMusic,
    shortDescription:
      'Hands-on polyrhythm clinic exploring tabla, cajon, and tight ensemble timing.',
    fullDescription:
      'Sample workshop focused on locking rhythm sections with acoustic vocalists and melodic leads prior to stage performances.',
    date: isoOffset(14),
    time: '05:00 PM – 07:00 PM',
    venue: 'SAC Music Room 1',
    registrationDeadline: isoOffset(11),
    registrationOpen: true,
    requirements: 'Sample requirement: Open to all club members.',
    schedule: [
      '05:00 PM — Time-signature warmups',
      '05:45 PM — Call-and-response percussion',
      '06:30 PM — Full-room groove session',
    ],
    allowExternal: false,
    isDemo: true,
  },
  {
    id: 'demo-ev-mus-3',
    clubId: 'club-music',
    title: 'Studio Mixing & Mic Placement Demo (Sample)',
    category: 'Cultural',
    poster: CAMPUS_MEDIA.campusTwilight,
    shortDescription:
      'Practical audio capture workshop covering condenser placement, gain staging, and EQ basics.',
    fullDescription:
      'Sample technical-audio session helping performers capture clean rehearsals and prepare stems for campus festival releases.',
    date: isoOffset(22),
    time: '04:30 PM – 06:30 PM',
    venue: 'SAC Audio Studio',
    registrationDeadline: isoOffset(19),
    registrationOpen: true,
    requirements: 'Sample requirement: Headphones recommended.',
    schedule: [
      '04:30 PM — Room acoustics intro',
      '05:15 PM — Live vocal & guitar miking',
      '06:00 PM — Rough mix playback',
    ],
    allowExternal: false,
    isDemo: true,
  },
  {
    id: 'demo-ev-mus-4',
    clubId: 'club-music',
    title: 'Autumn Courtyard Concert (Sample)',
    category: 'Cultural',
    poster: CAMPUS_MEDIA.heroCultural,
    shortDescription:
      'Past semester concert featuring collaborative sets across classical and contemporary styles.',
    fullDescription:
      'Sample archived concert entry displayed inside the Club Events slideshow to demonstrate completed event details.',
    date: isoOffset(-15),
    time: '06:30 PM – 09:00 PM',
    venue: 'BBA Main Stage',
    registrationDeadline: isoOffset(-18),
    registrationOpen: false,
    requirements: 'Completed sample event.',
    schedule: [
      '06:30 PM — Doors open',
      '07:00 PM — Ensemble showcase',
      '08:20 PM — Finale chorus',
    ],
    allowExternal: true,
    isDemo: true,
  },
];

export function getDemoClubEvents(clubId: string): DemoClubEvent[] {
  if (clubId === 'club-robotics') return ROBOTICS_DEMO_EVENTS;
  if (clubId === 'club-music') return MUSIC_DEMO_EVENTS;
  return ROBOTICS_DEMO_EVENTS.slice(0, 4).map((ev, idx) => ({
    ...ev,
    id: `demo-ev-${clubId}-${idx + 1}`,
    clubId,
  }));
}

export function getDemoClubAchievements(clubId: string): DemoAchievement[] {
  const isMusic = clubId === 'club-music';
  return [
    {
      id: `demo-ach-${clubId}-1`,
      clubId,
      title: isMusic
        ? 'Featured Set at Twilight Cultural Showcase (Sample)'
        : 'Autonomous Navigation Prototype Milestone (Sample)',
      description: isMusic
        ? 'Sample demo record: Coordinated acoustic arrangement and live percussion set across three evening performances.'
        : 'Sample demo record: Completed closed-loop sensor fusion testing and autonomous corridor traversal during internal club trials.',
      category: 'Milestone',
      date: isoOffset(-12),
      image: isMusic ? CAMPUS_MEDIA.eventConcert : CAMPUS_MEDIA.heroTechfest,
      isDemo: true,
    },
    {
      id: `demo-ach-${clubId}-2`,
      clubId,
      title: isMusic
        ? 'Peer Rhythm Clinic Recognition (Sample)'
        : 'Inter-Club Hardware Sprint Finalist (Sample)',
      description: isMusic
        ? 'Sample demo record: Led weekly rhythm warmups and assisted first-year members preparing for their first courtyard stage performance.'
        : 'Sample demo record: Placed among top prototype teams during a 24-hour hardware build sprint with documented CAD schematics and firmware.',
      category: 'Award',
      date: isoOffset(-29),
      image: isMusic ? CAMPUS_MEDIA.societyCardFilmMusic : CAMPUS_MEDIA.eventWorkshop,
      isDemo: true,
    },
    {
      id: `demo-ach-${clubId}-3`,
      clubId,
      title: isMusic
        ? 'Semester Archive Recording Contributor (Sample)'
        : 'Open PCB Design Workshop Mentor (Sample)',
      description: isMusic
        ? 'Sample demo record: Tracked acoustic guitar and percussion stems for the club semester showcase reel.'
        : 'Sample demo record: Guided beginner attendees through schematic validation, soldering safety, and board bring-up.',
      category: 'Workshop',
      date: isoOffset(-48),
      image: isMusic ? CAMPUS_MEDIA.campusTwilight : CAMPUS_MEDIA.societyTechnical,
      isDemo: true,
    },
  ];
}

export function getDemoClubTasks(clubId: string, userId: string): DemoTask[] {
  const isMusic = clubId === 'club-music';
  const rows: Array<{
    title: string;
    description: string;
    priority: ClubTask['priority'];
    status: ClubTask['status'];
    dueDays: number;
    assigner: string;
  }> = isMusic
    ? [
        {
          title: 'Finalize acoustic setlist timing (Sample)',
          description: 'Confirm BPMs, key transitions, and cue sheets for the 25-minute evening courtyard set.',
          priority: 'High',
          status: 'Pending',
          dueDays: 3,
          assigner: 'Club Coordinator (Sample)',
        },
        {
          title: 'Check percussion hardware & spare heads (Sample)',
          description: 'Inspect cajon mics, tuning keys, and stands ahead of Saturday soundcheck.',
          priority: 'Medium',
          status: 'In Progress',
          dueDays: 5,
          assigner: 'Equipment Lead (Sample)',
        },
        {
          title: 'Upload rehearsal audio notes (Sample)',
          description: 'Share tempo adjustment timestamps from Tuesday room practice with vocalists.',
          priority: 'Low',
          status: 'Completed',
          dueDays: -4,
          assigner: 'Club Secretary (Sample)',
        },
        {
          title: 'Coordinate stage plot diagram (Sample)',
          description: 'Mark monitor wedge placement and DI box counts for the sound engineering desk.',
          priority: 'Urgent',
          status: 'In Progress',
          dueDays: 2,
          assigner: 'Club Coordinator (Sample)',
        },
        {
          title: 'Submit performer roster confirmation (Sample)',
          description: 'Confirm final lineup availability for the upcoming twilight acoustic showcase.',
          priority: 'Medium',
          status: 'Completed',
          dueDays: -9,
          assigner: 'Event Lead (Sample)',
        },
      ]
    : [
        {
          title: 'Calibrate wheel encoder PID constants (Sample)',
          description: 'Tune proportional and derivative gains on test mat surface and record overshoot traces.',
          priority: 'High',
          status: 'In Progress',
          dueDays: 4,
          assigner: 'Technical Lead (Sample)',
        },
        {
          title: 'Inspect chassis mounting brackets (Sample)',
          description: 'Check aluminum standoffs and vibration dampers before Friday outdoor field trials.',
          priority: 'Medium',
          status: 'Pending',
          dueDays: 6,
          assigner: 'Mechanical Coordinator (Sample)',
        },
        {
          title: 'Verify battery telemetry alert threshold (Sample)',
          description: 'Confirm low-voltage buzzer triggers cleanly at 3.5V per cell under load.',
          priority: 'Urgent',
          status: 'Pending',
          dueDays: 2,
          assigner: 'Electronics Lead (Sample)',
        },
        {
          title: 'Document solder-mask revision v2.1 (Sample)',
          description: 'Capture changed footprint clearances in the shared club hardware README.',
          priority: 'Low',
          status: 'Completed',
          dueDays: -6,
          assigner: 'Technical Coordinator (Sample)',
        },
        {
          title: 'Clean and label lab tool tray (Sample)',
          description: 'Inventory hex keys, crimpers, and spare JST connectors after weekend sprint.',
          priority: 'Low',
          status: 'Completed',
          dueDays: -11,
          assigner: 'Club Secretary (Sample)',
        },
      ];

  const today = new Date().toISOString().slice(0, 10);
  return rows.map((row, i) => {
    const deadline = isoOffset(row.dueDays);
    return {
      task: {
        id: `demo-task-${clubId}-${i + 1}`,
        clubId,
        title: row.title,
        description: row.description,
        assignedToUserId: userId,
        assignedByUserId: 'demo-assigner',
        assignedAt: isoOffset(row.dueDays - 7),
        deadline,
        priority: row.priority,
        status: row.status,
      },
      assignedByName: row.assigner,
      isOverdue: row.status !== 'Completed' && deadline < today,
      isDemo: true,
    };
  });
}

export function getDemoClubMeetings(clubId: string): DemoMeeting[] {
  const isMusic = clubId === 'club-music';
  const rows = isMusic
    ? [
        {
          title: 'Showcase Soundcheck & Cue Run (Sample)',
          date: isoOffset(3),
          time: '05:30 PM – 07:00 PM',
          venue: 'Amphitheatre Lawn',
          link: 'https://meet.example.edu/music-soundcheck-demo',
          description: 'Full acoustic line-check, transition order lock, and backup microphone assignment.',
          organizer: 'Club Coordinator (Sample)',
          notes: 'Sample note: Bring capo and extra 6.35mm instrument cable.',
        },
        {
          title: 'Mid-Semester Repertoire Sync (Sample)',
          date: isoOffset(11),
          time: '06:00 PM – 07:15 PM',
          venue: 'SAC Music Room 1',
          description: 'Brainstorming upcoming unplugged theme night and pairing new percussion members with bands.',
          organizer: 'Secretary (Sample)',
          notes: 'Sample note: Submit 2 song nominations before meeting start.',
        },
        {
          title: 'Equipment Inventory Review (Sample)',
          date: isoOffset(-7),
          time: '05:00 PM – 06:00 PM',
          venue: 'SAC Music Room 1',
          description: 'Reviewed microphone stands, DI boxes, cables, and repair log for worn drum heads.',
          organizer: 'Equipment Lead (Sample)',
          notes: 'Sample note: Completed; two XLR cables flagged for replacement.',
        },
        {
          title: 'Orientation Jam Debrief (Sample)',
          date: isoOffset(-19),
          time: '06:15 PM – 07:30 PM',
          venue: 'Online (Google Meet Demo)',
          link: 'https://meet.example.edu/music-debrief-demo',
          description: 'Captured feedback from performers and mapped practice room slot schedules for the term.',
          organizer: 'Club Coordinator (Sample)',
          notes: 'Sample note: Room slot calendar published to club announcements.',
        },
      ]
    : [
        {
          title: 'Pre-Trial Fabrication & Wiring Sync (Sample)',
          date: isoOffset(2),
          time: '06:00 PM – 07:30 PM',
          venue: 'Robotics Lab — Room 112',
          link: 'https://meet.example.edu/robotics-sync-demo',
          description: 'Final checklist for chassis rigidity, battery harness insulation, and emergency stop switch testing.',
          organizer: 'Technical Lead (Sample)',
          notes: 'Sample note: Hardware leads bring updated BOM sheets.',
        },
        {
          title: 'ROS2 Stack Architecture Review (Sample)',
          date: isoOffset(9),
          time: '07:00 PM – 08:15 PM',
          venue: 'LA-208 Seminar Room',
          description: 'Aligning odometry frame transforms, costmap tuning parameters, and logging bag conventions.',
          organizer: 'Software Coordinator (Sample)',
          notes: 'Sample note: Pull latest simulation branch before attending.',
        },
        {
          title: 'Sprint Retrospective & Safety Audit (Sample)',
          date: isoOffset(-6),
          time: '05:30 PM – 06:30 PM',
          venue: 'Robotics Lab — Room 112',
          description: 'Reviewed soldering station ventilation, LiPo charging bag usage, and spare-parts restock list.',
          organizer: 'Club Secretary (Sample)',
          notes: 'Sample note: All charging stations verified.',
        },
        {
          title: 'Term Kickoff Planning Session (Sample)',
          date: isoOffset(-18),
          time: '06:00 PM – 07:00 PM',
          venue: 'Online (Google Meet Demo)',
          link: 'https://meet.example.edu/robotics-kickoff-demo',
          description: 'Outlined project milestones, mentorship pods, and upcoming workshop timelines.',
          organizer: 'President (Sample)',
          notes: 'Sample note: Team pairings shared in internal notice board.',
        },
      ];

  const today = new Date().toISOString().slice(0, 10);
  return rows.map((row, idx) => ({
    meeting: {
      id: `demo-meet-${clubId}-${idx + 1}`,
      clubId,
      title: row.title,
      date: row.date,
      time: row.time,
      venue: row.venue,
      meetingLink: row.link,
      description: row.description,
      createdByUserId: 'demo-eb',
    },
    organizerName: row.organizer,
    isPast: row.date < today,
    notes: row.notes,
    isDemo: true,
  }));
}

export function getDemoClubAnnouncements(clubId: string): DemoAnnouncement[] {
  const isMusic = clubId === 'club-music';
  return [
    {
      id: `demo-ann-${clubId}-1`,
      clubId,
      title: isMusic
        ? 'Updated Soundcheck Schedule for Evening Showcase (Sample)'
        : 'Field Trial Safety Protocol & Kill-Switch Check (Sample)',
      content: isMusic
        ? 'Sample internal announcement: Please arrive 30 minutes prior to your assigned line-check slot. Acoustic guitars and percussion rigs will share channel banks 1–6 to streamline transitions between ensembles.'
        : 'Sample internal announcement: Every autonomous assembly brought to the outdoor track must pass a physical kill-switch test and LiPo storage bag verification before power-on.',
      category: 'Club',
      audience: 'Members',
      publishedAt: isoHoursAgo(5),
      authorName: isMusic ? 'Music Club Secretary (Sample)' : 'Robotics Safety Lead (Sample)',
      image: isMusic ? CAMPUS_MEDIA.eventConcert : CAMPUS_MEDIA.heroTechfest,
      isDemo: true,
    },
    {
      id: `demo-ann-${clubId}-2`,
      clubId,
      title: isMusic
        ? 'New Rehearsal Room Booking Rules (Sample)'
        : 'KiCad & SMD Component Kit Pickup Open (Sample)',
      content: isMusic
        ? 'Sample internal announcement: Evening practice blocks are split into 90-minute slots from Monday through Friday. Remember to coil XLR cables cleanly and power down the mixer before leaving.'
        : 'Sample internal announcement: Registered bootcamp attendees can pick up sample breakout PCBs and passive kits from Room 112 between 4:00 PM and 6:00 PM.',
      category: 'Notice',
      audience: 'Members',
      publishedAt: isoHoursAgo(26),
      authorName: isMusic ? 'Room Coordinator (Sample)' : 'Inventory Coordinator (Sample)',
      image: isMusic ? CAMPUS_MEDIA.societyCardFilmMusic : CAMPUS_MEDIA.eventWorkshop,
      isDemo: true,
    },
    {
      id: `demo-ann-${clubId}-3`,
      clubId,
      title: isMusic
        ? 'Open Acoustic Night Call for Collaborators (Sample)'
        : 'Open Exhibition Booth Volunteers Wanted (Sample)',
      content: isMusic
        ? 'Sample public announcement: Students from all departments are invited to enjoy our upcoming open-air unplugged night at the Amphitheatre Lawn. Audience seating opens 15 minutes early.'
        : 'Sample public announcement: We welcome club members to sign up for 1-hour floor demo shifts at the upcoming campus showcase booth to walk visitors through our rover prototypes.',
      category: 'Club',
      audience: 'Public',
      publishedAt: isoHoursAgo(54),
      authorName: isMusic ? 'Events Desk (Sample)' : 'Outreach Team (Sample)',
      image: isMusic ? CAMPUS_MEDIA.heroCultural : CAMPUS_MEDIA.societyTechnical,
      isDemo: true,
    },
    {
      id: `demo-ann-${clubId}-4`,
      clubId,
      title: isMusic
        ? 'Semester Audio Archive Uploads Complete (Sample)'
        : 'Lab Bench Maintenance Window This Sunday (Sample)',
      content: isMusic
        ? 'Sample internal announcement: Recorded highlights from last month’s courtyard session have been compiled internally for performer review and mix feedback.'
        : 'Sample notice: Workbenches near the 3D printer bay will undergo scheduled firmware checks and nozzle calibration this Sunday morning.',
      category: 'Notice',
      audience: 'Members',
      publishedAt: isoHoursAgo(96),
      authorName: isMusic ? 'Audio Desk (Sample)' : 'Lab Ops (Sample)',
      image: isMusic ? CAMPUS_MEDIA.campusTwilight : CAMPUS_MEDIA.societyCardTechnical,
      isDemo: true,
    },
  ];
}

export function getDemoAttendanceRecords(
  clubId: string,
  userId: string
): DemoAttendanceRecord[] {
  const isMusic = clubId === 'club-music';
  const rows: Array<{
    meetingTitle: string;
    date: string;
    venue: string;
    status: AttendanceRecord['status'];
    recordType: 'Meeting' | 'Event';
  }> = isMusic
    ? [
        {
          meetingTitle: 'Equipment Inventory Review (Sample)',
          date: isoOffset(-7),
          venue: 'SAC Music Room 1',
          status: 'Present',
          recordType: 'Meeting',
        },
        {
          meetingTitle: 'Autumn Courtyard Concert (Sample)',
          date: isoOffset(-15),
          venue: 'BBA Main Stage',
          status: 'Present',
          recordType: 'Event',
        },
        {
          meetingTitle: 'Orientation Jam Debrief (Sample)',
          date: isoOffset(-19),
          venue: 'Online (Meet Demo)',
          status: 'Excused',
          recordType: 'Meeting',
        },
        {
          meetingTitle: 'Percussion Section Warmup (Sample)',
          date: isoOffset(-27),
          venue: 'SAC Music Room 1',
          status: 'Present',
          recordType: 'Meeting',
        },
      ]
    : [
        {
          meetingTitle: 'Sprint Retrospective & Safety Audit (Sample)',
          date: isoOffset(-6),
          venue: 'Robotics Lab — Room 112',
          status: 'Present',
          recordType: 'Meeting',
        },
        {
          meetingTitle: 'Inter-Hall Line Follower Showcase (Sample)',
          date: isoOffset(-10),
          venue: 'BBA Foyer',
          status: 'Present',
          recordType: 'Event',
        },
        {
          meetingTitle: 'Term Kickoff Planning Session (Sample)',
          date: isoOffset(-18),
          venue: 'Online (Meet Demo)',
          status: 'Present',
          recordType: 'Meeting',
        },
        {
          meetingTitle: 'CAD Design Review Circle (Sample)',
          date: isoOffset(-26),
          venue: 'Robotics Lab — Room 112',
          status: 'Absent',
          recordType: 'Meeting',
        },
      ];

  return rows.map((row, idx) => ({
    record: {
      id: `demo-att-${clubId}-${idx + 1}`,
      meetingId: `demo-meet-${clubId}-${idx + 1}`,
      clubId,
      userId,
      status: row.status,
      updatedAt: `${row.date}T18:00:00.000Z`,
    },
    meetingTitle: row.meetingTitle,
    date: row.date,
    venue: row.venue,
    recordType: row.recordType,
    isDemo: true,
  }));
}

export function getDemoMembers(clubId: string): DemoMemberEntry[] {
  const isMusic = clubId === 'club-music';
  const rows: Array<{
    name: string;
    initials: string;
    dept: string;
    year: string;
    alumniBatch?: string;
    desig: string;
    team: string;
    role: 'member' | 'club_admin';
    joined: string;
    email: string;
    bio: string;
    highlights: string[];
  }> = isMusic
    ? [
        {
          name: 'Satyajit Panda (Sample)',
          initials: 'SP',
          dept: 'Mechanical Engineering',
          year: 'Alumni',
          alumniBatch: 'Class of 2025',
          desig: 'Former President & Lead Guitarist',
          team: 'Alumni Mentor · Acoustic Ensemble',
          role: 'member',
          joined: '2021-08-20',
          email: 'alumni.music1@nitrkl-demo.ac.in',
          bio: 'Sample alumni profile mentoring student vocalists and acoustic ensembles on live sound planning.',
          highlights: [
            'Led annual courtyard acoustic showcase (Sample)',
            'Mentored incoming rhythm and string squads (Sample)',
          ],
        },
        {
          name: 'Rituparna Das (Sample)',
          initials: 'RD',
          dept: 'Electrical Engineering',
          year: 'Alumni',
          alumniBatch: 'Class of 2024',
          desig: 'Former Audio Desk Coordinator',
          team: 'Alumni Mentor · Audio Production',
          role: 'member',
          joined: '2020-09-04',
          email: 'alumni.music2@nitrkl-demo.ac.in',
          bio: 'Sample alumni profile advising the club on studio recording workflows and stage patching.',
          highlights: [
            'Established semester rehearsal archive workflow (Sample)',
            'Directed audio setup for twilight cultural night (Sample)',
          ],
        },
        {
          name: 'Ankit Mohanty (Sample)',
          initials: 'AM',
          dept: 'Metallurgical & Materials',
          year: '4th Year',
          desig: 'Stage & Acoustics Lead',
          team: 'Audio Production',
          role: 'club_admin',
          joined: '2023-08-18',
          email: 'ankit.music@nitrkl-demo.ac.in',
          bio: 'Sample senior member overseeing stage plots, monitor mixing, and live event line-checks.',
          highlights: ['Coordinated soundcheck for 4 campus concerts (Sample)'],
        },
        {
          name: 'Ishita Jena (Sample)',
          initials: 'IJ',
          dept: 'Chemical Engineering',
          year: '3rd Year',
          desig: 'Vocal Lead',
          team: 'Vocals & Arrangement',
          role: 'club_admin',
          joined: '2024-08-22',
          email: 'ishita.music@nitrkl-demo.ac.in',
          bio: 'Sample coordinator organizing vocal harmonies and collaborative unplugged sets.',
          highlights: ['Directed vocal rehearsal schedules for Autumn Showcase (Sample)'],
        },
        {
          name: 'Devansh Tripathy (Sample)',
          initials: 'DT',
          dept: 'Civil Engineering',
          year: '2nd Year',
          desig: 'Sound & Mixing Member',
          team: 'Audio Production',
          role: 'member',
          joined: '2025-09-03',
          email: 'devansh.music@nitrkl-demo.ac.in',
          bio: 'Sample sophomore focused on microphone placement and multitrack rehearsal capture.',
          highlights: ['Recorded instrumental stems for semester archive (Sample)'],
        },
        {
          name: 'Neha Behera (Sample)',
          initials: 'NB',
          dept: 'Biotechnology',
          year: '2nd Year',
          desig: 'Acoustic Guitarist',
          team: 'Instrumental Ensemble',
          role: 'member',
          joined: '2025-09-10',
          email: 'neha.music@nitrkl-demo.ac.in',
          bio: 'Sample club member performing acoustic fingerstyle and indie rhythm arrangements.',
          highlights: ['Performed in Twilight Acoustic Session (Sample)'],
        },
        {
          name: 'Arjun Rout (Sample)',
          initials: 'AR',
          dept: 'Physics (Int. MSc)',
          year: '1st Year',
          desig: 'Junior Percussionist',
          team: 'Rhythm Section',
          role: 'member',
          joined: '2026-01-14',
          email: 'arjun.music@nitrkl-demo.ac.in',
          bio: 'Sample first-year percussionist practicing cajon and ensemble tempo transitions.',
          highlights: ['Joined Rhythm & Percussion Lab cohort (Sample)'],
        },
      ]
    : [
        {
          name: 'Subham Nayak (Sample)',
          initials: 'SN',
          dept: 'Computer Science & Engineering',
          year: 'Alumni',
          alumniBatch: 'Class of 2025',
          desig: 'Former Technical Lead',
          team: 'Alumni Mentor · Autonomy & ROS2',
          role: 'member',
          joined: '2021-08-24',
          email: 'alumni.robotics1@nitrkl-demo.ac.in',
          bio: 'Sample alumni profile mentoring student robotics teams on navigation stacks and field telemetry.',
          highlights: [
            'Led autonomous rover prototyping cohort (Sample)',
            'Published internal ROS2 onboarding guide (Sample)',
          ],
        },
        {
          name: 'Meghna Pattnaik (Sample)',
          initials: 'MP',
          dept: 'Electronics & Communication',
          year: 'Alumni',
          alumniBatch: 'Class of 2024',
          desig: 'Former President',
          team: 'Alumni Mentor · Embedded & PCB',
          role: 'member',
          joined: '2020-09-02',
          email: 'alumni.robotics2@nitrkl-demo.ac.in',
          bio: 'Sample alumni advisor supporting hardware reliability reviews and power distribution designs.',
          highlights: [
            'Standardized LiPo safety & lab SOPs (Sample)',
            'Guided inter-club hardware sprint finalists (Sample)',
          ],
        },
        {
          name: 'Karan Mohapatra (Sample)',
          initials: 'KM',
          dept: 'Electronics & Communication',
          year: '3rd Year',
          desig: 'Embedded Lead',
          team: 'Embedded & PCB',
          role: 'club_admin',
          joined: '2024-08-19',
          email: 'karan.robotics@nitrkl-demo.ac.in',
          bio: 'Sample coordinator leading KiCad schematic reviews and microcontroller board bring-up.',
          highlights: ['Hosted SMD Soldering & PCB Bootcamp (Sample)'],
        },
        {
          name: 'Sneha Panda (Sample)',
          initials: 'SP',
          dept: 'Computer Science & Engineering',
          year: '2nd Year',
          desig: 'SLAM & Perception Member',
          team: 'Autonomy & ROS2',
          role: 'member',
          joined: '2025-09-05',
          email: 'sneha.robotics@nitrkl-demo.ac.in',
          bio: 'Sample sophomore tuning lidar odometry pipelines and Gazebo simulation worlds.',
          highlights: ['Configured Nav2 waypoint trial scripts (Sample)'],
        },
        {
          name: 'Ritvik Sahoo (Sample)',
          initials: 'RS',
          dept: 'Mechanical Engineering',
          year: '2nd Year',
          desig: 'CAD & Fabrication Member',
          team: 'Mechanical Design',
          role: 'member',
          joined: '2025-09-08',
          email: 'ritvik.robotics@nitrkl-demo.ac.in',
          bio: 'Sample member designing lightweight rover brackets and aluminum drivetrain mounts.',
          highlights: ['Delivered rover chassis revision v2.1 (Sample)'],
        },
        {
          name: 'Tanvi Mishra (Sample)',
          initials: 'TM',
          dept: 'Electrical Engineering',
          year: '1st Year',
          desig: 'Power Systems Trainee',
          team: 'Power & Telemetry',
          role: 'member',
          joined: '2026-01-12',
          email: 'tanvi.robotics@nitrkl-demo.ac.in',
          bio: 'Sample first-year trainee learning BMS wiring, fuse sizing, and voltage monitoring.',
          highlights: ['Completed robotics lab safety orientation (Sample)'],
        },
      ];

  return rows.map((r, i) => ({
    membershipId: `demo-mem-${clubId}-${i + 1}`,
    userId: `demo-user-${clubId}-${i + 1}`,
    name: r.name,
    avatarInitials: r.initials,
    department: r.dept,
    year: r.year,
    alumniBatch: r.alumniBatch,
    designation: r.desig,
    team: r.team,
    role: r.role,
    joinedAt: r.joined,
    contactEmail: r.email,
    bio: r.bio,
    highlights: r.highlights,
    isDemo: true,
  }));
}
