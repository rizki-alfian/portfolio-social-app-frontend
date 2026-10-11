import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchUsers, type UserSearchResult } from '../lib/api';

export default function UserSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<UserSearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      searchUsers(q).then(setResults);
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  function goToProfile(username: string) {
    setQuery('');
    setResults([]);
    setOpen(false);
    navigate(`/profile/${username}`);
  }

  return (
    <div className="relative w-48">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Search users..."
        className="w-full rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm focus:border-brand focus:outline-none"
      />
      {open && results.length > 0 && (
        <ul className="absolute z-10 mt-1 w-full rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
          {results.map((u) => (
            <li key={u.id}>
              <button
                type="button"
                onMouseDown={() => goToProfile(u.username)}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-50"
              >
                {u.avatarUrl ? (
                  <img src={u.avatarUrl} alt="" className="h-6 w-6 rounded-full object-cover" />
                ) : (
                  <span className="h-6 w-6 rounded-full bg-slate-200" />
                )}
                <span className="font-medium text-slate-900">{u.username}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
