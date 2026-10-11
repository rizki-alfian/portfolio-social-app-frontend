import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, MoreVertical } from 'lucide-react';
import type { Post } from '../lib/api';
import { formatRelativeTime } from '../lib/time';

type Props = {
  post: Post;
  canDelete: boolean;
  onLike: (id: string) => void;
  onDelete: (id: string) => void;
};

export default function PostCard({ post, canDelete, onLike, onDelete }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <Link to={`/profile/${post.user.username}`} className="flex items-center gap-2.5">
          {post.user.avatarUrl ? (
            <img src={post.user.avatarUrl} alt="" className="h-[38px] w-[38px] rounded-full object-cover" />
          ) : (
            <span className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-500">
              {post.user.username[0]?.toUpperCase()}
            </span>
          )}
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-bold text-slate-900">{post.user.username}</span>
            <span className="text-xs text-slate-400">{formatRelativeTime(post.createdAt)}</span>
          </span>
        </Link>
        {canDelete && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="text-slate-400 hover:text-slate-700"
              aria-label="Post options"
            >
              <MoreVertical size={20} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 z-10 mt-1 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(post.id);
                  }}
                  className="whitespace-nowrap px-3 py-1.5 text-left text-sm text-red-600 hover:bg-slate-50"
                >
                  Delete post
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <p className="whitespace-pre-wrap text-sm leading-5 text-slate-600">{post.content}</p>

      {post.imageUrl && (
        <img src={post.imageUrl} alt="" className="max-h-96 w-full rounded-xl object-cover" />
      )}

      <div className="flex items-center gap-4 pt-1">
        <button
          onClick={() => onLike(post.id)}
          className="flex items-center gap-1.5 text-slate-500 hover:text-brand"
        >
          <Heart size={18} />
          <span className="text-[13px] font-semibold">{post._count.likes}</span>
        </button>
        <span className="flex items-center gap-1.5 text-slate-500">
          <MessageCircle size={18} />
          <span className="text-[13px] font-semibold">{post._count.comments}</span>
        </span>
      </div>
    </article>
  );
}
