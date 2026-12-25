import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Megaphone, Search } from 'lucide-react';
import { AppNavbar } from '../components/AppNavbar';
import { Footer } from '../components/Footer';
import { REVEAL_TRANSITION } from '../components/motion';
import { StatusBadge } from '../components/StatusBadge';
import { usePlatform } from '../context/PlatformContext';
import { formatIsoDate, formatTimeAgo } from '../utils/permissions';

export function AnnouncementsPage() {
  const { state } = usePlatform();
  const [tab, setTab] = useState<'all' | 'announcements' | 'achievements'>('all');
  const [query, setQuery] = useState('');

  const publicAnnouncements = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.announcements
      .filter((a) => a.audience === 'Public' && !a.archived)
      .filter((a) => {
        if (!q) return true;
        return (
          a.title.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q) ||
          a.authorName.toLowerCase().includes(q)
        );
      });
  }, [state.announcements, query]);

  const achievements = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.achievements.filter((a) => {
      if (!q) return true;
      const clubName = state.clubs.find((c) => c.id === a.clubId)?.name ?? '';
      return (
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        clubName.toLowerCase().includes(q)
      );
    });
  }, [state.achievements, state.clubs, query]);

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#101116]">
      <AppNavbar />

      <section className="relative overflow-hidden bg-[#101116] pt-28 pb-14 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(circle at 85% 20%, rgba(146, 46, 50, 0.45), transparent 52%)',
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={REVEAL_TRANSITION}
          className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12"
        >
          <div className="flex items-center gap-3">
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              style={{ originX: 0 }}
              className="h-[2px] w-7 bg-[#B83B3B]"
            />
            <span className="text-[11px] font-semibold tracking-[0.22em] text-[#9CA3AF] uppercase">
              NIT Rourkela · Campus Feed
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.025em] sm:text-5xl">
            Announcements &amp; Achievements
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            Official Student Activity Centre notices, club announcements, workshops, competition
            milestones, and cultural showcases published in real time.
          </p>
        </motion.div>
      </section>

      <main className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
        <div className="flex flex-col gap-4 border border-[#101116]/12 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex border border-[#101116]/15 bg-[#F3F4F6] p-1">
            {(
              [
                ['all', 'All Updates'],
                ['announcements', `Announcements (${publicAnnouncements.length})`],
                ['achievements', `Achievements (${achievements.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`cursor-pointer px-4 py-1.5 text-xs font-semibold tracking-[0.1em] uppercase ${
                  tab === id ? 'bg-[#101116] text-white' : 'text-[#4B5563] hover:text-[#101116]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notices or achievements..."
              aria-label="Search announcements"
              className="w-full border border-[#101116]/18 bg-[#F3F4F6]/60 py-2.5 pr-4 pl-10 text-sm text-[#101116] focus:border-[#922E32] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {(tab === 'all' || tab === 'announcements') && (
          <section className="mt-10">
            <div className="mb-5 flex items-center gap-2.5">
              <Megaphone className="h-4 w-4 text-[#922E32]" />
              <h2 className="text-xl font-semibold tracking-tight text-[#101116]">
                Official &amp; Club Announcements
              </h2>
            </div>

            <div className="space-y-4">
              {publicAnnouncements.map((ann) => {
                const club =
                  ann.clubId === 'sac'
                    ? null
                    : state.clubs.find((c) => c.id === ann.clubId);
                return (
                  <article
                    key={ann.id}
                    className="border border-[#101116]/12 bg-white p-6 transition-colors hover:border-[#922E32]/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <StatusBadge value={ann.category} />
                        <span className="text-xs font-semibold text-[#922E32]">
                          {ann.clubId === 'sac'
                            ? 'Student Activity Centre (SAC)'
                            : club?.name ?? 'Club Notice'}
                        </span>
                      </div>
                      <span className="text-xs text-[#6B7280]">
                        {formatTimeAgo(ann.publishedAt)}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-[#101116]">{ann.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{ann.content}</p>
                    <p className="mt-3 text-xs text-[#6B7280]">Published by {ann.authorName}</p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {(tab === 'all' || tab === 'achievements') && (
          <section className="mt-12">
            <div className="mb-5 flex items-center gap-2.5">
              <Award className="h-4 w-4 text-[#922E32]" />
              <h2 className="text-xl font-semibold tracking-tight text-[#101116]">
                Club Achievements &amp; Highlights
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {achievements.map((ach) => {
                const club = state.clubs.find((c) => c.id === ach.clubId);
                return (
                  <article
                    key={ach.id}
                    className="overflow-hidden border border-[#101116]/12 bg-white"
                  >
                    <div className="relative aspect-[16/9] bg-[#101116]">
                      <img
                        src={ach.image}
                        alt={ach.title}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-3 left-3 bg-[#922E32] px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-white uppercase">
                        {ach.category}
                      </span>
                    </div>
                    <div className="p-6">
                      <p className="text-xs font-semibold text-[#922E32]">
                        {club?.name ?? 'Campus Club'} · {formatIsoDate(ach.date)}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold text-[#101116]">{ach.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                        {ach.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
