import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { Club, PlatformEvent } from '../types/platform';
import { formatIsoDate, getEventLifecycle } from '../utils/permissions';
import { Modal } from './Modal';
import { StatusBadge } from './StatusBadge';

interface EventModalsProps {
  detailEvent: PlatformEvent | null;
  registerEvent: PlatformEvent | null;
  onCloseDetail: () => void;
  onCloseRegister: () => void;
  onOpenRegister: (event: PlatformEvent) => void;
}

export function EventModals({
  detailEvent,
  registerEvent,
  onCloseDetail,
  onCloseRegister,
  onOpenRegister,
}: EventModalsProps) {
  const { state, currentUser, registerForEvent } = usePlatform();
  const navigate = useNavigate();

  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const findClub = (clubId: string): Club | undefined =>
    state.clubs.find((c) => c.id === clubId);

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!registerEvent) return;
    const res = registerForEvent({ eventId: registerEvent.id, note });
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setErrorMsg('');
    setSubmitted(true);
    setNote('');
  };

  const closeReg = () => {
    setErrorMsg('');
    setSubmitted(false);
    onCloseRegister();
  };

  const regExisting =
    registerEvent && currentUser
      ? state.eventRegistrations.find(
          (r) =>
            r.eventId === registerEvent.id &&
            r.userId === currentUser.id &&
            r.status !== 'Cancelled'
        )
      : null;

  return (
    <>
      {/* Full Event Details Modal */}
      <Modal
        open={Boolean(detailEvent)}
        onClose={onCloseDetail}
        title={detailEvent?.title ?? ''}
        subtitle={detailEvent ? findClub(detailEvent.clubId)?.name : undefined}
        badge={detailEvent ? `${detailEvent.category} · ${getEventLifecycle(detailEvent)}` : undefined}
        maxWidth="lg"
      >
        {detailEvent && (
          <div className="space-y-6">
            <div className="aspect-[16/9] overflow-hidden bg-[#101116]">
              <img
                src={detailEvent.poster}
                alt={detailEvent.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 border border-[#101116]/10 bg-[#F3F4F6]/80 p-4 text-xs sm:grid-cols-3">
              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#922E32]" />
                <div>
                  <p className="font-semibold text-[#101116]">{formatIsoDate(detailEvent.date)}</p>
                  <p className="text-[#4B5563]">{detailEvent.time}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#922E32]" />
                <div>
                  <p className="font-semibold text-[#101116]">Venue</p>
                  <p className="text-[#4B5563]">{detailEvent.venue}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#922E32]" />
                <div>
                  <p className="font-semibold text-[#101116]">Reg. Deadline</p>
                  <p className="text-[#922E32] font-medium">
                    {formatIsoDate(detailEvent.registrationDeadline)}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-[0.16em] text-[#101116] uppercase">
                About This Event
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#374151]">
                {detailEvent.fullDescription}
              </p>
            </div>

            {detailEvent.schedule.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold tracking-[0.16em] text-[#101116] uppercase">
                  Schedule
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm text-[#374151]">
                  {detailEvent.schedule.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#922E32]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="border-t border-[#101116]/10 pt-4 text-xs text-[#4B5563]">
              <strong className="text-[#101116]">Requirements:</strong> {detailEvent.requirements}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#101116]/10 pt-4">
              <StatusBadge value={detailEvent.registrationOpen ? 'OPEN' : 'CLOSED'} />
              {detailEvent.registrationOpen && getEventLifecycle(detailEvent) !== 'Completed' && (
                <button
                  type="button"
                  onClick={() => {
                    const target = detailEvent;
                    onCloseDetail();
                    if (!currentUser) {
                      navigate(`/login?redirect=${encodeURIComponent(`/events?register=${target.id}`)}`);
                      return;
                    }
                    onOpenRegister(target);
                  }}
                  className="cursor-pointer bg-[#922E32] px-6 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#B83B3B]"
                >
                  Register Now
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Event Registration Form Modal */}
      <Modal
        open={Boolean(registerEvent)}
        onClose={closeReg}
        title={submitted ? 'Registration Recorded' : `Register: ${registerEvent?.title ?? ''}`}
        subtitle={
          registerEvent
            ? `${findClub(registerEvent.clubId)?.name ?? ''} · ${formatIsoDate(registerEvent.date)}`
            : undefined
        }
        badge="Campus Connect Event Registration"
        maxWidth="md"
      >
        {registerEvent &&
          (submitted ? (
            <div className="space-y-4 py-4 text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-[#922E32]" />
              <h4 className="text-lg font-semibold text-[#101116]">
                Registered for {registerEvent.title}
              </h4>
              <p className="text-sm text-[#4B5563]">
                Your registration is synced immediately with the organizing club&apos;s Event
                Registrations dashboard and appears under My Registrations.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    closeReg();
                    navigate(
                      currentUser?.platformRole === 'external'
                        ? '/external/registrations'
                        : '/student/registrations'
                    );
                  }}
                  className="cursor-pointer bg-[#922E32] px-5 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
                >
                  {currentUser?.platformRole === 'external'
                    ? 'View Registration'
                    : 'View My Registrations'}
                </button>
                <button
                  type="button"
                  onClick={closeReg}
                  className="cursor-pointer border border-[#101116]/25 px-5 py-2.5 text-xs font-semibold tracking-[0.15em] text-[#101116] uppercase"
                >
                  Close
                </button>
              </div>
            </div>
          ) : !currentUser ? (
            <div className="space-y-4 py-3 text-sm text-[#374151]">
              <p>Sign in with your NIT Rourkela or External Guest account to register for eligible events.</p>
              <button
                type="button"
                onClick={() => {
                  const id = registerEvent.id;
                  closeReg();
                  navigate(`/login?redirect=${encodeURIComponent(`/events?register=${id}`)}`);
                }}
                className="cursor-pointer bg-[#922E32] px-5 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase"
              >
                Sign In to Register
              </button>
            </div>
          ) : currentUser.platformRole === 'external' && !registerEvent.allowExternal ? (
            <div className="space-y-4 py-3 text-sm text-[#374151]">
              <p className="font-semibold text-[#922E32]">
                Restricted to NIT Rourkela Students
              </p>
              <p>
                {registerEvent.externalEligibilityNote ??
                  'This event is not open for external participant registration.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  closeReg();
                  navigate('/external/events');
                }}
                className="cursor-pointer bg-[#101116] px-5 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase"
              >
                Browse External-Eligible Events
              </button>
            </div>
          ) : regExisting ? (
            <div className="space-y-4 py-3 text-sm text-[#374151]">
              <p>
                You are already registered for <strong>{registerEvent.title}</strong>. Current
                status: <strong>{regExisting.status}</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeReg();
                  navigate(
                    currentUser.platformRole === 'external'
                      ? '/external/registrations'
                      : '/student/registrations'
                  );
                }}
                className="cursor-pointer bg-[#101116] px-5 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase"
              >
                {currentUser.platformRole === 'external'
                  ? 'Go to Registration'
                  : 'Go to My Registrations'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="space-y-1 border border-[#101116]/12 bg-[#F3F4F6] p-3.5 text-xs text-[#374151]">
                <p>
                  <strong className="text-[#101116]">{currentUser.name}</strong>{' '}
                  {currentUser.platformRole === 'external'
                    ? '(External Guest)'
                    : `(${currentUser.rollNumber})`}
                </p>
                <p>
                  {currentUser.platformRole === 'external'
                    ? `${currentUser.organization ?? 'External Participant'} · ${currentUser.email}`
                    : `${currentUser.department} · ${currentUser.year} · ${currentUser.email}`}
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#374151] uppercase">
                  Team Name / Track / Special Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Share preferred track, team details, or questions for the organizers..."
                  className="mt-1.5 w-full border border-[#101116]/20 px-3.5 py-2.5 text-sm text-[#101116] focus:border-[#922E32] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <div className="border border-[#922E32]/40 bg-[#922E32]/10 px-3.5 py-2 text-xs text-[#922E32]">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                className="w-full cursor-pointer bg-[#922E32] py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
              >
                Confirm Event Registration
              </button>
            </form>
          ))}
      </Modal>
    </>
  );
}
