import { Link } from 'react-router-dom';
import {
  Award,
  Calendar,
  ExternalLink,
  Mail,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { ClubEmblem } from '@/components/ClubEmblem';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  getApplicationStatusTone,
  type StudentClubView,
} from '@/services/studentPortal';

interface StudentClubDialogProps {
  item: StudentClubView | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyInduction?: (item: StudentClubView) => void;
}

export function StudentClubDialog({
  item,
  open,
  onOpenChange,
  onApplyInduction,
}: StudentClubDialogProps) {
  if (!item) return null;
  const { club, induction, inductionState, membership, application } = item;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-1/2 max-h-[88vh] max-w-2xl -translate-y-1/2 overflow-y-auto p-0">
        <div className="relative aspect-[16/6] w-full overflow-hidden bg-[#132542]">
          <img
            src={club.banner}
            alt={club.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/80 via-[#060D1A]/25 to-transparent" />
          <div className="absolute right-5 bottom-3.5 left-5 flex flex-wrap items-center gap-2">
            <Badge variant="navy">{club.category}</Badge>
            <Badge
              variant={
                inductionState === 'Open'
                  ? 'success'
                  : inductionState === 'Upcoming'
                  ? 'warning'
                  : 'default'
              }
            >
              Inductions {inductionState}
            </Badge>
            {membership && <Badge variant="ice">Approved Member</Badge>}
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="shrink-0 overflow-hidden rounded-lg [&_div]:rounded-lg [&_div]:border-[#DCE3EE]">
              <ClubEmblem kind={club.emblem} monogram={club.monogram} variant="light" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D] sm:text-2xl">
                {club.name}
              </DialogTitle>
              <p className="mt-0.5 text-xs text-[#52627A]">
                Est. {club.foundedYear} · {club.category}
              </p>
            </div>
          </div>

          <DialogDescription className="text-sm leading-relaxed text-[#52627A]">
            {club.fullDescription}
          </DialogDescription>

          <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <div>
                <dt className="text-[#52627A]">Meeting Venue</dt>
                <dd className="font-semibold text-[#0F1B2D]">{club.meetingVenue}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <div className="min-w-0">
                <dt className="text-[#52627A]">Contact</dt>
                <dd className="truncate font-semibold text-[#0F1B2D]">{club.contactEmail}</dd>
              </div>
            </div>
          </dl>

          {club.activities.length > 0 && (
            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#3B6EA5]" strokeWidth={1.75} />
                <span>Core Activities</span>
              </h4>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {club.activities.map((act) => (
                  <Badge key={act} variant="outline">
                    {act}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {club.notableEvents.length > 0 && (
            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                <Calendar className="h-3.5 w-3.5 text-[#3B6EA5]" strokeWidth={1.75} />
                <span>Notable Events</span>
              </h4>
              <ul className="mt-2 space-y-1 text-xs text-[#0F1B2D]">
                {club.notableEvents.map((ev) => (
                  <li key={ev} className="rounded-md border border-[#DCE3EE] bg-white px-3 py-2">
                    {ev}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {club.achievements.length > 0 && (
            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                <Award className="h-3.5 w-3.5 text-[#3B6EA5]" strokeWidth={1.75} />
                <span>Highlights</span>
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-[#52627A]">
                {club.achievements.map((ach) => (
                  <li key={ach}>{ach}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE3EE] pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={club.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#3B6EA5] hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Club Site</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {membership ? (
                <Button asChild variant="navy" size="sm">
                  <Link
                    to={`/member/clubs/${club.id}`}
                    onClick={() => onOpenChange(false)}
                  >
                    Open Club Workspace
                  </Link>
                </Button>
              ) : application ? (
                <>
                  <Badge variant={getApplicationStatusTone(application.status)}>
                    {application.status}
                  </Badge>
                  <Button asChild variant="outline" size="sm">
                    <Link
                      to="/student/applications"
                      onClick={() => onOpenChange(false)}
                    >
                      Track Application
                    </Link>
                  </Button>
                </>
              ) : induction && inductionState === 'Open' && onApplyInduction ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    onOpenChange(false);
                    onApplyInduction(item);
                  }}
                >
                  Apply for Induction
                </Button>
              ) : (
                <Button asChild variant="outline" size="sm">
                  <Link
                    to="/student/inductions"
                    onClick={() => onOpenChange(false)}
                  >
                    View Induction Status
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
