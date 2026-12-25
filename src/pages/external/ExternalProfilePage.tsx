import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { Lanyard } from '@/components/Lanyard';
import { ContentContainer, PageHeader } from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getInitials(fullName: string, fallback: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function buildUniversityIdFrontSvg({
  name,
  initials,
  organization,
  avatarDataUrl,
}: {
  name: string;
  initials: string;
  organization: string;
  avatarDataUrl?: string | null;
}): string {
  const safeName = escapeXml(name.trim() || 'External Guest');
  const safeInitials = escapeXml(initials.slice(0, 2).toUpperCase());
  const safeOrg = escapeXml(
    organization.trim().slice(0, 38) || 'Campus Connect Guest'
  );
  const nameFontSize = name.trim().length > 22 ? 42 : name.trim().length > 16 ? 48 : 54;

  const avatarGraphic = avatarDataUrl
    ? `<image href="${avatarDataUrl}" x="205" y="340" width="230" height="230" clip-path="url(#avatarClip)" preserveAspectRatio="xMidYMid slice"/>`
    : `<rect x="205" y="340" width="230" height="230" rx="115" fill="url(#avatarBg)"/>
       <text x="320" y="482" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="82" font-weight="700" fill="#9FD0FF" letter-spacing="4">${safeInitials}</text>`;

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 900" width="640" height="900">
  <defs>
    <linearGradient id="hdr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#060D1A"/>
      <stop offset="60%" stop-color="#132542"/>
      <stop offset="100%" stop-color="#1E4472"/>
    </linearGradient>
    <linearGradient id="avatarBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0E213D"/>
      <stop offset="100%" stop-color="#224A7A"/>
    </linearGradient>
    <linearGradient id="accentBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#3B6EA5"/>
      <stop offset="50%" stop-color="#9FD0FF"/>
      <stop offset="100%" stop-color="#3B6EA5"/>
    </linearGradient>
    <clipPath id="avatarClip">
      <circle cx="320" cy="455" r="115"/>
    </clipPath>
  </defs>

  <!-- Card Body -->
  <rect width="640" height="900" fill="#F8FAFD"/>

  <!-- Subtle Institutional Watermark Rings -->
  <g stroke="#3B6EA5" stroke-opacity="0.06" stroke-width="2" fill="none">
    <circle cx="320" cy="540" r="210"/>
    <circle cx="320" cy="540" r="280"/>
    <path d="M-40 760 L680 420"/>
    <path d="M-40 820 L680 480"/>
  </g>

  <!-- Deep Navy Institutional Header -->
  <rect width="640" height="288" fill="url(#hdr)"/>
  <rect y="284" width="640" height="6" fill="url(#accentBar)"/>

  <!-- Minimal Crest Emblem (top-left below lanyard slot) -->
  <g transform="translate(320 128)">
    <circle r="34" fill="#060D1A" fill-opacity="0.45" stroke="#9FD0FF" stroke-opacity="0.55" stroke-width="2"/>
    <polygon points="0,-20 18,-10 18,10 0,20 -18,10 -18,-10" fill="none" stroke="#9FD0FF" stroke-width="2"/>
    <circle r="5" fill="#9FD0FF"/>
  </g>

  <!-- University Name -->
  <text x="320" y="198" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="25" font-weight="700" fill="#FFFFFF" letter-spacing="0.8">National Institute of Technology</text>
  <text x="320" y="232" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="25" font-weight="700" fill="#FFFFFF" letter-spacing="1.4">ROURKELA</text>
  <text x="320" y="264" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="13" font-weight="600" fill="#9FD0FF" letter-spacing="3">CENTRALIZED CAMPUS PORTAL</text>

  <!-- Profile Avatar / Initials Fallback -->
  <circle cx="320" cy="455" r="126" fill="#FFFFFF" stroke="#DCE3EE" stroke-width="4"/>
  ${avatarGraphic}
  <circle cx="320" cy="455" r="115" fill="none" stroke="#9FD0FF" stroke-opacity="0.7" stroke-width="4"/>

  <!-- User Full Name -->
  <text x="320" y="652" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${nameFontSize}" font-weight="700" fill="#0F1B2D">${safeName}</text>

  <!-- Role Badge -->
  <rect x="200" y="684" width="240" height="44" rx="22" fill="#132542"/>
  <text x="320" y="712" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="16" font-weight="700" fill="#9FD0FF" letter-spacing="2.4">EXTERNAL USER</text>

  <!-- Optional Organization / Affiliation (real field only) -->
  <text x="320" y="772" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="20" font-weight="500" fill="#52627A">${safeOrg}</text>

  <!-- Bottom Navy Accent Bar -->
  <rect y="838" width="640" height="62" fill="#060D1A"/>
  <rect y="838" width="640" height="3" fill="url(#accentBar)"/>
  <text x="320" y="877" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="14" font-weight="600" fill="#9FD0FF" letter-spacing="3.5">PUBLIC EVENT PARTICIPANT</text>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildUniversityIdBackSvg(): string {
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 900" width="640" height="900">
  <defs>
    <linearGradient id="backBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#060D1A"/>
      <stop offset="55%" stop-color="#132542"/>
      <stop offset="100%" stop-color="#0B2240"/>
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#3B6EA5"/>
      <stop offset="50%" stop-color="#9FD0FF"/>
      <stop offset="100%" stop-color="#3B6EA5"/>
    </linearGradient>
  </defs>
  <rect width="640" height="900" fill="url(#backBg)"/>
  <g stroke="#9FD0FF" stroke-opacity="0.1" stroke-width="2" fill="none">
    <path d="M0 190 L320 390 L640 190"/>
    <path d="M0 290 L320 490 L640 290"/>
    <path d="M0 570 L320 770 L640 570"/>
    <circle cx="320" cy="430" r="150"/>
  </g>
  <rect x="64" y="138" width="512" height="3" rx="1.5" fill="url(#bar)"/>
  <g transform="translate(320 390)">
    <polygon points="0,-54 47,-27 47,27 0,54 -47,27 -47,-27" fill="#060D1A" fill-opacity="0.6" stroke="#9FD0FF" stroke-opacity="0.7" stroke-width="2.5"/>
    <polygon points="0,-28 24,-14 24,14 0,28 -24,14 -24,-14" fill="none" stroke="#3B6EA5" stroke-width="2.5"/>
    <circle r="7" fill="#9FD0FF"/>
  </g>
  <text x="320" y="510" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="28" font-weight="700" fill="#FFFFFF">NIT Rourkela</text>
  <text x="320" y="546" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="14" font-weight="600" fill="#9FD0FF" letter-spacing="3">CAMPUS CONNECT</text>
  <text x="320" y="620" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="16" fill="#CBD5E1">External User Profile Card</text>
  <text x="320" y="652" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="14" fill="#94A3B8">Prototype visual — not an official</text>
  <text x="320" y="676" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="14" fill="#94A3B8">institute identification credential.</text>
  <rect x="64" y="790" width="512" height="3" rx="1.5" fill="url(#bar)"/>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') || canvas.getContext('webgl')
    );
  } catch {
    return false;
  }
}

export function ExternalProfilePage() {
  const { currentUser, updateOwnProfile } = usePlatform();

  const [name, setName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [organization, setOrganization] = useState(
    currentUser?.organization ?? ''
  );
  const [bio, setBio] = useState(currentUser?.bio ?? '');
  const [savedMsg, setSavedMsg] = useState('');
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    setWebglReady(detectWebGL());
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setPhone(currentUser.phone ?? '');
    setOrganization(currentUser.organization ?? '');
    setBio(currentUser.bio);
  }, [currentUser]);

  const displayName = name.trim() || currentUser?.name || 'External Guest';
  const displayInitials = getInitials(
    displayName,
    currentUser?.avatarInitials ?? 'EU'
  );

  const frontCardSvg = useMemo(
    () =>
      buildUniversityIdFrontSvg({
        name: displayName,
        initials: displayInitials,
        organization,
      }),
    [displayName, displayInitials, organization]
  );

  const backCardSvg = useMemo(() => buildUniversityIdBackSvg(), []);

  if (!currentUser) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = updateOwnProfile({
      name: name.trim() || currentUser.name,
      phone: phone.trim(),
      organization: organization.trim(),
      bio: bio.trim(),
    });
    setSavedMsg(res.message);
    setTimeout(() => setSavedMsg(''), 3000);
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        description="Manage your personal participant details for external event registrations."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Existing Profile Details & Form (Preserved) */}
        <div className="space-y-6 lg:col-span-7 xl:col-span-7">
          {/* Account Identity Summary */}
          <Card>
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] bg-[#132542] text-sm font-semibold text-[#9FD0FF]">
                  {currentUser.avatarInitials}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-base font-semibold text-[#0F1B2D]">
                      {currentUser.name}
                    </h2>
                    <Badge variant="primary">External User</Badge>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-[#52627A]">
                    <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{currentUser.email}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 rounded-md border border-[#DCE3EE] bg-[#F5F8FC] px-3 py-1.5 text-[11px] font-medium text-[#52627A]">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-[#3B6EA5]"
                  strokeWidth={1.75}
                />
                <span>Personal Email Account</span>
              </div>
            </CardContent>
          </Card>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Personal Details</CardTitle>
                <CardDescription>
                  Used across your external event registrations and participant
                  records.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ext-name"
                    className="block text-xs font-semibold text-[#0F1B2D]"
                  >
                    Full Name
                  </label>
                  <input
                    id="ext-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm text-[#0F1B2D] focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ext-email"
                    className="block text-xs font-semibold text-[#0F1B2D]"
                  >
                    Personal Email
                  </label>
                  <input
                    id="ext-email"
                    type="email"
                    value={currentUser.email}
                    readOnly
                    disabled
                    className="mt-1.5 h-9 w-full cursor-not-allowed rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] px-3 text-sm text-[#52627A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ext-phone"
                    className="block text-xs font-semibold text-[#0F1B2D]"
                  >
                    Contact Number
                  </label>
                  <input
                    id="ext-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm text-[#0F1B2D] placeholder:text-[#52627A]/60 focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ext-org"
                    className="block text-xs font-semibold text-[#0F1B2D]"
                  >
                    Organization / Institution
                  </label>
                  <input
                    id="ext-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="College, company, or Independent Guest"
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm text-[#0F1B2D] placeholder:text-[#52627A]/60 focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="ext-bio"
                    className="block text-xs font-semibold text-[#0F1B2D]"
                  >
                    Short Bio
                  </label>
                  <textarea
                    id="ext-bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Share your event interests..."
                    className="mt-1.5 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm text-[#0F1B2D] placeholder:text-[#52627A]/60 focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {savedMsg ? (
                <p
                  role="status"
                  className="flex items-center gap-1.5 text-xs font-medium text-[#17734A]"
                >
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                  <span>{savedMsg}</span>
                </p>
              ) : (
                <span className="text-xs text-[#52627A]">
                  External accounts cannot access NIT Rourkela student
                  inductions or club workspaces.
                </span>
              )}
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        </div>

        {/* Right Column: Interactive 3D Hanging Lanyard University ID Card */}
        <aside
          aria-label="Interactive 3D External User lanyard card"
          className="lg:sticky lg:top-20 lg:col-span-5 xl:col-span-5"
        >
          <div className="relative h-[460px] w-full overflow-hidden rounded-[16px] border border-[#132542]/20 bg-[radial-gradient(ellipse_78%_68%_at_50%_38%,#1D4775_0%,#112748_52%,#060D1A_100%)] shadow-[0_20px_48px_-22px_rgba(6,13,26,0.55)] sm:h-[520px] lg:h-[560px]">
            {/* Soft Ice-Blue Overhead Spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_56%_at_50%_42%,rgba(159,208,255,0.22)_0%,transparent_72%)]"
            />
            {/* Top Subtle Light Hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#9FD0FF]/65 to-transparent"
            />
            {/* Subtle Architectural Grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#9FD0FF_1px,transparent_1px),linear-gradient(to_bottom,#9FD0FF_1px,transparent_1px)] [background-size:36px_36px]"
            />

            {webglReady ? (
              <Lanyard
                frontImage={frontCardSvg}
                backImage={backCardSvg}
                cardColor="#F8FAFD"
                strapColor="#0E203C"
                strapWidth={0.62}
                strapLength={0.4}
                size={0.6}
                orientation="portrait"
                cornerRadius={0.22}
                finish="glossy"
                metal="silver"
                anchor="center"
                gravity={1}
                damping={0.42}
                elasticity={0.55}
                breeze={0.5}
                interactive
                flipOnClick
                intro
              />
            ) : (
              /* Graceful Static Fallback when WebGL is unavailable */
              <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 py-8">
                <div className="h-16 w-6 rounded-b-sm bg-[#0E203C] ring-1 ring-[#9FD0FF]/25" />
                <div className="h-3 w-8 rounded-sm bg-[#CBD5E1]" />
                <img
                  src={frontCardSvg}
                  alt={`${displayName} — External User card`}
                  className="mt-1 h-[320px] w-auto rounded-[16px] shadow-2xl"
                />
              </div>
            )}

            <p
              aria-hidden="true"
              className="pointer-events-none absolute right-4 bottom-3 left-4 text-center text-[11px] font-medium text-[#9FD0FF]/80"
            >
              Drag to swing · Click card to flip
            </p>
          </div>
        </aside>
      </div>
    </ContentContainer>
  );
}
