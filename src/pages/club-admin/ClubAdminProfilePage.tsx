import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  Globe,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { ClubEmblem } from '@/components/ClubEmblem';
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
import { getSampleClubMeta } from '@/data/clubAdminDemoData';
import { getClubById } from '@/services/clubAdminPortal';
import {
  SOCIETY_CATEGORIES,
  type ClubEmblemKind,
  type SocietyCategory,
} from '@/types/platform';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length === maxLines - 1) {
        current = word;
        break;
      }
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    lines.length = maxLines;
  }
  const usedWords = lines.join(' ').split(/\s+/).length;
  if (usedWords < words.length && lines.length > 0) {
    lines[lines.length - 1] = `${lines[lines.length - 1].replace(/[.,;:\s]+$/, '').slice(0, maxChars - 1)}…`;
  } else if (lines.length > 0 && lines[lines.length - 1].length > maxChars) {
    lines[lines.length - 1] = `${lines[lines.length - 1].slice(0, maxChars - 1)}…`;
  }
  return lines;
}

function formatWebsiteHost(url: string): string {
  const cleaned = url.trim();
  if (!cleaned) return 'campusconnect.nitrkl.ac.in';
  try {
    const parsed = new URL(cleaned.startsWith('http') ? cleaned : `https://${cleaned}`);
    return `${parsed.host}${parsed.pathname === '/' ? '' : parsed.pathname}`.slice(0, 40);
  } catch {
    return cleaned.replace(/^https?:\/\//i, '').slice(0, 40);
  }
}

function renderClubGlyphSvg(kind: ClubEmblemKind): string {
  switch (kind) {
    case 'robotics':
      return `<rect x="-26" y="-22" width="52" height="44" rx="8" fill="none" stroke="#9FD0FF" stroke-width="3.5"/><circle cx="-10" cy="-2" r="5" fill="#9FD0FF"/><circle cx="10" cy="-2" r="5" fill="#9FD0FF"/><line x1="-12" y1="12" x2="12" y2="12" stroke="#9FD0FF" stroke-width="3.5" stroke-linecap="round"/><line x1="0" y1="-22" x2="0" y2="-34" stroke="#9FD0FF" stroke-width="3.5"/><circle cx="0" cy="-38" r="4.5" fill="#9FD0FF"/>`;
    case 'computing':
      return `<polyline points="-14,-16 -32,0 -14,16" fill="none" stroke="#9FD0FF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><polyline points="14,-16 32,0 14,16" fill="none" stroke="#9FD0FF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><line x1="6" y1="-22" x2="-6" y2="22" stroke="#9FD0FF" stroke-width="3.5" stroke-linecap="round"/>`;
    case 'classical-music':
      return `<path d="M-8,18 L-8,-20 L22,-26 L22,12" fill="none" stroke="#9FD0FF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-16" cy="18" r="8" fill="#9FD0FF"/><circle cx="14" cy="12" r="8" fill="#9FD0FF"/>`;
    case 'dance':
      return `<polygon points="0,-30 8,-8 30,0 8,8 0,30 -8,8 -30,0 -8,-8" fill="none" stroke="#9FD0FF" stroke-width="3.5" stroke-linejoin="round"/><circle r="5" fill="#9FD0FF"/>`;
    case 'literary':
      return `<path d="M0,-20 C-10,-26 -24,-24 -32,-18 L-32,20 C-24,14 -10,12 0,18 C10,12 24,14 32,20 L32,-18 C24,-24 10,-26 0,-20 Z" fill="none" stroke="#9FD0FF" stroke-width="3.5" stroke-linejoin="round"/><line x1="0" y1="-20" x2="0" y2="18" stroke="#9FD0FF" stroke-width="3"/>`;
    case 'sports':
      return `<path d="M-18,-22 L18,-22 L14,4 C12,16 6,20 0,20 C-6,20 -12,16 -14,4 Z" fill="none" stroke="#9FD0FF" stroke-width="3.5"/><line x1="0" y1="20" x2="0" y2="30" stroke="#9FD0FF" stroke-width="3.5"/><line x1="-14" y1="30" x2="14" y2="30" stroke="#9FD0FF" stroke-width="3.5" stroke-linecap="round"/>`;
    case 'entrepreneurship':
      return `<path d="M0,-30 C14,-18 18,4 12,18 L-12,18 C-18,4 -14,-18 0,-30 Z" fill="none" stroke="#9FD0FF" stroke-width="3.5"/><circle cx="0" cy="-2" r="6" fill="#9FD0FF"/><path d="M-12,18 L-20,28 L-8,24 M12,18 L20,28 L8,24" fill="none" stroke="#9FD0FF" stroke-width="3" stroke-linejoin="round"/>`;
    case 'photography':
      return `<rect x="-28" y="-16" width="56" height="38" rx="7" fill="none" stroke="#9FD0FF" stroke-width="3.5"/><path d="M-12,-16 L-7,-24 L7,-24 L12,-16" fill="none" stroke="#9FD0FF" stroke-width="3.5" stroke-linejoin="round"/><circle cx="0" cy="3" r="11" fill="none" stroke="#9FD0FF" stroke-width="3.5"/>`;
    case 'outreach':
      return `<path d="M0,24 C-26,6 -32,-16 -16,-24 C-6,-28 0,-18 0,-18 C0,-18 6,-28 16,-24 C32,-16 26,6 0,24 Z" fill="none" stroke="#9FD0FF" stroke-width="3.5" stroke-linejoin="round"/>`;
    case 'astronomy':
      return `<circle cx="0" cy="0" r="24" fill="none" stroke="#9FD0FF" stroke-width="3.5"/><polygon points="0,-16 6,-2 16,0 2,6 0,16 -6,2 -16,0 -2,-6" fill="#9FD0FF"/>`;
    case 'dramatics':
      return `<circle cx="-10" cy="-2" r="18" fill="none" stroke="#9FD0FF" stroke-width="3.5"/><circle cx="14" cy="4" r="15" fill="#0E213D" stroke="#9FD0FF" stroke-width="3"/>`;
    case 'design':
      return `<circle cx="0" cy="0" r="24" fill="none" stroke="#9FD0FF" stroke-width="3.5"/><circle cx="-9" cy="-8" r="3.5" fill="#9FD0FF"/><circle cx="8" cy="-10" r="3.5" fill="#9FD0FF"/><circle cx="10" cy="6" r="3.5" fill="#9FD0FF"/><circle cx="-6" cy="10" r="5" fill="#9FD0FF"/>`;
    default:
      return `<polygon points="0,-24 22,-12 22,12 0,24 -22,12 -22,-12" fill="none" stroke="#9FD0FF" stroke-width="3.5"/><circle r="6" fill="#9FD0FF"/>`;
  }
}

/**
 * Generates the official Club Identity Card front texture strictly from club
 * metadata — never contains any individual admin name, photo, email, or role.
 */
function buildClubIdFrontSvg({
  name,
  monogram,
  emblem,
  category,
  tagline,
  foundedYear,
  contactEmail,
  websiteHost,
}: {
  name: string;
  monogram: string;
  emblem: ClubEmblemKind;
  category: string;
  tagline: string;
  foundedYear: string;
  contactEmail: string;
  websiteHost: string;
}): string {
  const safeCategory = escapeXml(category.trim().toUpperCase() || 'CAMPUS SOCIETY');
  const safeMonogram = escapeXml(monogram.trim().slice(0, 3).toUpperCase() || 'CL');
  const safeFounded = escapeXml(foundedYear.trim() ? `EST. ${foundedYear.trim()}` : 'NITR SOCIETY');
  const safeEmail = escapeXml(contactEmail.trim().slice(0, 36) || 'sac@nitrkl.ac.in');
  const safeHost = escapeXml(websiteHost.slice(0, 38));

  const nameLines = wrapLines(name.trim() || 'NIT Rourkela Club', 22, 2);
  const nameFontSize = nameLines.length > 1 ? 40 : name.trim().length > 16 ? 44 : 50;
  const taglineLines = wrapLines(tagline.trim() || 'Student Activity Centre · NIT Rourkela', 40, 2);

  const nameSvg = nameLines
    .map(
      (line, idx) =>
        `<text x="320" y="${nameLines.length > 1 ? 560 + idx * 46 : 582}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${nameFontSize}" font-weight="700" fill="#0F1B2D">${escapeXml(line)}</text>`
    )
    .join('');

  const taglineSvg = taglineLines
    .map(
      (line, idx) =>
        `<text x="320" y="${686 + idx * 28}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="19" font-weight="500" fill="#52627A">${escapeXml(line)}</text>`
    )
    .join('');

  const glyph = renderClubGlyphSvg(emblem);

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 900" width="640" height="900">
  <defs>
    <linearGradient id="hdr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#060D1A"/>
      <stop offset="55%" stop-color="#132542"/>
      <stop offset="100%" stop-color="#1E4472"/>
    </linearGradient>
    <linearGradient id="logoBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0A1931"/>
      <stop offset="100%" stop-color="#1C3F6B"/>
    </linearGradient>
    <linearGradient id="accentBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#3B6EA5"/>
      <stop offset="50%" stop-color="#9FD0FF"/>
      <stop offset="100%" stop-color="#3B6EA5"/>
    </linearGradient>
  </defs>

  <rect width="640" height="900" fill="#F8FAFD"/>
  <g stroke="#3B6EA5" stroke-opacity="0.06" stroke-width="2" fill="none">
    <circle cx="320" cy="480" r="220"/>
    <circle cx="320" cy="480" r="295"/>
    <path d="M-40 760 L680 420"/>
    <path d="M-40 820 L680 480"/>
  </g>

  <rect width="640" height="266" fill="url(#hdr)"/>
  <rect y="262" width="640" height="6" fill="url(#accentBar)"/>

  <text x="320" y="138" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="25" font-weight="700" fill="#FFFFFF" letter-spacing="0.8">National Institute of Technology</text>
  <text x="320" y="172" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="25" font-weight="700" fill="#FFFFFF" letter-spacing="1.6">ROURKELA</text>
  <text x="320" y="206" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="13" font-weight="600" fill="#9FD0FF" letter-spacing="3.2">OFFICIAL CLUB IDENTITY</text>

  <!-- Club Logo Mark -->
  <rect x="210" y="294" width="220" height="214" rx="40" fill="#FFFFFF" stroke="#DCE3EE" stroke-width="4"/>
  <rect x="224" y="308" width="192" height="186" rx="30" fill="url(#logoBg)" stroke="#9FD0FF" stroke-opacity="0.55" stroke-width="2.5"/>
  <g transform="translate(320 384)">
    ${glyph}
  </g>
  <text x="320" y="472" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="22" font-weight="700" fill="#FFFFFF" letter-spacing="4">${safeMonogram}</text>

  <!-- Official Club Name -->
  ${nameSvg}

  <!-- Category Pill -->
  <rect x="170" y="616" width="300" height="40" rx="20" fill="#132542"/>
  <text x="320" y="642" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="14" font-weight="700" fill="#9FD0FF" letter-spacing="2.2">${safeCategory}</text>

  <!-- Official Tagline -->
  ${taglineSvg}

  <!-- Contact & Website Strip -->
  <line x1="90" y1="744" x2="550" y2="744" stroke="#DCE3EE" stroke-width="2"/>
  <text x="320" y="776" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="17" font-weight="600" fill="#0F1B2D">${safeEmail}</text>
  <text x="320" y="806" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="15" font-weight="500" fill="#3B6EA5">${safeHost}</text>

  <!-- Bottom Band -->
  <rect y="838" width="640" height="62" fill="#060D1A"/>
  <rect y="838" width="640" height="3" fill="url(#accentBar)"/>
  <text x="320" y="877" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="14" font-weight="600" fill="#9FD0FF" letter-spacing="3">${safeFounded} · SAC NITR</text>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildClubIdBackSvg({
  name,
  monogram,
  emblem,
  venue,
  contactEmail,
  websiteHost,
  foundedYear,
}: {
  name: string;
  monogram: string;
  emblem: ClubEmblemKind;
  venue: string;
  contactEmail: string;
  websiteHost: string;
  foundedYear: string;
}): string {
  const safeName = escapeXml(name.trim().slice(0, 32) || 'NIT Rourkela Club');
  const safeMonogram = escapeXml(monogram.trim().slice(0, 3).toUpperCase() || 'CL');
  const safeVenue = escapeXml(venue.trim().slice(0, 38) || 'Student Activity Centre');
  const safeEmail = escapeXml(contactEmail.trim().slice(0, 38) || 'sac@nitrkl.ac.in');
  const safeHost = escapeXml(websiteHost.slice(0, 38));
  const safeFounded = escapeXml(foundedYear.trim() ? `Founded ${foundedYear.trim()}` : 'SAC Recognized Society');
  const glyph = renderClubGlyphSvg(emblem);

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
  <g stroke="#9FD0FF" stroke-opacity="0.09" stroke-width="2" fill="none">
    <path d="M0 180 L320 380 L640 180"/>
    <path d="M0 280 L320 480 L640 280"/>
    <path d="M0 570 L320 770 L640 570"/>
    <circle cx="320" cy="400" r="155"/>
  </g>
  <rect x="64" y="138" width="512" height="3" rx="1.5" fill="url(#bar)"/>

  <g transform="translate(320 326)">
    <rect x="-64" y="-64" width="128" height="128" rx="28" fill="#060D1A" fill-opacity="0.55" stroke="#9FD0FF" stroke-opacity="0.65" stroke-width="2.5"/>
    <g transform="translate(0 -4)">
      ${glyph}
    </g>
  </g>
  <text x="320" y="432" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="16" font-weight="700" fill="#9FD0FF" letter-spacing="4">${safeMonogram}</text>

  <text x="320" y="492" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="30" font-weight="700" fill="#FFFFFF">${safeName}</text>
  <text x="320" y="528" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="14" font-weight="600" fill="#9FD0FF" letter-spacing="2.4">${safeFounded.toUpperCase()}</text>

  <rect x="88" y="576" width="464" height="154" rx="14" fill="#FFFFFF" fill-opacity="0.06" stroke="#9FD0FF" stroke-opacity="0.22" stroke-width="1.5"/>
  <text x="320" y="616" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="13" font-weight="600" fill="#9FD0FF" letter-spacing="2">CLUB CONTACT</text>
  <text x="320" y="652" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="17" fill="#FFFFFF">${safeVenue}</text>
  <text x="320" y="682" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="16" fill="#E2E8F0">${safeEmail}</text>
  <text x="320" y="710" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="15" fill="#9FD0FF">${safeHost}</text>

  <text x="320" y="768" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="13" fill="#94A3B8">Centralized Campus Portal · NIT Rourkela</text>
  <rect x="64" y="796" width="512" height="3" rx="1.5" fill="url(#bar)"/>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Strictly club-based Club Profile page for Club Admin / EB Dashboard.
 * Never renders personal admin name, photo, student email, or EB designation.
 * Personal details stay separated inside the top-right account menu.
 */
export function ClubAdminProfilePage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, updateClubProfile } = usePlatform();

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const sampleMeta = useMemo(() => getSampleClubMeta(clubId), [clubId]);

  const [webglReady, setWebglReady] = useState(true);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<SocietyCategory>('Technical');
  const [shortIntro, setShortIntro] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [facultyAdvisor, setFacultyAdvisor] = useState('');
  const [meetingVenue, setMeetingVenue] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [foundedYear, setFoundedYear] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    setWebglReady(detectWebGL());
  }, []);

  useEffect(() => {
    if (!club) return;
    setName(club.name);
    setCategory(club.category);
    setShortIntro(club.shortIntro);
    setFullDescription(club.fullDescription);
    setFacultyAdvisor(club.facultyAdvisor ?? '');
    setMeetingVenue(club.meetingVenue);
    setContactEmail(club.contactEmail);
    setContactPhone(club.contactPhone ?? '');
    setWebsiteUrl(club.websiteUrl);
    setInstagramUrl(club.instagramUrl);
    setFoundedYear(club.foundedYear);
    setSavedMsg('');
  }, [club]);

  const previewName = name.trim() || club?.name || 'NIT Rourkela Club';
  const previewCategory = category;
  const previewTagline = shortIntro.trim() || club?.shortIntro || '';
  const previewVenue = meetingVenue.trim() || club?.meetingVenue || 'Student Activity Centre';
  const previewEmail = contactEmail.trim() || club?.contactEmail || 'sac@nitrkl.ac.in';
  const previewWebsite = websiteUrl.trim() || club?.websiteUrl || '';
  const previewHost = formatWebsiteHost(previewWebsite);
  const previewFounded = foundedYear.trim() || club?.foundedYear || '';

  const frontCardSvg = useMemo(
    () =>
      club
        ? buildClubIdFrontSvg({
            name: previewName,
            monogram: club.monogram,
            emblem: club.emblem,
            category: previewCategory,
            tagline: previewTagline,
            foundedYear: previewFounded,
            contactEmail: previewEmail,
            websiteHost: previewHost,
          })
        : '',
    [
      club,
      previewName,
      previewCategory,
      previewTagline,
      previewFounded,
      previewEmail,
      previewHost,
    ]
  );

  const backCardSvg = useMemo(
    () =>
      club
        ? buildClubIdBackSvg({
            name: previewName,
            monogram: club.monogram,
            emblem: club.emblem,
            venue: previewVenue,
            contactEmail: previewEmail,
            websiteHost: previewHost,
            foundedYear: previewFounded,
          })
        : '',
    [club, previewName, previewVenue, previewEmail, previewHost, previewFounded]
  );

  if (!club) return null;

  const isAdvisorSample = !club.facultyAdvisor;
  const isPhoneSample = !club.contactPhone;

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const res = updateClubProfile(club.id, {
      name: name.trim() || club.name,
      category,
      shortIntro: shortIntro.trim(),
      fullDescription: fullDescription.trim(),
      facultyAdvisor: facultyAdvisor.trim() || undefined,
      meetingVenue: meetingVenue.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim() || undefined,
      websiteUrl: websiteUrl.trim(),
      instagramUrl: instagramUrl.trim(),
      foundedYear: foundedYear.trim(),
    });
    setSavedMsg(res.ok ? `Saved official profile for ${name.trim() || club.name}.` : res.message);
    setTimeout(() => setSavedMsg(''), 3500);
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={`${club.category} · Official Club Identity`}
        badge={
          <Badge variant={club.inductionStatus === 'OPEN' ? 'success' : 'default'}>
            Inductions {club.inductionStatus}
          </Badge>
        }
        title="Club Profile"
        description={`Public identity, official contact details, and club ID card strictly representing ${club.name}. Personal account details remain in the top-right account menu.`}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Club Identity Card & Editable Club Details */}
        <div className="space-y-6 lg:col-span-7">
          {/* Club Banner & Summary */}
          <Card className="overflow-hidden">
            <div className="relative h-36 w-full bg-[#132542] sm:h-40">
              <img src={club.banner} alt={`${club.name} banner`} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/90 via-[#060D1A]/35 to-transparent" />
              <div className="absolute right-5 bottom-4 left-5 flex items-center gap-3.5">
                <div className="shrink-0 overflow-hidden rounded-xl border border-white/25 bg-white [&_div]:h-12 [&_div]:w-12 [&_div]:rounded-xl [&_div]:border-0">
                  <ClubEmblem kind={club.emblem} monogram={club.monogram} variant="light" />
                </div>
                <div className="min-w-0 text-white">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-editorial text-2xl font-semibold">
                      {previewName}
                    </h2>
                    <Badge variant="ice">{previewCategory}</Badge>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-xs text-white/80">
                    {previewTagline || 'Official NIT Rourkela Club Profile'}
                  </p>
                </div>
              </div>
            </div>

            <CardContent className="grid grid-cols-1 gap-3 p-4 text-xs sm:grid-cols-2">
              <div className="flex items-start gap-2 rounded-lg bg-[#F5F8FC] px-3 py-2.5">
                <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#52627A]">Faculty Advisor</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate font-semibold text-[#0F1B2D]">
                      {club.facultyAdvisor || sampleMeta.facultyAdvisor}
                    </p>
                    {isAdvisorSample && <Badge variant="warning" className="text-[9px]">Sample</Badge>}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg bg-[#F5F8FC] px-3 py-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#52627A]">Official Club Email</p>
                  <p className="truncate font-semibold text-[#0F1B2D]">{previewEmail}</p>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg bg-[#F5F8FC] px-3 py-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#52627A]">Club Contact</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate font-semibold text-[#0F1B2D]">
                      {club.contactPhone || sampleMeta.contactPhone}
                    </p>
                    {isPhoneSample && <Badge variant="warning" className="text-[9px]">Sample</Badge>}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg bg-[#F5F8FC] px-3 py-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#52627A]">Meeting Venue</p>
                  <p className="truncate font-semibold text-[#0F1B2D]">{previewVenue}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 sm:col-span-2">
                <div className="flex flex-wrap items-center gap-3">
                  {previewFounded && (
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#0F1B2D]">
                      <Calendar className="h-3.5 w-3.5 text-[#3B6EA5]" strokeWidth={1.75} />
                      Founded {previewFounded}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#52627A]">
                    <Sparkles className="h-3.5 w-3.5 text-[#3B6EA5]" strokeWidth={1.75} />
                    {club.sacApproved ? 'SAC Recognized' : 'Pending SAC Approval'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {websiteUrl && (
                    <a
                      href={websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#3B6EA5] hover:underline"
                    >
                      <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Website</span>
                      <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                    </a>
                  )}
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#3B6EA5] hover:underline"
                    >
                      <Instagram className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Instagram</span>
                      <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                    </a>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Editable Official Club Form */}
          <form onSubmit={handleSave} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Official Club Information</CardTitle>
                <CardDescription>
                  Changes apply strictly to <strong className="text-[#0F1B2D]">{club.name}</strong> and update its Club ID Card preview in real time.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cp-name" className="block text-xs font-semibold text-[#0F1B2D]">
                    Official Club Name
                  </label>
                  <input
                    id="cp-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cp-cat" className="block text-xs font-semibold text-[#0F1B2D]">
                    Category / Domain
                  </label>
                  <select
                    id="cp-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SocietyCategory)}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  >
                    {SOCIETY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="cp-year" className="block text-xs font-semibold text-[#0F1B2D]">
                    Founded Year
                  </label>
                  <input
                    id="cp-year"
                    value={foundedYear}
                    onChange={(e) => setFoundedYear(e.target.value)}
                    placeholder="e.g. 2011"
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cp-advisor" className="block text-xs font-semibold text-[#0F1B2D]">
                    Faculty Advisor
                  </label>
                  <input
                    id="cp-advisor"
                    value={facultyAdvisor}
                    onChange={(e) => setFacultyAdvisor(e.target.value)}
                    placeholder={sampleMeta.facultyAdvisor}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="cp-short" className="block text-xs font-semibold text-[#0F1B2D]">
                    Short Description / Official Tagline
                  </label>
                  <input
                    id="cp-short"
                    value={shortIntro}
                    onChange={(e) => setShortIntro(e.target.value)}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="cp-full" className="block text-xs font-semibold text-[#0F1B2D]">
                    About the Club
                  </label>
                  <textarea
                    id="cp-full"
                    rows={4}
                    value={fullDescription}
                    onChange={(e) => setFullDescription(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cp-email" className="block text-xs font-semibold text-[#0F1B2D]">
                    Official Club Contact Email
                  </label>
                  <input
                    id="cp-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cp-phone" className="block text-xs font-semibold text-[#0F1B2D]">
                    Club Contact Phone / Desk
                  </label>
                  <input
                    id="cp-phone"
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder={sampleMeta.contactPhone}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="cp-venue" className="block text-xs font-semibold text-[#0F1B2D]">
                    Meeting Venue / Lab Location
                  </label>
                  <input
                    id="cp-venue"
                    value={meetingVenue}
                    onChange={(e) => setMeetingVenue(e.target.value)}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cp-web" className="block text-xs font-semibold text-[#0F1B2D]">
                    Website URL
                  </label>
                  <input
                    id="cp-web"
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cp-ig" className="block text-xs font-semibold text-[#0F1B2D]">
                    Social Media / Instagram URL
                  </label>
                  <input
                    id="cp-ig"
                    type="url"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Additional Club Activities & Notable Events */}
            {(club.activities.length > 0 || club.notableEvents.length > 0) && (
              <Card>
                <CardHeader>
                  <CardTitle>Activities &amp; Notable Events</CardTitle>
                  <CardDescription>
                    Key public highlights associated with {club.name}.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {club.activities.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-[#0F1B2D]">Core Activities</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {club.activities.map((act) => (
                          <Badge key={act} variant="outline">{act}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {club.notableEvents.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-[#0F1B2D]">Notable Events</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {club.notableEvents.map((ev) => (
                          <Badge key={ev} variant="primary">{ev}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              {savedMsg ? (
                <p role="status" className="flex items-center gap-1.5 text-xs font-medium text-[#17734A]">
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                  <span>{savedMsg}</span>
                </p>
              ) : (
                <span className="text-xs text-[#52627A]">
                  Updates apply only to {club.name}.
                </span>
              )}
              <Button type="submit">Save Club Profile</Button>
            </div>
          </form>
        </div>

        {/* Right Column: Interactive 3D Hanging Club ID Card (Club Identity Only) */}
        <aside
          aria-label={`Interactive 3D Club ID Card for ${previewName}`}
          className="lg:sticky lg:top-20 lg:col-span-5"
        >
          <div className="relative h-[460px] w-full overflow-hidden rounded-[16px] border border-[#132542]/20 bg-[radial-gradient(ellipse_78%_68%_at_50%_38%,#1D4775_0%,#112748_52%,#060D1A_100%)] shadow-[0_20px_48px_-22px_rgba(6,13,26,0.55)] sm:h-[520px] lg:h-[560px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_56%_at_50%_42%,rgba(159,208,255,0.22)_0%,transparent_72%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#9FD0FF]/65 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#9FD0FF_1px,transparent_1px),linear-gradient(to_bottom,#9FD0FF_1px,transparent_1px)] [background-size:36px_36px]"
            />

            {webglReady ? (
              <Lanyard
                key={club.id}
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
              <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 py-8">
                <div className="h-16 w-6 rounded-b-sm bg-[#0E203C] ring-1 ring-[#9FD0FF]/25" />
                <div className="h-3 w-8 rounded-sm bg-[#CBD5E1]" />
                <img
                  src={frontCardSvg}
                  alt={`${previewName} — Official Club Identity Card`}
                  className="mt-1 h-[320px] w-auto rounded-[16px] shadow-2xl"
                />
              </div>
            )}

            <p
              aria-hidden="true"
              className="pointer-events-none absolute right-4 bottom-3 left-4 text-center text-[11px] font-medium text-[#9FD0FF]/80"
            >
              {previewName} · Drag to swing · Click card to flip
            </p>
          </div>
        </aside>
      </div>
    </ContentContainer>
  );
}
