import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { FolderOpen, Info } from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
import { usePlatform } from '@/context/PlatformContext';
import {
  getClubDocuments,
  getMemberActiveClub,
} from '@/services/memberPortal';

export function MemberDocumentsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state } = usePlatform();

  const club = useMemo(
    () => getMemberActiveClub(state, clubId),
    [state, clubId]
  );

  const documents = useMemo(() => getClubDocuments(clubId), [clubId]);

  if (!club) return null;

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Documents & Resources"
        description={`Shared handbooks, templates, meeting minutes, and reference files for ${club.name} members.`}
      />

      <div className="flex items-start gap-2.5 rounded-[10px] border border-[#DCE3EE] bg-[#EEF3F9] px-4 py-3 text-xs leading-relaxed text-[#0F1B2D]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
        <p>
          Document upload and file storage are not connected in this frontend
          prototype. No placeholder download links are shown until real storage
          is integrated.
        </p>
      </div>

      {documents.length === 0 && (
        <EmptyState
          icon={FolderOpen}
          title={`No documents shared for ${club.name} yet`}
          description="Shared club resources, policies, and slide decks will appear here once uploaded by authorized club executives."
        />
      )}
    </ContentContainer>
  );
}
