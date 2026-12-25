import { Check, ChevronsUpDown } from 'lucide-react';
import { ClubEmblem } from '@/components/ClubEmblem';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { AuthorizedClubWorkspace } from '@/utils/permissions';

interface WorkspaceSwitcherProps {
  workspaces: AuthorizedClubWorkspace[];
  activeClubId?: string;
  scopeLabel: string;
  collapsed?: boolean;
  onSelectWorkspace: (clubId: string) => void;
}

export function WorkspaceSwitcher({
  workspaces,
  activeClubId,
  scopeLabel,
  collapsed = false,
  onSelectWorkspace,
}: WorkspaceSwitcherProps) {
  const active =
    workspaces.find((ws) => ws.club.id === activeClubId) ?? workspaces[0];

  if (!active) return null;

  const canSwitch = workspaces.length > 1;

  const triggerButton = (
    <button
      type="button"
      aria-label={`Active club workspace: ${active.club.name} (${active.designation})${canSwitch ? '. Switch club workspace.' : ''}`}
      className={cn(
        'flex w-full cursor-pointer items-center rounded-lg border border-white/10 bg-[#0D1A2E] text-left transition-colors hover:border-[#9FD0FF]/35 hover:bg-[#132542] focus-visible:outline-2 focus-visible:outline-[#9FD0FF]',
        collapsed ? 'h-10 justify-center p-1' : 'gap-2.5 p-2'
      )}
    >
      <div className="shrink-0 overflow-hidden rounded-md [&_div]:h-8 [&_div]:w-8 [&_div]:rounded-md [&_div]:border-white/15 [&_div]:bg-[#132542]">
        <ClubEmblem
          kind={active.club.emblem}
          monogram={active.club.monogram}
          variant="dark"
          size="sm"
        />
      </div>

      {!collapsed && (
        <>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-white">
              {active.club.name}
            </p>
            <p className="truncate text-[11px] text-[#9FD0FF]">
              {active.designation}
            </p>
          </div>
          {canSwitch && (
            <ChevronsUpDown
              className="h-3.5 w-3.5 shrink-0 text-white/50"
              strokeWidth={1.75}
            />
          )}
        </>
      )}
    </button>
  );

  const trigger = collapsed ? (
    <Tooltip>
      <TooltipTrigger asChild>{triggerButton}</TooltipTrigger>
      <TooltipContent side="right">
        <p className="font-semibold">{active.club.name}</p>
        <p className="text-[11px] text-[#9FD0FF]">{active.designation}</p>
      </TooltipContent>
    </Tooltip>
  ) : (
    triggerButton
  );

  if (!canSwitch) {
    return (
      <div className="space-y-1.5">
        {!collapsed && (
          <p className="px-1 text-[10px] font-semibold tracking-[0.12em] text-white/45 uppercase">
            {scopeLabel}
          </p>
        )}
        {trigger}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {!collapsed && (
        <p className="px-1 text-[10px] font-semibold tracking-[0.12em] text-white/45 uppercase">
          {scopeLabel} · {workspaces.length}
        </p>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
        <DropdownMenuContent
          side={collapsed ? 'right' : 'bottom'}
          align="start"
          className="w-64"
        >
          <DropdownMenuLabel>Authorized Workspaces</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <div className="max-h-72 space-y-0.5 overflow-y-auto">
            {workspaces.map((ws) => {
              const isSelected = ws.club.id === active.club.id;
              return (
                <DropdownMenuItem
                  key={ws.club.id}
                  onSelect={() => onSelectWorkspace(ws.club.id)}
                  className={cn(
                    'flex items-center gap-2.5 py-2',
                    isSelected && 'bg-[#EEF3F9]'
                  )}
                >
                  <div className="shrink-0 overflow-hidden rounded-md [&_div]:h-8 [&_div]:w-8 [&_div]:rounded-md [&_div]:border-[#DCE3EE]">
                    <ClubEmblem
                      kind={ws.club.emblem}
                      monogram={ws.club.monogram}
                      variant="light"
                      size="sm"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-[#0F1B2D]">
                      {ws.club.name}
                    </p>
                    <p className="truncate text-[11px] text-[#52627A]">
                      {ws.designation}
                    </p>
                  </div>
                  {isSelected && (
                    <Check
                      className="h-4 w-4 shrink-0 text-[#3B6EA5]"
                      strokeWidth={2}
                    />
                  )}
                </DropdownMenuItem>
              );
            })}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
