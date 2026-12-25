import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { getDefaultDashboardRoute } from '../utils/permissions';
import { Modal } from '../components/Modal';
import { EASE_EDITORIAL } from '../components/motion';

export function LoginPage() {
  const { state, loginByEmailOrRoll, loginAsDemoUser } = usePlatform();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get('redirect');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('demo-access');
  const [roleContextLabel, setRoleContextLabel] = useState('Verified by Account Permissions');
  const [errorMsg, setErrorMsg] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);

  const demoAccounts = state.users.filter((u) => Boolean(u.demoAccountLabel));

  const completeSignIn = (userId?: string) => {
    const res = userId ? loginAsDemoUser(userId) : loginByEmailOrRoll(identifier);
    if (!res.ok || !res.user) {
      setErrorMsg(res.message);
      return;
    }
    setErrorMsg('');
    const isDashboardRedirect = Boolean(
      redirectParam && /^\/(student|external|member|club-admin|super-admin)(\/|$)/.test(redirectParam)
    );
    if (redirectParam && redirectParam.startsWith('/') && !(userId && isDashboardRedirect)) {
      navigate(redirectParam, { replace: true });
      return;
    }
    navigate(getDefaultDashboardRoute(res.user, state.memberships), { replace: true });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    completeSignIn();
  };

  const handleFillDemo = (email: string, label: string) => {
    setIdentifier(email);
    setPassword('••••••••••••');
    setRoleContextLabel(label);
    setErrorMsg('');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#101116] text-white">
      {/* Subtle Minimal Architectural Geometric Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 h-[540px] w-[540px] opacity-25"
        style={{
          background: 'radial-gradient(circle, rgba(146,46,50,0.65) 0%, rgba(16,17,22,0) 70%)',
        }}
      />

      {/* Top Back Bar */}
      <div className="relative z-10 mx-auto flex max-w-[1280px] items-center justify-between px-5 py-6 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-white/75 uppercase transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#B83B3B]" />
          <span>Back to Campus Connect</span>
        </Link>

        <span className="text-[11px] font-medium tracking-[0.18em] text-[#9CA3AF] uppercase">
          NIT Rourkela · Student Activity Centre
        </span>
      </div>

      {/* Main Centered Split Layout */}
      <div className="relative z-10 mx-auto grid max-w-[1160px] grid-cols-1 items-start gap-8 px-5 pt-4 pb-16 sm:px-8 lg:grid-cols-12 lg:pt-10">
        {/* Centered / Left Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
          className="border border-white/12 bg-[#161820] shadow-2xl lg:col-span-6"
        >
          <div className="h-1 w-full bg-[#922E32]" />
          <div className="p-7 sm:p-9">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center border border-white/20 bg-[#922E32] text-xs font-bold tracking-widest text-white">
                CC
              </span>
              <div>
                <p className="text-xs font-bold tracking-[0.22em] text-white uppercase">
                  CAMPUS CONNECT
                </p>
                <p className="text-[11px] text-[#9CA3AF]">Centralized Institute Portal</p>
              </div>
            </div>

            <h1 className="mt-7 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Sign in to your campus account
            </h1>
            <p className="mt-2 text-sm text-[#9CA3AF]">
              Access your clubs, induction applications, event passes, and role-scoped workspaces.
            </p>

            {redirectParam && (
              <div className="mt-5 border-l-2 border-[#B83B3B] bg-[#922E32]/15 px-3.5 py-2.5 text-xs text-[#FCA5A5]">
                Sign in to continue to your requested action — you will be redirected back
                automatically.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#9CA3AF] uppercase">
                  Institute Email or Roll Number
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g., aarav.mohanty@nitrkl.ac.in or 126CS0104"
                  className="mt-1.5 w-full border border-white/15 bg-[#101116] px-3.5 py-3 text-sm text-white placeholder-[#6B7280] focus:border-[#B83B3B] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#9CA3AF] uppercase">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="cursor-pointer text-[11px] text-[#B83B3B] hover:text-white"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter demo password"
                  className="mt-1.5 w-full border border-white/15 bg-[#101116] px-3.5 py-3 text-sm text-white placeholder-[#6B7280] focus:border-[#B83B3B] focus:outline-none"
                />
              </div>

              {/* Account-Scoped Role Display (Non-Escalatable) */}
              <div>
                <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#9CA3AF] uppercase">
                  Account Permission Scope
                </label>
                <div className="mt-1.5 flex items-center justify-between border border-white/10 bg-[#101116]/75 px-3.5 py-2.5 text-xs text-[#D1D5DB]">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#B83B3B]" />
                    <span>{roleContextLabel}</span>
                  </span>
                  <span className="text-[10px] tracking-[0.12em] text-[#6B7280] uppercase">
                    Server-Scoped
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#6B7280]">
                  Privileges are verified strictly from the signed-in account and its club
                  memberships—never self-selected.
                </p>
              </div>

              {errorMsg && (
                <div className="border border-[#B83B3B]/50 bg-[#922E32]/20 px-3.5 py-2.5 text-xs text-[#FCA5A5]">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-center gap-2 bg-[#922E32] py-3.5 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Sign In to Campus Connect</span>
              </button>
            </form>
          </div>
        </motion.div>

        {/* Right: Click-to-Fill Presentation Demo Access Panel */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: EASE_EDITORIAL }}
          className="border border-white/12 bg-[#14161D] p-6 sm:p-7 lg:col-span-6"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#B83B3B] uppercase">
                Live Presentation Access
              </p>
              <h2 className="mt-1 text-lg font-semibold text-white">
                Click-to-Fill Demo Accounts
              </h2>
            </div>
            <KeyRound className="h-5 w-5 text-[#9CA3AF]" />
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#9CA3AF]">
            Select any predefined role below to populate credentials or sign in immediately. All
            dashboards share live synchronized state across accounts.
          </p>

          <div className="mt-5 space-y-2.5">
            {demoAccounts.map((acc) => (
              <div
                key={acc.id}
                className="border border-white/10 bg-[#101116] p-3.5 transition-colors hover:border-[#922E32]/70"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-white">{acc.demoAccountLabel}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#9CA3AF]">
                      {acc.name} · {acc.rollNumber} · {acc.email}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleFillDemo(acc.email, acc.demoAccountLabel ?? acc.platformRole)
                      }
                      className="cursor-pointer border border-white/20 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-white/85 uppercase transition-colors hover:border-white hover:text-white"
                    >
                      Fill
                    </button>
                    <button
                      type="button"
                      onClick={() => completeSignIn(acc.id)}
                      className="inline-flex cursor-pointer items-center gap-1 bg-[#922E32] px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
                    >
                      <span>Enter</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                {acc.demoAccountDescription && (
                  <p className="mt-2 text-[11px] leading-relaxed text-[#9CA3AF]">
                    {acc.demoAccountDescription}
                  </p>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Institute Password Reset (Prototype Notice)"
        badge="Campus Connect SSO"
        theme="dark"
        maxWidth="md"
      >
        <div className="space-y-4 text-sm text-[#D1D5DB]">
          <p>
            In production at NIT Rourkela, Campus Connect integrates with institute Single Sign-On
            (SSO) and webmail credentials. No real passwords are stored in this live prototype.
          </p>
          <p className="text-xs text-[#9CA3AF]">
            Use any account from the Click-to-Fill Demo Accounts panel to explore External User,
            Student, Club Member, Club Admin / EB, and Super Admin workflows.
          </p>
          <button
            type="button"
            onClick={() => setForgotOpen(false)}
            className="cursor-pointer bg-[#922E32] px-5 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
          >
            Back to Login
          </button>
        </div>
      </Modal>
    </div>
  );
}
