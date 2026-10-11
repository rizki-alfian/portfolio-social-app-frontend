import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getNotifications,
  getUserById,
  markAllNotificationsRead,
  markNotificationRead,
  type Notification,
  type Profile,
} from '../lib/api';
import { notificationGroup, formatRelativeTime } from '../lib/time';

const VERB: Record<Notification['type'], string> = {
  like: 'liked your post',
  comment: 'commented on your post',
  follow: 'followed you',
  message: 'sent you a message',
};

const GROUP_ORDER = ['Today', 'This Week', 'Earlier'] as const;

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [actors, setActors] = useState<Record<string, Profile>>({});

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const list = await getNotifications();
    setNotifications(list);

    const ids = [...new Set(list.map((n) => n.actorId))];
    const profiles = await Promise.all(ids.map((id) => getUserById(id)));
    setActors(Object.fromEntries(profiles.map((p) => [p.id, p])));
  }

  async function handleMarkAllRead() {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  async function handleClick(n: Notification) {
    if (!n.isRead) {
      await markNotificationRead(n._id);
      setNotifications((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
    }
  }

  const groups = GROUP_ORDER.map((label) => ({
    label,
    items: notifications.filter((n) => notificationGroup(n.createdAt) === label),
  })).filter((g) => g.items.length > 0);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-slate-900">Notifications</h1>
        <button onClick={handleMarkAllRead} className="text-sm text-slate-500 hover:text-brand hover:underline">
          Mark all read
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
          No notifications yet.
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 text-sm font-bold text-slate-900">{group.label}</p>
              <ul className="flex flex-col gap-1">
                {group.items.map((n) => {
                  const actor = actors[n.actorId];
                  const to = n.type === 'message' && n.resourceId ? `/messages/${n.resourceId}` : `/profile/${actor?.username ?? ''}`;
                  return (
                    <li key={n._id}>
                      <Link
                        to={to}
                        onClick={() => handleClick(n)}
                        className={'flex items-center gap-3 rounded-xl p-2.5 hover:bg-slate-50 ' + (n.isRead ? '' : 'bg-blue-50/60')}
                      >
                        {actor?.avatarUrl ? (
                          <img src={actor.avatarUrl} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                        ) : (
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-500">
                            {actor?.username[0]?.toUpperCase() ?? '…'}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] text-slate-600">
                            <span className="font-semibold text-slate-900">{actor?.username ?? '…'}</span> {VERB[n.type]}
                          </p>
                          <p className="text-[11px] text-slate-400">{formatRelativeTime(n.createdAt)}</p>
                        </div>
                        {!n.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-brand" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
