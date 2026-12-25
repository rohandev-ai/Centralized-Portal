import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CAMPUS_MEDIA } from '../assets/media';
import {
  EASE_EDITORIAL,
  REVEAL_TRANSITION,
  SECTION_VIEWPORT,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from './motion';

const PILLARS = [
  {
    index: '01',
    title: 'End WhatsApp Fragmentation',
    description:
      'Replace dozens of buried WhatsApp forwards and expiring Google Forms with one verified institutional source of truth for NIT Rourkela campus life.',
    route: '/announcements',
    linkLabel: 'Live Campus Feed',
  },
  {
    index: '02',
    title: 'Equal Visibility for Every Club',
    description:
      'From Technical Society circles to Literary, Cultural, Film & Music, Sports, and Outreach groups—every recognized club publishes with identical visibility.',
    route: '/clubs',
    linkLabel: 'Club Directory',
  },
  {
    index: '03',
    title: 'Centralized Inductions & Events',
    description:
      'Apply to open inductions, register for workshops, and track real-time application and registration status updates from a single Student Dashboard.',
    route: '/inductions',
    linkLabel: 'Open Inductions',
  },
  {
    index: '04',
    title: 'Private Club Workspaces & Platform Oversight',
    description:
      'Equip club members with tasks, meetings, and attendance—while giving Club Admins / EB and Super Admins isolated operational clarity.',
    route: '/login',
    linkLabel: 'Explore Role Portals',
  },
];

export function AboutSection() {
  const navigate = useNavigate();

  return (
    <section id="about" className="relative bg-white text-[#101116]">
      <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left Sticky Editorial Column + Authentic NIT Rourkela Gateway Frame */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SECTION_VIEWPORT}
            transition={REVEAL_TRANSITION}
            className="lg:col-span-5"
          >
            <div className="mb-4 flex items-center gap-3">
              <motion.span
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={SECTION_VIEWPORT}
                transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
                style={{ originX: 0 }}
                className="h-[2px] w-7 bg-[#922E32]"
                aria-hidden="true"
              />
              <span className="text-[11px] font-semibold tracking-[0.22em] text-[#922E32] uppercase">
                Why Campus Connect
              </span>
            </div>

            <h2 className="text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#101116] sm:text-4xl lg:text-[2.9rem]">
              Built for How NIT Rourkela Actually Runs.
            </h2>

            <p className="mt-5 text-base leading-relaxed text-[#4B5563]">
              Campus life thrives across dozens of student-run clubs—but announcements, induction
              forms, and internal operations are scattered across disconnected chats. Campus Connect
              brings the entire ecosystem under one roof.
            </p>

            {/* Authentic NIT Rourkela Arched Gateway Architectural Card */}
            <figure className="group mt-8 overflow-hidden border border-[#101116]/12 bg-[#F4F3EF]">
              <div className="aspect-[16/10] overflow-hidden bg-[#101116]">
                <img
                  src={CAMPUS_MEDIA.nitrArchGateway}
                  alt="NIT Rourkela Arched Gateway leading to the Main Building"
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <figcaption className="flex items-center justify-between gap-3 border-t border-[#101116]/10 px-4 py-3 text-[11px]">
                <span className="font-semibold tracking-[0.12em] text-[#101116] uppercase">
                  NIT Rourkela · Main Entrance Arch
                </span>
                <span className="font-mono text-[10px] text-[#6B7280]">SAC ECOSYSTEM</span>
              </figcaption>
            </figure>
          </motion.div>

          {/* Right Interactive Architectural Dossier Rows */}
          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={SECTION_VIEWPORT}
            className="divide-y divide-[#101116]/12 border-y border-[#101116]/12 lg:col-span-7"
          >
            {PILLARS.map((pillar) => (
              <motion.div
                key={pillar.index}
                variants={STAGGER_ITEM}
                onClick={() => navigate(pillar.route)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(pillar.route);
                  }
                }}
                className="group relative cursor-pointer py-7 pr-4 pl-5 transition-colors duration-300 hover:bg-[#F8F7F4] sm:py-8 sm:pl-7"
              >
                <span
                  className="pointer-events-none absolute top-0 bottom-0 left-0 w-[3px] origin-top scale-y-0 bg-[#922E32] transition-transform duration-300 ease-out group-hover:scale-y-100"
                  aria-hidden="true"
                />

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-5">
                    <span className="mt-1 font-mono text-xs font-semibold tracking-[0.2em] text-[#922E32]">
                      {pillar.index}
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold tracking-tight text-[#101116] transition-colors group-hover:text-[#922E32]">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#4B5563]">
                        {pillar.description}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1.5 self-start border border-[#101116]/15 bg-white px-3.5 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#101116] uppercase transition-colors group-hover:border-[#922E32] group-hover:bg-[#922E32] group-hover:text-white">
                    <span>{pillar.linkLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
