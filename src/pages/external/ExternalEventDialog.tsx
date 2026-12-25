import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  MapPin,
  Ticket,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePlatform } from '@/context/PlatformContext';
import {
  getRegistrationStatusLabel,
  getRegistrationStatusTone,
  type ExternalEventView,
} from '@/services/externalPortal';
import { formatIsoDate } from '@/utils/permissions';

interface ExternalEventDialogProps {
  item: ExternalEventView | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultShowForm?: boolean;
}

export function ExternalEventDialog({
  item,
  open,
  onOpenChange,
  defaultShowForm = false,
}: ExternalEventDialogProps) {
  const { registerForEvent } = usePlatform();
  const [showForm, setShowForm] = useState(defaultShowForm);
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (open) {
      setShowForm(defaultShowForm);
      setNote('');
      setFeedback(null);
    }
  }, [open, defaultShowForm, item?.event.id]);

  if (!item) return null;

  const { event, organizer, lifecycle, isExternalEligible, canRegister, registration } = item;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = registerForEvent({ eventId: event.id, note });
    setFeedback(res);
    if (res.ok) {
      setShowForm(false);
      setNote('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-1/2 max-h-[88vh] max-w-2xl -translate-y-1/2 overflow-y-auto p-0">
        <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#132542]">
          <img
            src={event.poster}
            alt={event.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/75 via-[#060D1A]/20 to-transparent" />
          <div className="absolute right-4 bottom-3.5 left-4 flex flex-wrap items-center gap-2">
            <Badge variant="navy">{event.category}</Badge>
            <Badge
              variant={
                lifecycle === 'Completed'
                  ? 'default'
                  : lifecycle === 'Ongoing'
                  ? 'warning'
                  : 'success'
              }
            >
              {lifecycle}
            </Badge>
            {isExternalEligible ? (
              <Badge variant="success">External Eligible</Badge>
            ) : (
              <Badge variant="danger">NITR Students Only</Badge>
            )}
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <p className="text-xs font-medium text-[#52627A]">
              Hosted by{' '}
              <span className="font-semibold text-[#0F1B2D]">
                {organizer?.name ?? 'Campus Club'}
              </span>
            </p>
            <DialogTitle className="font-editorial mt-1 text-xl font-semibold tracking-[-0.015em] text-[#0F1B2D] sm:text-2xl">
              {event.title}
            </DialogTitle>
            <DialogDescription className="mt-2 text-sm leading-relaxed text-[#52627A]">
              {event.fullDescription}
            </DialogDescription>
          </div>

          <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <div>
                <dt className="text-[#52627A]">Event Date</dt>
                <dd className="font-semibold text-[#0F1B2D]">{formatIsoDate(event.date)}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <div>
                <dt className="text-[#52627A]">Time</dt>
                <dd className="font-semibold text-[#0F1B2D]">{event.time}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <div>
                <dt className="text-[#52627A]">Venue</dt>
                <dd className="font-semibold text-[#0F1B2D]">{event.venue}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <div>
                <dt className="text-[#52627A]">Registration Deadline</dt>
                <dd className="font-semibold text-[#0F1B2D]">
                  {formatIsoDate(event.registrationDeadline)}
                </dd>
              </div>
            </div>
          </dl>

          {/* Eligibility Notice */}
          <div
            className={`flex items-start gap-2.5 rounded-[10px] border p-3.5 text-xs leading-relaxed ${
              isExternalEligible
                ? 'border-[#17734A]/20 bg-[#ECF7F1] text-[#17734A]'
                : 'border-[#B42318]/20 bg-[#FDF2F1] text-[#B42318]'
            }`}
          >
            {isExternalEligible ? (
              <Info className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            ) : (
              <Lock className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            )}
            <p>
              <strong className="font-semibold">
                {isExternalEligible
                  ? 'External participation allowed: '
                  : 'Not open to external participants: '}
              </strong>
              {event.externalEligibilityNote ??
                (isExternalEligible
                  ? 'External guests may submit a registration request for this event.'
                  : 'Restricted to NIT Rourkela students.')}
            </p>
          </div>

          {event.schedule.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                Schedule
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm text-[#0F1B2D]">
                {event.schedule.map((slot) => (
                  <li
                    key={slot}
                    className="rounded-md border border-[#DCE3EE] bg-white px-3 py-2 text-xs"
                  >
                    {slot}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
              Participant Notes
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-[#52627A]">
              {event.requirements}
            </p>
          </div>

          {feedback && (
            <div
              className={`flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
                feedback.ok
                  ? 'border-[#17734A]/25 bg-[#ECF7F1] text-[#17734A]'
                  : 'border-[#B42318]/25 bg-[#FDF2F1] text-[#B42318]'
              }`}
            >
              {feedback.ok && (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
              )}
              <div className="flex-1">
                <p className="font-medium">{feedback.message}</p>
                {feedback.ok && (
                  <Link
                    to="/external/registrations"
                    onClick={() => onOpenChange(false)}
                    className="mt-1 inline-block font-semibold underline"
                  >
                    View in Registration
                  </Link>
                )}
              </div>
            </div>
          )}

          {showForm && canRegister && !feedback?.ok && (
            <form
              onSubmit={handleSubmit}
              className="space-y-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4"
            >
              <div>
                <label
                  htmlFor="external-reg-note"
                  className="block text-xs font-semibold text-[#0F1B2D]"
                >
                  Registration Note (Optional)
                </label>
                <p className="mt-0.5 text-[11px] text-[#52627A]">
                  Share your institution, track preference, or any question for the organizer.
                </p>
                <textarea
                  id="external-reg-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional note for the organizing team..."
                  className="mt-2 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm text-[#0F1B2D] placeholder:text-[#52627A]/60 focus:border-[#3B6EA5] focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Submit Registration
                </Button>
              </div>
            </form>
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE3EE] pt-4">
            {registration ? (
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={getRegistrationStatusTone(registration.status)}>
                  {getRegistrationStatusLabel(registration.status)}
                </Badge>
                <span className="text-xs text-[#52627A]">
                  Registered on {formatIsoDate(registration.registeredAt)}
                </span>
              </div>
            ) : (
              <span className="text-xs text-[#52627A]">
                {lifecycle === 'Completed'
                  ? 'This event has concluded.'
                  : !isExternalEligible
                  ? 'Restricted to NIT Rourkela students.'
                  : !event.registrationOpen
                  ? 'Registrations are closed.'
                  : 'Open for external participant registration.'}
              </span>
            )}

            <div className="flex items-center gap-2">
              {registration && (
                <Button asChild variant="outline" size="sm">
                  <Link to="/external/registrations" onClick={() => onOpenChange(false)}>
                    Registration
                  </Link>
                </Button>
              )}
              {canRegister && !showForm && !feedback?.ok && (
                <Button type="button" size="sm" onClick={() => setShowForm(true)}>
                  Register Now
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
