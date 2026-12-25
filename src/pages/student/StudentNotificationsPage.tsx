import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bell, CheckCheck } from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import { formatTimeAgo } from '@/utils/permissions';

type NotificationFilter = 'all' | 'unread' | 'read';

export function StudentNotificationsPage() {
  const {
    state,
    currentUser,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePlatform();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<NotificationFilter>('all');

  const items = useMemo(
    () =>
      currentUser
        ? [...state.notifications]
            .filter((n) => n.userId === currentUser.id)
            .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
        : [],
    [state.notifications, currentUser]
  );

  const unreadCount = items.filter((n) => !n.read).length;

  const filtered = useMemo(() => {
    if (filter === 'unread') return items.filter((n) => !n.read);
    if (filter === 'read') return items.filter((n) => n.read);
    return items;
  }, [items, filter]);

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Updates"
        title="Notifications"
        description="Track application updates, induction reminders, event confirmations, and important student alerts."
        actions={
          unreadCount > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={markAllNotificationsRead}
            >
              <CheckCheck className="h-4 w-4" strokeWidth={1.75} />
              <span>Mark all read ({unreadCount})</span>
            </Button>
          ) : undefined
        }
      />

      <div
        role="tablist"
        aria-label="Filter notifications"
        className="inline-flex flex-wrap gap-1 rounded-lg border border-[#DCE3EE] bg-white p-1"
      >
        {(
          [
            ['all', `All (${items.length})`],
            ['unread', `Unread (${unreadCount})`],
            ['read', `Read (${items.length - unreadCount})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={filter === id}
            onClick={() => setFilter(id)}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filter === id
                ? 'bg-[#132542] text-white'
                : 'text-[#52627A] hover:bg-[#EEF3F9] hover:text-[#0F1B2D]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={
            filter === 'unread'
              ? 'No unread notifications'
              : filter === 'read'
              ? 'No read notifications yet'
              : 'You are all caught up'
          }
          description="Updates about your induction applications, event registrations, and campus notices will appear here."
        />
      ) : (
        <Card className="divide-y divide-[#DCE3EE]">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5 ${
                !n.read ? 'bg-[#F5F8FC]' : 'bg-white'
              }`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {!n.read && (
                    <span
                      aria-label="Unread"
                      className="h-2 w-2 shrink-0 rounded-full bg-[#3B6EA5]"
                    />
                  )}
                  <h2 className="text-sm font-semibold text-[#0F1B2D]">
                    {n.title}
                  </h2>
                  {!n.read && <Badge variant="primary">New</Badge>}
                </div>
                <p className="text-xs leading-relaxed text-[#52627A]">
                  {n.description}
                </p>
                <p className="text-[11px] text-[#52627A]/80">
                  {formatTimeAgo(n.timestamp)}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {!n.read && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => markNotificationRead(n.id)}
                  >
                    Mark read
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (!n.read) markNotificationRead(n.id);
                    navigate(n.targetRoute);
                  }}
                >
                  <span>Open</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Button>
              </div>
            </div>
          ))}
        </Card>
      )}
    </ContentContainer>
  );
}
