import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, Search } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { RoleNavItem } from '@/config/navigation';
import type { AuthorizedClubWorkspace } from '@/utils/permissions';

export interface CommandSearchEntry {
  id: string;
  label: string;
  group: string;
  href: string;
  icon: RoleNavItem['icon'];
  hint?: string;
}

interface CommandSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  navEntries: CommandSearchEntry[];
  workspaces?: AuthorizedClubWorkspace[];
  onSelectWorkspace?: (clubId: string) => void;
  roleLabel: string;
}

export function CommandSearchDialog({
  open,
  onOpenChange,
  navEntries,
  workspaces = [],
  onSelectWorkspace,
  roleLabel,
}: CommandSearchDialogProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const filteredNav = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return navEntries;
    return navEntries.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [navEntries, query]);

  const filteredWorkspaces = useMemo(() => {
    if (workspaces.length <= 1) return [];
    const q = query.trim().toLowerCase();
    if (!q) return workspaces;
    return workspaces.filter(
      (ws) =>
        ws.club.name.toLowerCase().includes(q) ||
        ws.designation.toLowerCase().includes(q)
    );
  }, [workspaces, query]);

  const handleGo = (href: string) => {
    onOpenChange(false);
    navigate(href);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideClose className="max-w-lg p-0">
        <DialogTitle className="sr-only">Quick navigation search</DialogTitle>
        <DialogDescription className="sr-only">
          Search sections and authorized club workspaces available in the{' '}
          {roleLabel} dashboard.
        </DialogDescription>

        <div className="flex items-center gap-2.5 border-b border-[#DCE3EE] px-4 py-3">
          <Search
            className="h-4 w-4 shrink-0 text-[#52627A]"
            strokeWidth={1.75}
          />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${roleLabel} navigation...`}
            aria-label="Search navigation"
            className="w-full bg-transparent text-sm text-[#0F1B2D] placeholder:text-[#52627A]/70 focus:outline-none"
          />
          <kbd className="hidden rounded border border-[#DCE3EE] bg-[#F5F8FC] px-1.5 py-0.5 text-[10px] font-medium text-[#52627A] sm:inline-block">
            Esc
          </kbd>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2">
          {filteredNav.length === 0 && filteredWorkspaces.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-[#52627A]">
              No matching sections or workspaces found.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredNav.length > 0 && (
                <div>
                  <p className="px-2.5 pb-1 text-[10px] font-semibold tracking-[0.1em] text-[#52627A] uppercase">
                    Sections
                  </p>
                  <ul className="space-y-0.5">
                    {filteredNav.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleGo(item.href)}
                            className="group flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-[13px] text-[#0F1B2D] transition-colors hover:bg-[#EEF3F9]"
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <Icon
                                className="h-4 w-4 shrink-0 text-[#52627A] group-hover:text-[#3B6EA5]"
                                strokeWidth={1.75}
                              />
                              <span className="truncate font-medium">
                                {item.label}
                              </span>
                            </span>
                            <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-[#52627A]">
                              <span>{item.group}</span>
                              <ArrowRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {filteredWorkspaces.length > 0 && onSelectWorkspace && (
                <div className={cn(filteredNav.length > 0 && 'border-t border-[#DCE3EE] pt-2.5')}>
                  <p className="px-2.5 pb-1 text-[10px] font-semibold tracking-[0.1em] text-[#52627A] uppercase">
                    Authorized Club Workspaces
                  </p>
                  <ul className="space-y-0.5">
                    {filteredWorkspaces.map((ws) => (
                      <li key={ws.club.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onOpenChange(false);
                            onSelectWorkspace(ws.club.id);
                          }}
                          className="group flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-[13px] text-[#0F1B2D] transition-colors hover:bg-[#EEF3F9]"
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <Building2
                              className="h-4 w-4 shrink-0 text-[#52627A] group-hover:text-[#3B6EA5]"
                              strokeWidth={1.75}
                            />
                            <span className="truncate font-medium">
                              {ws.club.name}
                            </span>
                          </span>
                          <span className="shrink-0 text-[11px] text-[#52627A]">
                            {ws.designation}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
