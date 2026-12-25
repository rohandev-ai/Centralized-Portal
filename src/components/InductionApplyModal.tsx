import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { Club, InductionCampaign } from '../types/platform';
import { formatIsoDate } from '../utils/permissions';
import { Modal } from './Modal';

interface InductionApplyModalProps {
  open: boolean;
  onClose: () => void;
  club: Club | null;
  induction: InductionCampaign | null;
}

export function InductionApplyModal({
  open,
  onClose,
  club,
  induction,
}: InductionApplyModalProps) {
  const { state, currentUser, submitInductionApplication } = usePlatform();
  const navigate = useNavigate();

  const [whyJoin, setWhyJoin] = useState('');
  const [skills, setSkills] = useState('');
  const [experience, setExperience] = useState('');
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!club || !induction) return null;

  const existingApp = currentUser
    ? state.applications.find(
        (a) => a.userId === currentUser.id && a.inductionId === induction.id
      )
    : null;

  const isMember = currentUser
    ? state.memberships.some(
        (m) => m.userId === currentUser.id && m.clubId === club.id && m.status === 'active'
      )
    : false;

  const handleClose = () => {
    setErrorMsg('');
    setSubmitted(false);
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = submitInductionApplication({
      inductionId: induction.id,
      whyJoin,
      skills,
      experience,
      customAnswers,
    });
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setErrorMsg('');
    setSubmitted(true);
    setWhyJoin('');
    setSkills('');
    setExperience('');
    setCustomAnswers({});
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={submitted ? 'Application Submitted' : `Apply to ${club.name}`}
      subtitle={`${induction.title} · Deadline: ${formatIsoDate(induction.deadline)}`}
      badge="Club Induction Application"
      theme="dark"
      maxWidth="lg"
    >
      {submitted ? (
        <div className="space-y-5 py-4 text-center">
          <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-400" />
          <div>
            <h4 className="text-lg font-semibold text-white">
              Your application to {club.name} is live!
            </h4>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#9CA3AF]">
              The club Executive Body has been notified. Track status updates and remarks anytime
              in your Student Dashboard under My Applications.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                handleClose();
                navigate('/student/applications');
              }}
              className="cursor-pointer bg-[#922E32] px-6 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#B83B3B]"
            >
              Open My Applications
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="cursor-pointer border border-white/25 px-5 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:border-white"
            >
              Done
            </button>
          </div>
        </div>
      ) : !currentUser ? (
        <div className="space-y-4 py-3 text-sm text-[#D1D5DB]">
          <p>Please sign in with your institute account before submitting an induction application.</p>
          <button
            type="button"
            onClick={() => {
              handleClose();
              navigate(`/login?redirect=${encodeURIComponent(`/inductions?apply=${induction.id}`)}`);
            }}
            className="cursor-pointer bg-[#922E32] px-6 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#B83B3B]"
          >
            Sign In to Continue
          </button>
        </div>
      ) : currentUser.platformRole === 'external' ? (
        <div className="space-y-4 py-3 text-sm text-[#D1D5DB]">
          <p className="font-semibold text-[#FCA5A5]">
            NIT Rourkela Students Only
          </p>
          <p>
            Club inductions are restricted to verified NIT Rourkela students. External guest
            accounts can explore and register for eligible public events instead.
          </p>
          <button
            type="button"
            onClick={() => {
              handleClose();
              navigate('/external/events');
            }}
            className="cursor-pointer bg-[#922E32] px-6 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#B83B3B]"
          >
            Browse Public Events
          </button>
        </div>
      ) : isMember ? (
        <div className="space-y-4 py-3 text-sm text-[#D1D5DB]">
          <p>You are already an active member of {club.name}.</p>
          <button
            type="button"
            onClick={() => {
              handleClose();
              navigate(`/member/clubs/${club.id}`);
            }}
            className="cursor-pointer bg-[#922E32] px-6 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase"
          >
            Open Member Workspace
          </button>
        </div>
      ) : existingApp ? (
        <div className="space-y-4 py-3 text-sm text-[#D1D5DB]">
          <p>
            You already submitted an application to <strong>{club.name}</strong>. Current status:{' '}
            <strong className="text-white">{existingApp.status}</strong>.
          </p>
          <button
            type="button"
            onClick={() => {
              handleClose();
              navigate('/student/applications');
            }}
            className="cursor-pointer bg-[#922E32] px-6 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase"
          >
            View Application Status
          </button>
        </div>
      ) : club.inductionStatus !== 'OPEN' ? (
        <div className="space-y-4 py-3 text-sm text-[#D1D5DB]">
          <p>Inductions for {club.name} are currently CLOSED.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Verified Applicant Profile Summary */}
          <div className="grid grid-cols-1 gap-3 border border-white/10 bg-[#101116] p-4 text-xs sm:grid-cols-2">
            <div>
              <span className="text-[#9CA3AF]">Applicant:</span>{' '}
              <span className="font-semibold text-white">{currentUser.name}</span>
            </div>
            <div>
              <span className="text-[#9CA3AF]">Roll No:</span>{' '}
              <span className="font-mono text-white">{currentUser.rollNumber}</span>
            </div>
            <div>
              <span className="text-[#9CA3AF]">Email:</span>{' '}
              <span className="text-white">{currentUser.email}</span>
            </div>
            <div>
              <span className="text-[#9CA3AF]">Department / Year:</span>{' '}
              <span className="text-white">
                {currentUser.department} · {currentUser.year}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#9CA3AF] uppercase">
              Why do you want to join {club.name}? *
            </label>
            <textarea
              required
              rows={3}
              value={whyJoin}
              onChange={(e) => setWhyJoin(e.target.value)}
              placeholder="Share what excites you about this club and what you hope to build or learn..."
              className="mt-1.5 w-full border border-white/15 bg-[#101116] px-3.5 py-2.5 text-sm text-white placeholder-[#6B7280] focus:border-[#B83B3B] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#9CA3AF] uppercase">
                Relevant Skills *
              </label>
              <input
                type="text"
                required
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g., C++, CAD, Figma, Public Speaking"
                className="mt-1.5 w-full border border-white/15 bg-[#101116] px-3.5 py-2.5 text-sm text-white placeholder-[#6B7280] focus:border-[#B83B3B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#9CA3AF] uppercase">
                Previous Experience
              </label>
              <input
                type="text"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Projects, competitions, or none (beginners welcome)"
                className="mt-1.5 w-full border border-white/15 bg-[#101116] px-3.5 py-2.5 text-sm text-white placeholder-[#6B7280] focus:border-[#B83B3B] focus:outline-none"
              />
            </div>
          </div>

          {/* Club-Specific Configurable Questions */}
          {induction.customQuestions.map((question) => (
            <div key={question}>
              <label className="block text-[11px] font-semibold tracking-[0.12em] text-[#9CA3AF] uppercase">
                {question}
              </label>
              <input
                type="text"
                value={customAnswers[question] ?? ''}
                onChange={(e) =>
                  setCustomAnswers((prev) => ({ ...prev, [question]: e.target.value }))
                }
                placeholder="Your answer..."
                className="mt-1.5 w-full border border-white/15 bg-[#101116] px-3.5 py-2.5 text-sm text-white placeholder-[#6B7280] focus:border-[#B83B3B] focus:outline-none"
              />
            </div>
          ))}

          {errorMsg && (
            <div className="border border-[#B83B3B]/50 bg-[#922E32]/20 px-3.5 py-2.5 text-xs text-[#FCA5A5]">
              {errorMsg}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="cursor-pointer border border-white/20 px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-white uppercase hover:border-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer bg-[#922E32] px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
            >
              Submit Application
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
