import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Calendar,
  ChevronDown,
  ExternalLink,
  Instagram,
  LayoutDashboard,
  Lock,
  MapPin,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { Club, InductionCampaign } from '../types/platform';
import { canManageClub, getUserClubRole } from '../utils/permissions';
import { ClubEmblem } from './ClubEmblem';
import { EASE_EDITORIAL } from './motion';
import { StatusBadge } from './StatusBadge';

interface ExpandableClubCardProps {
  club: Club;
  induction?: InductionCampaign;
  onApply: (club: Club, induction: InductionCampaign) => void;
  defaultExpanded?: boolean;
  matchedInterests?: string[];
  /** When true, hides student induction apply/workspace buttons (used in External User Portal). */
  publicReadOnly?: boolean;
}

/**
 * Compact expandable club card following the directory workflow:
 * Initially displays Logo, Name, Short Intro, Induction Status (OPEN/CLOSED),
 * and View More toggle; expands smoothly in-place without leaving the directory.
 */
export function ExpandableClubCard({
  club,
  induction,
  onApply,
  defaultExpanded = false,
  matchedInterests = [],
  publicReadOnly = false,
}: ExpandableClubCardProps) {
  const { state, currentUser } = usePlatform();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(defaultExpanded);

  const memberRole = getUserClubRole(currentUser, club.id, state.memberships);
  const isAdmin = canManageClub(currentUser, club.id, state.memberships);
  const existingApp = currentUser
    ? state.applications.find((a) => a.userId === currentUser.id && a.clubId === club.id)
    : null;
  const isOpen = club.inductionStatus === 'OPEN';

  const handleApplyClick = () => {
    if (!induction || !isOpen) return;
    if (!currentUser) {
      navigate(`/login?redirect=${encodeURIComponent(`/inductions?apply=${induction.id}`)}`);
      return;
    }
    onApply(club, induction);
  };

  return (
    <article
      className={`border bg-white transition-all duration-300 ${
        expanded
          ? 'border-[#922E32]/65 shadow-xl shadow-black/6'
          : 'border-[#101116]/12 hover:border-[#922E32]/45'
      }`}
    >
      {/* Compact Initial Card Header */}
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <ClubEmblem kind={club.emblem} monogram={club.monogram} variant="light" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-semibold tracking-[0.16em] text-[#922E32] uppercase">
                  {club.category}
                </span>
                <span className="text-[#D1D5DB]" aria-hidden="true">
                  ·
                </span>
                <StatusBadge value={club.inductionStatus} />
                {memberRole && (
                  <span className="border border-[#101116]/15 bg-[#101116] px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-white uppercase">
                    {memberRole === 'club_admin' ? 'Club Admin' : 'Member'}
                  </span>
                )}
              </div>

              <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-[#101116]">
                {club.name}
              </h3>

              <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                {club.shortIntro}
              </p>

              {matchedInterests.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold tracking-[0.14em] text-[#922E32] uppercase">
                    Great Fit:
                  </span>
                  {matchedInterests.map((interest) => (
                    <span
                      key={interest}
                      className="border border-[#922E32]/25 bg-[#922E32]/8 px-2 py-0.5 text-[10px] font-semibold text-[#922E32]"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 self-start">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#101116]/20 bg-[#F3F4F6] px-3.5 py-2 text-[11px] font-semibold tracking-[0.14em] text-[#101116] uppercase transition-colors hover:border-[#922E32] hover:bg-[#101116] hover:text-white"
            >
              <span>{expanded ? 'Collapse' : 'View More'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  expanded ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Smooth In-Place Expandable Club Details Panel */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.34, ease: EASE_EDITORIAL }}
            className="overflow-hidden border-t border-[#101116]/10"
          >
            {/* Large Club Photograph Banner */}
            <div className="relative h-56 w-full overflow-hidden bg-[#101116] sm:h-68">
              <img
                src={club.banner}
                alt={`${club.name} campus showcase`}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101116]/85 via-[#101116]/20 to-transparent" />
              <div className="absolute right-6 bottom-4 left-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-white/75 uppercase">
                    Est. {club.foundedYear} · NIT Rourkela SAC
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/90">
                    <MapPin className="h-3.5 w-3.5 text-[#B83B3B]" />
                    <span>{club.meetingVenue}</span>
                  </p>
                </div>
                <span className="border border-white/25 bg-[#101116]/75 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-white uppercase backdrop-blur-xs">
                  Induction: {club.inductionStatus}
                </span>
              </div>
            </div>

            {/* Detailed Club Content */}
            <div className="space-y-6 bg-[#FAFAFB] p-6">
              <div>
                <h4 className="text-[11px] font-semibold tracking-[0.18em] text-[#922E32] uppercase">
                  About {club.name}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#374151]">
                  {club.fullDescription}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {/* Activities & Areas of Work */}
                <div>
                  <h5 className="text-[11px] font-semibold tracking-[0.16em] text-[#101116] uppercase">
                    Activities &amp; Areas of Work
                  </h5>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-[#374151]">
                    {club.activities.map((act) => (
                      <li key={act} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#922E32]" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Major Achievements */}
                <div>
                  <h5 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#101116] uppercase">
                    <Award className="h-3.5 w-3.5 text-[#922E32]" />
                    <span>Highlights &amp; Achievements</span>
                  </h5>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-[#374151]">
                    {club.achievements.map((ach) => (
                      <li key={ach} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#101116]" />
                        <span>{ach}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Notable Events & Social Links */}
                <div className="space-y-4">
                  <div>
                    <h5 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#101116] uppercase">
                      <Calendar className="h-3.5 w-3.5 text-[#922E32]" />
                      <span>Notable Events</span>
                    </h5>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {club.notableEvents.map((ev) => (
                        <span
                          key={ev}
                          className="border border-[#101116]/12 bg-white px-2.5 py-1 text-[11px] font-medium text-[#101116]"
                        >
                          {ev}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={club.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[#101116]/18 bg-white px-3 py-1.5 text-[11px] font-medium text-[#101116] transition-colors hover:border-[#922E32] hover:text-[#922E32]"
                    >
                      <Instagram className="h-3.5 w-3.5" />
                      <span>Instagram</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                    <a
                      href={club.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[#101116]/18 bg-white px-3 py-1.5 text-[11px] font-medium text-[#101116] transition-colors hover:border-[#922E32] hover:text-[#922E32]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Official Website</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Action Footer Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#101116]/10 pt-5">
                <div className="text-xs text-[#6B7280]">
                  Contact: <span className="font-medium text-[#101116]">{club.contactEmail}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {publicReadOnly ? (
                    <span className="inline-flex items-center gap-1.5 border border-[#101116]/15 bg-[#F3F4F6] px-4 py-2 text-[11px] font-medium text-[#4B5563]">
                      <Lock className="h-3.5 w-3.5 text-[#922E32]" />
                      <span>Membership open to NITR students only</span>
                    </span>
                  ) : memberRole ? (
                    <>
                      <button
                        type="button"
                        onClick={() => navigate(`/member/clubs/${club.id}`)}
                        className="inline-flex cursor-pointer items-center gap-2 bg-[#101116] px-5 py-2.5 text-[11px] font-semibold tracking-[0.15em] text-white uppercase transition-colors hover:bg-[#922E32]"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        <span>Open Club Workspace</span>
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => navigate(`/club-admin/${club.id}`)}
                          className="cursor-pointer border border-[#922E32] px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#922E32] uppercase transition-colors hover:bg-[#922E32] hover:text-white"
                        >
                          Manage Club
                        </button>
                      )}
                    </>
                  ) : existingApp ? (
                    <button
                      type="button"
                      onClick={() => navigate('/student/applications')}
                      className="cursor-pointer border border-[#101116] bg-white px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#101116] uppercase hover:bg-[#101116] hover:text-white"
                    >
                      Application Status: {existingApp.status}
                    </button>
                  ) : isOpen && induction ? (
                    <button
                      type="button"
                      onClick={handleApplyClick}
                      className="cursor-pointer bg-[#922E32] px-5 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
                    >
                      Apply Now
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="cursor-not-allowed border border-[#D1D5DB] bg-[#E5E7EB] px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase"
                    >
                      Inductions Closed
                    </button>
                  )}

                  {!currentUser && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/login?redirect=${encodeURIComponent(`/member/clubs/${club.id}`)}`)
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-[#101116]/25 bg-white px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#101116] uppercase transition-colors hover:border-[#101116]"
                    >
                      <Lock className="h-3 w-3" />
                      <span>Member Login</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
