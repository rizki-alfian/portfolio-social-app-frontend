import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import type { FollowEntry } from '../lib/api';

type Props = {
  title: string;
  users: FollowEntry[];
  loading: boolean;
  onLoadMore?: () => void;
  onClose: () => void;
};

export default function FollowListModal({ title, users, loading, onLoadMore, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/30 px-4" onClick={onClose}>
      <div
        className="max-h-[70vh] w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[calc(70vh-49px)] overflow-y-auto">
          {loading && users.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">Loading…</p>
          ) : users.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">Nobody here yet.</p>
          ) : (
            users.map((u) => (
              <Link
                key={u.id}
                to={`/profile/${u.username}`}
                onClick={onClose}
                className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-slate-50"
              >
                {u.avatarUrl ? (
                  <img src={u.avatarUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-500">
                    {u.username[0]?.toUpperCase()}
                  </span>
                )}
                <span className="text-sm font-semibold text-slate-900">{u.username}</span>
              </Link>
            ))
          )}
          {onLoadMore && (
            <button
              onClick={onLoadMore}
              disabled={loading}
              className="w-full px-4 py-2.5 text-sm font-semibold text-brand hover:underline disabled:opacity-50"
            >
              {loading ? 'Loading…' : 'Load more'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
